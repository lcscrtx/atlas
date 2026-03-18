export type ServiceDepartmentId =
  | "finance"
  | "urban-conservation"
  | "economic-development"
  | "citizen-service"

export type ServiceDepartment = {
  id: ServiceDepartmentId
  name: string
  description: string
}
