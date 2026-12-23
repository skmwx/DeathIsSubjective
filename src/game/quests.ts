import { locations } from '../content/locations'
import { opponents } from '../content/opponents'
import { bossRanks, ingredients } from '../content/quests'
import { startBossEncounter, startEncounter } from './combat'
import { generateQuest, shuffledQuestTypes } from './quest-generator'
import { advanceQuest, initialProgress, questReady } from './quest-objectives'
import { searchChances, tuning } from './rules'
import { gainXp } from './state'
import type { GameState, Quest, QuestObjective, QuestRecord, QuestType } from './types'

export function availableTavern(state: GameState) {
  if (!state.encounter) return locations[state.location].settlement?.tavern
}

// Fills the notice board on the first visit. Leaving the city clears it, see enterLocation in state.ts.
export function visitTavern(state: GameState) {
  const tavern = availableTavern(state)
  if (!tavern) return false
  if (state.tavernQuests) return true
  state.tavernQuests = {}
  const types = shuffledQuestTypes()
  for (const [index, { levelOffset, reward, difficulty }] of tavern.offers.entries()) {
    const quest = generateQuest(types[index % types.length], state.location, tavern.name,
      { level: state.hero.level + levelOffset, reward, difficulty })
    if (quest) state.tavernQuests[`tavern-${++state.questsGenerated}`] = quest
  }
  return true
}

export function addQuest(state: GameState, id: string, quest: Quest, origin: Pick<QuestRecord, 'faction' | 'generated'>) {
  state.quests[id] = { quest, progress: initialProgress(quest.objective, state.location), claimed: false, ...origin }
}

export function acceptTavernQuest(state: GameState, id: string) {
  const offers = state.tavernQuests
  if (!availableTavern(state) || !offers || !Object.hasOwn(offers, id)) return
  const quest = offers[id]
  delete offers[id]
  addQuest(state, id, quest, { generated: true })
  return `Accepted ${quest.name}.`
}

export function abandonQuest(state: GameState, id: string) {
  const record = findQuest(state, id)
  if (!record?.generated || state.encounter) return
  delete state.quests[id]
  return `Abandoned ${record.quest.name}.`
}

export function findQuest(state: GameState, id: string): QuestRecord | undefined {
  if (Object.hasOwn(state.quests, id)) return state.quests[id]
}

export function canReportQuest(state: GameState, id: string) {
  const record = findQuest(state, id)
  return !!record && questReady(record) && !state.encounter
    && state.location === record.quest.reportTo && state.depth === tuning.entryDepth
}

export function completeQuest(state: GameState, id: string) {
  if (!canReportQuest(state, id)) return
  const record = state.quests[id]
  const { name, gold, xp } = record.quest
  if (record.generated) delete state.quests[id]
  else record.claimed = true
  state.hero.gold += gold
  const level = gainXp(state.hero, xp)
  return { reward: `Completed ${name}. Earned ${gold} gold and ${xp} XP.`, level }
}

export function claimQuest(state: GameState, id: string) {
  // Faction quests also award standing and are reported to the faction itself.
  if (findQuest(state, id)?.faction) return
  const result = completeQuest(state, id)
  if (result) return [result.reward, result.level].filter(Boolean).join(' ')
}

// Things a quest lets the hero do on the spot, by quest type.
interface QuestAction<T extends QuestType> {
  available(state: GameState, objective: QuestObjective<T>): boolean
  perform(state: GameState, id: string, objective: QuestObjective<T>): string | undefined
}

const questActions: { [T in QuestType]?: QuestAction<T> } = {
  collect: {
    available: (state, { location, depth }) => state.location === location && state.depth >= depth,
    perform(state, id, { ingredient, count }) {
      const record = state.quests[id]
      const { name } = ingredients[ingredient]
      const chances = searchChances(state.depth)
      const roll = Math.random()
      if (roll < chances.encounter && startEncounter(state)) return 'You run into trouble while searching.'
      if (roll < chances.encounter || roll >= chances.encounter + chances.find) return `You search for a ${name} but find nothing.`
      const completed = advanceQuest(record, 1)
      return [`You found a ${name} (${record.progress}/${count}).`, completed].filter(Boolean).join(' ')
    },
  },
  boss: {
    available: (state, { location, depth }) => state.location === location && state.depth === depth,
    perform(state, id, { opponent, rank }) {
      if (startBossEncounter(state, id, opponent, rank)) return `You track down your quarry. The ${bossRanks[rank].name} ${opponents[opponent].name} is waiting.`
    },
  },
  deliver: {
    available: (state, { from }) => state.location === from,
    perform(state, id, { parcel, sender, recipient, to }) {
      advanceQuest(state.quests[id], 1)
      return `${sender} hands you a ${parcel}. Take it to ${recipient} in ${locations[to].name}.`
    },
  },
}

function actionFor(objective: QuestObjective) {
  return questActions[objective.type] as QuestAction<QuestType> | undefined
}

export function canPerformQuestAction(state: GameState, id: string) {
  const record = findQuest(state, id)
  if (!record || record.claimed || questReady(record) || state.encounter) return false
  const { objective } = record.quest
  return !!actionFor(objective)?.available(state, objective)
}

export function performQuestAction(state: GameState, id: string) {
  if (!canPerformQuestAction(state, id)) return
  const { objective } = state.quests[id].quest
  return actionFor(objective)!.perform(state, id, objective)
}
