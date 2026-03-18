import { createScopedAccessGrantFromActor } from "@/app/access/access-policy"
import { createMockActor } from "@/app/actor/mock-actor"
import {
  defaultMunicipalitySlug,
  formatMunicipalityName,
  normalizeMunicipalitySlug,
} from "@/app/config/runtime"
import type { AppActor, AppActorRole } from "@/types/actor"
import type { AppAccessGrant } from "@/types/navigation"
import type { WorkspaceContextValue } from "@/types/workspace"

const fallbackActorRole: AppActorRole = "secretary"
const fallbackActorName = "Marina Rocha"
const BOOTSTRAP_SESSION_STORAGE_KEY = "atlas-bootstrap-session"

export type AppBootstrapActorSeed = {
  municipalitySlug: string
  name: string
  role: AppActorRole
}

export type AppRuntimeBootstrapSession = {
  actor: AppActor
  grant: AppAccessGrant
  workspace: WorkspaceContextValue
  seed: AppBootstrapActorSeed
}

function sanitizeActorRole(value: string | undefined) {
  const normalizedValue = value?.trim().toLowerCase()

  if (
    normalizedValue === "mayor" ||
    normalizedValue === "secretary" ||
    normalizedValue === "operator"
  ) {
    return normalizedValue
  }

  return fallbackActorRole
}

function getStorage() {
  if (typeof window === "undefined") {
    return null
  }

  return window.sessionStorage
}

function parseBootstrapActorSeed(value: string | null) {
  if (!value) {
    return null
  }

  try {
    const parsedValue = JSON.parse(value) as Partial<AppBootstrapActorSeed>

    if (
      typeof parsedValue !== "object" ||
      parsedValue === null ||
      typeof parsedValue.name !== "string" ||
      typeof parsedValue.municipalitySlug !== "string"
    ) {
      return null
    }

    return {
      municipalitySlug: normalizeMunicipalitySlug(parsedValue.municipalitySlug),
      name: parsedValue.name.trim() || fallbackActorName,
      role: sanitizeActorRole(parsedValue.role),
    } satisfies AppBootstrapActorSeed
  } catch {
    return null
  }
}

function getStoredBootstrapActorSeed() {
  const storage = getStorage()

  if (!storage) {
    return null
  }

  return parseBootstrapActorSeed(
    storage.getItem(BOOTSTRAP_SESSION_STORAGE_KEY)
  )
}

function setStoredBootstrapActorSeed(seed: AppBootstrapActorSeed) {
  const storage = getStorage()

  if (!storage) {
    return
  }

  storage.setItem(BOOTSTRAP_SESSION_STORAGE_KEY, JSON.stringify(seed))
}

function createWorkspaceContext(municipalitySlug: string): WorkspaceContextValue {
  const normalizedSlug = normalizeMunicipalitySlug(municipalitySlug)

  return {
    municipalitySlug: normalizedSlug,
    municipalityName: formatMunicipalityName(normalizedSlug),
  }
}

export function getBootstrapActorSeed(
  requestedMunicipalitySlug?: string
): AppBootstrapActorSeed {
  const envConfiguredMunicipalitySlug =
    import.meta.env.VITE_BOOTSTRAP_MUNICIPALITY_SLUG
  const hasEnvConfiguredBootstrap =
    typeof envConfiguredMunicipalitySlug === "string" &&
    envConfiguredMunicipalitySlug.trim().length > 0

  if (hasEnvConfiguredBootstrap) {
    return {
      municipalitySlug: normalizeMunicipalitySlug(envConfiguredMunicipalitySlug),
      role: sanitizeActorRole(import.meta.env.VITE_BOOTSTRAP_ACTOR_ROLE),
      name:
        import.meta.env.VITE_BOOTSTRAP_ACTOR_NAME?.trim() || fallbackActorName,
    }
  }

  const storedSeed = getStoredBootstrapActorSeed()

  if (storedSeed) {
    return storedSeed
  }

  const seed = {
    municipalitySlug: normalizeMunicipalitySlug(
      requestedMunicipalitySlug ?? defaultMunicipalitySlug
    ),
    role: fallbackActorRole,
    name: fallbackActorName,
  } satisfies AppBootstrapActorSeed

  setStoredBootstrapActorSeed(seed)

  return seed
}

export function resolveRuntimeBootstrapSession(
  requestedMunicipalitySlug?: string
): AppRuntimeBootstrapSession {
  const seed = getBootstrapActorSeed(requestedMunicipalitySlug)
  const actorWorkspace = createWorkspaceContext(seed.municipalitySlug)
  const workspace = createWorkspaceContext(
    requestedMunicipalitySlug ?? actorWorkspace.municipalitySlug
  )
  const actor = createMockActor({
    municipality: actorWorkspace,
    name: seed.name,
    role: seed.role,
  })

  return {
    actor,
    grant: createScopedAccessGrantFromActor(actor, workspace.municipalitySlug),
    workspace,
    seed,
  }
}
