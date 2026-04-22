import type { Grade } from 'ts-fsrs'

export type RatingId = 'again' | 'hard' | 'good' | 'easy'

export interface RatingSpec {
  id: RatingId
  label: string
  grade: Grade
  color: string
  key: string
}

export const RATINGS: readonly RatingSpec[] = [
  { id: 'again', label: 'Again', grade: 1 as Grade, color: 'var(--color-seal)', key: '1' },
  { id: 'hard', label: 'Hard', grade: 2 as Grade, color: 'var(--color-warn)', key: '2' },
  { id: 'good', label: 'Good', grade: 3 as Grade, color: 'var(--color-accent)', key: '3' },
  { id: 'easy', label: 'Easy', grade: 4 as Grade, color: 'var(--color-ok)', key: '4' },
] as const

export interface ReviewResult {
  kanjiId: number
  rating: RatingId
}
