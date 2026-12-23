import type { Item } from '../game/types'

export const weapons: Record<string, Item> = {
  rustedSword: { name: 'Rusted Sword', type: 'weapon', value: 8, damage: 7, description: 'A weathered blade with a few good years left in it.' },
  ironSword: { name: 'Iron Longsword', type: 'weapon', value: 24, damage: 11, toHit: 0.5, description: 'A reliable blade forged for the village watch.' },
  ashSpear: { name: 'Ashwood Spear', type: 'weapon', value: 36, damage: 13, toHit: 1.5, twoHanded: true, description: 'A long reach helps keep trouble at the far end of the shaft.' },
  saltsteelSabre: { name: 'Saltsteel Sabre', type: 'weapon', value: 46, damage: 14, toHit: 0.75, description: 'A narrow blade favored by the Saltmere harbor watch.' },
  graveAxe: { name: 'Gravecleaver', type: 'weapon', value: 64, damage: 19, twoHanded: true, description: 'A burial axe with an edge that still gleams.' },
}
