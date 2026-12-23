import { items } from '../content/items'
import { locations } from '../content/locations'
import { opponents } from '../content/opponents'
import { bossRanks } from '../content/quests'
import { spells } from '../content/spells'
import { recordQuestEvent } from './quest-objectives'
import { attackDetails, bossOpponent, depthRewardMultiplier, enemyHitChance, escapeChance, incomingDamage, maxHealth, maxMana, opponentAtDepth, tuning } from './rules'
import { awardLoot, gainXp, restoreWithItem } from './state'
import type { DamageType, Encounter, EncounterEnemy, GameState, Hero } from './types'

export type CombatAction =
  | { kind: 'attack'; target: number }
  | { kind: 'spell'; id: string; target: number }
  | { kind: 'item'; id: string }
  | { kind: 'guard' }
  | { kind: 'escape' }

export function startEncounter(state: GameState) {
  const mobList = locations[state.location]?.mobList
  if (state.encounter || !mobList?.length) return false
  const wins = state.victories[state.location] ?? 0
  const party = mobList[wins % mobList.length].slice(0, tuning.maxOpponents)
  beginEncounter(state, party.map(id => ({ id })))
  return true
}

export function startBossEncounter(state: GameState, questId: string, id: string, bossRank: string) {
  if (state.encounter) return false
  beginEncounter(state, [{ id, bossRank }], questId)
  return true
}

function beginEncounter(state: GameState, party: Pick<EncounterEnemy, 'id' | 'bossRank'>[], questId?: string) {
  const enemies = party.map(enemy => ({ ...enemy, health: encounterOpponent(enemy, state.depth).health, guarding: false }))
  const names = enemies.map(enemy => encounterOpponent(enemy, state.depth).name).join(', ')
  state.encounter = { enemies, questId, turn: 1, log: [`You encounter ${names}.`], outcome: 'fighting' }
}

export function encounterOpponent({ id, bossRank }: Pick<EncounterEnemy, 'id' | 'bossRank'>, depth: number) {
  const opponent = opponentAtDepth(opponents[id], depth)
  return bossRank ? bossOpponent(opponent, bossRanks[bossRank]) : opponent
}

export function equippedWeapon(hero: Hero) {
  return hero.equipment.weapon ? items[hero.equipment.weapon] : { name: 'Unarmed', damage: 3, toHit: 0 }
}

export function highestEnemyLevel(encounter: Encounter, depth: number) {
  return Math.max(...encounter.enemies.filter(enemy => enemy.health > 0).map(enemy => encounterOpponent(enemy, depth).level))
}

export function spellHealing(hero: Hero, base: number) {
  return base + hero.stats.Devotion
}

function strike(encounter: Encounter, hero: Hero, enemy: EncounterEnemy, depth: number, name: string, type: DamageType, power: number, bonus = 0) {
  const opponent = encounterOpponent(enemy, depth)
  const { chance, damage } = attackDetails(hero, opponent, type, power, bonus, enemy.guarding)
  if (Math.random() >= chance) {
    encounter.log.push(`${name} misses ${opponent.name}.`)
    return
  }
  const dealt = Math.min(damage, enemy.health)
  enemy.health -= dealt
  encounter.log.push(`${name} hits ${opponent.name} for ${dealt} damage.`)
  if (enemy.health === 0) encounter.log.push(`${opponent.name} falls.`)
}

function heroTurn(hero: Hero, encounter: Encounter, depth: number, action: CombatAction) {
  switch (action.kind) {
    case 'attack': {
      const enemy = encounter.enemies[action.target]
      if (!enemy?.health) return false
      const weapon = equippedWeapon(hero)
      strike(encounter, hero, enemy, depth, weapon.name, 'physical', weapon.damage ?? 3, weapon.toHit)
      return true
    }
    case 'spell': {
      const spell = spells[action.id]
      const enemy = encounter.enemies[action.target]
      if (!spell || !hero.spells.includes(action.id) || hero.mana < spell.cost) return false
      if (spell.damage && !enemy?.health) return false
      if (spell.healing && hero.health === maxHealth(hero)) return false
      hero.mana -= spell.cost
      if (spell.damage) strike(encounter, hero, enemy, depth, spell.name, 'magical', spell.damage)
      if (spell.healing) {
        const healing = Math.min(maxHealth(hero) - hero.health, spellHealing(hero, spell.healing))
        hero.health += healing
        encounter.log.push(`${spell.name} restores ${healing} health.`)
      }
      return true
    }
    case 'item': {
      const equipped = Object.entries(hero.equipment).some(([slot, id]) => slot.startsWith('usable') && id === action.id)
      const message = equipped && restoreWithItem(hero, action.id)
      if (!message) return false
      encounter.log.push(message)
      return true
    }
    case 'guard': {
      const restored = Math.min(maxMana(hero) - hero.mana, tuning.guardMana)
      hero.mana += restored
      encounter.log.push(`You brace against incoming attacks.${restored ? ` Recovered ${restored} mana.` : ''}`)
      return true
    }
    case 'escape':
      if (Math.random() < escapeChance(hero, highestEnemyLevel(encounter, depth))) {
        encounter.outcome = 'escaped'
        encounter.log.push('You slip away and make for Greyhollow.')
      } else {
        encounter.log.push('Your opponents block your escape.')
      }
      return true
  }
}

function enemyTurn(hero: Hero, encounter: Encounter, depth: number, guarding: boolean) {
  for (const enemy of encounter.enemies) {
    if (!enemy.health) continue
    const opponent = encounterOpponent(enemy, depth)
    enemy.guarding = Math.random() < (opponent.guardChance ?? 0)
    if (enemy.guarding) {
      encounter.log.push(`${opponent.name} takes a defensive stance.`)
      continue
    }
    const attack = opponent.attacks[Math.floor(Math.random() * opponent.attacks.length)]
    if (Math.random() >= enemyHitChance(hero, opponent, attack)) {
      encounter.log.push(`${opponent.name} misses with ${attack.name}.`)
      continue
    }
    const damage = Math.min(hero.health, incomingDamage(hero, opponent, attack, guarding))
    hero.health -= damage
    encounter.log.push(`${opponent.name} uses ${attack.name} for ${damage} damage.`)
    if (!hero.health) {
      encounter.outcome = 'lost'
      encounter.log.push('You fall. The lanterns of Greyhollow flicker in the distance.')
      break
    }
  }
}

function rewardVictory(state: GameState, encounter: Encounter) {
  encounter.outcome = 'won'
  state.victories[state.location] = (state.victories[state.location] ?? 0) + 1
  let gold = 0
  let xp = 0
  for (const enemy of encounter.enemies) {
    const opponent = encounterOpponent(enemy, state.depth)
    gold += opponent.gold
    xp += opponent.xp
  }
  const multiplier = depthRewardMultiplier(state.depth)
  gold = Math.round(gold * multiplier)
  xp = Math.round(xp * multiplier)
  state.hero.gold += gold
  encounter.log.push(`Victory! Earned ${gold} gold and ${xp} XP.`)
  const loot = awardLoot(state.hero, locations[state.location].lootTable)
  if (loot.length) encounter.log.push(`Loot: ${loot.join(', ')}.`)
  const level = gainXp(state.hero, xp)
  if (level) encounter.log.push(level)
  encounter.log.push(...recordQuestEvent(state, {
    kind: 'victory', location: state.location, questId: encounter.questId,
    enemies: encounter.enemies.map(enemy => ({ id: enemy.id, level: encounterOpponent(enemy, state.depth).level })),
  }))
}

export function takeTurn(state: GameState, action: CombatAction) {
  const encounter = state.encounter
  if (encounter?.outcome !== 'fighting' || !heroTurn(state.hero, encounter, state.depth, action)) return false
  if (encounter.outcome === 'fighting') {
    if (encounter.enemies.every(enemy => !enemy.health)) {
      rewardVictory(state, encounter)
    } else {
      enemyTurn(state.hero, encounter, state.depth, action.kind === 'guard')
      if (encounter.outcome === 'fighting') encounter.turn++
    }
  }
  return true
}
