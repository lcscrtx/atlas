import { describe, expect, it } from "vitest"

import { createAccessGrantFromActor } from "@/app/access/access-policy"
import { createMockActor } from "@/app/actor/mock-actor"
import { moduleDefinitions } from "@/app/config/module-definitions"
import {
  getFirstNavigationItemForAccess,
  getModuleHref,
  getNavigationItemsForAccess,
  navigationItems,
} from "@/app/config/navigation"

describe("navigation config", () => {
  it("stays aligned with the module registry", () => {
    expect(navigationItems).toHaveLength(moduleDefinitions.length)
    expect(navigationItems.map((item) => item.key)).toEqual(
      moduleDefinitions.map((definition) => definition.key)
    )
    expect(navigationItems.map((item) => item.access)).toEqual(
      moduleDefinitions.map((definition) => definition.access)
    )
  })

  it("builds municipality-scoped paths for module routes", () => {
    expect(getModuleHref("fortaleza", "overview")).toBe("/fortaleza/overview")
  })

  it("keeps module routes ready for nested growth", () => {
    expect(
      moduleDefinitions.every(
        (definition) =>
          definition.routes[0]?.index === true &&
          definition.routes[0]?.handle?.kind === "index"
      )
    ).toBe(true)
  })

  it("filters navigation items according to the current actor access grant", () => {
    const operatorGrant = createAccessGrantFromActor(
      createMockActor({
        municipality: {
          municipalitySlug: "fortaleza",
          municipalityName: "Fortaleza",
        },
        name: "Ana Costa",
        role: "operator",
      })
    )

    expect(
      getNavigationItemsForAccess(operatorGrant).map((item) => item.key)
    ).toEqual([
      "overview",
      "protocols",
      "services",
      "appointments",
      "messages",
      "ai",
    ])
    expect(getFirstNavigationItemForAccess(operatorGrant)?.key).toBe("overview")
  })
})
