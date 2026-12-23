import { locations } from '../content/locations'
import { opponents } from '../content/opponents'
import { bossRanks, ingredients, parcels, questTemplates } from '../content/quests'
import { mobsAt, otherCities, travelDistance, wildSites, type Site } from './geography'
import { questCount, questReward, questTargetLevel, questTargetTravel, questTuning, tuning } from './rules'
import type { GeneratedQuestType, Quest, QuestAdjustment, QuestObjective, QuestRequest } from './types'

interface Brief {
  city: string
  level: number
  difficulty: QuestAdjustment
}

interface Draft<T extends GeneratedQuestType> {
  objective: QuestObjective<T>
  // Values for the placeholders in the templates of this quest type.
  words: Record<string, string | number>
  reportTo?: string
}

// A generator returns nothing when the world has no suitable target.
const generators: { [T in GeneratedQuestType]: (brief: Brief) => Draft<T> | undefined } = {
  explore(brief) {
    const site = closest(wildSites(), site => siteMismatch(brief, site, false))
    if (!site) return
    const { location, depth } = site
    return { objective: { type: 'explore', location, depth }, words: { location: locations[location].name, depth } }
  },
  collect(brief) {
    const candidates = wildSites().flatMap(site => Object.keys(ingredients)
      .filter(id => ingredients[id].locations.includes(site.location)).map(ingredient => ({ ...site, ingredient })))
    const choice = closest(candidates, site => siteMismatch(brief, site, true))
    if (!choice) return
    const { ingredient, location, depth } = choice
    return {
      objective: { type: 'collect', ingredient, location, depth, count: questCount(brief.difficulty) },
      words: { items: ingredients[ingredient].plural, location: locations[location].name },
    }
  },
  kill(brief) {
    const target = questTargetLevel(brief.level, brief.difficulty, true)
    const candidates = wildSites().flatMap(({ location, depth }) => mobsAt(location)
      .map(opponent => ({ opponent, level: opponents[opponent].level + depth - tuning.entryDepth })))
    // A mob found in several places should not be picked more often.
    const unique = candidates.filter((mob, index) =>
      candidates.findIndex(other => other.opponent === mob.opponent && other.level === mob.level) === index)
    const choice = closest(unique, mob => Math.abs(mob.level - target))
    if (!choice) return
    return {
      objective: { type: 'kill', ...choice, count: questCount(brief.difficulty) },
      words: { mobs: opponents[choice.opponent].plural },
    }
  },
  boss(brief) {
    const candidates = wildSites().flatMap(({ location, depth }) => mobsAt(location).flatMap(opponent =>
      Object.entries(bossRanks).map(([rank, { levelBonus }]) => ({
        location, depth, opponent, rank, level: opponents[opponent].level + depth - tuning.entryDepth + levelBonus,
      }))))
    const choice = closest(candidates, site => siteMismatch(brief, site, false))
    if (!choice) return
    const { location, depth, opponent, rank } = choice
    return {
      objective: { type: 'boss', opponent, rank, location, depth },
      words: { boss: `${bossRanks[rank].name} ${opponents[opponent].name}`, location: locations[location].name, depth },
    }
  },
  deliver({ city, difficulty }) {
    // Sending is a one-way trip, fetching means going there and back.
    const trips = otherCities(city).flatMap(other => {
      const distance = travelDistance(city, other)
      return [{ from: city, to: other, travel: distance }, { from: other, to: city, travel: distance * 2 }]
    }).sort((a, b) => a.travel - b.travel)
    const trip = pickByDifficulty(trips, difficulty)
    const parcel = pick(parcels)
    if (!trip || !parcel) return
    const { from, to } = trip
    const sender = pick(locations[from].settlement!.contacts)!
    const recipient = pick(locations[to].settlement!.contacts)!
    return {
      objective: { type: 'deliver', parcel, sender, from, recipient, to },
      words: { parcel, sender, recipient, from: locations[from].name, to: locations[to].name },
      reportTo: to,
    }
  },
}

function pick<T>(options: readonly T[]): T | undefined {
  return options[Math.floor(Math.random() * options.length)]
}

function closest<T>(candidates: T[], mismatch: (candidate: T) => number) {
  const scores = candidates.map(mismatch)
  const limit = Math.min(...scores) + questTuning.matchTolerance
  return pick(candidates.filter((_, index) => scores[index] <= limit))
}

function siteMismatch({ city, level, difficulty }: Brief, site: Site, counted: boolean) {
  const travel = travelDistance(city, site.location) + site.depth - tuning.entryDepth
  return Math.abs(site.level - questTargetLevel(level, difficulty, counted))
    + Math.abs(travel - questTargetTravel(difficulty)) * questTuning.travelWeight
}

// Takes options ordered from easiest to hardest: -3 gives the first, +3 the last, and values between lean either way.
function pickByDifficulty<T>(options: T[], difficulty: QuestAdjustment): T | undefined {
  const position = (difficulty + 3) / 6 * (options.length - 1)
  return options[Math.min(options.length - 1, Math.floor(position + Math.random()))]
}

function fillTemplate(text: string, words: Draft<GeneratedQuestType>['words']) {
  return text.replace(/\{(\w+)\}/g, (_, key: string) => String(words[key]))
}

export function shuffledQuestTypes() {
  const types = Object.keys(generators) as GeneratedQuestType[]
  for (let index = types.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1))
    ;[types[index], types[other]] = [types[other], types[index]]
  }
  return types
}

// Levels beyond what the world offers are treated as the highest or lowest level it has.
export function questLevel(level: number) {
  return Math.max(1, Math.min(level, Math.max(...wildSites().map(site => site.level))))
}

export function generateQuest(type: GeneratedQuestType, city: string, giver: string, request: QuestRequest): Quest | undefined {
  const { reward = 0, difficulty = 0 } = request
  const level = questLevel(request.level)
  const draft = generators[type]({ city, level, difficulty })
  const template = pick(questTemplates[type])
  if (!draft || !template) return
  return {
    name: fillTemplate(template.name, draft.words),
    description: fillTemplate(template.description, draft.words),
    giver, level,
    objective: draft.objective,
    reportTo: draft.reportTo ?? city,
    ...questReward(type, level, reward),
  }
}
