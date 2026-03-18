import { Navigate } from "react-router-dom"

import {
  getFirstNavigationItemForAccess,
  getModuleHref,
} from "@/app/config/navigation"
import { useActor } from "@/app/providers/use-actor"
import { useWorkspace } from "@/app/providers/use-workspace"
import { AccessDeniedState } from "@/app/access/access-denied-state"

export function WorkspaceIndexRoute() {
  const { grant } = useActor()
  const { municipalitySlug } = useWorkspace()
  const firstAccessibleItem = getFirstNavigationItemForAccess(grant)

  if (!firstAccessibleItem) {
    return (
      <AccessDeniedState
        description="O ator atual não possui nenhum módulo habilitado para este município."
        title="Nenhuma área disponível"
      />
    )
  }

  return (
    <Navigate
      replace
      to={getModuleHref(municipalitySlug, firstAccessibleItem.segment)}
    />
  )
}
