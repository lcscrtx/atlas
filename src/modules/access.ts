import type {
  AppAccessPolicy,
  AppAccessRole,
  AppPermission,
} from "@/types/navigation"

export const municipalityOperationalRoles = [
  "municipality-admin",
  "municipality-manager",
  "municipality-operator",
] as const satisfies readonly AppAccessRole[]

export const municipalityAnalystRoles = [
  "municipality-admin",
  "municipality-manager",
  "municipality-analyst",
] as const satisfies readonly AppAccessRole[]

export const municipalityAdministrativeRoles = [
  "municipality-admin",
  "municipality-manager",
] as const satisfies readonly AppAccessRole[]

export const municipalityOwnerRoles = [
  "municipality-admin",
] as const satisfies readonly AppAccessRole[]

export function createMunicipalityAccess(
  permissions: readonly AppPermission[],
  roles: readonly AppAccessRole[]
): AppAccessPolicy {
  return {
    scope: "municipality",
    permissions,
    roles,
  }
}
