import { describe, expect, it } from "vitest"

import {
  getProtocolOriginModel,
  getProtocolPriorityModel,
  getProtocolStatusModel,
  protocolOriginOptions,
  protocolPriorityOptions,
  protocolStatusOptions,
} from "@/modules/protocols/models/protocol"

describe("protocol domain model", () => {
  it("keeps every protocol status registered with semantic UI metadata", () => {
    expect(protocolStatusOptions.map((status) => status.value)).toEqual([
      "open",
      "in_progress",
      "waiting",
      "returned",
      "reopened",
      "resolved",
      "canceled",
    ])
    expect(getProtocolStatusModel("waiting")).toEqual({
      value: "waiting",
      label: "Em espera",
      color: "warning",
      meaning: "Parado à espera de documento, resposta ou retorno.",
    })
  })

  it("keeps priorities ordered from lowest to highest operational urgency", () => {
    expect(protocolPriorityOptions.map((priority) => priority.value)).toEqual([
      "low",
      "medium",
      "high",
      "urgent",
    ])
    expect(getProtocolPriorityModel("urgent").level).toBeGreaterThan(
      getProtocolPriorityModel("high").level
    )
  })

  it("distinguishes the operational origin of each protocol", () => {
    expect(protocolOriginOptions.map((origin) => origin.value)).toEqual([
      "citizen_request",
      "internal_demand",
      "service_interaction",
    ])
    expect(getProtocolOriginModel("internal_demand").label).toBe(
      "Demanda interna"
    )
  })
})
