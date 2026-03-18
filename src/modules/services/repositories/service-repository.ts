import { getServiceRecords } from "@/modules/services/data/service-records"
import {
  createEmptyServiceFormDraft,
  validateServiceFormDraft,
} from "@/modules/services/lib/service-form"
import type {
  MunicipalService,
  ServiceCategory,
  ServiceId,
  ServiceMunicipality,
  ServiceStatus,
} from "@/modules/services/models/service"
import type { ServiceDepartmentId } from "@/modules/services/models/service-department"

export type ListServicesArgs = {
  municipality: ServiceMunicipality
}

export type GetServiceDetailArgs = ListServicesArgs & {
  serviceId: ServiceId
}

export type UpdateServiceArgs = GetServiceDetailArgs & {
  name: string
  description: string
  category: ServiceCategory
  status: ServiceStatus
  responsibleDepartmentId: ServiceDepartmentId
}

export type CreateServiceArgs = ListServicesArgs & {
  name: string
  description: string
  category: ServiceCategory
  status: ServiceStatus
  responsibleDepartmentId: ServiceDepartmentId
}

type ServiceRepositoryListener = () => void

export type ServiceRepository = {
  subscribe(listener: ServiceRepositoryListener): () => void
  list(args: ListServicesArgs): Promise<MunicipalService[]>
  findById(args: GetServiceDetailArgs): Promise<MunicipalService | null>
  create(args: CreateServiceArgs): Promise<MunicipalService>
  update(args: UpdateServiceArgs): Promise<MunicipalService | null>
}

export type ServiceRepositoryFailureMode =
  | "list"
  | "detail"
  | "create"
  | "update"

const serviceRecordsByMunicipality = new Map<string, MunicipalService[]>()
const repositoryListeners = new Set<ServiceRepositoryListener>()
const SERVICE_READINESS_DELAY_MS = 140

let serviceRepositoryFailureMode: ServiceRepositoryFailureMode | null = null

function emitRepositoryChange() {
  repositoryListeners.forEach((listener) => listener())
}

function getServiceRepositoryFailureMessage(
  operation: ServiceRepositoryFailureMode
) {
  if (operation === "detail") {
    return "Não foi possível carregar este serviço. Tente novamente."
  }

  if (operation === "create") {
    return "Não foi possível cadastrar o serviço. Tente novamente."
  }

  if (operation === "update") {
    return "Não foi possível salvar o serviço. Tente novamente."
  }

  return "Não foi possível carregar os serviços. Tente novamente."
}

function withServiceReadiness<T>(
  operation: Extract<ServiceRepositoryFailureMode, "list" | "detail">,
  resolver: () => T
) {
  return new Promise<T>((resolve, reject) => {
    window.setTimeout(() => {
      if (serviceRepositoryFailureMode === operation) {
        reject(new Error(getServiceRepositoryFailureMessage(operation)))
        return
      }

      resolve(resolver())
    }, SERVICE_READINESS_DELAY_MS)
  })
}

function withServiceMutation<T>(
  operation: Extract<ServiceRepositoryFailureMode, "create" | "update">,
  resolver: () => T
) {
  if (serviceRepositoryFailureMode === operation) {
    return Promise.reject(
      new Error(getServiceRepositoryFailureMessage(operation))
    )
  }

  try {
    return Promise.resolve(resolver())
  } catch (error) {
    return Promise.reject(error)
  }
}

function validateServiceMutationInput(
  operation: "create" | "update",
  args: {
  name: string
  description: string
  category: ServiceCategory
  status: ServiceStatus
  responsibleDepartmentId: ServiceDepartmentId
}
) {
  const validation = validateServiceFormDraft({
    ...createEmptyServiceFormDraft(),
    ...args,
  })

  if (!validation.ok) {
    throw new Error(
      operation === "create"
        ? "Revise os campos obrigatórios antes de cadastrar o serviço."
        : "Revise os campos obrigatórios antes de salvar o serviço."
    )
  }

  return validation.values
}

function getNextServiceId(services: readonly MunicipalService[]) {
  const currentMaxId = services.reduce((highestId, service) => {
    const match = service.id.match(/^SRV-(\d+)$/)
    const numericValue = match ? Number(match[1]) : 0

    return Math.max(highestId, numericValue)
  }, 0)

  return `SRV-${String(currentMaxId + 1).padStart(3, "0")}`
}

function ensureMunicipalityRecords(municipality: ServiceMunicipality) {
  const existingRecords = serviceRecordsByMunicipality.get(municipality.slug)

  if (existingRecords) {
    return existingRecords
  }

  const seededRecords = getServiceRecords({ municipality })
  serviceRecordsByMunicipality.set(municipality.slug, seededRecords)

  return seededRecords
}

function listServiceSnapshots(municipality: ServiceMunicipality) {
  return ensureMunicipalityRecords(municipality).map((service) => ({
    ...service,
  }))
}

function getServiceSnapshot({
  municipality,
  serviceId,
}: GetServiceDetailArgs) {
  const service = ensureMunicipalityRecords(municipality).find(
    (record) => record.id === serviceId
  )

  return service ? { ...service } : null
}

function updateServiceRecord(
  municipality: ServiceMunicipality,
  serviceId: ServiceId,
  updater: (service: MunicipalService) => MunicipalService
) {
  const currentRecords = ensureMunicipalityRecords(municipality)
  let updatedService: MunicipalService | null = null

  const nextRecords = currentRecords.map((service) => {
    if (service.id !== serviceId) {
      return service
    }

    updatedService = updater(service)
    return updatedService
  })

  if (!updatedService) {
    return null
  }

  serviceRecordsByMunicipality.set(municipality.slug, nextRecords)
  emitRepositoryChange()

  const serviceSnapshot = nextRecords.find((service) => service.id === serviceId)

  if (!serviceSnapshot) {
    return null
  }

  return { ...serviceSnapshot }
}

const localServiceRepository: ServiceRepository = {
  subscribe(listener) {
    repositoryListeners.add(listener)

    return () => {
      repositoryListeners.delete(listener)
    }
  },
  list({ municipality }) {
    return withServiceReadiness("list", () => listServiceSnapshots(municipality))
  },
  findById({ municipality, serviceId }) {
    return withServiceReadiness("detail", () =>
      getServiceSnapshot({ municipality, serviceId })
    )
  },
  create({ municipality, name, description, category, status, responsibleDepartmentId }) {
    return withServiceMutation("create", () => {
      const validatedValues = validateServiceMutationInput("create", {
        name,
        description,
        category,
        status,
        responsibleDepartmentId,
      })
      const currentRecords = ensureMunicipalityRecords(municipality)
      const createdService: MunicipalService = {
        id: getNextServiceId(currentRecords),
        ...validatedValues,
      }

      serviceRecordsByMunicipality.set(municipality.slug, [
        createdService,
        ...currentRecords,
      ])
      emitRepositoryChange()

      return { ...createdService }
    })
  },
  update({
    municipality,
    serviceId,
    name,
    description,
    category,
    status,
    responsibleDepartmentId,
  }) {
    return withServiceMutation("update", () => {
      const validatedValues = validateServiceMutationInput("update", {
        name,
        description,
        category,
        status,
        responsibleDepartmentId,
      })

      return updateServiceRecord(municipality, serviceId, (service) => ({
        ...service,
        ...validatedValues,
      }))
    })
  },
}

export function getServiceRepository() {
  return localServiceRepository
}

export function setServiceRepositoryFailureMode(
  mode: ServiceRepositoryFailureMode | null
) {
  serviceRepositoryFailureMode = mode
  emitRepositoryChange()
}

export function resetServiceRepository() {
  serviceRepositoryFailureMode = null
  serviceRecordsByMunicipality.clear()
  emitRepositoryChange()
}
