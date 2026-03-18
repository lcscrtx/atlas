import type { AppActor, AppActorMunicipality } from "@/types/actor"

export type ProtocolId = string
export type ProtocolDateTime = string

export type ProtocolStatus =
  | "open"
  | "in_progress"
  | "waiting"
  | "returned"
  | "reopened"
  | "resolved"
  | "canceled"

export type ProtocolPriority = "low" | "medium" | "high" | "urgent"

export type ProtocolOrigin =
  | "citizen_request"
  | "internal_demand"
  | "service_interaction"

export type ProtocolStatusColor = "neutral" | "warning" | "success" | "danger"

export type ProtocolStatusModel = {
  value: ProtocolStatus
  label: string
  color: ProtocolStatusColor
  meaning: string
}

export type ProtocolPriorityModel = {
  value: ProtocolPriority
  label: string
  level: 1 | 2 | 3 | 4
}

export type ProtocolOriginModel = {
  value: ProtocolOrigin
  label: string
  meaning: string
}

export type ProtocolMovement = {
  id: string
  occurredAt: ProtocolDateTime
  title: string
  description: string
}

export type ProtocolResolutionContext = {
  summary: string
  outcomeNotes?: string
  closureContext?: string
  nextStep?: string
  recordedAt?: ProtocolDateTime
}

export type ProtocolAssignee = Pick<AppActor, "id" | "name" | "role">

export type ProtocolMunicipality = AppActorMunicipality

export type Protocol = {
  id: ProtocolId
  title: string
  description: string
  citizenName?: string
  origin: ProtocolOrigin
  status: ProtocolStatus
  priority: ProtocolPriority
  createdAt: ProtocolDateTime
  updatedAt: ProtocolDateTime
  assignedTo: ProtocolAssignee | null
  history: readonly ProtocolMovement[]
  resolutionContext: ProtocolResolutionContext
  municipality: ProtocolMunicipality
}

export const protocolStatusModels = {
  open: {
    value: "open",
    label: "Aberto",
    color: "neutral",
    meaning: "Recebido e aguardando triagem.",
  },
  in_progress: {
    value: "in_progress",
    label: "Em andamento",
    color: "warning",
    meaning: "Em atendimento pela equipe responsável.",
  },
  waiting: {
    value: "waiting",
    label: "Em espera",
    color: "warning",
    meaning: "Parado à espera de documento, resposta ou retorno.",
  },
  returned: {
    value: "returned",
    label: "Devolvido",
    color: "warning",
    meaning: "Devolvido para ajuste ou complemento.",
  },
  reopened: {
    value: "reopened",
    label: "Reaberto",
    color: "warning",
    meaning: "Reaberto para nova análise.",
  },
  resolved: {
    value: "resolved",
    label: "Resolvido",
    color: "success",
    meaning: "Atendimento concluído.",
  },
  canceled: {
    value: "canceled",
    label: "Cancelado",
    color: "danger",
    meaning: "Atendimento encerrado por cancelamento.",
  },
} as const satisfies Record<ProtocolStatus, ProtocolStatusModel>

export const protocolPriorityModels = {
  low: {
    value: "low",
    label: "Baixa",
    level: 1,
  },
  medium: {
    value: "medium",
    label: "Média",
    level: 2,
  },
  high: {
    value: "high",
    label: "Alta",
    level: 3,
  },
  urgent: {
    value: "urgent",
    label: "Urgente",
    level: 4,
  },
} as const satisfies Record<ProtocolPriority, ProtocolPriorityModel>

export const protocolOriginModels = {
  citizen_request: {
    value: "citizen_request",
    label: "Solicitação do cidadão",
    meaning: "Pedido aberto por um cidadão.",
  },
  internal_demand: {
    value: "internal_demand",
    label: "Demanda interna",
    meaning: "Pedido criado por uma equipe da prefeitura.",
  },
  service_interaction: {
    value: "service_interaction",
    label: "Atendimento de serviço",
    meaning: "Registro aberto durante um atendimento ou execução de serviço.",
  },
} as const satisfies Record<ProtocolOrigin, ProtocolOriginModel>

export const protocolStatusOptions = Object.values(protocolStatusModels)

export const protocolPriorityOptions = Object.values(protocolPriorityModels)

export const protocolOriginOptions = Object.values(protocolOriginModels)

export function getProtocolStatusModel(status: ProtocolStatus) {
  return protocolStatusModels[status]
}

export function isProtocolStatus(value: string | null): value is ProtocolStatus {
  return (
    typeof value === "string" &&
    value in protocolStatusModels
  )
}

export function getProtocolPriorityModel(priority: ProtocolPriority) {
  return protocolPriorityModels[priority]
}

export function isProtocolPriority(
  value: string | null
): value is ProtocolPriority {
  return (
    typeof value === "string" &&
    value in protocolPriorityModels
  )
}

export function getProtocolOriginModel(origin: ProtocolOrigin) {
  return protocolOriginModels[origin]
}
