import { factions } from '../content/factions'
import { spells } from '../content/spells'
import { addQuest, completeQuest, findQuest } from './quests'
import { tuning } from './rules'
import { knowsSpell } from './state'
import type { GameState, Quest } from './types'

export function factionsAt(location: string) {
  return Object.entries(factions).filter(([, faction]) => faction.location === location)
}

export function canVisitFaction(state: GameState, factionId: string) {
  return !state.encounter && state.depth === tuning.entryDepth
    && Object.hasOwn(factions, factionId) && factions[factionId].location === state.location
}

function rankIndex(factionId: string, rankId?: string) {
  return factions[factionId].ranks.findIndex(rank => rank.id === rankId)
}

export function hasFactionRank(state: GameState, factionId: string, rankId: string) {
  const member = state.factions[factionId]
  if (!member || !Object.hasOwn(factions, factionId)) return false
  const required = rankIndex(factionId, rankId)
  return required >= 0 && rankIndex(factionId, member.rank) >= required
}

export function canJoinFaction(state: GameState, factionId: string) {
  return canVisitFaction(state, factionId) && !state.factions[factionId]
    && state.hero.gold >= factions[factionId].ranks[0].fee
}

export function joinFaction(state: GameState, factionId: string) {
  if (!canJoinFaction(state, factionId)) return
  const faction = factions[factionId]
  const rank = faction.ranks[0]
  state.hero.gold -= rank.fee
  state.factions[factionId] = { rank: rank.id, standing: 0 }
  return `You joined the ${faction.name} as ${rank.name} for ${rank.fee} gold.`
}

export function nextFactionRank(state: GameState, factionId: string) {
  const member = state.factions[factionId]
  if (!member || !Object.hasOwn(factions, factionId)) return
  const current = rankIndex(factionId, member.rank)
  if (current >= 0) return factions[factionId].ranks[current + 1]
}

export function canPromoteFaction(state: GameState, factionId: string) {
  if (!canVisitFaction(state, factionId)) return false
  const next = nextFactionRank(state, factionId)
  const member = state.factions[factionId]
  return !!next && !!member && member.standing >= next.standing && state.hero.gold >= next.fee
}

export function promoteFaction(state: GameState, factionId: string) {
  if (!canPromoteFaction(state, factionId)) return
  const next = nextFactionRank(state, factionId)!
  state.hero.gold -= next.fee
  state.factions[factionId]!.rank = next.id
  return `You were promoted to ${next.name} in the ${factions[factionId].name} for ${next.fee} gold.`
}

export function factionQuestId(factionId: string, questId: string) {
  return `${factionId}/${questId}`
}

export function factionQuest(factionId: string, questId: string): Quest {
  const { name, location, quests } = factions[factionId]
  const { rank: _, ...quest } = quests[questId]
  return { ...quest, giver: name, reportTo: location }
}

export function acceptFactionQuest(state: GameState, factionId: string, questId: string) {
  if (!canVisitFaction(state, factionId)) return
  const faction = factions[factionId]
  if (!Object.hasOwn(faction.quests, questId) || !hasFactionRank(state, factionId, faction.quests[questId].rank)) return
  const id = factionQuestId(factionId, questId)
  if (findQuest(state, id)) return
  const quest = factionQuest(factionId, questId)
  addQuest(state, id, quest, { faction: factionId })
  return `Accepted ${quest.name}.`
}

export function claimFactionQuest(state: GameState, id: string) {
  const record = findQuest(state, id)
  const factionId = record?.faction
  if (!factionId || !canVisitFaction(state, factionId)) return
  const result = completeQuest(state, id)
  if (!result) return
  const standing = record.quest.standing ?? 0
  state.factions[factionId]!.standing += standing
  return [result.reward, `Gained ${standing} standing with the ${factions[factionId].name}.`, result.level].filter(Boolean).join(' ')
}

export function canBuyFactionSpell(state: GameState, factionId: string, spellId: string) {
  if (!canVisitFaction(state, factionId) || !Object.hasOwn(spells, spellId)) return false
  const training = spells[spellId].training
  return training?.faction === factionId && hasFactionRank(state, factionId, training.rank)
    && !knowsSpell(state.hero, spellId) && state.hero.gold >= training.price
}

export function buyFactionSpell(state: GameState, factionId: string, spellId: string) {
  if (!canBuyFactionSpell(state, factionId, spellId)) return
  const spell = spells[spellId]
  const { price } = spell.training!
  state.hero.gold -= price
  state.hero.learnedSpells.push(spellId)
  return `You learned ${spell.name} for ${price} gold. You can attune it from your Spells panel at level ${spell.level}.`
}
