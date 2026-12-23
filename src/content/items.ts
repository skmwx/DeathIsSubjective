import type { Item, Shop } from '../game/types'
import { weapons } from './weapons'

export const items: Record<string, Item> = {
  ...weapons,
  buckler: { name: 'Oak Buckler', type: 'shield', value: 14, defense: 9, protection: 1, description: 'A light shield banded with iron.' },
  cap: { name: 'Watchman’s Cap', type: 'head', value: 10, defense: 3, description: 'A quilted cap once worn by the gate watch.' },
  wornCoat: { name: 'Worn Coat', type: 'chest', value: 6, protection: 1, description: 'Thick enough to turn a thorn.' },
  brigandine: { name: 'Black Brigandine', type: 'chest', value: 32, defense: 5, protection: 3, description: 'Small iron plates riveted under dark canvas.' },
  boots: { name: 'Roadworn Boots', type: 'feet', value: 12, defense: 4, description: 'The soles grip slick cobbles and chapel steps.' },
  wardRing: { name: 'Ember Ring', type: 'ring', value: 20, resistance: 15, description: 'The stone warms in the presence of sorcery.' },
  boneRing: { name: 'Carved Bone Ring', type: 'ring', value: 27, defense: 7, description: 'Tiny warding marks circle its band.' },
  amulet: { name: 'Pilgrim’s Medal', type: 'necklace', value: 26, resistance: 20, description: 'A token from the flooded chapel.' },
  tideglassPendant: { name: 'Tideglass Pendant', type: 'necklace', value: 38, defense: 5, resistance: 16, description: 'A disk of blue glass polished by years of tidal water.' },
  tonic: { name: 'Crimson Tonic', type: 'usable', value: 9, restore: { health: 20 }, description: 'Restores up to 20 health.' },
  draught: { name: 'Moonwater Draught', type: 'usable', value: 8, restore: { mana: 12 }, description: 'Restores up to 12 mana.' },
  pelt: { name: 'Ashwolf Pelt', type: 'loot', value: 8, description: 'A trader will pay for this coarse, smoke-colored fur.' },
  shard: { name: 'Chapel Silver', type: 'loot', value: 14, description: 'A broken bit of old silverwork.' },
  seed: { name: 'Witchthorn Seed', type: 'loot', value: 22, description: 'Even dry, the seed feels warm against your palm.' },
}

export const shops = {
  greyhollow: {
    name: 'The Lantern & Iron',
    description: 'Mara keeps good steel and better remedies behind the lantern-lit counter.',
    stock: ['ironSword', 'ashSpear', 'graveAxe', 'buckler', 'cap', 'brigandine', 'boots', 'wardRing', 'tonic', 'draught'],
  },
  saltmere: {
    name: 'The Quayside Exchange',
    description: 'Docksmith Iona sells blades and supplies beneath the harbor watchtower.',
    stock: ['saltsteelSabre', 'buckler', 'brigandine', 'boots', 'wardRing', 'tonic', 'draught'],
  },
} satisfies Record<string, Shop>
