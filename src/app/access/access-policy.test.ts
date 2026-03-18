import { describe, expect, it } from "vitest"

import {
  createAccessGrantFromActor,
  createRoleGrantForActor,
  createScopedAccessGrantFromActor,
  hasAccessPolicy,
} from "@/app/access/access-policy"
import { createMockActor } from "@/app/actor/mock-actor"

describe("access policy", () => {
  it("allows access when scope, role, and permissions match", () => {
    expect(
      hasAccessPolicy(
        {
          scope: "municipality",
          roles: ["municipality-admin"],
          permissions: ["users:read"],
        },
        {
          scopes: ["municipality"],
          roles: ["municipality-admin", "municipality-manager"],
          permissions: ["users:read", "users:write"],
        }
      )
    ).toBe(true)
  })

  it("rejects access when the grant is missing required policy constraints", () => {
    expect(
      hasAccessPolicy(
        {
          scope: "municipality",
          roles: ["municipality-admin"],
          permissions: ["settings:read"],
        },
        {
          scopes: ["municipality"],
          roles: ["municipality-manager"],
          permissions: ["settings:read"],
        }
      )
    ).toBe(false)
  })

  it("derives an access grant from explicit actor grants", () => {
    const actor = createMockActor({
      municipality: {
        municipalitySlug: "fortaleza",
        municipalityName: "Fortaleza",
      },
    })

    expect(createAccessGrantFromActor(actor)).toEqual({
      scopes: ["municipality"],
      roles: ["municipality-manager"],
      permissions: [
        "overview:read",
        "protocols:read",
        "services:read",
        "services:write",
        "appointments:read",
        "messages:read",
        "reports:read",
        "ai:read",
        "users:read",
      ],
    })
  })

  it("supports composite access through direct grants beyond the business role", () => {
    const actor = createMockActor({
      municipality: {
        municipalitySlug: "fortaleza",
        municipalityName: "Fortaleza",
      },
      role: "operator",
    })

    const compositeActor = {
      ...actor,
      grants: [
        ...actor.grants,
        {
          id: "grant:fortaleza:reports",
          label: "Cobertura temporária de relatórios",
          source: "delegation" as const,
          scope: "municipality" as const,
          roles: ["municipality-analyst"] as const,
          permissions: ["reports:read"] as const,
          municipalitySlug: "fortaleza",
        },
      ],
    }

    expect(createAccessGrantFromActor(compositeActor)).toEqual({
      scopes: ["municipality"],
      roles: ["municipality-operator", "municipality-analyst"],
      permissions: [
        "overview:read",
        "protocols:read",
        "services:read",
        "appointments:read",
        "messages:read",
        "ai:read",
        "reports:read",
      ],
    })
  })

  it("removes municipality-scoped access when the actor grants do not cover the active workspace", () => {
    const actor = createMockActor({
      municipality: {
        municipalitySlug: "recife",
        municipalityName: "Recife",
      },
      role: "operator",
    })

    expect(createScopedAccessGrantFromActor(actor, "fortaleza")).toEqual({
      scopes: [],
      roles: [],
      permissions: [],
    })
  })

  it("keeps delegated municipality access available outside the home municipality", () => {
    const actor = createMockActor({
      municipality: {
        municipalitySlug: "recife",
        municipalityName: "Recife",
      },
      role: "operator",
    })

    const delegatedActor = {
      ...actor,
      grants: [
        createRoleGrantForActor(actor),
        {
          id: "grant:fortaleza:delegation",
          label: "Apoio intermunicipal",
          source: "delegation" as const,
          scope: "municipality" as const,
          roles: ["municipality-manager"] as const,
          permissions: ["protocols:read", "reports:read"] as const,
          municipalitySlug: "fortaleza",
        },
      ],
    }

    expect(createScopedAccessGrantFromActor(delegatedActor, "fortaleza")).toEqual({
      scopes: ["municipality"],
      roles: ["municipality-manager"],
      permissions: ["protocols:read", "reports:read"],
    })
  })
})
