import { useRouteError } from "react-router-dom"

import { AccessDeniedState } from "@/app/access/access-denied-state"
import { AccessDeniedRouteError } from "@/app/access/protected-route-error"
import { RouteErrorBoundary } from "@/app/route-error-boundary"

export function ProtectedRouteErrorBoundary() {
  const error = useRouteError()

  if (error instanceof AccessDeniedRouteError) {
    return (
      <AccessDeniedState
        description={error.description}
        title={error.title}
      />
    )
  }

  return <RouteErrorBoundary />
}
