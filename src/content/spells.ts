import type { Spell } from '../game/types'

export const spells: Record<string, Spell> = {
  spark: { name: 'Cinder Spark', level: 1, cost: 4, damage: 12, description: 'Hurl a coal-bright spark at one opponent.' },
  mend: { name: 'Mending Light', level: 1, cost: 5, healing: 12, description: 'Restore health with a quiet invocation. Scales with Devotion.' },
  frost: {
    name: 'Rime Shard', level: 2, cost: 6, damage: 17, description: 'Send a shard of bitter frost through the air.',
    training: { faction: 'magic-guild', rank: 'associate', price: 16 },
  },
  veilfire: {
    name: 'Veilfire', level: 3, cost: 8, damage: 24, description: 'Call a flame from the other side of the veil.',
    training: { faction: 'magic-guild', rank: 'apprentice', price: 36 },
  },
  emberLance: {
    name: 'Ember Lance', level: 2, cost: 8, damage: 23, description: 'Drive a concentrated shaft of flame into one opponent.',
    training: { faction: 'magic-guild', rank: 'apprentice', price: 26 },
  },
  starfall: {
    name: 'Starfall', level: 4, cost: 11, damage: 35, description: 'Bring a falling star down on one opponent.',
    training: { faction: 'magic-guild', rank: 'adept', price: 48 },
  },
}
