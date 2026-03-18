import * as React from "react"

import {
  LEGACY_THEME_STORAGE_KEY,
  THEME_STORAGE_KEY,
  ThemeProviderContext,
  type Theme,
} from "@/app/providers/theme-context"

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
  disableTransitionOnChange?: boolean
}
const THEME_VALUES: Theme[] = ["dark", "light"]

function isTheme(value: string | null): value is Theme {
  if (value === null) {
    return false
  }

  return THEME_VALUES.includes(value as Theme)
}

function getStoredTheme(storageKey: string) {
  const storedTheme = localStorage.getItem(storageKey)

  if (isTheme(storedTheme)) {
    return storedTheme
  }

  if (storageKey === THEME_STORAGE_KEY) {
    const legacyTheme = localStorage.getItem(LEGACY_THEME_STORAGE_KEY)

    if (isTheme(legacyTheme)) {
      localStorage.setItem(storageKey, legacyTheme)
      return legacyTheme
    }
  }

  return null
}

function disableTransitionsTemporarily() {
  const style = document.createElement("style")
  style.appendChild(
    document.createTextNode(
      "*,*::before,*::after{-webkit-transition:none!important;transition:none!important}"
    )
  )
  document.head.appendChild(style)

  return () => {
    window.getComputedStyle(document.body)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        style.remove()
      })
    })
  }
}

function applyThemeToDocument(nextTheme: Theme) {
  const root = document.documentElement

  if (
    root.classList.contains(nextTheme) &&
    root.style.colorScheme === nextTheme
  ) {
    return false
  }

  root.classList.remove("light", "dark")
  root.classList.add(nextTheme)
  root.style.colorScheme = nextTheme

  return true
}

export function ThemeProvider({
  children,
  defaultTheme = "light",
  storageKey = THEME_STORAGE_KEY,
  disableTransitionOnChange = true,
  ...props
}: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState<Theme>(() => {
    const storedTheme = getStoredTheme(storageKey)

    if (storedTheme) {
      return storedTheme
    }

    return defaultTheme
  })

  const setTheme = React.useCallback(
    (nextTheme: Theme) => {
      localStorage.setItem(storageKey, nextTheme)
      setThemeState(nextTheme)
    },
    [storageKey]
  )

  const applyTheme = React.useCallback(
    (nextTheme: Theme) => {
      const root = document.documentElement
      const shouldApplyTheme =
        !root.classList.contains(nextTheme) ||
        root.style.colorScheme !== nextTheme

      if (!shouldApplyTheme) {
        return
      }

      const restoreTransitions = disableTransitionOnChange
        ? disableTransitionsTemporarily()
        : null

      applyThemeToDocument(nextTheme)

      if (restoreTransitions) {
        restoreTransitions()
      }
    },
    [disableTransitionOnChange]
  )

  React.useLayoutEffect(() => {
    applyTheme(theme)
  }, [theme, applyTheme])

  React.useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.storageArea !== localStorage) {
        return
      }

      if (event.key !== storageKey) {
        return
      }

      if (isTheme(event.newValue)) {
        setThemeState(event.newValue)
        return
      }

      setThemeState(defaultTheme)
    }

    window.addEventListener("storage", handleStorageChange)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
    }
  }, [defaultTheme, storageKey])

  const value = React.useMemo(
    () => ({
      theme,
      setTheme,
    }),
    [theme, setTheme]
  )

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}
