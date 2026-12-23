import { items } from '../content/items'
import { home, locations, quest } from '../content/locations'
import { explorationChances, itemPrice, levelAtDepth, tuning } from '../game/rules'
import { availableShop, canBuy, carried, isEquipped, questStatus, travelRoutes } from '../game/state'
import type { GameState } from '../game/types'
import { artwork, button, icon, pageTitle } from './common'
import { factionEntrances, factionJournal } from './factions'
import { itemRow } from './hero'

function routesView(state: GameState, heading: string) {
  const routes = travelRoutes(state)
  if (!routes.length) return ''
  const destinations = routes.map(id => {
    const place = locations[id]
    const cleared = !!state.victories[id]
    const safe = !!place.settlement
    const label = safe ? 'Safe Haven' : cleared ? 'Cleared' : `Level ${place.level}`
    const symbol = safe ? 'shield' : cleared ? 'check' : 'skull'
    const levelStyle = safe ? '' : ` level-${place.level}`
    return `<button class="destination panel" data-action="travel" data-id="${id}">
      <div class="destination-art" style="--art:url('${artwork(place.art)}')">
        <span class="level-tag${levelStyle}">${icon(symbol)}${label}</span>
      </div>
      <div class="destination-copy">
        <div class="destination-title"><h3>${place.name}</h3>${icon('arrow')}</div>
        <p>${place.description}</p>
      </div>
    </button>`
  }).join('')
  return `<section class="exploration" aria-labelledby="destinations-heading">
    <div class="section-title"><h2 id="destinations-heading">${icon('compass')}${heading}</h2></div>
    <div class="destinations">${destinations}</div>
  </section>`
}

export function worldView(state: GameState) {
  const place = locations[state.location]
  const { settlement } = place
  if (!settlement) return locationView(state)
  const atHome = state.location === home.id
  return `<section class="scene panel" style="--art:url('${artwork(place.art)}')">
    <span class="scene-tag">${icon('shield')} Safe Haven</span>
    <div class="scene-copy">
      <div class="eyebrow">${icon('pin')}${atHome ? home.region : place.terrain}</div>
      <h1 tabindex="-1">${place.name}</h1>
      <p>${place.description}</p>
      <div class="actions">
        ${button('open', 'Visit the shop', { id: 'shop', symbol: 'shop', style: 'primary' })}
        ${button('rest', settlement.restLabel, { symbol: 'fire', style: 'translucent' })}
        ${factionEntrances(state)}
      </div>
    </div>
  </section>
  ${routesView(state, 'Beyond the Walls')}
  ${atHome ? questBanner(state) : ''}`
}

function questBanner(state: GameState) {
  const status = questStatus(state)
  return `<button class="quest-banner panel" data-action="open" data-id="journal">
    <span class="tile-icon">${icon('book')}</span>
    <span class="quest-caption"><span class="eyebrow">Quest Journal</span><strong>${quest.name}</strong></span>
    <span class="quest-status ${status !== 'In progress' ? 'positive' : ''}">${status}</span>
    ${icon('chevron')}
  </button>`
}

function locationView(state: GameState) {
  const { depth } = state
  const place = locations[state.location]
  const wins = state.victories[state.location] ?? 0
  const chances = explorationChances(depth)
  const atEntrance = depth === tuning.entryDepth
  return `<section class="scene outing panel" style="--art:url('${artwork(place.art)}')">
    <span class="scene-tag">${icon('skull')} Recommended level ${levelAtDepth(place.level ?? tuning.entryDepth, depth)}</span>
    <div class="scene-copy">
      <div class="eyebrow">${icon('pin')}${place.terrain} · Depth ${depth} of ${place.maxDepth}</div>
      <h1 tabindex="-1">${place.name}</h1>
      <p>${place.description}</p>
      <div class="actions location-actions">
        ${button('fight', 'Fight', { symbol: 'sword', style: 'primary' })}
        ${button('explore', `<strong>Explore</strong><small>${Math.round(chances.treasure * 100)}% treasure · ${Math.round(chances.encounter * 100)}% encounter</small>`, { symbol: 'compass', style: 'translucent' })}
        ${button('descend', 'Go deeper', { symbol: 'arrow', style: 'translucent', disabled: depth >= place.maxDepth })}
        ${atEntrance ? '' : button('ascend', `Return to depth ${depth - 1}`, { symbol: 'back', style: 'translucent' })}
        ${factionEntrances(state)}
      </div>
      ${atEntrance ? '' : `<p class="travel-note">Travel to nearby locations from depth ${tuning.entryDepth}.</p>`}
    </div>
  </section>
  ${wins ? `<p class="panel-note">${icon('check')}${wins} ${wins === 1 ? 'encounter' : 'encounters'} won here.</p>` : ''}
  ${routesView(state, 'Nearby Locations')}`
}

export function shopView(state: GameState, sale: boolean) {
  const shop = availableShop(state)!
  const { hero } = state
  const stock = sale ? Object.keys(hero.inventory) : shop.stock
  const rows = stock.map(id => {
    const owned = carried(hero, id)
    const price = itemPrice(hero, id, sale)
    const equipped = sale && owned <= Number(isEquipped(hero, id))
    const alreadyOwned = !sale && owned > 0 && items[id].type !== 'usable'
    const label = equipped ? 'Equipped' : alreadyOwned ? 'Owned' : sale ? 'Sell' : 'Buy'
    return itemRow(id, `<span class="price">${icon('coin')}${price} g</span>
      ${button(sale ? 'sell' : 'buy', label, { id, disabled: sale ? equipped : !canBuy(state, id) })}`, sale ? owned : undefined)
  }).join('')
  return `<section class="subpage panel">
    ${button('open', `Back to ${locations[state.location].name}`, { id: 'world', symbol: 'back', style: 'link-button' })}
    ${pageTitle(shop.name, shop.description, 'shop')}
    <div class="section-toolbar">
      <div class="segmented" aria-label="Trade mode">
        <button data-action="trade-mode" data-id="buy" aria-pressed="${!sale}">Buy</button>
        <button data-action="trade-mode" data-id="sell" aria-pressed="${sale}">Sell</button>
      </div>
      <span class="price">${icon('coin')}${hero.gold} gold</span>
    </div>
    <div class="rows">${rows || '<p class="empty">Your pack is empty.</p>'}</div>
  </section>`
}

export function journalView(state: GameState) {
  const status = questStatus(state)
  const ready = status === 'Ready to report'
  const atHome = state.location === home.id && !state.encounter
  return `<section class="subpage panel">
    ${pageTitle('Quest Journal', 'Keep track of unfinished business in the Ashen Marches.', 'book')}
    <article class="quest-detail">
      <div class="eyebrow">${quest.giver}</div>
      <h2>${quest.name}</h2>
      <p>${quest.description}</p>
      <div class="quest-objectives">
        <p>${icon(state.victories[quest.destination] ? 'check' : 'sword')} Defeat the threat on Hollow Road</p>
        <p>${icon(state.questClaimed ? 'check' : 'pin')} Report to the Greyhollow watch</p>
      </div>
      <div class="actions"><span class="quest-status ${status !== 'In progress' ? 'positive' : ''}">${status}</span>
        <span class="price">${icon('coin')}${quest.gold} gold · ${quest.xp} XP</span></div>
      ${ready ? (atHome
        ? button('claim', 'Report to the watch', { symbol: 'check', style: 'primary' })
        : '<p>Return to Greyhollow to collect the reward.</p>') : ''}
    </article>
    ${factionJournal(state)}
  </section>`
}
