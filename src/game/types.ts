export const attributes = [
  'Strength', 'Toughness', 'Dexterity', 'Perception', 'Intelligence', 'Devotion', 'Charisma',
] as const
export type Attribute = typeof attributes[number]

export const equipmentSlots = [
  'weapon', 'shield', 'head', 'chest', 'feet', 'ring1', 'ring2', 'necklace',
  'usable1', 'usable2', 'usable3', 'usable4',
] as const
export type Slot = typeof equipmentSlots[number]
export type ItemType = 'weapon' | 'shield' | 'head' | 'chest' | 'feet' | 'ring' | 'necklace' | 'usable' | 'loot'
export type DamageType = 'physical' | 'magical'

export interface Item {
  name: string
  description: string
  type: ItemType
  value: number
  damage?: number
  toHit?: number
  twoHanded?: boolean
  defense?: number
  protection?: number
  resistance?: number
  restore?: { health?: number; mana?: number }
}

export interface Spell {
  name: string
  description: string
  level: number
  cost: number
  damage?: number
  healing?: number
}

export interface Attack {
  name: string
  type: DamageType
  chance: number
  damage: number
}

export interface Opponent {
  name: string
  level: number
  health: number
  physicalAttack: number
  magicalAttack: number
  defense: number
  attacks: Attack[]
  guardChance?: number
  gold: number
  xp: number
}

export interface LootTable {
  // Each entry is rolled independently when awarding loot.
  entries: readonly { item: string; chance: number }[]
}

export type MobList = readonly (readonly [string, ...string[]])[]

export interface Location {
  name: string
  terrain: string
  description: string
  art: string
  level?: number
  maxDepth: number
  routes: readonly string[]
  lootTable: LootTable
  mobList: MobList
}

export interface Hero {
  level: number
  xp: number
  gold: number
  health: number
  mana: number
  points: number
  stats: Record<Attribute, number>
  inventory: Record<string, number>
  equipment: Partial<Record<Slot, string>>
  spells: (string | null)[]
}

export interface EncounterEnemy {
  id: string
  health: number
  guarding: boolean
}

export interface Encounter {
  enemies: EncounterEnemy[]
  turn: number
  log: string[]
  outcome: 'fighting' | 'won' | 'lost' | 'escaped'
}

export interface GameState {
  hero: Hero
  location: string
  depth: number
  victories: Record<string, number>
  questClaimed: boolean
  encounter: Encounter | null
}
