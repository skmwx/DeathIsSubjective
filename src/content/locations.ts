import type { Location } from '../game/types'
import { shops } from './items'
import { lootTables } from './loot-tables'
import { mobLists } from './mob-lists'

export const home = {
  id: 'greyhollow',
  name: 'Greyhollow',
  region: 'The Ashen Marches',
  terrain: 'Fortified village',
  description: 'The last lanterns before the wilds. Rest by the fire, trade for supplies, and see what waits beyond the village walls.',
  art: 'greyhollow',
  maxDepth: 1,
  routes: ['road', 'cinderwatch'],
  mapPosition: [1, 0],
  lootTable: lootTables.settlement,
  mobList: mobLists.settlement,
  settlement: {
    shop: shops.greyhollow,
    restLabel: 'Rest at the fire',
    restMessage: 'You rest by the village fire.',
  },
} satisfies Location & { id: string; region: string }

export const locations: Record<string, Location> = {
  [home.id]: home,
  road: {
    name: 'Hollow Road', terrain: 'Old trade road', art: 'hollow-road', level: 1, maxDepth: 2,
    description: 'An old trade road lined with crooked trees and abandoned milestones.',
    routes: [home.id, 'chapel', 'ford'],
    mapPosition: [0, 1],
    lootTable: lootTables.road, mobList: mobLists.road,
  },
  cinderwatch: {
    name: 'Cinderwatch', terrain: 'Abandoned signal post', art: 'cinderwatch', level: 1, maxDepth: 2,
    description: 'A cold beacon overlooks the village. A trail winds down the far side of the ridge toward the flooded ruins.',
    routes: [home.id, 'chapel'],
    mapPosition: [2, 1],
    lootTable: lootTables.cinderwatch, mobList: mobLists.cinderwatch,
  },
  chapel: {
    name: 'Sunken Chapel', terrain: 'Flooded ruins', art: 'sunken-chapel', level: 2, maxDepth: 3,
    description: 'A half-drowned sanctuary. The bells still toll beneath the water.',
    routes: ['road', 'cinderwatch', 'wood'],
    mapPosition: [2, 2],
    lootTable: lootTables.chapel, mobList: mobLists.chapel,
  },
  ford: {
    name: 'Reedwater Ford', terrain: 'Marsh crossing', art: 'reedwater-ford', level: 2, maxDepth: 2,
    description: 'Worn stepping stones cross the dark water. The far bank disappears into Mourningwood.',
    routes: ['road', 'wood'],
    mapPosition: [0, 2],
    lootTable: lootTables.ford, mobList: mobLists.ford,
  },
  wood: {
    name: 'Mourningwood', terrain: 'Haunted woodland', art: 'mourningwood', level: 3, maxDepth: 3,
    description: 'A tangle of ancient roots where the dead do not sleep soundly.',
    routes: ['chapel', 'ford', 'barrow', 'causeway'],
    mapPosition: [1, 3],
    lootTable: lootTables.wood, mobList: mobLists.wood,
  },
  barrow: {
    name: 'Witchthorn Barrow', terrain: 'Burial mound', art: 'witchthorn-barrow', level: 3, maxDepth: 4,
    description: 'Thorn roots pry apart the stones of an ancient tomb. Pale lights move beyond its lintel.',
    routes: ['wood', 'vaults'],
    mapPosition: [2, 4],
    lootTable: lootTables.barrow, mobList: mobLists.barrow,
  },
  causeway: {
    name: 'Siltglass Causeway', terrain: 'Tidal crossing', art: 'siltglass-causeway', level: 3, maxDepth: 3,
    description: 'Thin sheets of seawater turn the old road to glass. The lamps of Saltmere mark the far shore.',
    routes: ['wood', 'saltmere'],
    mapPosition: [0, 4],
    lootTable: lootTables.causeway, mobList: mobLists.causeway,
  },
  saltmere: {
    name: 'Saltmere', terrain: 'Harbor city', art: 'saltmere', maxDepth: 1,
    description: 'Trade barges crowd the lantern-lit quays. Rest at the inn or buy provisions before venturing into the vaults beneath the harbor.',
    routes: ['causeway', 'vaults'],
    mapPosition: [0, 5],
    lootTable: lootTables.settlement, mobList: mobLists.settlement,
    settlement: {
      shop: shops.saltmere,
      restLabel: 'Rest at the inn',
      restMessage: 'You rest at the harbor inn.',
    },
  },
  vaults: {
    name: 'Blacktide Vaults', terrain: 'Flooded cisterns', art: 'blacktide-vaults', level: 4, maxDepth: 4,
    description: 'Old floodgates groan beneath the harbor. A stone stair climbs out toward Witchthorn Barrow.',
    routes: ['saltmere', 'barrow'],
    mapPosition: [2, 5],
    lootTable: lootTables.vaults, mobList: mobLists.vaults,
  },
}

export const quest = {
  name: 'A Road Gone Quiet',
  giver: 'The Greyhollow watch',
  description: 'A trade wagon never made it to the gate. Find out what is stalking Hollow Road, then report back in Greyhollow.',
  destination: 'road',
  gold: 18,
  xp: 14,
}
