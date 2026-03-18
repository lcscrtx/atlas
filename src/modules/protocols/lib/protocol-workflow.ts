import {
  getProtocolPriorityModel,
  getProtocolStatusModel,
  type ProtocolStatus,
} from "@/modules/protocols/models/protocol"

const protocolStatusTransitions = {
  open: ["open", "in_progress", "waiting", "returned", "canceled"],
  in_progress: ["in_progress", "waiting", "returned", "resolved", "canceled"],
  waiting: ["waiting", "in_progress", "returned", "canceled"],
  returned: ["returned", "in_progress", "waiting", "canceled"],
  reopened: ["reopened", "in_progress", "waiting", "returned", "canceled"],
  resolved: ["resolved", "reopened"],
  canceled: ["canceled", "reopened"],
} as const satisfies Record<ProtocolStatus, readonly ProtocolStatus[]>

const finalProtocolStatuses = new Set<ProtocolStatus>(["resolved", "canceled"])

const protocolStatusOperationalContext = {
  open: {
    summary: "Aguardando triagem inicial.",
    nextStep: "Definir responsável e encaminhamento.",
    outcome: "O protocolo segue aberto.",
  },
  in_progress: {
    summary: "Em atendimento pela equipe responsável.",
    nextStep: "Concluir a análise e registrar o encaminhamento.",
    outcome: "O protocolo segue em andamento.",
  },
  waiting: {
    summary: "Aguardando documento, resposta ou retorno.",
    nextStep: "Acompanhar a pendência e retomar o atendimento.",
    outcome: "O protocolo está em espera.",
  },
  returned: {
    summary: "Aguardando ajuste ou complemento.",
    nextStep: "Aguardar o retorno para seguir com o atendimento.",
    outcome: "O protocolo precisa de complemento.",
  },
  reopened: {
    summary: "Reaberto para nova análise.",
    nextStep: "Retomar a análise e definir o próximo encaminhamento.",
    outcome: "O protocolo voltou para atendimento.",
  },
  resolved: {
    summary: "Atendimento concluído.",
    nextStep: undefined,
    outcome: "Protocolo encerrado como resolvido.",
  },
  canceled: {
    summary: "Atendimento encerrado.",
    nextStep: undefined,
    outcome: "Protocolo encerrado como cancelado.",
  },
} as const satisfies Record<
  ProtocolStatus,
  {
    summary: string
    nextStep?: string
    outcome: string
  }
>

export function getProtocolStatusTransitionOptions(status: ProtocolStatus) {
  return protocolStatusTransitions[status].map((value) =>
    getProtocolStatusModel(value)
  )
}

export function canProtocolStatusTransition(
  currentStatus: ProtocolStatus,
  nextStatus: ProtocolStatus
) {
  return (protocolStatusTransitions[currentStatus] as readonly ProtocolStatus[]).includes(
    nextStatus
  )
}

export function getProtocolStatusOperationalContext(status: ProtocolStatus) {
  return protocolStatusOperationalContext[status]
}

export function isProtocolStatusFinal(status: ProtocolStatus) {
  return finalProtocolStatuses.has(status)
}

export function getProtocolPriorityOptions() {
  return [
    getProtocolPriorityModel("low"),
    getProtocolPriorityModel("medium"),
    getProtocolPriorityModel("high"),
    getProtocolPriorityModel("urgent"),
  ]
}
