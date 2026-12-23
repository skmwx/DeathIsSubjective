import type { BossRank, GeneratedQuestType, Ingredient, Quest, QuestTemplate } from '../game/types'
import { home } from './locations'

// Pre-written quests the hero starts with, by quest id.
export const startingQuests = {
  'road-gone-quiet': {
    name: 'A Road Gone Quiet',
    giver: 'The Greyhollow watch',
    description: 'A trade wagon never made it to the gate. Find out what is stalking Hollow Road, then report back in Greyhollow.',
    objective: { type: 'victories', location: 'road', count: 1 },
    reportTo: home.id,
    gold: 18,
    xp: 14,
  },
} satisfies Record<string, Quest>

// Everything below is raw material for generated quests.
export const ingredients: Readonly<Record<string, Ingredient>> = {
  waystone: { name: 'Waystone Chip', plural: 'Waystone Chips', locations: ['road', 'cinderwatch'] },
  cinderroot: { name: 'Cinderroot', plural: 'Cinderroots', locations: ['cinderwatch', 'road'] },
  bellcap: { name: 'Bellcap Mushroom', plural: 'Bellcap Mushrooms', locations: ['chapel', 'wood'] },
  reedLily: { name: 'Reedwater Lily', plural: 'Reedwater Lilies', locations: ['ford', 'chapel'] },
  thistle: { name: 'Mourning Thistle', plural: 'Mourning Thistles', locations: ['wood', 'barrow'] },
  barrowstone: { name: 'Pale Barrowstone', plural: 'Pale Barrowstones', locations: ['barrow'] },
  siltglass: { name: 'Siltglass Shard', plural: 'Siltglass Shards', locations: ['causeway'] },
  tidePearl: { name: 'Blacktide Pearl', plural: 'Blacktide Pearls', locations: ['vaults'] },
}

export const parcels: readonly string[] = [
  'sealed letter', 'coded message', 'wax-sealed contract', 'small reliquary', 'ring of old keys', 'wrapped locket',
]

export const bossRanks: Readonly<Record<string, BossRank>> = {
  alpha: { name: 'Alpha', levelBonus: 0, healthMultiplier: 1.5, attackBonus: 1, rewardMultiplier: 1.5 },
  ancient: { name: 'Ancient', levelBonus: 1, healthMultiplier: 1.8, attackBonus: 2, rewardMultiplier: 2 },
  epic: { name: 'Epic', levelBonus: 2, healthMultiplier: 2.2, attackBonus: 3, rewardMultiplier: 2.5 },
}

// Placeholders in braces are filled in by the generator for that quest type.
export const questTemplates: Readonly<Record<GeneratedQuestType, readonly QuestTemplate[]>> = {
  explore: [
    { name: 'Eyes on {location}', description: 'No word has come from {location} in days. Go as far as depth {depth} and bring back news.' },
    { name: 'The Missing Page', description: 'A mapmaker needs someone to confirm what lies at depth {depth} of {location}.' },
    { name: 'A Path Worth Knowing', description: 'A caravan master wants to know whether {location} can still be crossed. Scout it to depth {depth}.' },
  ],
  collect: [
    { name: 'The Healer’s List', description: 'The local healer has run short of supplies. {location} still has {items}, for anyone willing to look.' },
    { name: 'A Quiet Commission', description: 'A buyer who gives no name will pay well for {items} from {location}.' },
    { name: 'Gathered by Hand', description: 'An old charm calls for {items}, and they must come from {location}.' },
  ],
  kill: [
    { name: 'Too Many {mobs}', description: 'Travelers keep crossing paths with {mobs}. Thin their numbers wherever you find them.' },
    { name: 'Bounty: {mobs}', description: 'The merchants have pooled their coin for a bounty on {mobs}.' },
    { name: 'A Debt of Blood', description: 'A grieving family asks for nothing but fewer {mobs} in the world.' },
  ],
  boss: [
    { name: 'The {boss}', description: 'Three hunters went to {location} after the {boss}. One came back.' },
    { name: 'Terror of {location}', description: 'Survivors all describe the same thing: the {boss}, waiting at depth {depth} of {location}.' },
    { name: 'A Name in Whispers', description: 'Nobody at the bar will speak of the {boss} above a whisper. Go to {location} and end it.' },
  ],
  deliver: [
    { name: 'Word for {recipient}', description: '{sender} of {from} has a {parcel} that must reach {recipient} in {to}.' },
    { name: 'No Questions Asked', description: 'Carry a {parcel} from {sender} in {from} to {recipient} in {to}. Do not open it.' },
    { name: 'By a Trusted Hand', description: '{recipient} in {to} is waiting for a {parcel} from {sender} in {from}.' },
  ],
}
