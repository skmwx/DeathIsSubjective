import { factions } from '../content/factions'
import { locations } from '../content/locations'
import { spells } from '../content/spells'
import { canBuyFactionSpell, canJoinFaction, canPromoteFaction, canVisitFaction, factionQuest, factionQuestId, factionsAt, hasFactionRank, nextFactionRank } from '../game/factions'
import { canReportQuest, findQuest } from '../game/quests'
import { knowsSpell } from '../game/state'
import type { GameState } from '../game/types'
import { button, icon, pageTitle } from './common'
import { spellRow } from './hero'
import { questCard } from './quests'

export function factionEntrances(state: GameState) {
  return factionsAt(state.location).filter(([id]) => canVisitFaction(state, id)).map(([id, faction]) =>
    button('visit-faction', `Visit the ${faction.name}`, { id, symbol: 'person', style: 'translucent' })).join('')
}

function membershipView(state: GameState, factionId: string) {
  const faction = factions[factionId]
  const member = state.factions[factionId]
  if (!member) {
    const first = faction.ranks[0]
    return `<div class="faction-membership quest-detail">
      <div><h2>Membership</h2><p>Join as ${first.name} to take faction quests.</p></div>
      ${button('join-faction', `Join for ${first.fee} gold`, { symbol: 'coin', style: 'primary', disabled: !canJoinFaction(state, factionId) })}
    </div>`
  }

  const rank = faction.ranks.find(rank => rank.id === member.rank)!
  const next = nextFactionRank(state, factionId)
  return `<div class="faction-membership quest-detail">
    <div><div class="eyebrow">Current rank</div><h2>${rank.name}</h2>
      <p><strong>${member.standing} standing</strong>${next ? ` · ${next.standing} required for ${next.name}` : ' · Highest rank'}</p></div>
    ${next ? button('promote-faction', `Promote for ${next.fee} gold`, { symbol: 'coin', style: 'primary', disabled: !canPromoteFaction(state, factionId) }) : ''}
  </div>`
}

function factionQuestCard(state: GameState, factionId: string, questId: string) {
  const id = factionQuestId(factionId, questId)
  const record = findQuest(state, id)
  const actions = !record ? button('accept-faction-quest', 'Accept quest', { id: questId })
    : canReportQuest(state, id) ? button('claim-faction-quest', 'Report quest', { id, symbol: 'check', style: 'primary' }) : ''
  return questCard(record?.quest ?? factionQuest(factionId, questId), { record, actions })
}

function factionSpellShop(state: GameState, factionId: string) {
  const rows = Object.entries(spells).map(([id, spell]) => {
    const training = spell.training
    if (training?.faction !== factionId) return ''
    const rank = factions[factionId].ranks.find(rank => rank.id === training.rank)!
    const learned = knowsSpell(state.hero, id)
    return spellRow(spell, `
      <span class="quest-status">${rank.name} · Level ${spell.level} to attune</span>
      ${learned ? '<span class="quest-status positive">Learned</span>' : `
        <span class="price">${icon('coin')}${training.price} g</span>
        ${button('buy-faction-spell', 'Buy', { id, disabled: !canBuyFactionSpell(state, factionId, id) })}`}`)
  }).join('')
  return rows ? `<section class="page-section" aria-labelledby="faction-spells-heading">
    <div class="section-title"><h2 id="faction-spells-heading">${icon('spark')} Spell training</h2></div>
    <div class="rows faction-stock">${rows}</div>
  </section>` : ''
}

export function factionView(state: GameState, factionId: string) {
  const faction = factions[factionId]
  const quests = Object.entries(faction.quests).filter(([, quest]) => hasFactionRank(state, factionId, quest.rank))
    .map(([questId]) => factionQuestCard(state, factionId, questId)).join('')
  return `<section class="subpage panel">
    ${button('open', `Back to ${locations[state.location].name}`, { id: 'world', symbol: 'back', style: 'link-button' })}
    ${pageTitle(faction.name, faction.description, 'person')}
    ${membershipView(state, factionId)}
    ${quests ? `<section class="page-section" aria-labelledby="faction-quests-heading">
      <div class="section-title"><h2 id="faction-quests-heading">${icon('book')} Quests</h2></div>
      <div class="rows">${quests}</div>
    </section>` : ''}
    ${factionSpellShop(state, factionId)}
  </section>`
}
