import { getActorRoleLabel } from "@/app/actor/actor-display"
import { getNavigationItemsForAccess } from "@/app/config/navigation"
import { useActor } from "@/app/providers/use-actor"
import { SidebarNav } from "@/components/core/sidebar-nav"

type AppSidebarProps = {
  municipalityName: string
  municipalitySlug: string
  onNavigate?: () => void
}

export function AppSidebar({
  municipalityName,
  municipalitySlug,
  onNavigate,
}: AppSidebarProps) {
  const { actor, grant } = useActor()
  const items = getNavigationItemsForAccess(grant)

  return (
    <div className="flex h-full min-h-0 flex-col gap-6">
      <div className="space-y-4 px-2">
        <div className="space-y-1">
          <p className="text-base font-semibold tracking-tight">Atlas</p>
          <p className="text-sm leading-6 text-muted-foreground">
            Plataforma de operações municipais.
          </p>
        </div>

        <div className="rounded-2xl border border-border px-4 py-3">
          <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Município
          </p>
          <p className="mt-2 text-sm font-medium tracking-tight">
            {municipalityName}
          </p>
          <p className="text-sm leading-6 text-muted-foreground">
            Caminho do espaço de trabalho: /{municipalitySlug}
          </p>
        </div>

        <div className="rounded-2xl border border-border px-4 py-3">
          <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Ator atual
          </p>
          <p className="mt-2 text-sm font-medium tracking-tight">
            {actor.name}
          </p>
          <p className="text-sm leading-6 text-muted-foreground">
            {getActorRoleLabel(actor.role)}
          </p>
        </div>
      </div>

      <SidebarNav
        items={items}
        municipalitySlug={municipalitySlug}
        onItemSelect={onNavigate}
      />
    </div>
  )
}
