import type {
  Protocol,
  ProtocolId,
  ProtocolMunicipality,
} from "@/modules/protocols/models/protocol"

type GetProtocolRecordsArgs = {
  municipality: ProtocolMunicipality
}

const protocolRecordSeed: readonly Omit<Protocol, "municipality">[] = [
  {
    id: "PRT-2026-00124",
    title: "Solicitação de poda preventiva em via pública",
    description:
      "Pedido de poda preventiva em trecho com circulação de pedestres.",
    citizenName: "Lúcia Martins",
    origin: "citizen_request",
    status: "open",
    priority: "high",
    createdAt: "2026-03-14T09:20:00-03:00",
    updatedAt: "2026-03-14T09:20:00-03:00",
    assignedTo: null,
    history: [
      {
        id: "movement:00124:opened",
        occurredAt: "2026-03-14T09:20:00-03:00",
        title: "Abertura registrada",
        description:
          "Solicitação recebida e enviada para triagem.",
      },
    ],
    resolutionContext: {
      summary:
        "A solicitação aguarda triagem antes do envio para a equipe responsável.",
      nextStep: "Definir a equipe responsável e a prioridade.",
    },
  },
  {
    id: "PRT-2026-00118",
    title: "Encaminhamento interno para vistoria de calçamento",
    description:
      "Demanda interna para vistoria técnica de calçamento.",
    origin: "internal_demand",
    status: "in_progress",
    priority: "medium",
    createdAt: "2026-03-12T14:05:00-03:00",
    updatedAt: "2026-03-15T08:45:00-03:00",
    assignedTo: {
      id: "actor:fortaleza:operator",
      name: "Ana Costa",
      role: "operator",
    },
    history: [
      {
        id: "movement:00118:opened",
        occurredAt: "2026-03-12T14:05:00-03:00",
        title: "Demanda aberta pela secretaria",
        description:
          "Demanda aberta para vistoria técnica do trecho informado.",
      },
      {
        id: "movement:00118:assigned",
        occurredAt: "2026-03-13T09:10:00-03:00",
        title: "Responsável designado",
        description:
          "A equipe assumiu a vistoria e a preparação do parecer.",
      },
      {
        id: "movement:00118:updated",
        occurredAt: "2026-03-15T08:45:00-03:00",
        title: "Tratamento em andamento",
        description:
          "O caso segue em análise antes da definição do encaminhamento.",
      },
    ],
    resolutionContext: {
      summary:
        "O desfecho depende do resultado da vistoria.",
      outcomeNotes:
        "A decisão será registrada após a vistoria e o retorno à secretaria.",
      nextStep: "Concluir o parecer e retornar à secretaria.",
    },
  },
  {
    id: "PRT-2026-00112",
    title: "Solicitação aguardando complemento documental",
    description:
      "Atendimento em espera até o envio do documento complementar.",
    citizenName: "Fernanda Souza",
    origin: "citizen_request",
    status: "waiting",
    priority: "medium",
    createdAt: "2026-03-11T10:40:00-03:00",
    updatedAt: "2026-03-15T13:25:00-03:00",
    assignedTo: {
      id: "actor:fortaleza:secretary",
      name: "Marina Rocha",
      role: "secretary",
    },
    history: [
      {
        id: "movement:00112:opened",
        occurredAt: "2026-03-11T10:40:00-03:00",
        title: "Solicitação recebida",
        description:
          "Registro incluído na fila para conferência da documentação.",
      },
      {
        id: "movement:00112:waiting",
        occurredAt: "2026-03-15T13:25:00-03:00",
        title: "Atendimento colocado em espera",
        description:
          "O atendimento depende do envio do comprovante complementar.",
      },
    ],
    resolutionContext: {
      summary:
        "O atendimento aguarda o documento para seguir.",
      outcomeNotes:
        "Sem o comprovante, o protocolo não pode avançar.",
      nextStep: "Acompanhar o envio do comprovante complementar.",
    },
  },
  {
    id: "PRT-2026-00107",
    title: "Solicitação de segunda via de inscrição municipal",
    description:
      "Pedido de segunda via concluído após conferência documental.",
    citizenName: "Roberto Lima",
    origin: "service_interaction",
    status: "resolved",
    priority: "low",
    createdAt: "2026-03-10T11:30:00-03:00",
    updatedAt: "2026-03-13T16:10:00-03:00",
    assignedTo: {
      id: "actor:fortaleza:secretary",
      name: "Marina Rocha",
      role: "secretary",
    },
    history: [
      {
        id: "movement:00107:opened",
        occurredAt: "2026-03-10T11:30:00-03:00",
        title: "Protocolo aberto no balcão de serviço",
        description:
          "Solicitação recebida com a documentação inicial.",
      },
      {
        id: "movement:00107:validated",
        occurredAt: "2026-03-11T15:20:00-03:00",
        title: "Documentação validada",
        description:
          "A conferência confirmou a regularidade do pedido.",
      },
      {
        id: "movement:00107:resolved",
        occurredAt: "2026-03-13T16:10:00-03:00",
        title: "Atendimento concluído",
        description:
          "A segunda via foi emitida e o protocolo foi encerrado.",
      },
    ],
    resolutionContext: {
      summary:
        "Emissão concluída e entregue ao solicitante.",
      outcomeNotes:
        "A segunda via foi emitida e disponibilizada no atendimento.",
      closureContext:
        "Encerrado após a conclusão do atendimento.",
      recordedAt: "2026-03-13T16:10:00-03:00",
    },
  },
  {
    id: "PRT-2026-00099",
    title: "Registro cancelado de revisão cadastral",
    description:
      "Protocolo encerrado após inconsistência identificada na abertura.",
    citizenName: "Carlos Nascimento",
    origin: "citizen_request",
    status: "canceled",
    priority: "urgent",
    createdAt: "2026-03-08T10:00:00-03:00",
    updatedAt: "2026-03-08T12:15:00-03:00",
    assignedTo: {
      id: "actor:fortaleza:secretary",
      name: "Marina Rocha",
      role: "secretary",
    },
    history: [
      {
        id: "movement:00099:opened",
        occurredAt: "2026-03-08T10:00:00-03:00",
        title: "Abertura registrada",
        description:
          "Solicitação recebida para análise cadastral preliminar.",
      },
      {
        id: "movement:00099:canceled",
        occurredAt: "2026-03-08T12:15:00-03:00",
        title: "Cancelamento formalizado",
        description:
          "O protocolo foi encerrado após identificação de inconsistência impeditiva.",
      },
    ],
    resolutionContext: {
      summary:
        "O protocolo foi cancelado por inconsistência na abertura.",
      outcomeNotes:
        "A inconsistência foi comunicada e o atendimento não seguiu.",
      closureContext:
        "Encerrado após o cancelamento do pedido.",
      recordedAt: "2026-03-08T12:15:00-03:00",
    },
  },
]

export function getProtocolRecords({ municipality }: GetProtocolRecordsArgs) {
  return protocolRecordSeed.map((record) => ({
    ...record,
    municipality,
  })) satisfies Protocol[]
}

export function getProtocolById(
  args: GetProtocolRecordsArgs & { protocolId: ProtocolId }
) {
  return (
    getProtocolRecords(args).find(
      (protocol) => protocol.id === args.protocolId
    ) ?? null
  )
}
