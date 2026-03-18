import { describe, expect, it } from "vitest"

import {
  filterProtocols,
  hasActiveProtocolFilters,
} from "@/modules/protocols/lib/filter-protocols"
import type { Protocol } from "@/modules/protocols/models/protocol"

const protocols: Protocol[] = [
  {
    id: "PRT-2026-00124",
    title: "Solicitação de poda preventiva em via pública",
    description: "Pedido registrado para avaliação e execução de poda.",
    citizenName: "Lúcia Martins",
    origin: "citizen_request",
    status: "open",
    priority: "high",
    createdAt: "2026-03-14T09:20:00-03:00",
    updatedAt: "2026-03-14T09:20:00-03:00",
    assignedTo: null,
    history: [],
    resolutionContext: {
      summary: "Aguardando triagem.",
      nextStep: "Definir equipe.",
    },
    municipality: {
      slug: "fortaleza",
      name: "Fortaleza",
    },
  },
  {
    id: "PRT-2026-00118",
    title: "Encaminhamento interno para vistoria de calçamento",
    description: "Demanda interna aberta para inspeção técnica.",
    origin: "internal_demand",
    status: "in_progress",
    priority: "medium",
    createdAt: "2026-03-12T14:05:00-03:00",
    updatedAt: "2026-03-15T08:45:00-03:00",
    assignedTo: null,
    history: [],
    resolutionContext: {
      summary: "Tratamento em andamento.",
    },
    municipality: {
      slug: "fortaleza",
      name: "Fortaleza",
    },
  },
]

describe("filterProtocols", () => {
  it("applies status and priority filters together", () => {
    expect(
      filterProtocols(protocols, {
        search: "",
        status: "open",
        priority: "high",
      }).map((protocol) => protocol.id)
    ).toEqual(["PRT-2026-00124"])
  })

  it("filters by title using case-insensitive contains matching", () => {
    expect(
      filterProtocols(protocols, {
        search: "CALÇAMENTO",
        status: "all",
        priority: "all",
      }).map((protocol) => protocol.id)
    ).toEqual(["PRT-2026-00118"])
  })

  it("finds protocols by identifier with formatting-insensitive matching", () => {
    expect(
      filterProtocols(protocols, {
        search: "prt 2026 00124",
        status: "all",
        priority: "all",
      }).map((protocol) => protocol.id)
    ).toEqual(["PRT-2026-00124"])
  })

  it("finds protocols by citizen name with accent-insensitive matching", () => {
    expect(
      filterProtocols(protocols, {
        search: "lucia martins",
        status: "all",
        priority: "all",
      }).map((protocol) => protocol.id)
    ).toEqual(["PRT-2026-00124"])
  })

  it("also matches visible service terms from the protocol description", () => {
    expect(
      filterProtocols(protocols, {
        search: "inspecao tecnica",
        status: "all",
        priority: "all",
      }).map((protocol) => protocol.id)
    ).toEqual(["PRT-2026-00118"])
  })

  it("returns the queue in a predictable operational order", () => {
    const orderedProtocols = filterProtocols(
      [
        {
          ...protocols[1],
          id: "PRT-2026-00995",
          status: "returned",
          priority: "urgent",
        },
        {
          ...protocols[1],
          id: "PRT-2026-00996",
          status: "waiting",
          priority: "low",
        },
        {
          ...protocols[1],
          id: "PRT-2026-00999",
          status: "resolved",
          priority: "urgent",
        },
        {
          ...protocols[1],
          id: "PRT-2026-01000",
          status: "reopened",
          priority: "medium",
        },
        protocols[1],
        protocols[0],
      ],
      {
        search: "",
        status: "all",
        priority: "all",
      }
    )

    expect(orderedProtocols.map((protocol) => protocol.id)).toEqual([
      "PRT-2026-01000",
      "PRT-2026-00124",
      "PRT-2026-00118",
      "PRT-2026-00996",
      "PRT-2026-00995",
      "PRT-2026-00999",
    ])
  })

  it("tracks when the operational queue has active filters", () => {
    expect(
      hasActiveProtocolFilters({
        search: "poda",
        status: "all",
        priority: "all",
      })
    ).toBe(true)
    expect(
      hasActiveProtocolFilters({
        search: "",
        status: "all",
        priority: "all",
      })
    ).toBe(false)
  })
})
