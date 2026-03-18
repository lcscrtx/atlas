import { createRoleGrantForActor } from "@/app/access/access-policy"
import type { AppActor, AppActorRole } from "@/types/actor"
import type { AppPermission } from "@/types/navigation"
import type { WorkspaceContextValue } from "@/types/workspace"

type CreateMockActorArgs = {
  municipality: WorkspaceContextValue
  name?: string
  role?: AppActorRole
  permissions?: readonly AppPermission[]
}

const defaultActorRole: AppActorRole = "secretary"

export function createMockActor({
  municipality,
  name = "Marina Rocha",
  role = defaultActorRole,
  permissions = [],
}: CreateMockActorArgs): AppActor {
  const actor: AppActor = {
    id: `actor:${municipality.municipalitySlug}:${role}`,
    name,
    role,
    permissions,
    grants: [],
    municipality: {
      slug: municipality.municipalitySlug,
      name: municipality.municipalityName,
    },
  }

  return {
    ...actor,
    grants: [createRoleGrantForActor(actor)],
  }
}
