import type { ReactNode } from "react"

import type { LucideIcon } from "lucide-react"
import type { IndexRouteObject, NonIndexRouteObject } from "react-router-dom"

export type AppNavigationKey =
  | "overview"
  | "protocols"
  | "services"
  | "appointments"
  | "messages"
  | "reports"
  | "ai"
  | "users"
  | "settings"

export type AppAccessScope = "municipality" | "platform"

export type AppRouteSegment = string

export type AppAccessRole =
  | "platform-admin"
  | "municipality-admin"
  | "municipality-manager"
  | "municipality-operator"
  | "municipality-analyst"

export type AppPermission = `${AppNavigationKey}:${string}`

export type AppAccessPolicy = {
  scope: AppAccessScope
  permissions: readonly AppPermission[]
  roles: readonly AppAccessRole[]
}

export type AppAccessGrant = {
  scopes: readonly AppAccessScope[]
  permissions: readonly AppPermission[]
  roles: readonly AppAccessRole[]
}

export type AppRouteKind =
  | "section"
  | "index"
  | "list"
  | "detail"
  | "create"
  | "edit"

export type AppRouteHandle = {
  moduleKey: AppNavigationKey
  title: string
  description?: string
  access: AppAccessPolicy
  kind: AppRouteKind
  headerActions?: ReactNode
}

export type AppNavigationItem = {
  key: AppNavigationKey
  label: string
  description: string
  segment: AppRouteSegment
  icon: LucideIcon
  access: AppAccessPolicy
}

export type AppModuleRoute =
  | (Omit<IndexRouteObject, "handle"> & {
      handle?: AppRouteHandle
    })
  | (Omit<NonIndexRouteObject, "children" | "handle"> & {
      children?: AppModuleRoute[]
      handle?: AppRouteHandle
    })

export type AppModuleDefinition = AppNavigationItem & {
  routes: readonly AppModuleRoute[]
}
