import { home, locations } from '../content/locations'
import { startEncounter } from './combat'
import { depthRewardMultiplier, explorationChances, tuning } from './rules'
import { awardLoot } from './state'
import type { GameState } from './types'

export function explore(state: GameState) {
  if (state.encounter || state.location === home.id) return

  const chances = explorationChances(state.depth)
  const roll = Math.random()
  if (roll < chances.encounter && startEncounter(state)) return 'You run into trouble while exploring.'
  if (roll >= chances.encounter && roll < chances.encounter + chances.treasure) {
    const multiplier = depthRewardMultiplier(state.depth)
    const gold = Math.round(tuning.exploreTreasureGold * multiplier)
    state.hero.gold += gold
    const loot = awardLoot(state.hero, locations[state.location].lootTable, tuning.exploreLootMultiplier * multiplier)
    return `You found ${[`${gold} gold`, ...loot].join(', ')} while exploring.`
  }
  return 'You search the area but find nothing.'
}
