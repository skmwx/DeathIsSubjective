import { items } from '../content/items'
import { spells } from '../content/spells'
import { defenses, maxHealth, maxMana, xpToNext } from '../game/rules'
import { canManage, isEquipped, knowsSpell } from '../game/state'
import { attributes, equipmentSlots, type Attribute, type GameState, type Item, type ItemType, type Slot, type Spell } from '../game/types'
import { bar, button, icon, pageTitle, type Icon } from './common'

export type HeroPage = 'equipment' | 'inventory' | 'spells'

const attributeIcons: Record<Attribute, Icon> = {
  Strength: 'sword', Toughness: 'shield', Dexterity: 'lightning', Perception: 'eye',
  Intelligence: 'book', Devotion: 'sun', Charisma: 'person',
}

const itemIcons: Record<ItemType, Icon> = {
  weapon: 'sword', shield: 'shield', head: 'helm', chest: 'armor', feet: 'boots',
  ring: 'ring', necklace: 'ring', usable: 'flask', loot: 'spark',
}

const slotLabels: Record<Slot, string> = {
  weapon: 'Weapon', shield: 'Shield', head: 'Head', chest: 'Chest', feet: 'Feet',
  ring1: 'Ring 1', ring2: 'Ring 2', necklace: 'Necklace',
  usable1: 'Usable 1', usable2: 'Usable 2', usable3: 'Usable 3', usable4: 'Usable 4',
}

const pages = [
  { id: 'equipment', label: 'Equipment', symbol: 'shield' },
  { id: 'inventory', label: 'Inventory', symbol: 'bag' },
  { id: 'spells', label: 'Spells', symbol: 'spark' },
] as const

export function heroSidebar(state: GameState, view: string) {
  const { hero } = state
  const derived = defenses(hero)
  const stats = attributes.map(attribute => `<div class="stat">
    <dt>${icon(attributeIcons[attribute])}${attribute}</dt>
    <dd>${hero.stats[attribute]}${hero.points && canManage(state) ? `<button class="train" data-action="train"
      data-id="${attribute}" aria-label="Increase ${attribute}">${icon('plus')}</button>` : ''}</dd>
  </div>`).join('')
  const navigation = pages.map(({ id, label, symbol }) => `<button data-action="open" data-id="${id}"
      ${view === id ? 'aria-current="page"' : ''}>
    ${icon(symbol)}<span>${label}</span>${icon('chevron')}
  </button>`).join('')
  return `<aside class="sidebar panel" aria-label="Hero">
    <div class="hero-sheet">
      <div class="hero-identity">
        <div class="portrait">${icon('helm')}</div>
        <div><h2>The Wanderer</h2><p>Level ${hero.level}</p></div>
      </div>
      <div class="vitals">
        ${bar('Health', hero.health, maxHealth(hero), 'health', 'heart')}
        ${bar('Mana', hero.mana, maxMana(hero), 'mana', 'drop')}
        ${bar('Experience', hero.xp, xpToNext(hero.level), 'experience', 'spark')}
      </div>
      <div class="gold-line"><span>${icon('coin')} Gold</span><strong>${hero.gold}</strong></div>
    </div>
      <div class="stat-sheet">
        <h3 class="eyebrow">Attributes ${hero.points ? `<span>${hero.points} to spend</span>` : ''}</h3>
        <dl class="stats">${stats}</dl>
        <div class="derived">
          <div title="Defense reduces physical hit chance"><strong>${derived.defense}</strong><span>Defense</span></div>
          <div title="Protection absorbs physical damage"><strong>${derived.protection}</strong><span>Protection</span></div>
          <div title="Magic resistance reduces magical damage taken"><strong>${derived.resistance}%</strong><span>Magic res.</span></div>
        </div>
      </div>
      <nav class="hero-nav" aria-label="Hero menu">${navigation}</nav>
  </aside>`
}

function itemDetails(item: Item) {
  const details = [
    item.damage ? `${item.damage} damage` : '',
    item.twoHanded ? 'Two-handed' : '',
    item.toHit ? `+${item.toHit * 10}% hit chance` : '',
    item.defense ? `+${item.defense} defense` : '',
    item.protection ? `+${item.protection} protection` : '',
    item.resistance ? `+${item.resistance}% magic resistance` : '',
  ]
  return details.filter(Boolean).join(' · ')
}

export function itemRow(id: string, controls: string, count?: number) {
  const item = items[id]
  const details = itemDetails(item)
  return `<div class="item-row">
    <div class="tile-icon">${icon(itemIcons[item.type])}</div>
    <div class="item-copy">
      <h3>${item.name}${count && count > 1 ? ` <span>×${count}</span>` : ''}</h3>
      <p>${item.description}</p>${details ? `<span class="item-detail">${details}</span>` : ''}
    </div>
    <div class="row-controls">${controls}</div>
  </div>`
}

export function equipmentView(state: GameState) {
  const { hero } = state
  const locked = !canManage(state)
  const slots = equipmentSlots.map(slot => {
    const id = hero.equipment[slot]
    return `<div class="equipment-slot">
      <div class="slot-head"><span class="eyebrow">${slotLabels[slot]}</span>
      ${id ? button('unequip', 'Unequip', { id: slot, disabled: locked, style: 'small' }) : ''}</div>
      <strong>${id ? items[id].name : 'Empty'}</strong>
      ${id && itemDetails(items[id]) ? `<span class="item-detail">${itemDetails(items[id])}</span>` : ''}
    </div>`
  }).join('')
  return `<section class="subpage panel">
    ${pageTitle('Equipment', 'Manage what you carry into battle.', 'shield')}
    ${locked ? '<p class="panel-note">Equipment is locked during combat.</p>' : ''}
    <div class="slots">${slots}</div>
    ${button('open', 'Open inventory', { id: 'inventory', symbol: 'bag' })}
  </section>`
}

export function inventoryView(state: GameState) {
  const { hero } = state
  const locked = !canManage(state)
  const rows = Object.entries(hero.inventory).map(([id, count]) => {
    const item = items[id]
    const equipped = isEquipped(hero, id)
    const canUse = (item.restore?.health && hero.health < maxHealth(hero)) || (item.restore?.mana && hero.mana < maxMana(hero))
    const action = item.type === 'loot' ? '<span class="quest-status">Trade loot</span>'
      : equipped ? '<span class="quest-status positive">Equipped</span>' : button('equip', 'Equip', { id, disabled: locked })
    return itemRow(id, `${action}${item.restore ? button('use', 'Use', { id, disabled: locked || !canUse }) : ''}`, count)
  }).join('')
  return `<section class="subpage panel">
    ${pageTitle('Inventory', 'Equip gear, use supplies, and inspect your loot.', 'bag')}
    <div class="rows">${rows || '<p class="empty">Your pack is empty.</p>'}</div>
  </section>`
}

export function spellRow(spell: Spell, controls: string) {
  return `<div class="item-row"><div class="tile-icon">${icon('spark')}</div>
    <div class="item-copy"><h3>${spell.name}</h3><p>${spell.description}</p>
      <span class="item-detail">${spell.cost} mana ${spell.damage ? `· ${spell.damage} base damage` : ''}</span></div>
    <div class="row-controls">${controls}</div></div>`
}

export function spellsView(state: GameState) {
  const { hero } = state
  const locked = !canManage(state)
  const slots = hero.spells.map((id, index) => `<div class="equipment-slot">
    <div class="slot-head"><span class="eyebrow">Spell ${index + 1}</span>
    ${id ? button('forget', 'Unattune', { id: index, style: 'small', disabled: locked }) : ''}</div>
    <strong>${id ? spells[id].name : 'Empty'}</strong></div>`).join('')
  const known = Object.entries(spells).filter(([id]) => knowsSpell(hero, id)).map(([id, spell]) => {
    const attuned = hero.spells.includes(id)
    const available = hero.level >= spell.level
    const action = attuned ? '<span class="quest-status positive">Attuned</span>'
      : available ? button('attune', 'Attune', { id, disabled: locked || !hero.spells.includes(null) })
      : `<span class="quest-status">Level ${spell.level}</span>`
    return spellRow(spell, action)
  }).join('')
  return `<section class="subpage panel">
    ${pageTitle('Spells', 'Attune up to three spells for combat.', 'spark')}
    <div class="slots">${slots}</div>
    <div class="rows">${known}</div>
  </section>`
}
