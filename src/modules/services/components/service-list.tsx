import { ChevronRight } from "lucide-react"
import { Link, useLocation } from "react-router-dom"

import { useWorkspace } from "@/app/providers/use-workspace"
import { PagePanel } from "@/components/blocks/page-panel"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { getServiceDepartment } from "@/modules/services/data/service-departments"
import { ServiceStatusBadge } from "@/modules/services/components/service-status-badge"
import {
  getServiceCategoryModel,
  type MunicipalService,
} from "@/modules/services/models/service"

type ServiceListProps = {
  services: readonly MunicipalService[]
  isLoading?: boolean
  emptyTitle?: string
  emptyDescription?: string
}

export function ServiceList({
  services,
  isLoading = false,
  emptyTitle = "Nenhum serviço disponível",
  emptyDescription = "Os serviços cadastrados aparecem aqui.",
}: ServiceListProps) {
  const location = useLocation()
  const { municipalitySlug } = useWorkspace()

  if (isLoading) {
    return (
      <div className="overflow-hidden rounded-2xl border border-border">
        <div className="hidden border-b border-border bg-muted/30 px-4 py-3 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase lg:grid lg:grid-cols-[minmax(0,1fr)_16rem_7rem] lg:gap-3">
          <span>Serviço</span>
          <span>Área responsável</span>
          <span>Situação</span>
        </div>

        <div className="divide-y divide-border">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="grid animate-pulse gap-4 px-4 py-4 lg:grid-cols-[minmax(0,1fr)_16rem_7rem] lg:items-center"
            >
              <div className="space-y-2">
                <div className="h-4 w-2/3 rounded-full bg-muted" />
                <div className="h-3 w-full max-w-xl rounded-full bg-muted/70" />
              </div>
              <div className="h-3 w-2/3 rounded-full bg-muted/70" />
              <div className="h-8 w-20 rounded-4xl bg-muted" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (services.length === 0) {
    return <PagePanel description={emptyDescription} title={emptyTitle} />
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border">
        <div className="hidden border-b border-border bg-muted/30 px-4 py-3 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase lg:grid lg:grid-cols-[minmax(0,1fr)_16rem_7rem] lg:gap-3">
          <span>Serviço</span>
          <span>Área responsável</span>
          <span>Situação</span>
      </div>

      <div className="divide-y divide-border">
        {services.map((service) => (
          <div
            key={service.id}
            className="grid gap-4 px-4 py-4 lg:grid-cols-[minmax(0,1fr)_16rem_7rem] lg:items-start"
          >
            <Link
              aria-label={`Abrir detalhes do serviço ${service.id}`}
              className="block rounded-xl outline-none transition-colors hover:bg-muted/30 focus-visible:bg-muted/30 focus-visible:ring-[3px] focus-visible:ring-ring/50"
              to={`/${municipalitySlug}/services/${service.id}${location.search}`}
            >
              <div className="min-w-0 space-y-2 p-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold tracking-tight">{service.name}</p>
                      <span className="rounded-full border border-border px-2 py-0.5 text-[0.7rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                        {service.id}
                      </span>
                      <Badge
                        className={cn("border-border/80 bg-muted/15 text-foreground")}
                        variant="outline"
                      >
                        {getServiceCategoryModel(service.category).label}
                      </Badge>
                    </div>

                    <p className="line-clamp-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                      {service.description}
                    </p>
                  </div>

                  <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground" />
                </div>
              </div>
            </Link>

            <div className="space-y-1">
              <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase lg:hidden">
                Área responsável
              </p>
              <p className="text-sm leading-6 text-foreground">
                {getServiceDepartment(service.responsibleDepartmentId).name}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase lg:hidden">
                Situação
              </p>
              <ServiceStatusBadge status={service.status} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
