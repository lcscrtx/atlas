import type {
  ProtocolAssignee,
  ProtocolMunicipality,
} from "@/modules/protocols/models/protocol"

type GetProtocolAssigneesArgs = {
  municipality: ProtocolMunicipality
}

const protocolAssigneeSeed: readonly ProtocolAssignee[] = [
  {
    id: "actor:municipality:secretary",
    name: "Marina Rocha",
    role: "secretary",
  },
  {
    id: "actor:municipality:operator",
    name: "Ana Costa",
    role: "operator",
  },
  {
    id: "actor:municipality:operator:paulo-mendes",
    name: "Paulo Mendes",
    role: "operator",
  },
]

export function getProtocolAssignees({
  municipality,
}: GetProtocolAssigneesArgs) {
  return protocolAssigneeSeed.map((assignee) => ({
    ...assignee,
    id: assignee.id.replace("municipality", municipality.slug),
  }))
}
