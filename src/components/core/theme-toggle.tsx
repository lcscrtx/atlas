import { Moon, Sun } from "lucide-react"

import { useTheme } from "@/app/providers/use-theme"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const nextTheme = theme === "light" ? "dark" : "light"
  const label =
    nextTheme === "dark" ? "Ativar modo escuro" : "Ativar modo claro"

  return (
    <Button
      aria-label={label}
      aria-pressed={theme === "dark"}
      onClick={() => setTheme(nextTheme)}
      size="icon-sm"
      title={label}
      type="button"
      variant="ghost"
    >
      {theme === "light" ? <Moon /> : <Sun />}
    </Button>
  )
}
