import { home } from '../content/locations'
import { tuning } from './rules'
import { newGame } from './state'
import type { GameState } from './types'

const saveKey = 'death-is-subjective'

export function loadGame(): GameState {
  try {
    const saved = localStorage.getItem(saveKey)
    if (saved) {
      const state: GameState = JSON.parse(saved)
      if (state?.hero?.stats && state.hero.equipment && state.hero.inventory && state.victories) {
        state.depth ??= tuning.entryDepth
        state.factions ??= {}
        state.hero.learnedSpells ??= []
        state.exploredLocations ??= [...new Set([home.id, state.location, ...Object.keys(state.victories)])]
        return state
      }
    }
  } catch {
    // A missing or unreadable save starts a fresh game.
  }
  return newGame()
}

export function saveGame(state: GameState) {
  try {
    localStorage.setItem(saveKey, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
