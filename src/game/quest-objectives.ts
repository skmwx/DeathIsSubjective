import type { GameState, QuestObjective, QuestRecord, QuestType } from './types'

export type QuestEvent =
  | { kind: 'arrival'; location: string; depth: number }
  | { kind: 'victory'; location: string; enemies: { id: string; level: number }[]; questId?: string }

interface ObjectiveRules<T extends QuestType> {
  // Progress needed before the quest can be reported.
  target(objective: QuestObjective<T>): number
  // Progress the quest already has when accepted in the given location.
  initial?(objective: QuestObjective<T>, location: string): number
  // Progress gained from an event. Types without this advance through an action in quests.ts.
  advance?(objective: QuestObjective<T>, event: QuestEvent, questId: string): number
}

const objectiveRules: { [T in QuestType]: ObjectiveRules<T> } = {
  victories: {
    target: ({ count }) => count,
    advance: ({ location }, event) => Number(event.kind === 'victory' && event.location === location),
  },
  explore: {
    target: () => 1,
    advance: ({ location, depth }, event) => Number(event.kind === 'arrival' && event.location === location && event.depth >= depth),
  },
  collect: {
    target: ({ count }) => count,
  },
  kill: {
    target: ({ count }) => count,
    advance: ({ opponent, level }, event) => event.kind === 'victory'
      ? event.enemies.filter(enemy => enemy.id === opponent && enemy.level >= level).length : 0,
  },
  boss: {
    target: () => 1,
    advance: (_, event, questId) => Number(event.kind === 'victory' && event.questId === questId),
  },
  deliver: {
    // Holding the parcel completes the objective; handing it over is the report.
    target: () => 1,
    initial: ({ from }, location) => Number(from === location),
  },
}

function rulesFor(objective: QuestObjective) {
  return objectiveRules[objective.type] as ObjectiveRules<QuestType>
}

export function questTarget(objective: QuestObjective) {
  return rulesFor(objective).target(objective)
}

export function initialProgress(objective: QuestObjective, location: string) {
  return rulesFor(objective).initial?.(objective, location) ?? 0
}

export function questReady({ quest, progress, claimed }: QuestRecord) {
  return !claimed && progress >= questTarget(quest.objective)
}

// Returns a message when the gain completes the objective.
export function advanceQuest(record: QuestRecord, gain: number) {
  if (!gain || record.claimed || questReady(record)) return
  record.progress = Math.min(questTarget(record.quest.objective), record.progress + gain)
  if (questReady(record)) return `Quest objective complete: ${record.quest.name}.`
}

export function recordQuestEvent(state: GameState, event: QuestEvent) {
  return Object.entries(state.quests).flatMap(([id, record]) => {
    const { objective } = record.quest
    return advanceQuest(record, rulesFor(objective).advance?.(objective, event, id) ?? 0) ?? []
  })
}
