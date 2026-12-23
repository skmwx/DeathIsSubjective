import type { LootTable } from '../game/types'

export const lootTables = {
  settlement: { entries: [] },
  road: { entries: [
    { item: 'pelt', chance: 1 },
    { item: 'tonic', chance: 0.25 },
  ] },
  cinderwatch: { entries: [
    { item: 'tonic', chance: 0.55 },
    { item: 'cap', chance: 0.25 },
  ] },
  chapel: { entries: [
    { item: 'amulet', chance: 1 },
    { item: 'shard', chance: 1 },
  ] },
  ford: { entries: [
    { item: 'draught', chance: 0.65 },
    { item: 'boots', chance: 0.25 },
  ] },
  wood: { entries: [
    { item: 'seed', chance: 1 },
    { item: 'shard', chance: 1 },
    { item: 'pelt', chance: 1 },
  ] },
  barrow: { entries: [
    { item: 'seed', chance: 1 },
    { item: 'boneRing', chance: 0.35 },
  ] },
  causeway: { entries: [
    { item: 'tonic', chance: 0.55 },
    { item: 'draught', chance: 0.45 },
  ] },
  vaults: { entries: [
    { item: 'shard', chance: 1 },
    { item: 'tideglassPendant', chance: 0.35 },
  ] },
} satisfies Record<string, LootTable>
