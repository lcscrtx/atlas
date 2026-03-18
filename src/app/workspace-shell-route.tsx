import { useParams } from "react-router-dom"

import { resolveRuntimeBootstrapSession } from "@/app/bootstrap/runtime-session"
import { ActorProvider } from "@/app/providers/actor-provider"
import { WorkspaceProvider } from "@/app/providers/workspace-provider"
import { AppShell } from "@/components/core/app-shell"

export function WorkspaceShellRoute() {
  const { municipalitySlug } = useParams()
  const bootstrapSession = resolveRuntimeBootstrapSession(municipalitySlug)

  return (
    <WorkspaceProvider
      municipalitySlug={bootstrapSession.workspace.municipalitySlug}
    >
      <ActorProvider actor={bootstrapSession.actor}>
        <AppShell />
      </ActorProvider>
    </WorkspaceProvider>
  )
}
