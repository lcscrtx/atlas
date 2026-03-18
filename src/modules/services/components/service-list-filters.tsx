import { Input } from "@/components/ui/input"
import { getServiceDepartment, serviceDepartmentOptions } from "@/modules/services/data/service-departments"
import { Button } from "@/components/ui/button"
import type { ServiceFilterValue } from "@/modules/services/lib/filter-services"
import {
  serviceCategoryOptions,
  serviceStatusOptions,
  type ServiceCategory,
  type ServiceStatus,
} from "@/modules/services/models/service"
import type { ServiceDepartmentId } from "@/modules/services/models/service-department"

type ServiceListFiltersProps = {
  query: string
  status: ServiceFilterValue<ServiceStatus>
  category: ServiceFilterValue<ServiceCategory>
  responsibleDepartmentId: ServiceFilterValue<ServiceDepartmentId>
  totalCount: number
  visibleCount: number
  isLoading?: boolean
  onQueryChange: (value: string) => void
  onStatusChange: (value: ServiceFilterValue<ServiceStatus>) => void
  onCategoryChange: (value: ServiceFilterValue<ServiceCategory>) => void
  onResponsibleDepartmentChange: (
    value: ServiceFilterValue<ServiceDepartmentId>
  ) => void
  onClear: () => void
}

const fieldClassName =
  "h-9 w-full rounded-4xl border border-input bg-input/30 px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"

function getCountText({
  isLoading,
  totalCount,
  visibleCount,
}: Pick<ServiceListFiltersProps, "isLoading" | "totalCount" | "visibleCount">) {
  const label = totalCount === 1 ? "serviço" : "serviços"

  if (isLoading) {
    return "Carregando catálogo..."
  }

  if (visibleCount === totalCount) {
    return `${totalCount} ${label} no catálogo`
  }

  return `${visibleCount} de ${totalCount} ${label}`
}

export function ServiceListFilters({
  query,
  status,
  category,
  responsibleDepartmentId,
  totalCount,
  visibleCount,
  isLoading = false,
  onQueryChange,
  onStatusChange,
  onCategoryChange,
  onResponsibleDepartmentChange,
  onClear,
}: ServiceListFiltersProps) {
  const hasActiveFilters =
    query.trim().length > 0 ||
    status !== "all" ||
    category !== "all" ||
    responsibleDepartmentId !== "all"

  return (
    <section className="space-y-2.5 rounded-2xl border border-border p-3.5">
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">Busca e filtros</h2>
          <p className="text-sm text-muted-foreground">
            {getCountText({ isLoading, totalCount, visibleCount })}
          </p>
        </div>

        {hasActiveFilters && !isLoading ? (
          <Button onClick={onClear} size="sm" type="button" variant="outline">
              Limpar filtros
            </Button>
          ) : null}
      </div>

      <div className="grid gap-2.5 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
        <label className="space-y-2">
          <span className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Buscar
          </span>
          <Input
            disabled={isLoading}
            onChange={(event) => {
              onQueryChange(event.target.value)
            }}
            placeholder="Nome, código, descrição ou área"
            value={query}
          />
        </label>

        <label className="space-y-2">
          <span className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Situação
          </span>
          <select
            className={fieldClassName}
            disabled={isLoading}
            onChange={(event) =>
              onStatusChange(
                event.target.value as ServiceFilterValue<ServiceStatus>
              )
            }
            value={status}
          >
            <option value="all">Todos os serviços</option>
            {serviceStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Categoria
          </span>
          <select
            className={fieldClassName}
            disabled={isLoading}
            onChange={(event) =>
              onCategoryChange(
                event.target.value as ServiceFilterValue<ServiceCategory>
              )
            }
            value={category}
          >
            <option value="all">Todas as categorias</option>
            {serviceCategoryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Área responsável
          </span>
          <select
            className={fieldClassName}
            disabled={isLoading}
            onChange={(event) =>
              onResponsibleDepartmentChange(
                event.target.value as ServiceFilterValue<ServiceDepartmentId>
              )
            }
            value={responsibleDepartmentId}
          >
            <option value="all">Todas as áreas</option>
            {serviceDepartmentOptions.map((department) => (
              <option key={department.id} value={department.id}>
                {getServiceDepartment(department.id).name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  )
}
