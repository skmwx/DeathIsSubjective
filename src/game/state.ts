import { items } from '../content/items'
import { home, locations } from '../content/locations'
import { startingQuests } from '../content/quests'
import { spells } from '../content/spells'
import { initialProgress, recordQuestEvent } from './quest-objectives'
import { itemPrice, maxHealth, maxMana, tuning, xpToNext } from './rules'
import { type Attribute, type GameState, type Hero, type LootTable, type QuestRecord, type Slot, equipmentSlots } from './types'

export function newGame(): GameState {
  const hero: Hero = {
    level: 1, xp: 0, gold: tuning.initialGold, health: 0, mana: 0, points: 0,
    stats: { Strength: 3, Toughness: 3, Dexterity: 4, Perception: 3, Intelligence: 3, Devotion: 2, Charisma: 2 },
    inventory: { rustedSword: 1, wornCoat: 1, tonic: 2, draught: 1 },
    equipment: { weapon: 'rustedSword', chest: 'wornCoat', usable1: 'tonic', usable2: 'draught' },
    spells: ['spark', 'mend', null],
    learnedSpells: [],
  }
  restoreHero(hero)
  return {
    hero, location: home.id, exploredLocations: [home.id], depth: tuning.entryDepth,
    victories: {}, quests: newQuestLog(), tavernQuests: null, questsGenerated: 0, factions: {}, encounter: null,
  }
}

export function newQuestLog(): Record<string, QuestRecord> {
  return Object.fromEntries(Object.entries(startingQuests).map(([id, quest]) =>
    [id, { quest, progress: initialProgress(quest.objective, home.id), claimed: false }]))
}

function restoreHero(hero: Hero) {
  hero.health = maxHealth(hero)
  hero.mana = maxMana(hero)
}

export function gainXp(hero: Hero, amount: number) {
  const previousLevel = hero.level
  hero.xp += amount
  while (hero.xp >= xpToNext(hero.level)) {
    hero.xp -= xpToNext(hero.level)
    hero.level++
    hero.points += tuning.pointsPerLevel
  }
  if (hero.level > previousLevel) {
    restoreHero(hero)
    return `You reached level ${hero.level}. Health and mana restored. Spend attribute points in your hero panel.`
  }
}

export function canManage(state: GameState) {
  return state.encounter?.outcome !== 'fighting' && state.encounter?.outcome !== 'lost'
}

export function train(state: GameState, attribute: Attribute) {
  const { hero } = state
  if (!canManage(state) || hero.points < 1) return
  const health = maxHealth(hero)
  const mana = maxMana(hero)
  hero.stats[attribute]++
  hero.points--
  hero.health += maxHealth(hero) - health
  hero.mana += maxMana(hero) - mana
  return `${attribute} increased to ${hero.stats[attribute]}.`
}

export function travelRoutes(state: GameState) {
  return state.encounter || state.depth > tuning.entryDepth ? [] : locations[state.location].routes
}

// Travel and depth changes return any quest updates, or nothing if the move is not possible.
export function travel(state: GameState, id: string) {
  if (!travelRoutes(state).includes(id)) return
  return enterLocation(state, id)
}

function arrive(state: GameState) {
  return recordQuestEvent(state, { kind: 'arrival', location: state.location, depth: state.depth })
}

function enterLocation(state: GameState, id: string) {
  state.tavernQuests = null
  state.location = id
  state.depth = tuning.entryDepth
  if (!state.exploredLocations.includes(id)) state.exploredLocations.push(id)
  return arrive(state)
}

export function changeDepth(state: GameState, step: 1 | -1) {
  const depth = state.depth + step
  if (state.encounter || depth < tuning.entryDepth || depth > locations[state.location].maxDepth) return
  state.depth = depth
  return arrive(state)
}

export function rest(state: GameState) {
  const settlement = locations[state.location].settlement
  if (!settlement || state.encounter) return
  restoreHero(state.hero)
  return `${settlement.restMessage} Health and mana restored.`
}

export function carried(hero: Hero, id: string) {
  return hero.inventory[id] ?? 0
}

export function isEquipped(hero: Hero, id: string) {
  return Object.values(hero.equipment).includes(id)
}

function addItem(hero: Hero, id: string) {
  hero.inventory[id] = carried(hero, id) + 1
}

export function awardLoot(hero: Hero, table: LootTable, multiplier = 1) {
  const loot: string[] = []
  for (const { item, chance } of table.entries) {
    const adjustedChance = chance * multiplier
    if (adjustedChance < 1 && Math.random() >= adjustedChance) continue
    addItem(hero, item)
    loot.push(items[item].name)
  }
  return loot
}

function removeItem(hero: Hero, id: string) {
  if (hero.inventory[id] > 1) {
    hero.inventory[id]--
    return
  }
  delete hero.inventory[id]
  for (const slot of equipmentSlots) {
    if (hero.equipment[slot] === id) delete hero.equipment[slot]
  }
}

export function availableShop(state: GameState) {
  if (!state.encounter) return locations[state.location].settlement?.shop
}

export function canBuy(state: GameState, id: string) {
  const { hero } = state
  return !!availableShop(state)?.stock.includes(id) && hero.gold >= itemPrice(hero, id, false)
    && (items[id].type === 'usable' || !carried(hero, id))
}

export function trade(state: GameState, id: string, sale: boolean) {
  if (!availableShop(state) || !Object.hasOwn(items, id)) return
  const { hero } = state
  const price = itemPrice(hero, id, sale)
  if (sale) {
    if (carried(hero, id) <= Number(isEquipped(hero, id))) return
    removeItem(hero, id)
    hero.gold += price
    return `Sold ${items[id].name} for ${price} gold.`
  }
  if (!canBuy(state, id)) return
  hero.gold -= price
  addItem(hero, id)
  return `Bought ${items[id].name} for ${price} gold.`
}

export function equip(state: GameState, id: string) {
  const { hero } = state
  if (!canManage(state) || !carried(hero, id) || isEquipped(hero, id)) return
  const item = items[id]
  if (item.type === 'loot') return
  if (item.type === 'shield' && hero.equipment.weapon && items[hero.equipment.weapon].twoHanded) {
    return 'Unequip your two-handed weapon before equipping a shield.'
  }
  const options = equipmentSlots.filter(slot => slot === item.type || slot.replace(/\d$/, '') === item.type)
  const slot = options.find(option => !hero.equipment[option]) ?? options[0]
  const replaced = hero.equipment[slot]
  hero.equipment[slot] = id
  const blockedShield = item.twoHanded && hero.equipment.shield
  if (blockedShield) delete hero.equipment.shield
  return `Equipped ${item.name}.${replaced ? ` Removed ${items[replaced].name}.` : ''}${blockedShield ? ` Removed ${items[blockedShield].name}.` : ''}`
}

export function unequip(state: GameState, slot: Slot) {
  const id = state.hero.equipment[slot]
  if (!canManage(state) || !id) return
  delete state.hero.equipment[slot]
  return `Unequipped ${items[id].name}.`
}

export function restoreWithItem(hero: Hero, id: string) {
  if (!carried(hero, id)) return
  const item = items[id]
  if (!item.restore) return
  const health = Math.min(maxHealth(hero) - hero.health, item.restore.health ?? 0)
  const mana = Math.min(maxMana(hero) - hero.mana, item.restore.mana ?? 0)
  if (!health && !mana) return
  hero.health += health
  hero.mana += mana
  removeItem(hero, id)
  const restored = [health ? `${health} health` : '', mana ? `${mana} mana` : ''].filter(Boolean).join(' and ')
  return `Used ${item.name}. Restored ${restored}.`
}

export function knowsSpell(hero: Hero, id: string) {
  return Object.hasOwn(spells, id) && (!spells[id].training || hero.learnedSpells.includes(id))
}

export function attune(state: GameState, id: string) {
  const { hero } = state
  if (!canManage(state) || !knowsSpell(hero, id) || hero.level < spells[id].level || hero.spells.includes(id)) return
  const slot = hero.spells.indexOf(null)
  if (slot < 0) return 'Clear a spell slot before attuning another spell.'
  hero.spells[slot] = id
  return `Attuned ${spells[id].name}.`
}

export function forget(state: GameState, slot: number) {
  const id = state.hero.spells[slot]
  if (!canManage(state) || !id) return
  state.hero.spells[slot] = null
  return `Unattuned ${spells[id].name}.`
}

export function leaveEncounter(state: GameState) {
  if (!state.encounter || state.encounter.outcome === 'fighting') return
  if (state.encounter.outcome === 'lost') {
    state.hero.gold -= Math.floor(state.hero.gold * tuning.defeatGoldLoss)
    restoreHero(state.hero)
  }
  if (state.encounter.outcome !== 'won') enterLocation(state, home.id)
  state.encounter = null
}
