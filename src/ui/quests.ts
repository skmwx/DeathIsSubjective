import { locations } from '../content/locations'
import { opponents } from '../content/opponents'
import { bossRanks, ingredients } from '../content/quests'
import { encounterOpponent } from '../game/combat'
import { canVisitFaction } from '../game/factions'
import { huntingGrounds } from '../game/geography'
import { questReady, questTarget } from '../game/quest-objectives'
import { availableTavern, canPerformQuestAction, canReportQuest } from '../game/quests'
import { searchChances, tuning } from '../game/rules'
import type { GameState, Quest, QuestObjective, QuestRecord, QuestType } from '../game/types'
import { button, icon, pageTitle, type Icon } from './common'

interface QuestWording<T extends QuestType> {
  symbol: Icon
  objective(objective: QuestObjective<T>): string
  hint?(objective: QuestObjective<T>): string
  // The closing step and its button, when it differs from reporting to the giver.
  report?(objective: QuestObjective<T>): { step: string; label: string }
  // The button for a quest type that has an action in game/quests.ts.
  action?(objective: QuestObjective<T>, state: GameState, progress: number): { label: string; detail: string }
}

function quantity(count: number, { name, plural }: { name: string; plural: string }) {
  return `${count} ${count === 1 ? name : plural}`
}

function depthNote(depth: number) {
  return depth > tuning.entryDepth ? ` at depth ${depth} or deeper` : ''
}

const wording: { [T in QuestType]: QuestWording<T> } = {
  victories: {
    symbol: 'sword',
    objective: ({ location, count }) => `Win ${count} ${count === 1 ? 'encounter' : 'encounters'} at ${locations[location].name}`,
  },
  explore: {
    symbol: 'compass',
    objective: ({ location, depth }) => depth > tuning.entryDepth
      ? `Reach depth ${depth} of ${locations[location].name}` : `Travel to ${locations[location].name}`,
  },
  collect: {
    symbol: 'eye',
    objective: ({ ingredient, location, depth, count }) =>
      `Search ${locations[location].name}${depthNote(depth)} for ${quantity(count, ingredients[ingredient])}`,
    action: ({ ingredient, count }, state, progress) => {
      const chances = searchChances(state.depth)
      return {
        label: `Search for ${ingredients[ingredient].plural}`,
        detail: `${progress}/${count} found · ${Math.round(chances.find * 100)}% find · ${Math.round(chances.encounter * 100)}% encounter`,
      }
    },
  },
  kill: {
    symbol: 'skull',
    objective: ({ opponent, level, count }) =>
      `Defeat ${quantity(count, opponents[opponent])}${level > opponents[opponent].level ? ` of level ${level} or higher` : ''}`,
    hint: ({ opponent, level }) => `Found at ${huntingGrounds(opponent, level).map(({ location, depth }) =>
      `${locations[location].name}${depth > tuning.entryDepth ? ` (depth ${depth}+)` : ''}`).join(', ')}`,
  },
  boss: {
    symbol: 'skull',
    objective: ({ opponent, rank, location, depth }) =>
      `Defeat the ${bossRanks[rank].name} ${opponents[opponent].name} at ${locations[location].name}, depth ${depth}`,
    action: ({ opponent, rank, depth }) => {
      const boss = encounterOpponent({ id: opponent, bossRank: rank }, depth)
      return { label: `Face the ${boss.name}`, detail: `Level ${boss.level} boss` }
    },
  },
  deliver: {
    symbol: 'bag',
    objective: ({ parcel, sender, from }) => `Collect the ${parcel} from ${sender} in ${locations[from].name}`,
    report: ({ parcel, recipient, to }) => ({
      step: `Deliver it to ${recipient} in ${locations[to].name}`,
      label: `Give the ${parcel} to ${recipient}`,
    }),
    action: ({ parcel, sender }) => ({ label: `Meet ${sender}`, detail: `Collect the ${parcel}` }),
  },
}

function wordingFor(objective: QuestObjective) {
  return wording[objective.type] as QuestWording<QuestType>
}

export function questStatus(record?: QuestRecord) {
  if (!record) return 'Available'
  if (record.claimed) return 'Complete'
  if (!questReady(record)) return 'In progress'
  return wordingFor(record.quest.objective).report ? 'Ready to deliver' : 'Ready to report'
}

export function questCard(quest: Quest, options: { record?: QuestRecord; showGiver?: boolean; actions?: string } = {}) {
  const { record, showGiver, actions = '' } = options
  const { objective } = quest
  const { symbol, objective: describe, hint, report } = wordingFor(objective)
  const target = questTarget(objective)
  const progress = record?.progress ?? 0
  const positive = !!record && (record.claimed || questReady(record))
  const step = report?.(objective).step ?? `Report to ${quest.giver.replace(/^The /, 'the ')} in ${locations[quest.reportTo].name}`
  return `<article class="quest-detail quest-card">
    ${showGiver ? `<div class="eyebrow">${quest.giver}</div>` : ''}
    <h3>${quest.name}</h3><p>${quest.description}</p>
    <div class="quest-objectives">
      <p>${icon(positive ? 'check' : symbol)}${describe(objective)}${record && target > 1 ? ` (${progress}/${target})` : ''}</p>
      ${hint && !positive ? `<p>${icon('map')}${hint(objective)}</p>` : ''}
      <p>${icon(record?.claimed ? 'check' : 'pin')}${step}</p>
    </div>
    <div class="actions">
      <span class="quest-status ${positive ? 'positive' : ''}">${questStatus(record)}</span>
      ${quest.level ? `<span class="quest-status">Level ${quest.level}</span>` : ''}
      <span class="price">${icon('coin')}${quest.gold} gold · ${quest.xp} XP${quest.standing ? ` · ${quest.standing} standing` : ''}</span>
    </div>
    ${actions ? `<div class="actions quest-card-actions">${actions}</div>` : ''}
  </article>`
}

function reportButton(id: string, { objective }: Quest) {
  return button('claim-quest', wordingFor(objective).report?.(objective).label ?? 'Report quest', { id, symbol: 'check', style: 'primary' })
}

function trackedCard(state: GameState, id: string, record: QuestRecord, showGiver: boolean) {
  const { quest, faction, generated } = record
  const actions: string[] = []
  if (faction && questReady(record) && canVisitFaction(state, faction)) {
    actions.push(button('visit-faction', `Visit the ${quest.giver}`, { id: faction, symbol: 'person' }))
  } else if (!faction && canReportQuest(state, id)) {
    actions.push(reportButton(id, quest))
  }
  if (generated && !state.encounter) actions.push(button('abandon-quest', 'Abandon', { id }))
  return questCard(quest, { record, showGiver, actions: actions.join('') })
}

// Buttons for what the hero's quests allow at the current spot.
export function questActions(state: GameState) {
  return Object.entries(state.quests).map(([id, { quest, progress }]) => {
    const { objective } = quest
    const { symbol, report, action } = wordingFor(objective)
    if (report && canReportQuest(state, id)) return reportButton(id, quest)
    if (!action || !canPerformQuestAction(state, id)) return ''
    const { label, detail } = action(objective, state, progress)
    return button('quest-action', `<strong>${label}</strong><small>${detail}</small>`, { id, symbol, style: 'translucent' })
  }).join('')
}

function section(id: string, heading: string, symbol: Icon, cards: string[]) {
  return cards.length ? `<section class="page-section" aria-labelledby="${id}">
    <div class="section-title"><h2 id="${id}">${icon(symbol)} ${heading}</h2></div>
    <div class="rows">${cards.join('')}</div>
  </section>` : ''
}

export function tavernView(state: GameState) {
  const tavern = availableTavern(state)!
  const offers = Object.entries(state.tavernQuests ?? {}).map(([id, quest]) =>
    questCard(quest, { actions: button('accept-tavern-quest', 'Accept quest', { id }) }))
  const accepted = Object.entries(state.quests)
    .filter(([, { quest, generated }]) => generated && (quest.reportTo === state.location || quest.giver === tavern.name))
    .map(([id, record]) => trackedCard(state, id, record, false))
  return `<section class="subpage panel">
    ${button('open', `Back to ${locations[state.location].name}`, { id: 'world', symbol: 'back', style: 'link-button' })}
    ${pageTitle(tavern.name, tavern.description, 'flask')}
    ${section('tavern-accepted-heading', 'Accepted quests', 'book', accepted)}
    ${section('tavern-offers-heading', 'Notice board', 'map', offers)}
    ${offers.length ? '' : '<p class="empty">The board is bare. New notices will be up when you return from beyond the walls.</p>'}
  </section>`
}

export function journalView(state: GameState) {
  const records = Object.entries(state.quests)
  const cards = (matches: (record: QuestRecord) => boolean) => records.filter(([, record]) => matches(record))
    .map(([id, record]) => trackedCard(state, id, record, true))
  return `<section class="subpage panel">
    ${pageTitle('Quest Journal', 'Keep track of unfinished business in the Ashen Marches.', 'book')}
    ${section('journal-story-heading', 'Story quests', 'crest', cards(({ faction, generated }) => !faction && !generated))}
    ${section('journal-tavern-heading', 'Tavern quests', 'flask', cards(({ generated }) => !!generated))}
    ${section('journal-faction-heading', 'Faction quests', 'person', cards(({ faction }) => !!faction))}
  </section>`
}

// In a city, links to the journal for its unfinished story quests and anything ready to report there.
export function questBanners(state: GameState) {
  return Object.values(state.quests).filter(record => !record.claimed && record.quest.reportTo === state.location
    && (questReady(record) || (!record.faction && !record.generated))).map(record => `<button class="quest-banner panel" data-action="open" data-id="journal">
      <span class="tile-icon">${icon('book')}</span>
      <span class="quest-caption"><span class="eyebrow">Quest Journal</span><strong>${record.quest.name}</strong></span>
      <span class="quest-status ${questReady(record) ? 'positive' : ''}">${questStatus(record)}</span>
      ${icon('chevron')}
    </button>`).join('')
}
