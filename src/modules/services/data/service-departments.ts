import type {
  ServiceDepartment,
  ServiceDepartmentId,
} from "@/modules/services/models/service-department"

export const serviceDepartmentOptions = [
  {
    id: "finance",
    name: "Secretaria da Fazenda",
    description: "Serviços tributários, fiscais e de regularização documental.",
  },
  {
    id: "urban-conservation",
    name: "Secretaria de Conservação",
    description: "Serviços de manutenção urbana, reparos e zeladoria.",
  },
  {
    id: "economic-development",
    name: "Secretaria de Desenvolvimento Econômico",
    description: "Serviços de cadastro, licença e apoio a atividades econômicas.",
  },
  {
    id: "citizen-service",
    name: "Central de Atendimento ao Cidadão",
    description: "Serviços de agendamento e triagem de atendimento.",
  },
] as const satisfies readonly ServiceDepartment[]

const serviceDepartmentsById = Object.fromEntries(
  serviceDepartmentOptions.map((department) => [department.id, department])
) as Record<ServiceDepartmentId, ServiceDepartment>

export function isServiceDepartmentId(
  value: string | null
): value is ServiceDepartmentId {
  return typeof value === "string" && value in serviceDepartmentsById
}

export function getServiceDepartment(departmentId: ServiceDepartmentId) {
  return serviceDepartmentsById[departmentId]
}
