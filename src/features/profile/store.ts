import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { JlptLevel } from '@/lib/types'

interface ProfileState {
  name: string
  dailyGoal: number
  currentLevel: JlptLevel
  setName: (name: string) => void
  setDailyGoal: (goal: number) => void
  setCurrentLevel: (level: JlptLevel) => void
}

export const useProfile = create<ProfileState>()(
  persist(
    (set) => ({
      name: 'Akira',
      dailyGoal: 20,
      currentLevel: 'N5',
      setName: (name) => set({ name }),
      setDailyGoal: (dailyGoal) => set({ dailyGoal }),
      setCurrentLevel: (currentLevel) => set({ currentLevel }),
    }),
    { name: 'kori.profile' },
  ),
)
