import type {
  MunicipalService,
  ServiceCategory,
  ServiceStatus,
} from "@/modules/services/models/service"
import { getServiceDepartment } from "@/modules/services/data/service-departments"
import type { ServiceDepartmentId } from "@/modules/services/models/service-department"
import { getServiceCategoryModel } from "@/modules/services/models/service"

export type ServiceFilterValue<T extends string> = T | "all"

export type ServiceListFilters = {
  query: string
  status: ServiceFilterValue<ServiceStatus>
  category: ServiceFilterValue<ServiceCategory>
  responsibleDepartmentId: ServiceFilterValue<ServiceDepartmentId>
}

export function hasActiveServiceFilters(filters: ServiceListFilters) {
  return (
    filters.query.trim().length > 0 ||
    filters.status !== "all" ||
    filters.category !== "all" ||
    filters.responsibleDepartmentId !== "all"
  )
}

const serviceStatusSortOrder = {
  active: 0,
  inactive: 1,
} as const satisfies Record<ServiceStatus, number>

function normalizeSearchValue(value: string) {
  return value
    .normalize("NFD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("pt-BR")
}

export function filterServices(
  services: readonly MunicipalService[],
  filters: ServiceListFilters
) {
  const normalizedQuery = normalizeSearchValue(filters.query.trim())

  return [...services]
    .filter((service) => {
      if (filters.status !== "all" && service.status !== filters.status) {
        return false
      }

      if (filters.category !== "all" && service.category !== filters.category) {
        return false
      }

      if (
        filters.responsibleDepartmentId !== "all" &&
        service.responsibleDepartmentId !== filters.responsibleDepartmentId
      ) {
        return false
      }

      if (normalizedQuery.length === 0) {
        return true
      }

      const searchableValues = [
        service.id,
        service.name,
        service.description,
        getServiceCategoryModel(service.category).label,
        getServiceDepartment(service.responsibleDepartmentId).name,
      ]

      return searchableValues.some((value) =>
        normalizeSearchValue(value).includes(normalizedQuery)
      )
    })
    .sort((left, right) => {
      const statusDifference =
        serviceStatusSortOrder[left.status] - serviceStatusSortOrder[right.status]

      if (statusDifference !== 0) {
        return statusDifference
      }

      return left.name.localeCompare(right.name, "pt-BR")
    })
}
