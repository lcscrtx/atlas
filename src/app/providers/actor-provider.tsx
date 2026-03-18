import * as React from "react"

import { createScopedAccessGrantFromActor } from "@/app/access/access-policy"
import { resolveRuntimeBootstrapSession } from "@/app/bootstrap/runtime-session"
import { ActorContext } from "@/app/providers/actor-context"
import { useWorkspace } from "@/app/providers/use-workspace"
import type { AppActor } from "@/types/actor"

type ActorProviderProps = {
  children: React.ReactNode
  actor?: AppActor
}

export function ActorProvider({ children, actor }: ActorProviderProps) {
  const workspace = useWorkspace()

  const value = React.useMemo(() => {
    const currentActor =
      actor ?? resolveRuntimeBootstrapSession(workspace.municipalitySlug).actor

    return {
      actor: currentActor,
      grant: createScopedAccessGrantFromActor(
        currentActor,
        workspace.municipalitySlug
      ),
    }
  }, [actor, workspace])

  return <ActorContext.Provider value={value}>{children}</ActorContext.Provider>
}
