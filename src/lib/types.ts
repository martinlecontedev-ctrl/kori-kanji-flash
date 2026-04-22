export type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1'

export interface Kanji {
  /** Unicode code point of the character — stable primary key across seeds. */
  id: number
  character: string
  level: JlptLevel
  meaning: string
  onyomi: string
  kunyomi: string
  strokes: number
  radical?: string
  frequency?: number
}

export interface CardState {
  kanjiId: number
  due: Date
  stability: number
  difficulty: number
  elapsedDays: number
  scheduledDays: number
  learningSteps: number
  reps: number
  lapses: number
  state: 0 | 1 | 2 | 3
  lastReview?: Date
  createdAt: Date
}

export interface ReviewLog {
  id?: number
  kanjiId: number
  rating: 1 | 2 | 3 | 4
  reviewedAt: Date
  stateBefore: number
  stateAfter: number
  elapsedDays: number
}
