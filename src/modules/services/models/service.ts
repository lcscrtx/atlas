import type { AppActorMunicipality } from "@/types/actor"
import type { ServiceDepartmentId } from "@/modules/services/models/service-department"

export type ServiceId = string
export type ServiceStatus = "active" | "inactive"
export type ServiceCategory =
  | "document_request"
  | "maintenance_request"
  | "registration"
  | "appointment"

export type ServiceStatusModel = {
  value: ServiceStatus
  label: string
  meaning: string
}

export type ServiceCategoryModel = {
  value: ServiceCategory
  label: string
  meaning: string
}

export type ServiceMunicipality = AppActorMunicipality

export type MunicipalService = {
  id: ServiceId
  name: string
  description: string
  category: ServiceCategory
  status: ServiceStatus
  responsibleDepartmentId: ServiceDepartmentId
}

export type ServiceReference = Pick<
  MunicipalService,
  "id" | "name" | "category" | "status" | "responsibleDepartmentId"
>

export const serviceStatusModels = {
  active: {
    value: "active",
    label: "Ativo",
    meaning: "Disponível para atendimento e solicitação.",
  },
  inactive: {
    value: "inactive",
    label: "Inativo",
    meaning: "Indisponível temporariamente para solicitação.",
  },
} as const satisfies Record<ServiceStatus, ServiceStatusModel>

export const serviceCategoryModels = {
  document_request: {
    value: "document_request",
    label: "Documentos",
    meaning: "Serviços ligados à emissão ou regularização documental.",
  },
  maintenance_request: {
    value: "maintenance_request",
    label: "Manutenção",
    meaning: "Serviços ligados à conservação, reparos e manutenção urbana.",
  },
  registration: {
    value: "registration",
    label: "Cadastros",
    meaning: "Serviços de inscrição, habilitação e registro municipal.",
  },
  appointment: {
    value: "appointment",
    label: "Agendamentos",
    meaning: "Serviços que exigem reserva prévia de atendimento.",
  },
} as const satisfies Record<ServiceCategory, ServiceCategoryModel>

export const serviceStatusOptions = Object.values(serviceStatusModels)
export const serviceCategoryOptions = Object.values(serviceCategoryModels)

export function getServiceStatusModel(status: ServiceStatus) {
  return serviceStatusModels[status]
}

export function isServiceStatus(value: string | null): value is ServiceStatus {
  return typeof value === "string" && value in serviceStatusModels
}

export function isServiceCategory(value: string | null): value is ServiceCategory {
  return typeof value === "string" && value in serviceCategoryModels
}

export function getServiceCategoryModel(category: ServiceCategory) {
  return serviceCategoryModels[category]
}

export function toServiceReference(
  service: MunicipalService
): ServiceReference {
  return {
    id: service.id,
    name: service.name,
    category: service.category,
    status: service.status,
    responsibleDepartmentId: service.responsibleDepartmentId,
  }
}
