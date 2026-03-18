import type { ReactNode } from "react"

import { PanelLeft } from "lucide-react"

import { getActorRoleLabel } from "@/app/actor/actor-display"
import { ThemeToggle } from "@/components/core/theme-toggle"
import { Button } from "@/components/ui/button"
import type { AppActorRole } from "@/types/actor"

type AppHeaderProps = {
  municipalityName: string
  moduleLabel: string
  title: string
  description?: string
  actorName: string
  actorRole: AppActorRole
  actions?: ReactNode
  onOpenSidebar?: () => void
}

export function AppHeader({
  municipalityName,
  moduleLabel,
  title,
  description,
  actorName,
  actorRole,
  actions,
  onOpenSidebar,
}: AppHeaderProps) {
  const showModuleLabel = moduleLabel !== title

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <div className="flex min-h-16 items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          {onOpenSidebar ? (
            <Button
              aria-label="Abrir navegação"
              className="lg:hidden"
              onClick={onOpenSidebar}
              size="icon-sm"
              type="button"
              variant="ghost"
            >
              <PanelLeft />
            </Button>
          ) : null}

          <div className="min-w-0">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[0.7rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              <span className="truncate">{municipalityName}</span>
              {showModuleLabel ? (
                <>
                  <span className="hidden sm:inline">/</span>
                  <span className="truncate">{moduleLabel}</span>
                </>
              ) : null}
            </div>

            <div className="min-w-0 space-y-0.5">
              <p className="truncate text-sm font-semibold tracking-tight sm:text-base">
                {title}
              </p>
              {description ? (
                <p className="hidden truncate text-sm text-muted-foreground md:block">
                  {description}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />

          <div className="hidden min-w-0 text-right md:block">
            <p className="truncate text-sm font-medium tracking-tight">
              {actorName}
            </p>
            <p className="text-xs text-muted-foreground">
              {getActorRoleLabel(actorRole)}
            </p>
          </div>

          {actions ? (
            <div className="flex items-center gap-2">{actions}</div>
          ) : null}
        </div>
      </div>
    </header>
  )
}
