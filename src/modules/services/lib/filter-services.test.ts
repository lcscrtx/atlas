import { describe, expect, it } from "vitest"

import { filterServices } from "@/modules/services/lib/filter-services"
import type { MunicipalService } from "@/modules/services/models/service"

const serviceFixtures: MunicipalService[] = [
  {
    id: "SRV-002",
    name: "Solicitação de poda em via pública",
    description: "Serviço de poda.",
    category: "maintenance_request",
    status: "active",
    responsibleDepartmentId: "urban-conservation",
  },
  {
    id: "SRV-004",
    name: "Agendamento para atendimento tributário",
    description: "Serviço de agendamento.",
    category: "appointment",
    status: "inactive",
    responsibleDepartmentId: "citizen-service",
  },
  {
    id: "SRV-001",
    name: "Emissão de segunda via",
    description: "Serviço documental.",
    category: "document_request",
    status: "active",
    responsibleDepartmentId: "finance",
  },
]

describe("filterServices", () => {
  it("filters the catalog by status", () => {
    expect(
      filterServices(serviceFixtures, {
        query: "",
        status: "inactive",
        category: "all",
        responsibleDepartmentId: "all",
      }).map(
        (service) => service.id
      )
    ).toEqual(["SRV-004"])
  })

  it("keeps active services first and sorts by name inside the same status", () => {
    expect(
      filterServices(serviceFixtures, {
        query: "",
        status: "all",
        category: "all",
        responsibleDepartmentId: "all",
      }).map(
        (service) => service.id
      )
    ).toEqual(["SRV-001", "SRV-002", "SRV-004"])
  })

  it("supports search by code, description, category label, and department name", () => {
    expect(
      filterServices(serviceFixtures, {
        query: "cidadao",
        status: "all",
        category: "all",
        responsibleDepartmentId: "all",
      }).map((service) => service.id)
    ).toEqual(["SRV-004"])

    expect(
      filterServices(serviceFixtures, {
        query: "documental",
        status: "all",
        category: "all",
        responsibleDepartmentId: "all",
      }).map((service) => service.id)
    ).toEqual(["SRV-001"])
  })

  it("filters by category and responsible department", () => {
    expect(
      filterServices(serviceFixtures, {
        query: "",
        status: "all",
        category: "maintenance_request",
        responsibleDepartmentId: "urban-conservation",
      }).map((service) => service.id)
    ).toEqual(["SRV-002"])
  })
})
