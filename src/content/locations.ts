import type { Location } from '../game/types'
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
  lootTable: lootTables.village,
  mobList: mobLists.village,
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
    routes: ['chapel', 'ford', 'barrow'],
    mapPosition: [1, 3],
    lootTable: lootTables.wood, mobList: mobLists.wood,
  },
  barrow: {
    name: 'Witchthorn Barrow', terrain: 'Burial mound', art: 'witchthorn-barrow', level: 3, maxDepth: 4,
    description: 'Thorn roots pry apart the stones of an ancient tomb. Pale lights move beyond its lintel.',
    routes: ['wood'],
    mapPosition: [1, 4],
    lootTable: lootTables.barrow, mobList: mobLists.barrow,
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
