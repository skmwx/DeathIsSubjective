import type { Faction } from '../game/types'
import { home } from './locations'

export const factions: Readonly<Record<string, Faction>> = {
  'magic-guild': {
    name: 'Magic Guild',
    description: 'Greyhollow’s mages send members to investigate disturbances in the Marches and teach advanced spells to those who rise through the ranks.',
    location: home.id,
    ranks: [
      { id: 'associate', name: 'Associate', standing: 0, fee: 20 },
      { id: 'apprentice', name: 'Apprentice', standing: 2, fee: 18 },
      { id: 'adept', name: 'Adept', standing: 5, fee: 35 },
    ],
    quests: {
      'road-wards': {
        name: 'Wards Along the Road',
        description: 'Clear the stretch of Hollow Road where the guild plans to set new wards.',
        rank: 'associate', objective: { type: 'victories', location: 'road', count: 1 }, gold: 10, xp: 10, standing: 1,
      },
      'cold-beacon': {
        name: 'The Cold Beacon',
        description: 'Drive off the occupants of Cinderwatch so the guild can examine the old beacon.',
        rank: 'associate', objective: { type: 'victories', location: 'cinderwatch', count: 1 }, gold: 12, xp: 12, standing: 1,
      },
      'sunken-bells': {
        name: 'The Sunken Bells',
        description: 'Secure the Sunken Chapel against its restless guardians before the guild studies the bells.',
        rank: 'apprentice', objective: { type: 'victories', location: 'chapel', count: 2 }, gold: 24, xp: 22, standing: 2,
      },
      'waterline': {
        name: 'Marks at the Waterline',
        description: 'Make Reedwater Ford safe for the guild to inspect the marks on the stepping stones.',
        rank: 'apprentice', objective: { type: 'victories', location: 'ford', count: 1 }, gold: 15, xp: 16, standing: 1,
      },
    },
  },
}
