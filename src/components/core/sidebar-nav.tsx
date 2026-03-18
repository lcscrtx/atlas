import { NavLink } from "react-router-dom"

import { getModuleHref } from "@/app/config/navigation"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { AppNavigationItem } from "@/types/navigation"

type SidebarNavProps = {
  items: readonly AppNavigationItem[]
  municipalitySlug: string
  onItemSelect?: () => void
}

export function SidebarNav({
  items,
  municipalitySlug,
  onItemSelect,
}: SidebarNavProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="px-2 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
        Navegação
      </div>

      <nav
        aria-label="Principal"
        className="flex min-h-0 flex-col gap-1 overflow-y-auto pr-1"
      >
        {items.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-4 py-3 text-sm leading-6 text-muted-foreground">
            Nenhum módulo está disponível para o perfil atual neste município.
          </p>
        ) : null}

        {items.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.key}
              className={({ isActive }) =>
                cn(
                  buttonVariants({
                    variant: isActive ? "secondary" : "ghost",
                    className: "h-11 w-full justify-start rounded-2xl px-3",
                  })
                )
              }
              onClick={onItemSelect}
              title={item.description}
              to={getModuleHref(municipalitySlug, item.segment)}
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
