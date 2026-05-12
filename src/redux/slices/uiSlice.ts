import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { STORAGE_KEYS } from '@/constants/storage-keys'

export type ThemeMode = 'light' | 'dark' | 'system'

type UiState = {
  sidebarCollapsed: boolean
  commandPaletteOpen: boolean
  themeMode: ThemeMode
}

function readInitialSidebar(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.sidebarCollapsed) === '1'
  } catch {
    return false
  }
}

function readInitialTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.theme) as ThemeMode | null
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw
  } catch {
    /* ignore */
  }
  return 'system'
}

const initialState: UiState = {
  sidebarCollapsed: readInitialSidebar(),
  commandPaletteOpen: false,
  themeMode: readInitialTheme(),
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed
      try {
        localStorage.setItem(STORAGE_KEYS.sidebarCollapsed, state.sidebarCollapsed ? '1' : '0')
      } catch {
        /* ignore */
      }
    },
    setSidebarCollapsed(state, action: PayloadAction<boolean>) {
      state.sidebarCollapsed = action.payload
      try {
        localStorage.setItem(STORAGE_KEYS.sidebarCollapsed, state.sidebarCollapsed ? '1' : '0')
      } catch {
        /* ignore */
      }
    },
    setCommandPaletteOpen(state, action: PayloadAction<boolean>) {
      state.commandPaletteOpen = action.payload
    },
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload
      try {
        localStorage.setItem(STORAGE_KEYS.theme, action.payload)
      } catch {
        /* ignore */
      }
    },
  },
})

export const { toggleSidebar, setSidebarCollapsed, setCommandPaletteOpen, setThemeMode } =
  uiSlice.actions

export default uiSlice.reducer
