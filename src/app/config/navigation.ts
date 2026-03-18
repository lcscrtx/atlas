import { hasAccessPolicy } from "@/app/access/access-policy"
import { normalizeMunicipalitySlug } from "@/app/config/runtime"
import { moduleDefinitions } from "@/app/config/module-definitions"
import type {
  AppAccessGrant,
  AppNavigationItem,
  AppNavigationKey,
  AppRouteSegment,
} from "@/types/navigation"

export const navigationItems = moduleDefinitions.map((definition) => ({
  key: definition.key,
  label: definition.label,
  description: definition.description,
  segment: definition.segment,
  icon: definition.icon,
  access: definition.access,
}))

export const defaultNavigationItem = navigationItems[0]

if (!defaultNavigationItem) {
  throw new Error("Atlas navigation requires at least one module definition.")
}

const navigationItemsByKey = navigationItems.reduce<
  Partial<Record<AppNavigationKey, AppNavigationItem>>
>((itemsByKey, item) => {
  itemsByKey[item.key] = item
  return itemsByKey
}, {})

export function getNavigationItemByKey(key: AppNavigationKey) {
  const item = navigationItemsByKey[key]

  if (!item) {
    throw new Error(`Missing navigation item for key: ${key}`)
  }

  return item
}

export function getMunicipalityHref(municipalitySlug: string) {
  return `/${normalizeMunicipalitySlug(municipalitySlug)}`
}

export function getModuleHref(
  municipalitySlug: string,
  segment: AppRouteSegment
) {
  return `${getMunicipalityHref(municipalitySlug)}/${segment}`
}

export function getNavigationItemsForAccess(grant: AppAccessGrant) {
  return navigationItems.filter((item) => hasAccessPolicy(item.access, grant))
}

export function getFirstNavigationItemForAccess(grant: AppAccessGrant) {
  return getNavigationItemsForAccess(grant)[0] ?? null
}
