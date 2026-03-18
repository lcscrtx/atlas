import { getProtocolAssignees } from "@/modules/protocols/data/protocol-assignees"
import { getProtocolRecords } from "@/modules/protocols/data/protocol-records"
import {
  canProtocolStatusTransition,
  getProtocolStatusOperationalContext,
  isProtocolStatusFinal,
} from "@/modules/protocols/lib/protocol-workflow"
import {
  getProtocolPriorityModel,
  getProtocolStatusModel,
  type Protocol,
  type ProtocolAssignee,
  type ProtocolId,
  type ProtocolMunicipality,
  type ProtocolPriority,
  type ProtocolStatus,
} from "@/modules/protocols/models/protocol"

export type ListProtocolsArgs = {
  municipality: ProtocolMunicipality
}

export type GetProtocolDetailArgs = ListProtocolsArgs & {
  protocolId: ProtocolId
}

export type UpdateProtocolStatusArgs = GetProtocolDetailArgs & {
  status: ProtocolStatus
}

export type UpdateProtocolPriorityArgs = GetProtocolDetailArgs & {
  priority: ProtocolPriority
}

export type AssignProtocolArgs = GetProtocolDetailArgs & {
  assigneeId: string | null
}

type ProtocolRepositoryListener = () => void

export type ProtocolRepository = {
  subscribe(listener: ProtocolRepositoryListener): () => void
  list(args: ListProtocolsArgs): Promise<Protocol[]>
  findById(args: GetProtocolDetailArgs): Promise<Protocol | null>
  listAssignableActors(args: ListProtocolsArgs): Promise<ProtocolAssignee[]>
  updateStatus(args: UpdateProtocolStatusArgs): Promise<Protocol | null>
  updatePriority(args: UpdateProtocolPriorityArgs): Promise<Protocol | null>
  assign(args: AssignProtocolArgs): Promise<Protocol | null>
}

export type ProtocolRepositoryFailureMode =
  | "list"
  | "detail"
  | "assignees"
  | "status_update"
  | "priority_update"
  | "assignment_update"

const protocolRecordsByMunicipality = new Map<string, Protocol[]>()
const repositoryListeners = new Set<ProtocolRepositoryListener>()
const PROTOCOL_READINESS_DELAY_MS = 160

let protocolRepositoryFailureMode: ProtocolRepositoryFailureMode | null = null

function emitRepositoryChange() {
  repositoryListeners.forEach((listener) => listener())
}

function getProtocolRepositoryFailureMessage(
  operation: ProtocolRepositoryFailureMode
) {
  if (operation === "list") {
    return "Não foi possível carregar os protocolos. Tente novamente."
  }

  if (operation === "detail") {
    return "Não foi possível carregar este protocolo. Tente novamente."
  }

  if (operation === "status_update") {
    return "Não foi possível atualizar o status. Tente novamente."
  }

  if (operation === "priority_update") {
    return "Não foi possível atualizar a prioridade. Tente novamente."
  }

  if (operation === "assignment_update") {
    return "Não foi possível atualizar o responsável. Tente novamente."
  }

  return "Não foi possível carregar os responsáveis. Tente novamente."
}

function withProtocolReadiness<T>(
  operation: ProtocolRepositoryFailureMode,
  resolver: () => T
) {
  return new Promise<T>((resolve, reject) => {
    window.setTimeout(() => {
      if (protocolRepositoryFailureMode === operation) {
        reject(new Error(getProtocolRepositoryFailureMessage(operation)))
        return
      }

      resolve(resolver())
    }, PROTOCOL_READINESS_DELAY_MS)
  })
}

function withProtocolMutation<T>(
  operation: Extract<
    ProtocolRepositoryFailureMode,
    "status_update" | "priority_update" | "assignment_update"
  >,
  resolver: () => T
) {
  if (protocolRepositoryFailureMode === operation) {
    return Promise.reject(
      new Error(getProtocolRepositoryFailureMessage(operation))
    )
  }

  try {
    return Promise.resolve(resolver())
  } catch (error) {
    return Promise.reject(error)
  }
}

function ensureMunicipalityRecords(municipality: ProtocolMunicipality) {
  const existingRecords = protocolRecordsByMunicipality.get(municipality.slug)

  if (existingRecords) {
    return existingRecords
  }

  const seededRecords = getProtocolRecords({ municipality })
  protocolRecordsByMunicipality.set(municipality.slug, seededRecords)

  return seededRecords
}

function createProtocolSnapshot(protocol: Protocol) {
  return {
    ...protocol,
    assignedTo: protocol.assignedTo ? { ...protocol.assignedTo } : null,
    history: protocol.history.map((movement) => ({ ...movement })),
    resolutionContext: { ...protocol.resolutionContext },
    municipality: { ...protocol.municipality },
  }
}

function listProtocolSnapshots(municipality: ProtocolMunicipality) {
  return ensureMunicipalityRecords(municipality).map(createProtocolSnapshot)
}

function getProtocolSnapshot({
  municipality,
  protocolId,
}: GetProtocolDetailArgs) {
  const protocol = ensureMunicipalityRecords(municipality).find(
    (record) => record.id === protocolId
  )

  return protocol ? createProtocolSnapshot(protocol) : null
}

function createMovementId(protocolId: ProtocolId, action: string) {
  return `movement:${protocolId}:${action}:${Date.now()}`
}

function updateProtocolRecord(
  municipality: ProtocolMunicipality,
  protocolId: ProtocolId,
  updater: (protocol: Protocol) => Protocol
) {
  const currentRecords = ensureMunicipalityRecords(municipality)
  let updatedProtocol: Protocol | null = null

  const nextRecords = currentRecords.map((protocol) => {
    if (protocol.id !== protocolId) {
      return protocol
    }

    updatedProtocol = updater(protocol)
    return updatedProtocol
  })

  if (!updatedProtocol) {
    return null
  }

  protocolRecordsByMunicipality.set(municipality.slug, nextRecords)
  emitRepositoryChange()

  return createProtocolSnapshot(updatedProtocol)
}

function appendProtocolMovement(
  protocol: Protocol,
  title: string,
  description: string,
  occurredAt: string
) {
  return [
    ...protocol.history,
    {
      id: createMovementId(protocol.id, title.toLocaleLowerCase("pt-BR")),
      occurredAt,
      title,
      description,
    },
  ]
}

const localProtocolRepository: ProtocolRepository = {
  subscribe(listener) {
    repositoryListeners.add(listener)

    return () => {
      repositoryListeners.delete(listener)
    }
  },
  list({ municipality }) {
    return withProtocolReadiness("list", () => listProtocolSnapshots(municipality))
  },
  findById({ municipality, protocolId }) {
    return withProtocolReadiness("detail", () =>
      getProtocolSnapshot({ municipality, protocolId })
    )
  },
  listAssignableActors({ municipality }) {
    return withProtocolReadiness("assignees", () =>
      getProtocolAssignees({ municipality })
    )
  },
  async updateStatus({ municipality, protocolId, status }) {
    return withProtocolMutation("status_update", () =>
      updateProtocolRecord(municipality, protocolId, (protocol) => {
        if (protocol.status === status) {
          return protocol
        }

        if (!canProtocolStatusTransition(protocol.status, status)) {
          return protocol
        }

        const now = new Date().toISOString()
        const nextStatus = getProtocolStatusModel(status)
        const nextStatusContext = getProtocolStatusOperationalContext(status)
        const isFinalStatus = isProtocolStatusFinal(status)

        return {
          ...protocol,
          status,
          updatedAt: now,
          history: appendProtocolMovement(
            protocol,
            `Status alterado para ${nextStatus.label}`,
            nextStatusContext.summary,
            now
          ),
          resolutionContext: {
            summary: nextStatusContext.summary,
            outcomeNotes: nextStatusContext.outcome,
            closureContext: isFinalStatus
              ? `Encerramento registrado como ${nextStatus.label.toLocaleLowerCase("pt-BR")}.`
              : status === "reopened"
                ? "O encerramento anterior foi revisto e o protocolo voltou para tratamento."
                : undefined,
            recordedAt: isFinalStatus ? now : undefined,
            nextStep: nextStatusContext.nextStep,
          },
        }
      })
    )
  },
  async updatePriority({ municipality, protocolId, priority }) {
    return withProtocolMutation("priority_update", () =>
      updateProtocolRecord(municipality, protocolId, (protocol) => {
        if (protocol.priority === priority) {
          return protocol
        }

        const now = new Date().toISOString()
        const nextPriority = getProtocolPriorityModel(priority)

        return {
          ...protocol,
          priority,
          updatedAt: now,
          history: appendProtocolMovement(
            protocol,
            `Prioridade ajustada para ${nextPriority.label}`,
            `Prioridade alterada para ${nextPriority.label.toLocaleLowerCase("pt-BR")}.`,
            now
          ),
        }
      })
    )
  },
  async assign({ municipality, protocolId, assigneeId }) {
    const availableAssignees = getProtocolAssignees({ municipality })

    return withProtocolMutation("assignment_update", () =>
      updateProtocolRecord(municipality, protocolId, (protocol) => {
        const nextAssignee =
          availableAssignees.find((assignee) => assignee.id === assigneeId) ?? null

        if (protocol.assignedTo?.id === nextAssignee?.id) {
          return protocol
        }

        const now = new Date().toISOString()
        const assignmentDescription = nextAssignee
          ? `Protocolo atribuído a ${nextAssignee.name}.`
          : "Responsável removido. O protocolo voltou para a fila sem responsável."

        return {
          ...protocol,
          assignedTo: nextAssignee,
          updatedAt: now,
          history: appendProtocolMovement(
            protocol,
            nextAssignee ? "Responsável atualizado" : "Atribuição removida",
            assignmentDescription,
            now
          ),
        }
      })
    )
  },
}

export function getProtocolRepository() {
  return localProtocolRepository
}

export function resetProtocolRepository() {
  protocolRecordsByMunicipality.clear()
  protocolRepositoryFailureMode = null
  emitRepositoryChange()
}

export function setProtocolRepositoryFailureMode(
  mode: ProtocolRepositoryFailureMode | null
) {
  protocolRepositoryFailureMode = mode
}
