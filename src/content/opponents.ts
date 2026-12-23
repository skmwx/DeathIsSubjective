import type { Opponent } from '../game/types'

export const opponents: Record<string, Opponent> = {
  wolf: {
    name: 'Ashwolf', plural: 'Ashwolves', level: 1, health: 15, physicalAttack: 1, magicalAttack: 0, defense: 0,
    attacks: [{ name: 'Snapping Jaws', type: 'physical', chance: 0.85, damage: 4 }],
    gold: 9, xp: 16,
  },
  poacher: {
    name: 'Hollow Poacher', plural: 'Hollow Poachers', level: 1, health: 13, physicalAttack: 2, magicalAttack: 0, defense: 5,
    attacks: [
      { name: 'Knife Jab', type: 'physical', chance: 0.86, damage: 4 },
      { name: 'Wild Swing', type: 'physical', chance: 0.62, damage: 7 },
    ],
    guardChance: 0.15, gold: 12, xp: 15,
  },
  deserter: {
    name: 'Beacon Deserter', plural: 'Beacon Deserters', level: 1, health: 17, physicalAttack: 1, magicalAttack: 0, defense: 5,
    attacks: [{ name: 'Spear Thrust', type: 'physical', chance: 0.82, damage: 5 }],
    guardChance: 0.1, gold: 10, xp: 17,
  },
  warden: {
    name: 'Drowned Warden', plural: 'Drowned Wardens', level: 2, health: 24, physicalAttack: 2, magicalAttack: 0, defense: 9,
    attacks: [{ name: 'Rusted Halberd', type: 'physical', chance: 0.83, damage: 6 }],
    guardChance: 0.18, gold: 15, xp: 22,
  },
  wisp: {
    name: 'Grave Wisp', plural: 'Grave Wisps', level: 2, health: 12, physicalAttack: 0, magicalAttack: 2, defense: 4,
    attacks: [{ name: 'Cold Flame', type: 'magical', chance: 0.77, damage: 5 }],
    gold: 11, xp: 15,
  },
  reedlurker: {
    name: 'Reed Lurker', plural: 'Reed Lurkers', level: 2, health: 20, physicalAttack: 2, magicalAttack: 0, defense: 6,
    attacks: [
      { name: 'Hooked Claw', type: 'physical', chance: 0.82, damage: 6 },
      { name: 'Dragging Bite', type: 'physical', chance: 0.67, damage: 8 },
    ],
    gold: 14, xp: 21,
  },
  revenant: {
    name: 'Briar Revenant', plural: 'Briar Revenants', level: 3, health: 36, physicalAttack: 3, magicalAttack: 3, defense: 12,
    attacks: [
      { name: 'Briar Lash', type: 'physical', chance: 0.82, damage: 8 },
      { name: 'Grave Hex', type: 'magical', chance: 0.76, damage: 9 },
    ],
    guardChance: 0.1, gold: 28, xp: 34,
  },
  barrowKeeper: {
    name: 'Barrow Keeper', plural: 'Barrow Keepers', level: 3, health: 32, physicalAttack: 3, magicalAttack: 2, defense: 12,
    attacks: [
      { name: 'Stone Cleaver', type: 'physical', chance: 0.8, damage: 7 },
      { name: 'Sepulchral Chill', type: 'magical', chance: 0.76, damage: 8 },
    ],
    guardChance: 0.15, gold: 24, xp: 31,
  },
  saltstalker: {
    name: 'Saltstalker', plural: 'Saltstalkers', level: 3, health: 31, physicalAttack: 3, magicalAttack: 0, defense: 8,
    attacks: [
      { name: 'Shell Rake', type: 'physical', chance: 0.84, damage: 7 },
      { name: 'Rushing Bite', type: 'physical', chance: 0.68, damage: 10 },
    ],
    gold: 23, xp: 30,
  },
  floodgateSentinel: {
    name: 'Floodgate Sentinel', plural: 'Floodgate Sentinels', level: 4, health: 41, physicalAttack: 4, magicalAttack: 3, defense: 13,
    attacks: [
      { name: 'Chain Sweep', type: 'physical', chance: 0.82, damage: 9 },
      { name: 'Brine Surge', type: 'magical', chance: 0.75, damage: 10 },
    ],
    guardChance: 0.15, gold: 34, xp: 42,
  },
}
