import { createElement } from "react"
import type { LoaderFunctionArgs } from "react-router-dom"

import { hasAccessPolicy } from "@/app/access/access-policy"
import { AccessDeniedRouteError } from "@/app/access/protected-route-error"
import { ProtectedRouteErrorBoundary } from "@/app/access/protected-route-boundary"
import { resolveRuntimeBootstrapSession } from "@/app/bootstrap/runtime-session"
import type { AppModuleRoute, AppRouteHandle } from "@/types/navigation"

type RouteLoader = (
  args: LoaderFunctionArgs,
  handlerCtx?: unknown
) => unknown | Promise<unknown>

export function createProtectedRouteLoader(
  handle: Pick<AppRouteHandle, "access" | "description" | "title">
): RouteLoader {
  return ({ params }) => {
    const runtimeSession = resolveRuntimeBootstrapSession(params.municipalitySlug)

    if (!hasAccessPolicy(handle.access, runtimeSession.grant)) {
      throw new AccessDeniedRouteError(handle)
    }

    return null
  }
}

function combineRouteLoaders(
  accessLoader?: RouteLoader,
  routeLoader?: RouteLoader
): RouteLoader | undefined {
  if (!accessLoader) {
    return routeLoader
  }

  if (!routeLoader) {
    return accessLoader
  }

  return async (args, handlerCtx) => {
    await accessLoader(args, handlerCtx)
    return routeLoader(args, handlerCtx)
  }
}

export function applyProtectedRouteBoundaries(
  routes: readonly AppModuleRoute[]
): AppModuleRoute[] {
  return routes.map((route) => {
    const accessLoader = route.handle
      ? createProtectedRouteLoader(route.handle)
      : undefined
    const routeLoader =
      typeof route.loader === "function" ? (route.loader as RouteLoader) : undefined
    const loader = combineRouteLoaders(accessLoader, routeLoader)

    if ("index" in route && route.index) {
      return {
        ...route,
        loader,
        errorElement: route.handle
          ? route.errorElement ?? createElement(ProtectedRouteErrorBoundary)
          : route.errorElement,
      }
    }

    return {
      ...route,
      loader,
      errorElement: route.handle
        ? route.errorElement ?? createElement(ProtectedRouteErrorBoundary)
        : route.errorElement,
      children: route.children
        ? applyProtectedRouteBoundaries(route.children)
        : route.children,
    }
  })
}
