import { items } from '../content/items'
import type { Attack, BossRank, DamageType, Hero, Opponent, QuestAdjustment, QuestType } from './types'

export const tuning = {
  initialGold: 28,
  levelXp: 30,
  xpIncrease: 20,
  pointsPerLevel: 3,
  baseHealth: 30,
  healthPerLevel: 5,
  healthPerToughness: 4,
  baseMana: 10,
  manaPerLevel: 3,
  manaPerDevotion: 3,
  buyMultiplier: 1.15,
  sellMultiplier: 0.6,
  charismaRate: 0.025,
  maximumDiscount: 0.25,
  defeatGoldLoss: 0.2,
  entryDepth: 1,
  enemyHealthPerDepth: 0.15,
  enemyAttackPerDepth: 1,
  rewardPerDepth: 0.25,
  exploreEncounterChance: 0.25,
  exploreEncounterPerDepth: 0.08,
  exploreEncounterCap: 0.5,
  exploreTreasureChance: 0.35,
  exploreTreasurePerDepth: 0.03,
  exploreTreasureCap: 0.45,
  exploreTreasureGold: 4,
  exploreLootMultiplier: 0.3,
  escapeBase: 0.6,
  escapePerLevel: 0.12,
  guardDamageMultiplier: 0.5,
  guardMana: 2,
  enemyGuardEvasion: 0.12,
  hitFloor: 0.25,
  itemHitCap: 0.9,
  guaranteedHitRatio: 2,
  dexterityThreshold: 200,
  damageLevelFactor: 0.75,
  damageStatFactor: 0.05,
  maxMitigation: 0.75,
  maxOpponents: 3,
  searchFindChance: 0.45,
}

export const questTuning = {
  baseGold: 8,
  goldPerLevel: 6,
  baseXp: 6,
  xpPerLevel: 6,
  rewardPerAdjustment: 0.2,
  typeReward: { victories: 1, explore: 0.6, collect: 1.1, kill: 1.2, boss: 1.4, deliver: 0.9 } satisfies Record<QuestType, number>,
  baseCount: 4,
  countPerDifficulty: 1,
  // Quests that also grow in quantity gain levels more slowly.
  levelPerDifficulty: 1,
  countedLevelPerDifficulty: 0.5,
  baseTravel: 2,
  travelPerDifficulty: 1,
  // How much a step of unwanted travel counts against a site, compared to one level of mismatch.
  travelWeight: 0.25,
  // Sites scoring this close to the best match are all considered, for variety.
  matchTolerance: 0.3,
}

export function levelAtDepth(level: number, depth: number) {
  return level + depth - tuning.entryDepth
}

export function opponentAtDepth(opponent: Opponent, depth: number): Opponent {
  const extraDepth = depth - tuning.entryDepth
  if (!extraDepth) return opponent
  const attackBonus = extraDepth * tuning.enemyAttackPerDepth
  return {
    ...opponent,
    level: levelAtDepth(opponent.level, depth),
    health: Math.round(opponent.health * (1 + extraDepth * tuning.enemyHealthPerDepth)),
    physicalAttack: opponent.physicalAttack + attackBonus,
    magicalAttack: opponent.magicalAttack + attackBonus,
  }
}

export function bossOpponent(opponent: Opponent, rank: BossRank): Opponent {
  return {
    ...opponent,
    name: `${rank.name} ${opponent.name}`,
    level: opponent.level + rank.levelBonus,
    health: Math.round(opponent.health * rank.healthMultiplier),
    physicalAttack: opponent.physicalAttack + rank.attackBonus,
    magicalAttack: opponent.magicalAttack + rank.attackBonus,
    gold: Math.round(opponent.gold * rank.rewardMultiplier),
    xp: Math.round(opponent.xp * rank.rewardMultiplier),
  }
}

export function questReward(type: QuestType, level: number, adjustment: QuestAdjustment) {
  const multiplier = questTuning.typeReward[type] * (1 + adjustment * questTuning.rewardPerAdjustment)
  return {
    gold: Math.round((questTuning.baseGold + level * questTuning.goldPerLevel) * multiplier),
    xp: Math.round((questTuning.baseXp + level * questTuning.xpPerLevel) * multiplier),
  }
}

export function questCount(difficulty: QuestAdjustment) {
  return Math.max(1, questTuning.baseCount + difficulty * questTuning.countPerDifficulty)
}

export function questTargetLevel(level: number, difficulty: QuestAdjustment, counted: boolean) {
  return Math.max(1, level + difficulty * (counted ? questTuning.countedLevelPerDifficulty : questTuning.levelPerDifficulty))
}

export function questTargetTravel(difficulty: QuestAdjustment) {
  return Math.max(1, questTuning.baseTravel + difficulty * questTuning.travelPerDifficulty)
}

export function searchChances(depth: number) {
  return { encounter: explorationChances(depth).encounter, find: tuning.searchFindChance }
}

export function depthRewardMultiplier(depth: number) {
  return 1 + (depth - tuning.entryDepth) * tuning.rewardPerDepth
}

export function explorationChances(depth: number) {
  const extraDepth = depth - tuning.entryDepth
  return {
    encounter: Math.min(tuning.exploreEncounterCap, tuning.exploreEncounterChance + extraDepth * tuning.exploreEncounterPerDepth),
    treasure: Math.min(tuning.exploreTreasureCap, tuning.exploreTreasureChance + extraDepth * tuning.exploreTreasurePerDepth),
  }
}

export function xpToNext(level: number) {
  return tuning.levelXp + (level - 1) * tuning.xpIncrease
}

export function maxHealth(hero: Hero) {
  return tuning.baseHealth + (hero.level - 1) * tuning.healthPerLevel + hero.stats.Toughness * tuning.healthPerToughness
}

export function maxMana(hero: Hero) {
  return tuning.baseMana + (hero.level - 1) * tuning.manaPerLevel + hero.stats.Devotion * tuning.manaPerDevotion
}

export function defenses(hero: Hero) {
  const equipped = Object.values(hero.equipment).map(id => items[id])
  return {
    defense: equipped.reduce((total, item) => total + (item.defense ?? 0), 0),
    protection: equipped.reduce((total, item) => total + (item.protection ?? 0), 0),
    resistance: equipped.reduce((total, item) => total + (item.resistance ?? 0), 0),
  }
}

export function playerHitChance(level: number, enemyLevel: number, stat: number, itemBonus = 0) {
  const ratio = level / enemyLevel
  const base = 0.5 + 0.5 * stat / (stat + level)
  let chance = 1
  if (ratio < 1) {
    chance = tuning.hitFloor + (base - tuning.hitFloor) * ratio
  } else if (ratio < tuning.guaranteedHitRatio) {
    chance = base + (1 - base) * (ratio - 1)
  }
  return chance < tuning.itemHitCap ? Math.min(tuning.itemHitCap, chance + itemBonus / 10) : chance
}

export function playerDamage(level: number, enemyLevel: number, stat: number, baseDamage: number) {
  const levelScale = 1 + tuning.damageLevelFactor * (level - enemyLevel) / (level + enemyLevel)
  const effectiveStat = stat <= level ? stat : level + level * Math.log(stat / level)
  return baseDamage * levelScale * (1 + tuning.damageStatFactor * effectiveStat)
}

export function enemyPhysicalHitChance(hero: Hero, level: number) {
  const dexterity = hero.stats.Dexterity
  const threshold = tuning.dexterityThreshold
  const divisor = dexterity < threshold
    ? dexterity / threshold
    : (threshold + Math.sqrt(dexterity - threshold)) / threshold
  return Math.min(tuning.itemHitCap, level / hero.level) / divisor
}

export function enemyHitChance(hero: Hero, enemy: Opponent, attack: Attack) {
  if (attack.type === 'magical') {
    return Math.min(1, attack.chance * Math.sqrt(enemy.level / hero.level))
  }
  const evasion = Math.min(tuning.maxMitigation, defenses(hero).defense / 100)
  return Math.min(1, enemyPhysicalHitChance(hero, enemy.level)) * attack.chance * (1 - evasion)
}

export function incomingDamage(hero: Hero, enemy: Opponent, attack: Attack, guarding: boolean) {
  const { protection, resistance } = defenses(hero)
  const damage = attack.type === 'physical'
    ? attack.damage + enemy.physicalAttack - protection
    : (attack.damage + enemy.magicalAttack) * (1 - Math.min(tuning.maxMitigation, resistance / 100))
  return Math.max(1, Math.round(damage * (guarding ? tuning.guardDamageMultiplier : 1)))
}

export function attackDetails(hero: Hero, enemy: Opponent, type: DamageType, power: number, bonus: number, guarded: boolean) {
  const accuracyStat = type === 'physical' ? 'Dexterity' : 'Perception'
  const damageStat = type === 'physical' ? 'Strength' : 'Intelligence'
  const chance = playerHitChance(hero.level, enemy.level, hero.stats[accuracyStat], bonus)
  const evasion = enemy.defense / 100 + (guarded ? tuning.enemyGuardEvasion : 0)
  return {
    chance: chance === 1 ? chance : Math.max(tuning.hitFloor, chance - evasion),
    damage: Math.max(1, Math.round(playerDamage(hero.level, enemy.level, hero.stats[damageStat], power))),
  }
}

export function escapeChance(hero: Hero, enemyLevel: number) {
  return Math.min(0.9, Math.max(0.25, tuning.escapeBase + (hero.level - enemyLevel) * tuning.escapePerLevel))
}

export function itemPrice(hero: Hero, id: string, sale: boolean) {
  const adjustment = Math.min(tuning.maximumDiscount, hero.stats.Charisma * tuning.charismaRate)
  const multiplier = sale ? tuning.sellMultiplier * (1 + adjustment) : tuning.buyMultiplier * (1 - adjustment)
  return Math.max(1, Math.round(items[id].value * multiplier))
}
