import type { MobList } from '../game/types'

export const mobLists = {
  village: [],
  road: [['wolf'], ['poacher', 'wolf']],
  cinderwatch: [['deserter'], ['deserter', 'poacher']],
  chapel: [['warden', 'wisp']],
  ford: [['reedlurker'], ['reedlurker', 'wisp']],
  wood: [['revenant', 'wisp', 'wolf']],
  barrow: [['barrowKeeper', 'wisp'], ['barrowKeeper', 'wisp', 'wisp']],
} satisfies Record<string, MobList>
