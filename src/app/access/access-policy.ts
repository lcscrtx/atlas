import type {
  AppActor,
  AppActorGrant,
  AppActorGrantTemplate,
} from "@/types/actor"
import type { AppAccessGrant, AppAccessPolicy } from "@/types/navigation"

const emptyAccessGrant: AppAccessGrant = {
  scopes: [],
  roles: [],
  permissions: [],
}

const actorGrantTemplates = {
  mayor: {
    label: "Gestão municipal",
    source: "role-profile",
    accessRoles: ["municipality-admin"],
    scopes: ["municipality"],
    permissions: [
      "overview:read",
      "protocols:read",
      "services:read",
      "services:write",
      "appointments:read",
      "messages:read",
      "reports:read",
      "ai:read",
      "users:read",
      "settings:read",
    ],
  },
  secretary: {
    label: "Coordenação setorial",
    source: "role-profile",
    accessRoles: ["municipality-manager"],
    scopes: ["municipality"],
    permissions: [
      "overview:read",
      "protocols:read",
      "services:read",
      "services:write",
      "appointments:read",
      "messages:read",
      "reports:read",
      "ai:read",
      "users:read",
    ],
  },
  operator: {
    label: "Operação municipal",
    source: "role-profile",
    accessRoles: ["municipality-operator"],
    scopes: ["municipality"],
    permissions: [
      "overview:read",
      "protocols:read",
      "services:read",
      "appointments:read",
      "messages:read",
      "ai:read",
    ],
  },
} satisfies Record<AppActor["role"], AppActorGrantTemplate>

export function getGrantTemplateForActorRole(role: AppActor["role"]) {
  return actorGrantTemplates[role]
}

export function createRoleGrantForActor(actor: AppActor): AppActorGrant {
  const template = getGrantTemplateForActorRole(actor.role)

  return {
    id: `grant:${actor.id}:role`,
    label: template.label,
    source: template.source,
    scope: template.scopes[0],
    roles: template.accessRoles,
    permissions: template.permissions,
    municipalitySlug: template.scopes.includes("municipality")
      ? actor.municipality.slug
      : undefined,
  }
}

function isGrantApplicableToMunicipality(
  grant: AppActorGrant,
  municipalitySlug: string
) {
  if (grant.scope === "platform") {
    return true
  }

  return !grant.municipalitySlug || grant.municipalitySlug === municipalitySlug
}

export function createAccessGrantFromActor(
  actor: AppActor,
  municipalitySlug = actor.municipality.slug
): AppAccessGrant {
  const applicableGrants = actor.grants.filter((grant) =>
    isGrantApplicableToMunicipality(grant, municipalitySlug)
  )

  if (applicableGrants.length === 0 && actor.permissions.length === 0) {
    return emptyAccessGrant
  }

  const scopes = new Set(applicableGrants.map((grant) => grant.scope))
  const roles = new Set(applicableGrants.flatMap((grant) => grant.roles))
  const permissions = new Set([
    ...actor.permissions,
    ...applicableGrants.flatMap((grant) => grant.permissions),
  ])

  return {
    scopes: [...scopes],
    roles: [...roles],
    permissions: [...permissions],
  }
}

export function createScopedAccessGrantFromActor(
  actor: AppActor,
  municipalitySlug: string
) {
  return createAccessGrantFromActor(actor, municipalitySlug)
}

export function hasAccessPolicy(
  policy: AppAccessPolicy,
  grant: AppAccessGrant
) {
  const hasRequiredScope = grant.scopes.includes(policy.scope)
  const hasRequiredRole = policy.roles.some((role) =>
    grant.roles.includes(role)
  )
  const hasRequiredPermissions = policy.permissions.every((permission) =>
    grant.permissions.includes(permission)
  )

  return hasRequiredScope && hasRequiredRole && hasRequiredPermissions
}
