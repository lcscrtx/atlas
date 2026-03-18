import {
  createBrowserRouter,
  redirect,
  type LoaderFunctionArgs,
} from "react-router-dom"

import { applyProtectedRouteBoundaries } from "@/app/access/protected-route"
import { resolveRuntimeBootstrapSession } from "@/app/bootstrap/runtime-session"
import { getCanonicalMunicipalityPath } from "@/app/config/municipality-routing"
import { moduleDefinitions } from "@/app/config/module-definitions"
import { getMunicipalityHref } from "@/app/config/navigation"
import { normalizeMunicipalitySlug } from "@/app/config/runtime"
import { NotFoundPage } from "@/app/not-found-page"
import { RouteErrorBoundary } from "@/app/route-error-boundary"
import { WorkspaceIndexRoute } from "@/app/workspace-index-route"
import { WorkspaceShellRoute } from "@/app/workspace-shell-route"

const moduleRoutes = applyProtectedRouteBoundaries(
  moduleDefinitions.map(({ key, label, description, segment, access, routes }) => ({
    path: segment,
    handle: {
      moduleKey: key,
      title: label,
      description,
      access,
      kind: "section" as const,
    },
    children: [...routes],
  }))
)

function municipalityRouteLoader({ params, request }: LoaderFunctionArgs) {
  const requestedMunicipalitySlug = params.municipalitySlug

  if (!requestedMunicipalitySlug) {
    return null
  }

  const normalizedMunicipalitySlug = normalizeMunicipalitySlug(
    requestedMunicipalitySlug
  )

  if (requestedMunicipalitySlug === normalizedMunicipalitySlug) {
    return null
  }

  const url = new URL(request.url)
  const canonicalPath = getCanonicalMunicipalityPath({
    municipalitySlug: requestedMunicipalitySlug,
    pathname: url.pathname,
  })

  return redirect(`${canonicalPath}${url.search}`)
}

export const router = createBrowserRouter([
  {
    path: "/",
    loader: () => {
      const bootstrapSession = resolveRuntimeBootstrapSession()

      return redirect(
        getMunicipalityHref(bootstrapSession.workspace.municipalitySlug)
      )
    },
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/:municipalitySlug",
    loader: municipalityRouteLoader,
    element: <WorkspaceShellRoute />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        index: true,
        element: <WorkspaceIndexRoute />,
      },
      ...moduleRoutes,
      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
])
