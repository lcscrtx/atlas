import * as React from "react"

import { WorkspaceContext } from "@/app/providers/workspace-context"

export function useWorkspace() {
  const value = React.useContext(WorkspaceContext)

  if (!value) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider.")
  }

  return value
}
