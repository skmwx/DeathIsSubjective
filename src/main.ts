import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-500.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/cormorant-garamond/latin-700.css'
import './styles.css'
import { factions } from './content/factions'
import { home, locations } from './content/locations'
import { startEncounter, takeTurn, type CombatAction } from './game/combat'
import { explore } from './game/exploration'
import { acceptFactionQuest, buyFactionSpell, canVisitFaction, claimFactionQuest, joinFaction, promoteFaction } from './game/factions'
import { abandonQuest, acceptTavernQuest, claimQuest, findQuest, performQuestAction, visitTavern } from './game/quests'
import { loadGame, saveGame } from './game/save'
import { attune, availableShop, changeDepth, equip, forget, newGame, rest, trade, train, travel, unequip, canManage, restoreWithItem, leaveEncounter } from './game/state'
import { attributes, equipmentSlots } from './game/types'
import { combatView } from './ui/combat'
import { icon } from './ui/common'
import { factionView } from './ui/factions'
import { equipmentView, heroSidebar, inventoryView, spellsView } from './ui/hero'
import { mapView } from './ui/map'
import { journalView, tavernView } from './ui/quests'
import { shopView, worldView } from './ui/world'

const app = document.querySelector<HTMLDivElement>('#app')!
const pages = ['world', 'map', 'shop', 'journal', 'equipment', 'inventory', 'spells'] as const
type Page = typeof pages[number]

let state = loadGame()
let view: Page | 'faction' | 'tavern' = 'world'
let factionId = ''
let saved = saveGame(state)
let sale = false
let target = 0
let toastTimer: number | undefined

function openPage(id: string) {
  const page = pages.find(name => name === id)
  if (!page || (page === 'shop' && !availableShop(state))) return false
  view = page
  if (page === 'shop') sale = false
  return true
}

function content() {
  switch (view) {
    case 'world': {
      const { encounter } = state
      if (!encounter) return worldView(state)
      if (!encounter.enemies[target]?.health) target = encounter.enemies.findIndex(enemy => enemy.health > 0)
      return combatView(state, encounter, target)
    }
    case 'map': return mapView(state)
    case 'shop': return shopView(state, sale)
    case 'faction': return factionView(state, factionId)
    case 'tavern': return tavernView(state)
    case 'journal': return journalView(state)
    case 'equipment': return equipmentView(state)
    case 'inventory': return inventoryView(state)
    case 'spells': return spellsView(state)
  }
}

function render() {
  const world = state.encounter ? 'Battle' : 'World'
  const locationName = locations[state.location].name
  const pageName = view === 'faction' ? factions[factionId].name
    : { world: locationName, map: 'Map', journal: 'Journal', shop: 'Shop', tavern: 'Tavern', equipment: 'Equipment', inventory: 'Inventory', spells: 'Spells' }[view]
  app.innerHTML = `<header class="topbar"><div class="topbar-inner">
    <button class="brand" data-action="open" data-id="world" aria-label="Death Is Subjective — World">
      <span class="brand-mark">${icon('crest')}</span><span>Death Is Subjective</span>
    </button>
    <nav class="top-nav" aria-label="Game menu">
      <button data-action="open" data-id="world" ${view === 'world' ? 'aria-current="page"' : ''}>${icon(state.encounter ? 'sword' : 'compass')}${world}</button>
      <button data-action="open" data-id="map" ${view === 'map' ? 'aria-current="page"' : ''}>${icon('map')}Map</button>
      <button data-action="open" data-id="journal" ${view === 'journal' ? 'aria-current="page"' : ''}>${icon('book')}Journal</button>
    </nav>
    <div class="save-tools">
      <span class="save-status ${saved ? '' : 'warning'}"><span></span>${saved ? 'Autosave on' : 'Save unavailable'}</span>
      <button class="reset-button" data-action="reset" title="Start a new game" aria-label="Start a new game">${icon('reset')}</button>
    </div>
  </div></header>
  <div class="layout">
    ${heroSidebar(state, view)}
    <main class="main-panel" id="main">
      <div class="breadcrumb">${icon('compass')}<span>${home.region}</span>${icon('chevron')}<span>${pageName}</span></div>
      ${content()}
    </main>
  </div>`
  const log = app.querySelector('.combat-log ol')
  if (log) log.scrollTop = log.scrollHeight
}

const feedback = document.createElement('div')
feedback.className = 'toast'
feedback.setAttribute('aria-hidden', 'true')
const announcement = document.createElement('div')
announcement.className = 'sr-only'
announcement.setAttribute('role', 'status')
document.body.append(feedback, announcement)

function showNotice(message?: string) {
  window.clearTimeout(toastTimer)
  feedback.textContent = message ?? ''
  announcement.textContent = message ?? ''
  feedback.classList.toggle('visible', !!message)
  if (message) toastTimer = window.setTimeout(() => feedback.classList.remove('visible'), 6500)
}

function moveFocus(control: HTMLButtonElement, alignMain: boolean) {
  const main = app.querySelector('main')!
  const heading = main.querySelector('h1')
  const matching = Array.from(app.querySelectorAll<HTMLButtonElement>('button[data-action]')).find(button =>
    button.dataset.action === control.dataset.action && button.dataset.id === control.dataset.id && !button.disabled)
  const replacement = alignMain ? heading : matching ?? main.querySelector<HTMLButtonElement>('.primary:not(:disabled)') ?? heading
  replacement?.focus({ preventScroll: true })
  if (alignMain && (main.getBoundingClientRect().top < 0 || window.matchMedia('(max-width: 720px)').matches)) {
    main.scrollIntoView({ block: 'start' })
  }
}

function commit(control: HTMLButtonElement, options: { navigate?: boolean; message?: string; persist?: boolean } = {}) {
  const { navigate = false, message, persist = true } = options
  if (persist) saved = saveGame(state)
  render()
  moveFocus(control, navigate)
  if (navigate || message) showNotice(message)
}

function dispatchTurn(control: HTMLButtonElement, action: CombatAction) {
  const previousEntries = state.encounter?.log.length ?? 0
  if (takeTurn(state, action)) {
    commit(control)
    announcement.textContent = state.encounter?.log.slice(previousEntries).join(' ') ?? ''
  }
}

app.addEventListener('click', event => {
  const control = (event.target as Element).closest<HTMLButtonElement>('button[data-action]')
  if (!control || control.disabled) return
  const { action, id = '' } = control.dataset
  let message: string | undefined
  let updates: string[] | undefined
  switch (action) {
    case 'open':
      if (openPage(id)) commit(control, { navigate: true, persist: false })
      return
    case 'visit-faction':
      if (canVisitFaction(state, id)) {
        factionId = id
        view = 'faction'
        commit(control, { navigate: true, persist: false })
      }
      return
    case 'visit-tavern':
      if (visitTavern(state)) {
        view = 'tavern'
        commit(control, { navigate: true })
      }
      return
    case 'travel':
      updates = travel(state, id)
      if (updates) commit(control, { navigate: true, message: updates.join(' ') })
      return
    case 'fight':
      if (startEncounter(state)) {
        target = 0
        commit(control, { navigate: true })
      }
      return
    case 'explore':
    case 'quest-action': {
      message = action === 'explore' ? explore(state) : performQuestAction(state, id)
      if (message) {
        const navigate = !!state.encounter
        if (navigate) target = 0
        commit(control, { navigate, message })
      }
      return
    }
    case 'descend':
    case 'ascend':
      updates = changeDepth(state, action === 'descend' ? 1 : -1)
      if (updates) {
        commit(control, { message: [`You are now at depth ${state.depth} of ${locations[state.location].maxDepth}.`, ...updates].join(' ') })
      }
      return
    case 'leave':
      leaveEncounter(state)
      commit(control, { navigate: true })
      return
    case 'target':
      target = Number(id)
      commit(control, { persist: false })
      return
    case 'attack': return dispatchTurn(control, { kind: 'attack', target })
    case 'cast': return dispatchTurn(control, { kind: 'spell', id, target })
    case 'guard': return dispatchTurn(control, { kind: 'guard' })
    case 'combat-item': return dispatchTurn(control, { kind: 'item', id })
    case 'escape': return dispatchTurn(control, { kind: 'escape' })
    case 'rest': message = rest(state); break
    case 'claim-quest': message = claimQuest(state, id); break
    case 'accept-tavern-quest': message = acceptTavernQuest(state, id); break
    case 'abandon-quest': {
      const record = findQuest(state, id)
      if (record && window.confirm(`Abandon ${record.quest.name}? Your progress on it will be lost.`)) message = abandonQuest(state, id)
      break
    }
    case 'join-faction': message = joinFaction(state, factionId); break
    case 'promote-faction': message = promoteFaction(state, factionId); break
    case 'accept-faction-quest': message = acceptFactionQuest(state, factionId, id); break
    case 'claim-faction-quest': message = claimFactionQuest(state, id); break
    case 'buy-faction-spell': message = buyFactionSpell(state, factionId, id); break
    case 'buy': message = trade(state, id, false); break
    case 'sell': message = trade(state, id, true); break
    case 'equip': message = equip(state, id); break
    case 'unequip': {
      const slot = equipmentSlots.find(name => name === id)
      if (slot) message = unequip(state, slot)
      break
    }
    case 'attune': message = attune(state, id); break
    case 'forget': message = forget(state, Number(id)); break
    case 'use':
      if (canManage(state)) message = restoreWithItem(state.hero, id)
      break
    case 'train': {
      const attribute = attributes.find(name => name === id)
      if (attribute) message = train(state, attribute)
      break
    }
    case 'trade-mode':
      sale = id === 'sell'
      commit(control, { persist: false })
      return
    case 'reset':
      if (window.confirm('Start a new game? This replaces your current adventure.')) {
        state = newGame()
        view = 'world'
        commit(control, { navigate: true, message: 'A new adventure begins.' })
      }
      return
  }
  if (message) commit(control, { message })
})

render()
