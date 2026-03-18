import { beforeEach, describe, expect, it } from "vitest"

import {
  getProtocolRepository,
  resetProtocolRepository,
  setProtocolRepositoryFailureMode,
} from "@/modules/protocols/repositories/protocol-repository"

const municipality = {
  slug: "fortaleza",
  name: "Fortaleza",
} as const

describe("protocol repository", () => {
  beforeEach(() => {
    resetProtocolRepository()
  })

  it("lists municipality-scoped protocol records through the repository boundary", async () => {
    const repository = getProtocolRepository()
    const protocols = await repository.list({
      municipality,
    })

    expect(protocols.length).toBeGreaterThan(0)
    expect(protocols.every((protocol) => protocol.municipality.slug === "fortaleza")).toBe(true)
  })

  it("finds a protocol detail record by id through the repository boundary", async () => {
    const repository = getProtocolRepository()
    const protocol = await repository.findById({
      municipality,
      protocolId: "PRT-2026-00118",
    })

    expect(protocol?.id).toBe("PRT-2026-00118")
    expect(protocol?.history.length).toBeGreaterThan(0)
  })

  it("updates protocol status and records the operational movement", async () => {
    const repository = getProtocolRepository()
    const protocol = await repository.updateStatus({
      municipality,
      protocolId: "PRT-2026-00118",
      status: "resolved",
    })

    expect(protocol?.status).toBe("resolved")
    expect(protocol?.resolutionContext.recordedAt).toBeTruthy()
    expect(protocol?.resolutionContext.outcomeNotes).toBe(
      "Protocolo encerrado como resolvido."
    )
    expect(protocol?.resolutionContext.closureContext).toBe(
      "Encerramento registrado como resolvido."
    )
    expect(protocol?.history.at(-1)?.title).toBe("Status alterado para Resolvido")
  })

  it("reopens a closed protocol and restores an active operational context", async () => {
    const repository = getProtocolRepository()
    const protocol = await repository.updateStatus({
      municipality,
      protocolId: "PRT-2026-00107",
      status: "reopened",
    })

    expect(protocol?.status).toBe("reopened")
    expect(protocol?.resolutionContext.recordedAt).toBeUndefined()
    expect(protocol?.resolutionContext.nextStep).toBe(
      "Retomar a análise e definir o próximo encaminhamento."
    )
    expect(protocol?.history.at(-1)?.title).toBe("Status alterado para Reaberto")
  })

  it("ignores invalid status jumps outside the allowed workflow path", async () => {
    const repository = getProtocolRepository()
    const protocol = await repository.updateStatus({
      municipality,
      protocolId: "PRT-2026-00124",
      status: "resolved",
    })

    expect(protocol?.status).toBe("open")
    expect(protocol?.history).toHaveLength(1)
  })

  it("updates protocol priority through the repository boundary", async () => {
    const repository = getProtocolRepository()
    const protocol = await repository.updatePriority({
      municipality,
      protocolId: "PRT-2026-00124",
      priority: "urgent",
    })

    expect(protocol?.priority).toBe("urgent")
    expect(protocol?.history.at(-1)?.title).toBe(
      "Prioridade ajustada para Urgente"
    )
  })

  it("assigns a protocol to a municipality actor through the repository boundary", async () => {
    const repository = getProtocolRepository()
    const protocol = await repository.assign({
      municipality,
      protocolId: "PRT-2026-00124",
      assigneeId: "actor:fortaleza:operator:paulo-mendes",
    })

    expect(protocol?.assignedTo?.name).toBe("Paulo Mendes")
    expect(protocol?.history.at(-1)?.title).toBe("Responsável atualizado")
  })

  it("rejects mutation requests when the repository is in failure mode", async () => {
    const repository = getProtocolRepository()
    setProtocolRepositoryFailureMode("status_update")

    await expect(
      repository.updateStatus({
        municipality,
        protocolId: "PRT-2026-00118",
        status: "resolved",
      })
    ).rejects.toThrow("Não foi possível atualizar o status. Tente novamente.")
  })
})
