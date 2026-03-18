import type {
  MunicipalService,
  ServiceMunicipality,
} from "@/modules/services/models/service"

type GetServiceRecordsArgs = {
  municipality: ServiceMunicipality
}

const serviceRecordSeed: readonly MunicipalService[] = [
  {
    id: "SRV-001",
    name: "Emissão de segunda via de inscrição municipal",
    description: "Serviço para solicitar a emissão de segunda via do cadastro municipal.",
    category: "document_request",
    status: "active",
    responsibleDepartmentId: "finance",
  },
  {
    id: "SRV-002",
    name: "Solicitação de poda em via pública",
    description: "Serviço para registrar pedidos de poda preventiva ou corretiva.",
    category: "maintenance_request",
    status: "active",
    responsibleDepartmentId: "urban-conservation",
  },
  {
    id: "SRV-003",
    name: "Cadastro para feira municipal",
    description: "Serviço para inscrição e atualização de permissionários da feira.",
    category: "registration",
    status: "active",
    responsibleDepartmentId: "economic-development",
  },
  {
    id: "SRV-004",
    name: "Agendamento para atendimento tributário",
    description: "Serviço de reserva prévia para atendimento presencial tributário.",
    category: "appointment",
    status: "inactive",
    responsibleDepartmentId: "citizen-service",
  },
] as const

export function getServiceRecords({ municipality }: GetServiceRecordsArgs) {
  void municipality

  return serviceRecordSeed.map((service) => ({ ...service })) satisfies MunicipalService[]
}
