import { beforeEach, describe, expect, it } from "vitest"

import {
  getServiceRepository,
  resetServiceRepository,
} from "@/modules/services/repositories/service-repository"

const municipality = {
  slug: "fortaleza",
  name: "Fortaleza",
} as const

describe("service-repository", () => {
  beforeEach(() => {
    resetServiceRepository()
  })

  it("creates a service with a stable generated identifier", async () => {
    const repository = getServiceRepository()

    const createdService = await repository.create({
      municipality,
      name: "Cadastro de ambulante eventual",
      description: "Serviço para cadastrar comércio eventual em eventos municipais.",
      category: "registration",
      status: "active",
      responsibleDepartmentId: "economic-development",
    })

    expect(createdService.id).toBe("SRV-005")

    const services = await repository.list({ municipality })
    expect(services[0]?.id).toBe("SRV-005")
  })

  it("rejects invalid updates instead of silently preserving previous values", async () => {
    const repository = getServiceRepository()

    await expect(
      repository.update({
        municipality,
        serviceId: "SRV-001",
        name: "   ",
        description: "Descrição válida",
        category: "document_request",
        status: "active",
        responsibleDepartmentId: "finance",
      })
    ).rejects.toThrow("Revise os campos obrigatórios antes de salvar o serviço.")
  })
})
