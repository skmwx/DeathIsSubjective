import type { Tavern } from '../game/types'

// Each offer is one generated quest on the notice board. levelOffset is relative to the hero's level.
export const taverns = {
  greyhollow: {
    name: 'The Crooked Tankard',
    description: 'Notices crowd the beam above the hearth. The barkeep, Osk, vouches for the coin behind each of them.',
    offers: [
      { levelOffset: -1, reward: -1 },
      { levelOffset: 0 },
      { levelOffset: 0 },
      { levelOffset: 0, difficulty: 1, reward: 1 },
      { levelOffset: 1, difficulty: 1, reward: 2 },
    ],
  },
  saltmere: {
    name: 'The Brine & Barrel',
    description: 'Bargehands trade rumors over dark ale while the notice board fills up with work nobody else wants.',
    offers: [
      { levelOffset: 0, difficulty: -2, reward: -2 },
      { levelOffset: 0 },
      { levelOffset: 0, difficulty: 1, reward: 1 },
      { levelOffset: 1 },
      { levelOffset: 1, difficulty: 2, reward: 3 },
    ],
  },
} satisfies Record<string, Tavern>
