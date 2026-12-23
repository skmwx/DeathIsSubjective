import type { MobList } from '../game/types'

export const mobLists = {
  settlement: [],
  road: [['wolf'], ['poacher', 'wolf']],
  cinderwatch: [['deserter'], ['deserter', 'poacher']],
  chapel: [['warden', 'wisp']],
  ford: [['reedlurker'], ['reedlurker', 'wisp']],
  wood: [['revenant', 'wisp', 'wolf']],
  barrow: [['barrowKeeper', 'wisp'], ['barrowKeeper', 'wisp', 'wisp']],
  causeway: [['saltstalker'], ['saltstalker', 'reedlurker']],
  vaults: [['floodgateSentinel', 'wisp'], ['floodgateSentinel', 'saltstalker']],
} satisfies Record<string, MobList>
