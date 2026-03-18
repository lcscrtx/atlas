import * as React from "react"

import type { WorkspaceContextValue } from "@/types/workspace"

export const WorkspaceContext =
  React.createContext<WorkspaceContextValue | null>(null)
