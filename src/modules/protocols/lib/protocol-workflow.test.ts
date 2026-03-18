import { describe, expect, it } from "vitest"

import {
  canProtocolStatusTransition,
  getProtocolStatusOperationalContext,
  getProtocolStatusTransitionOptions,
  isProtocolStatusFinal,
} from "@/modules/protocols/lib/protocol-workflow"

describe("protocol workflow", () => {
  it("keeps status transitions constrained to the operational path", () => {
    expect(
      getProtocolStatusTransitionOptions("open").map((status) => status.value)
    ).toEqual(["open", "in_progress", "waiting", "returned", "canceled"])

    expect(
      getProtocolStatusTransitionOptions("resolved").map((status) => status.value)
    ).toEqual(["resolved", "reopened"])
  })

  it("distinguishes final statuses from active operational statuses", () => {
    expect(isProtocolStatusFinal("resolved")).toBe(true)
    expect(isProtocolStatusFinal("canceled")).toBe(true)
    expect(isProtocolStatusFinal("waiting")).toBe(false)
    expect(isProtocolStatusFinal("reopened")).toBe(false)
  })

  it("does not allow arbitrary jumps outside the defined path", () => {
    expect(canProtocolStatusTransition("open", "resolved")).toBe(false)
    expect(canProtocolStatusTransition("waiting", "reopened")).toBe(false)
    expect(canProtocolStatusTransition("resolved", "reopened")).toBe(true)
  })

  it("provides operator-facing guidance for the new workflow states", () => {
    expect(getProtocolStatusOperationalContext("returned")).toEqual({
      summary: "Aguardando ajuste ou complemento.",
      nextStep: "Aguardar o retorno para seguir com o atendimento.",
      outcome: "O protocolo precisa de complemento.",
    })
  })
})
