/**
 * UI Store
 * Manages global UI state like modals, sidebars, theme
 */

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { STORAGE_KEYS } from '@/utils/constants'

type Theme = 'light' | 'dark' | 'system'

interface UIState {
  // Theme
  theme: Theme
  setTheme: (theme: Theme) => void

  // Sidebar (for desktop)
  isSidebarOpen: boolean
  toggleSidebar: () => void
  setSidebarOpen: (isOpen: boolean) => void

  // Mobile bottom sheet
  isBottomSheetOpen: boolean
  bottomSheetContent: React.ReactNode | null
  openBottomSheet: (content: React.ReactNode) => void
  closeBottomSheet: () => void

  // Global loading
  isGlobalLoading: boolean
  globalLoadingMessage: string | null
  setGlobalLoading: (isLoading: boolean, message?: string) => void

  // Notification badge count
  unreadNotificationCount: number
  setUnreadNotificationCount: (count: number) => void
  incrementUnreadCount: () => void
  decrementUnreadCount: () => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      // Theme
      theme: 'system',
      setTheme: (theme: Theme) => {
        set({ theme })
        // Apply theme to document
        applyTheme(theme)
      },

      // Sidebar
      isSidebarOpen: true,
      toggleSidebar: () => {
        set((state) => ({ isSidebarOpen: !state.isSidebarOpen }))
      },
      setSidebarOpen: (isOpen: boolean) => {
        set({ isSidebarOpen: isOpen })
      },

      // Bottom sheet
      isBottomSheetOpen: false,
      bottomSheetContent: null,
      openBottomSheet: (content: React.ReactNode) => {
        set({
          isBottomSheetOpen: true,
          bottomSheetContent: content,
        })
      },
      closeBottomSheet: () => {
        set({
          isBottomSheetOpen: false,
          bottomSheetContent: null,
        })
      },

      // Global loading
      isGlobalLoading: false,
      globalLoadingMessage: null,
      setGlobalLoading: (isLoading: boolean, message?: string) => {
        set({
          isGlobalLoading: isLoading,
          globalLoadingMessage: message || null,
        })
      },

      // Notifications
      unreadNotificationCount: 0,
      setUnreadNotificationCount: (count: number) => {
        set({ unreadNotificationCount: count })
      },
      incrementUnreadCount: () => {
        set((state) => ({
          unreadNotificationCount: state.unreadNotificationCount + 1,
        }))
      },
      decrementUnreadCount: () => {
        set((state) => ({
          unreadNotificationCount: Math.max(0, state.unreadNotificationCount - 1),
        }))
      },
    }),
    {
      name: STORAGE_KEYS.THEME,
      storage: createJSONStorage(() => localStorage),
      // Only persist theme
      partialize: (state) => ({
        theme: state.theme,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          applyTheme(state.theme)
        }
      },
    }
  )
)

// Helper to apply theme to document
function applyTheme(theme: Theme) {
  const root = document.documentElement

  if (theme === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    root.classList.toggle('dark', prefersDark)
  } else {
    root.classList.toggle('dark', theme === 'dark')
  }
}

// Selectors
export const selectTheme = (state: UIState) => state.theme
export const selectIsSidebarOpen = (state: UIState) => state.isSidebarOpen
export const selectUnreadCount = (state: UIState) => state.unreadNotificationCount
