import { isServiceDepartmentId } from "@/modules/services/data/service-departments"
import {
  isServiceCategory,
  isServiceStatus,
  type ServiceCategory,
  type ServiceStatus,
} from "@/modules/services/models/service"
import type { ServiceDepartmentId } from "@/modules/services/models/service-department"

export type ServiceFormDraft = {
  name: string
  description: string
  category: string
  status: string
  responsibleDepartmentId: string
}

export type ServiceFormValues = {
  name: string
  description: string
  category: ServiceCategory
  status: ServiceStatus
  responsibleDepartmentId: ServiceDepartmentId
}

export type ServiceFormErrors = Partial<Record<keyof ServiceFormDraft, string>>

export function createEmptyServiceFormDraft(): ServiceFormDraft {
  return {
    name: "",
    description: "",
    category: "",
    status: "active",
    responsibleDepartmentId: "",
  }
}

export function createServiceFormDraft(
  values: Partial<ServiceFormDraft> = {}
): ServiceFormDraft {
  return {
    ...createEmptyServiceFormDraft(),
    ...values,
  }
}

export function createComparableServiceFormDraft(values: ServiceFormDraft) {
  return {
    ...values,
    name: values.name.trim(),
    description: values.description.trim(),
  }
}

export function validateServiceFormDraft(draft: ServiceFormDraft):
  | {
      ok: true
      values: ServiceFormValues
    }
  | {
      ok: false
      errors: ServiceFormErrors
    } {
  const name = draft.name.trim()
  const description = draft.description.trim()
  const errors: ServiceFormErrors = {}

  if (name.length === 0) {
    errors.name = "Informe o nome do serviço."
  }

  if (description.length === 0) {
    errors.description = "Descreva o serviço para o catálogo."
  }

  if (!isServiceCategory(draft.category)) {
    errors.category = "Selecione a categoria do serviço."
  }

  if (!isServiceStatus(draft.status)) {
    errors.status = "Selecione uma situação válida para o serviço."
  }

  if (!isServiceDepartmentId(draft.responsibleDepartmentId)) {
    errors.responsibleDepartmentId = "Selecione a área responsável."
  }

  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      errors,
    }
  }

  return {
    ok: true,
    values: {
      name,
      description,
      category: draft.category as ServiceCategory,
      status: draft.status as ServiceStatus,
      responsibleDepartmentId:
        draft.responsibleDepartmentId as ServiceDepartmentId,
    },
  }
}
