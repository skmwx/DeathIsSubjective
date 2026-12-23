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
  training?: { faction: string; rank: string; price: number }
}

export interface Attack {
  name: string
  type: DamageType
  chance: number
  damage: number
}

export interface Opponent {
  name: string
  plural: string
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

export interface Shop {
  name: string
  description: string
  stock: readonly string[]
}

export interface Location {
  name: string
  terrain: string
  description: string
  art: string
  level?: number
  maxDepth: number
  routes: readonly string[]
  mapPosition: readonly [column: number, row: number]
  lootTable: LootTable
  mobList: MobList
  settlement?: {
    shop: Shop
    tavern: Tavern
    contacts: readonly [string, ...string[]]
    restLabel: string
    restMessage: string
  }
}

// What each quest type asks for. After adding a type here, the compiler points to every place that
// needs an entry for it: objective rules, reward, generator, templates and UI wording.
export interface QuestObjectives {
  victories: { location: string; count: number }
  explore: { location: string; depth: number }
  collect: { ingredient: string; location: string; depth: number; count: number }
  kill: { opponent: string; level: number; count: number }
  boss: { opponent: string; rank: string; location: string; depth: number }
  deliver: { parcel: string; sender: string; from: string; recipient: string; to: string }
}
export type QuestType = keyof QuestObjectives
// Types excluded here only appear in pre-written quests.
export type GeneratedQuestType = Exclude<QuestType, 'victories'>
export type QuestObjective<T extends QuestType = QuestType> = { [K in T]: { type: K } & QuestObjectives[K] }[T]

export interface Quest {
  name: string
  description: string
  giver: string
  level?: number
  objective: QuestObjective
  reportTo: string
  gold: number
  xp: number
  standing?: number
}

export interface QuestRecord {
  quest: Quest
  progress: number
  claimed: boolean
  faction?: string
  generated?: boolean
}

export type QuestAdjustment = -3 | -2 | -1 | 0 | 1 | 2 | 3

export interface QuestRequest {
  level: number
  reward?: QuestAdjustment
  difficulty?: QuestAdjustment
}

export interface QuestTemplate {
  name: string
  description: string
}

export interface Ingredient {
  name: string
  plural: string
  locations: readonly string[]
}

export interface BossRank {
  name: string
  levelBonus: number
  healthMultiplier: number
  attackBonus: number
  rewardMultiplier: number
}

export interface Tavern {
  name: string
  description: string
  offers: readonly { levelOffset: number; reward?: QuestAdjustment; difficulty?: QuestAdjustment }[]
}

export interface FactionRank {
  id: string
  name: string
  standing: number
  fee: number
}

// The faction supplies the giver and the place to report.
export type FactionQuest = Omit<Quest, 'giver' | 'reportTo'> & { rank: string; standing: number }

export interface Faction {
  name: string
  description: string
  location: string
  ranks: readonly [FactionRank, ...FactionRank[]]
  quests: Readonly<Record<string, FactionQuest>>
}

export interface FactionMembership {
  rank: string
  standing: number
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
  learnedSpells: string[]
}

export interface EncounterEnemy {
  id: string
  health: number
  guarding: boolean
  bossRank?: string
}

export interface Encounter {
  enemies: EncounterEnemy[]
  questId?: string
  turn: number
  log: string[]
  outcome: 'fighting' | 'won' | 'lost' | 'escaped'
}

export interface GameState {
  hero: Hero
  location: string
  exploredLocations: string[]
  depth: number
  victories: Record<string, number>
  quests: Record<string, QuestRecord>
  tavernQuests: Record<string, Quest> | null
  questsGenerated: number
  factions: Partial<Record<string, FactionMembership>>
  encounter: Encounter | null
}
