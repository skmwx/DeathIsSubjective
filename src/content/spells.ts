import type { Spell } from '../game/types'

export const spells: Record<string, Spell> = {
  spark: { name: 'Cinder Spark', level: 1, cost: 4, damage: 12, description: 'Hurl a coal-bright spark at one opponent.' },
  mend: { name: 'Mending Light', level: 1, cost: 5, healing: 12, description: 'Restore health with a quiet invocation. Scales with Devotion.' },
  frost: { name: 'Rime Shard', level: 2, cost: 6, damage: 17, description: 'Send a shard of bitter frost through the air.' },
  veilfire: { name: 'Veilfire', level: 3, cost: 8, damage: 24, description: 'Call a flame from the other side of the veil.' },
}
