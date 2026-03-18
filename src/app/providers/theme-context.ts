import { createContext } from "react"

export type Theme = "dark" | "light"

export type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
}

export const THEME_STORAGE_KEY = "atlas-theme"
export const LEGACY_THEME_STORAGE_KEY = "theme"

export const ThemeProviderContext = createContext<
  ThemeProviderState | undefined
>(undefined)
