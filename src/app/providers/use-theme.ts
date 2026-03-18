import * as React from "react"

import { ThemeProviderContext } from "@/app/providers/theme-context"

export function useTheme() {
  const value = React.useContext(ThemeProviderContext)

  if (!value) {
    throw new Error("useTheme must be used within a ThemeProvider.")
  }

  return value
}
