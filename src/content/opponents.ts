import type { Opponent } from '../game/types'

export const opponents: Record<string, Opponent> = {
  wolf: {
    name: 'Ashwolf', level: 1, health: 15, physicalAttack: 1, magicalAttack: 0, defense: 0,
    attacks: [{ name: 'Snapping Jaws', type: 'physical', chance: 0.85, damage: 4 }],
    gold: 9, xp: 16, loot: 'pelt',
  },
  poacher: {
    name: 'Hollow Poacher', level: 1, health: 13, physicalAttack: 2, magicalAttack: 0, defense: 5,
    attacks: [
      { name: 'Knife Jab', type: 'physical', chance: 0.86, damage: 4 },
      { name: 'Wild Swing', type: 'physical', chance: 0.62, damage: 7 },
    ],
    guardChance: 0.15, gold: 12, xp: 15,
  },
  warden: {
    name: 'Drowned Warden', level: 2, health: 24, physicalAttack: 2, magicalAttack: 0, defense: 9,
    attacks: [{ name: 'Rusted Halberd', type: 'physical', chance: 0.83, damage: 6 }],
    guardChance: 0.18, gold: 15, xp: 22, loot: 'amulet',
  },
  wisp: {
    name: 'Grave Wisp', level: 2, health: 12, physicalAttack: 0, magicalAttack: 2, defense: 4,
    attacks: [{ name: 'Cold Flame', type: 'magical', chance: 0.77, damage: 5 }],
    gold: 11, xp: 15, loot: 'shard',
  },
  revenant: {
    name: 'Briar Revenant', level: 3, health: 36, physicalAttack: 3, magicalAttack: 3, defense: 12,
    attacks: [
      { name: 'Briar Lash', type: 'physical', chance: 0.82, damage: 8 },
      { name: 'Grave Hex', type: 'magical', chance: 0.76, damage: 9 },
    ],
    guardChance: 0.1, gold: 28, xp: 34, loot: 'seed',
  },
}
