import { useState } from "react"
import { Outlet, useMatches, useNavigation } from "react-router-dom"

import {
  defaultNavigationItem,
  getNavigationItemByKey,
} from "@/app/config/navigation"
import { useActor } from "@/app/providers/use-actor"
import { useWorkspace } from "@/app/providers/use-workspace"
import { AppHeader } from "@/components/core/app-header"
import { AppSidebar } from "@/components/core/app-sidebar"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import type { AppRouteHandle } from "@/types/navigation"

function isRouteHandle(value: unknown): value is AppRouteHandle {
  return typeof value === "object" && value !== null && "moduleKey" in value
}

export function AppShell() {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const matches = useMatches()
  const navigation = useNavigation()
  const { actor } = useActor()
  const { municipalityName, municipalitySlug } = useWorkspace()
  const routeHandles = matches
    .map((match) => match.handle)
    .filter(isRouteHandle)
  const activeRouteHandle = routeHandles.at(-1) ?? null
  const activeSectionHandle =
    [...routeHandles].reverse().find((handle) => handle.kind === "section") ??
    null
  const activeItem = activeRouteHandle
    ? getNavigationItemByKey(activeRouteHandle.moduleKey)
    : defaultNavigationItem
  const headerTitle = activeRouteHandle?.title ?? activeItem.label
  const headerDescription =
    activeRouteHandle && activeSectionHandle?.title !== activeRouteHandle.title
      ? activeRouteHandle.description
      : undefined
  const isNavigating = navigation.state !== "idle"
  const headerActions =
    activeRouteHandle?.headerActions ?? activeSectionHandle?.headerActions

  return (
    <div className="min-h-svh bg-background text-foreground">
      <div className="flex min-h-svh">
        <aside className="hidden border-r border-border lg:block lg:w-72">
          <div className="sticky top-0 h-svh px-5 py-6">
            <AppSidebar
              municipalityName={municipalityName}
              municipalitySlug={municipalitySlug}
            />
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <AppHeader
            actions={headerActions}
            actorName={actor.name}
            actorRole={actor.role}
            description={headerDescription}
            moduleLabel={activeSectionHandle?.title ?? activeItem.label}
            municipalityName={municipalityName}
            onOpenSidebar={() => setIsMobileNavOpen(true)}
            title={headerTitle}
          />

          {isNavigating ? (
            <div
              aria-live="polite"
              className="border-b border-border bg-muted/40 px-4 py-2 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase sm:px-6 lg:px-8"
            >
              Carregando seção
            </div>
          ) : null}

          <main className="flex-1 overflow-x-hidden">
            <Outlet />
          </main>
        </div>
      </div>

      <Sheet open={isMobileNavOpen} onOpenChange={setIsMobileNavOpen}>
        <SheetContent className="w-[18rem] p-0" side="left">
          <SheetHeader className="sr-only">
            <SheetTitle>Navegação do Atlas</SheetTitle>
            <SheetDescription>
              Navegue entre as áreas do Atlas de {municipalityName}.
            </SheetDescription>
          </SheetHeader>
          <div className="h-full px-4 py-6">
            <AppSidebar
              municipalityName={municipalityName}
              municipalitySlug={municipalitySlug}
              onNavigate={() => setIsMobileNavOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
