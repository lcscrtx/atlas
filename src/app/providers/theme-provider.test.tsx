import { fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it } from "vitest"

import { ThemeProvider } from "@/app/providers/theme-provider"
import { THEME_STORAGE_KEY } from "@/app/providers/theme-context"
import { useTheme } from "@/app/providers/use-theme"

function ThemeConsumer() {
  const { theme } = useTheme()

  return <div>{theme}</div>
}

function ThemeToggleHarness() {
  const { theme, setTheme } = useTheme()

  return (
    <button onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
      alternar tema
    </button>
  )
}

describe("ThemeProvider", () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove("light", "dark")
    document.documentElement.style.colorScheme = ""
  })

  afterEach(() => {
    localStorage.clear()
  })

  it("uses light mode as the default theme", () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    )

    expect(screen.getByText("light")).toBeInTheDocument()
    expect(document.documentElement).toHaveClass("light")
    expect(document.documentElement.style.colorScheme).toBe("light")
  })

  it("persists theme changes in localStorage", () => {
    render(
      <ThemeProvider>
        <ThemeToggleHarness />
      </ThemeProvider>
    )

    fireEvent.click(screen.getByRole("button", { name: "alternar tema" }))

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark")
    expect(document.documentElement).toHaveClass("dark")
    expect(document.documentElement.style.colorScheme).toBe("dark")
  })
})
