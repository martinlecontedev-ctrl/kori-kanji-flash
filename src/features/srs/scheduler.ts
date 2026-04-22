import { createEmptyCard, FSRS, generatorParameters, State, type Card, type Grade } from 'ts-fsrs'
import type { CardState } from '@/lib/types'

const params = generatorParameters({ enable_fuzz: true, enable_short_term: true })
export const fsrs = new FSRS(params)

export function newCard(kanjiId: number, now: Date = new Date()): CardState {
  const card = createEmptyCard(now)
  return { ...toState(kanjiId, card), createdAt: now }
}

export function review(card: CardState, rating: Grade, now: Date = new Date()) {
  const fsrsCard = toFsrs(card)
  const result = fsrs.next(fsrsCard, now, rating)
  return {
    card: { ...toState(card.kanjiId, result.card), createdAt: card.createdAt },
    log: result.log,
  }
}

function toFsrs(c: CardState): Card {
  return {
    due: c.due,
    stability: c.stability,
    difficulty: c.difficulty,
    elapsed_days: c.elapsedDays,
    scheduled_days: c.scheduledDays,
    learning_steps: c.learningSteps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state as State,
    last_review: c.lastReview,
  }
}

function toState(kanjiId: number, c: Card): Omit<CardState, 'createdAt'> {
  return {
    kanjiId,
    due: c.due,
    stability: c.stability,
    difficulty: c.difficulty,
    elapsedDays: c.elapsed_days,
    scheduledDays: c.scheduled_days,
    learningSteps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state as 0 | 1 | 2 | 3,
    lastReview: c.last_review,
  }
}
