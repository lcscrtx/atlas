import * as React from "react"

import {
  formatMunicipalityName,
  normalizeMunicipalitySlug,
} from "@/app/config/runtime"
import { WorkspaceContext } from "@/app/providers/workspace-context"
import type { WorkspaceContextValue } from "@/types/workspace"

type WorkspaceProviderProps = {
  children: React.ReactNode
  municipalitySlug: string
}

export function WorkspaceProvider({
  children,
  municipalitySlug,
}: WorkspaceProviderProps) {
  const value = React.useMemo<WorkspaceContextValue>(() => {
    const normalizedSlug = normalizeMunicipalitySlug(municipalitySlug)
    const municipalityName = formatMunicipalityName(normalizedSlug)

    return {
      municipalitySlug: normalizedSlug,
      municipalityName,
    }
  }, [municipalitySlug])

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  )
}
