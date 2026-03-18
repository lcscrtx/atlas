import type {
  AppAccessGrant,
  AppAccessRole,
  AppAccessScope,
  AppPermission,
} from "@/types/navigation"

export type AppActorRole = "mayor" | "secretary" | "operator"

export type AppActorMunicipality = {
  slug: string
  name: string
}

export type AppActorGrantSource =
  | "role-profile"
  | "direct-assignment"
  | "delegation"

export type AppActorGrant = {
  id: string
  label: string
  source: AppActorGrantSource
  scope: AppAccessScope
  roles: readonly AppAccessRole[]
  permissions: readonly AppPermission[]
  municipalitySlug?: string
}

export type AppActor = {
  id: string
  name: string
  role: AppActorRole
  permissions: readonly AppPermission[]
  grants: readonly AppActorGrant[]
  municipality: AppActorMunicipality
}

export type AppActorGrantTemplate = {
  label: string
  source: AppActorGrantSource
  accessRoles: readonly AppAccessRole[]
  scopes: readonly AppAccessScope[]
  permissions: readonly AppPermission[]
}

export type ActorContextValue = {
  actor: AppActor
  grant: AppAccessGrant
}
