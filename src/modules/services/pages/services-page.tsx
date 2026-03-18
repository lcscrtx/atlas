import { useMemo } from "react"
import { Link, useLocation, useSearchParams } from "react-router-dom"

import { hasAccessPolicy } from "@/app/access/access-policy"
import { useActor } from "@/app/providers/use-actor"
import { useWorkspace } from "@/app/providers/use-workspace"
import { PagePanel } from "@/components/blocks/page-panel"
import { PageContainer } from "@/components/core/page-container"
import { PageHeading } from "@/components/core/page-heading"
import { PageSection } from "@/components/core/page-section"
import { Button } from "@/components/ui/button"
import { servicesWriteAccess } from "@/modules/services/access"
import {
  filterServices,
  hasActiveServiceFilters,
} from "@/modules/services/lib/filter-services"
import {
  isServiceCategory,
  type ServiceCategory,
  isServiceStatus,
  type ServiceStatus,
} from "@/modules/services/models/service"
import { isServiceDepartmentId } from "@/modules/services/data/service-departments"
import type { ServiceDepartmentId } from "@/modules/services/models/service-department"
import { ServiceList } from "@/modules/services/components/service-list"
import { ServiceListFilters } from "@/modules/services/components/service-list-filters"
import { useServiceListQuery } from "@/modules/services/queries/use-service-list-query"

function parseStatusFilter(value: string | null): ServiceStatus | "all" {
  if (isServiceStatus(value)) {
    return value
  }

  return "all"
}

function parseCategoryFilter(value: string | null): ServiceCategory | "all" {
  if (isServiceCategory(value)) {
    return value
  }

  return "all"
}

function parseDepartmentFilter(value: string | null): ServiceDepartmentId | "all" {
  if (isServiceDepartmentId(value)) {
    return value
  }

  return "all"
}

export function ServicesPage() {
  const { municipalityName, municipalitySlug } = useWorkspace()
  const { grant } = useActor()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const municipality = useMemo(
    () => ({
      slug: municipalitySlug,
      name: municipalityName,
    }),
    [municipalityName, municipalitySlug]
  )
  const { errorMessage, isLoading, refetch, services } = useServiceListQuery({
    municipality,
  })
  const queryFilter = searchParams.get("q") ?? ""
  const statusFilter = parseStatusFilter(searchParams.get("status"))
  const categoryFilter = parseCategoryFilter(searchParams.get("category"))
  const departmentFilter = parseDepartmentFilter(searchParams.get("department"))
  const canManageServices = hasAccessPolicy(servicesWriteAccess, grant)
  const updateFilters = (
    nextValues: Partial<{
      q: string
      status: ServiceStatus | "all"
      category: ServiceCategory | "all"
      department: ServiceDepartmentId | "all"
    }>
  ) => {
    const nextParams = new URLSearchParams(searchParams)

    if ("q" in nextValues) {
      const nextQuery = nextValues.q?.trim() ?? ""

      if (nextQuery.length > 0) {
        nextParams.set("q", nextQuery)
      } else {
        nextParams.delete("q")
      }
    }

    if ("status" in nextValues) {
      if (nextValues.status && nextValues.status !== "all") {
        nextParams.set("status", nextValues.status)
      } else {
        nextParams.delete("status")
      }
    }

    if ("category" in nextValues) {
      if (nextValues.category && nextValues.category !== "all") {
        nextParams.set("category", nextValues.category)
      } else {
        nextParams.delete("category")
      }
    }

    if ("department" in nextValues) {
      if (nextValues.department && nextValues.department !== "all") {
        nextParams.set("department", nextValues.department)
      } else {
        nextParams.delete("department")
      }
    }

    setSearchParams(nextParams)
  }
  const filteredServices = filterServices(services, {
    query: queryFilter,
    status: statusFilter,
    category: categoryFilter,
    responsibleDepartmentId: departmentFilter,
  })
  const hasActiveFilters = hasActiveServiceFilters({
    query: queryFilter,
    status: statusFilter,
    category: categoryFilter,
    responsibleDepartmentId: departmentFilter,
  })

  return (
    <PageContainer>
      <PageHeading
        actions={
          canManageServices ? (
            <Button asChild type="button">
              <Link to={`/${municipalitySlug}/services/new${location.search}`}>
                Novo serviço
              </Link>
            </Button>
          ) : undefined
        }
        description="Organize o catálogo operacional do município, com situação de atendimento e área responsável por cada serviço."
        eyebrow="Operação municipal"
        title="Serviços"
      />

      <PageSection title="Catálogo operacional">
        {errorMessage ? (
          <PagePanel description={errorMessage} title="Não foi possível carregar os serviços">
            <Button onClick={refetch} type="button" variant="outline">
              Tentar novamente
            </Button>
          </PagePanel>
        ) : (
          <div className="space-y-4">
            <ServiceListFilters
              category={categoryFilter}
              isLoading={isLoading}
              onCategoryChange={(value) => {
                updateFilters({ category: value })
              }}
              onClear={() => {
                setSearchParams(new URLSearchParams())
              }}
              onQueryChange={(value) => {
                updateFilters({ q: value })
              }}
              onResponsibleDepartmentChange={(value) => {
                updateFilters({ department: value })
              }}
              onStatusChange={(value) => {
                updateFilters({ status: value })
              }}
              query={queryFilter}
              responsibleDepartmentId={departmentFilter}
              status={statusFilter}
              totalCount={services.length}
              visibleCount={filteredServices.length}
            />

            <ServiceList
              emptyDescription={
                hasActiveFilters
                  ? "Ajuste a busca ou os filtros para localizar outro serviço."
                  : "Os serviços ofertados pelo município aparecem aqui."
              }
              emptyTitle={
                hasActiveFilters
                  ? "Nenhum serviço encontrado com esses filtros"
                  : "Nenhum serviço cadastrado"
              }
              isLoading={isLoading}
              services={filteredServices}
            />
          </div>
        )}
      </PageSection>
    </PageContainer>
  )
}
