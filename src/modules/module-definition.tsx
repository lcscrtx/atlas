import type { ReactElement, ReactNode } from "react"

import type {
  AppAccessPolicy,
  AppModuleDefinition,
  AppModuleRoute,
  AppNavigationKey,
  AppNavigationItem,
  AppRouteKind,
} from "@/types/navigation"

type ModuleRouteRenderConfig =
  | {
      element: ReactElement
      lazy?: never
    }
  | {
      element?: never
      lazy: NonNullable<AppModuleRoute["lazy"]>
    }

type CreateModuleRouteArgs = {
  moduleKey: AppNavigationKey
  access: AppAccessPolicy
  title: string
  kind: AppRouteKind
  description?: string
  headerActions?: ReactNode
  children?: AppModuleRoute[]
} & ModuleRouteRenderConfig &
  ({ index: true; path?: never } | { index?: false; path: string })

type CreateModuleDefinitionArgs = AppNavigationItem & {
  indexTitle?: string
  indexDescription?: string
  indexRoute: ModuleRouteRenderConfig
  routes?: readonly AppModuleRoute[]
}

export function createModuleRoute({
  moduleKey,
  access,
  title,
  kind,
  description,
  element,
  lazy,
  headerActions,
  children,
  ...routeConfig
}: CreateModuleRouteArgs): AppModuleRoute {
  const handle = {
    moduleKey,
    title,
    description,
    access,
    kind,
    headerActions,
  }

  if (routeConfig.index) {
    return {
      index: true,
      ...(element ? { element } : {}),
      ...(lazy ? { lazy } : {}),
      handle,
    }
  }

  return {
    path: routeConfig.path,
    ...(element ? { element } : {}),
    ...(lazy ? { lazy } : {}),
    children,
    handle,
  }
}

export function createModuleDefinition({
  key,
  label,
  description,
  segment,
  icon,
  access,
  indexRoute,
  indexTitle,
  indexDescription,
  routes = [],
}: CreateModuleDefinitionArgs): AppModuleDefinition {
  return {
    key,
    label,
    description,
    segment,
    icon,
    access,
    routes: [
      createModuleRoute({
        index: true,
        moduleKey: key,
        access,
        title: indexTitle ?? label,
        description: indexDescription ?? description,
        kind: "index",
        ...indexRoute,
      }),
      ...routes,
    ],
  }
}
