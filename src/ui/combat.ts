import { items } from '../content/items'
import { locations } from '../content/locations'
import { opponents } from '../content/opponents'
import { spells } from '../content/spells'
import { equippedWeapon, highestEnemyLevel, spellHealing } from '../game/combat'
import { attackDetails, escapeChance, maxHealth, maxMana, opponentAtDepth, tuning } from '../game/rules'
import type { Encounter, GameState } from '../game/types'
import { artwork, bar, button, escapeText, icon } from './common'

const outcomes = { won: 'Victory', lost: 'Defeat', escaped: 'Escaped' }

export function combatView(state: GameState, encounter: Encounter, target: number) {
  const place = locations[state.location]
  const { outcome } = encounter
  const fighting = outcome === 'fighting'
  const enemies = encounter.enemies.map((enemy, index) => {
    const opponent = opponentAtDepth(opponents[enemy.id], state.depth)
    return `<div class="enemy ${target === index && fighting ? 'targeted' : ''} ${!enemy.health ? 'fallen' : ''}">
      <div class="enemy-symbol">${icon(enemy.health ? 'skull' : 'check')}</div>
      <h2>${opponent.name}</h2><p>Level ${opponent.level}${enemy.guarding && enemy.health ? ' · Guarding' : ''}</p>
      ${bar('Health', enemy.health, opponent.health, 'health', 'heart')}
      ${fighting ? `<button class="button small" data-action="target" data-id="${index}" aria-label="Target ${opponent.name}" aria-pressed="${target === index}"
        ${!enemy.health ? 'disabled' : ''}>${!enemy.health ? 'Defeated' : target === index ? 'Targeted' : 'Target'}</button>` : ''}
    </div>`
  }).join('')
  const log = encounter.log.map(entry => `<li>${escapeText(entry)}</li>`).join('')
  return `<section class="subpage battle panel">
    <div class="battle-heading" style="--art:url('${artwork(place.art)}')">
      <div class="eyebrow">${icon('pin')}${place.name} · Depth ${state.depth}</div>
      <h1 tabindex="-1">${fighting ? 'Encounter' : outcomes[outcome]}</h1>
      ${fighting ? `<span class="scene-tag">Turn ${encounter.turn}</span>` : ''}
    </div>
    <div class="enemies">${enemies}</div>
    ${fighting ? actionPanel(state, encounter, target) : `<div class="battle-result">
      ${outcome === 'lost' ? `<p>Awaken in Greyhollow with health and mana restored. You leave ${Math.floor(state.hero.gold * tuning.defeatGoldLoss)} gold behind.</p>` : ''}
      ${button('leave', outcome === 'won' ? 'Continue exploring' : 'Return to Greyhollow', { style: 'primary', symbol: 'arrow' })}
    </div>`}
    <div class="combat-log">
      <h2>${icon('book')} Combat Log</h2>
      <ol aria-label="Combat history" tabindex="0">${log}</ol>
    </div>
  </section>`
}

function actionPanel(state: GameState, encounter: Encounter, target: number) {
  const { hero } = state
  const enemy = encounter.enemies[target]
  const opponent = opponentAtDepth(opponents[enemy.id], state.depth)
  const weapon = equippedWeapon(hero)
  const strike = attackDetails(hero, opponent, 'physical', weapon.damage ?? 3, weapon.toHit ?? 0, enemy.guarding)
  const spellsReady = hero.spells.flatMap(id => {
    if (!id) return []
    const spell = spells[id]
    const detail = spell.healing ? `Heals up to ${spellHealing(hero, spell.healing)}` : `${Math.round(attackDetails(hero, opponent, 'magical', spell.damage ?? 0, 0, enemy.guarding).chance * 100)}% hit`
    return [button('cast', `<strong>${spell.name}</strong><small>${spell.cost} mana · ${detail}</small>`, {
      id, symbol: 'spark', disabled: hero.mana < spell.cost || (!!spell.healing && hero.health === maxHealth(hero)),
    })]
  })
  const supplies = Object.entries(hero.equipment).flatMap(([slot, id]) => {
    if (!slot.startsWith('usable')) return []
    const item = items[id]
    const usable = (item.restore?.health && hero.health < maxHealth(hero)) || (item.restore?.mana && hero.mana < maxMana(hero))
    return [button('combat-item', `<strong>${item.name}</strong><small>${hero.inventory[id]} left · ${item.restore?.health ? 'Health' : 'Mana'}</small>`, {
      id, symbol: 'flask', disabled: !usable,
    })]
  })
  return `<section class="battle-actions"><h2>Choose an action</h2>
    <div class="action-grid">
      ${button('attack', `<strong>Attack</strong><small>${weapon.name} · ${Math.round(strike.chance * 100)}% hit</small>`, { symbol: 'sword', style: 'primary' })}
      ${spellsReady.join('')}${supplies.join('')}
      ${button('guard', `<strong>Defend</strong><small>Halve damage · +${tuning.guardMana} mana</small>`, { symbol: 'shield' })}
      ${button('escape', `<strong>Escape</strong><small>${Math.round(escapeChance(hero, highestEnemyLevel(encounter, state.depth)) * 100)}% chance</small>`, { symbol: 'exit' })}
    </div>
  </section>`
}
