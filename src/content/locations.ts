import type { Location } from '../game/types'

export const home = {
  id: 'greyhollow',
  name: 'Greyhollow',
  region: 'The Ashen Marches',
  description: 'The last lanterns before the wilds. Rest by the fire, trade for supplies, and see what waits beyond the village walls.',
  art: 'greyhollow',
}

export const locations: Record<string, Location> = {
  road: {
    name: 'Hollow Road', terrain: 'Old trade road', art: 'hollow-road', level: 1,
    description: 'An old trade road lined with crooked trees and abandoned milestones.',
    encounters: [['wolf'], ['poacher', 'wolf']],
  },
  chapel: {
    name: 'Sunken Chapel', terrain: 'Flooded ruins', art: 'sunken-chapel', level: 2,
    description: 'A half-drowned sanctuary. The bells still toll beneath the water.',
    encounters: [['warden', 'wisp']],
  },
  wood: {
    name: 'Mourningwood', terrain: 'Haunted woodland', art: 'mourningwood', level: 3,
    description: 'A tangle of ancient roots where the dead do not sleep soundly.',
    encounters: [['revenant', 'wisp', 'wolf']],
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
