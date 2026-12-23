import { create } from 'zustand'
import type { Side } from '@/data/shows'

// index.html already selected the direct show route or the last saved theme.
const theme: Side = document.documentElement.dataset.theme === 'autumn' ? 'autumn' : 'ocean'

export const useThemeStore = create<{
  theme: Side
  setTheme: (theme: Side) => void
}>((set) => ({
  theme,
  setTheme: (next) => {
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('lightsdark-side', next)
    } catch {
      /* In-memory only */
    }
    set({ theme: next })
  },
}))
