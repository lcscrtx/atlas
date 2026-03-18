import { beforeEach, describe, expect, it } from "vitest"

import {
  getBootstrapActorSeed,
  resolveRuntimeBootstrapSession,
} from "@/app/bootstrap/runtime-session"

describe("runtime bootstrap session", () => {
  beforeEach(() => {
    window.sessionStorage.clear()
  })

  it("boots the workspace from the actor municipality when no route slug is provided", () => {
    const session = resolveRuntimeBootstrapSession()

    expect(session.workspace.municipalitySlug).toBe(session.actor.municipality.slug)
  })

  it("initializes the bootstrap actor seed from the first requested municipality", () => {
    const session = resolveRuntimeBootstrapSession("fortaleza")

    expect(session.workspace.municipalitySlug).toBe("fortaleza")
    expect(session.actor.municipality.slug).toBe("fortaleza")
    expect(getBootstrapActorSeed().municipalitySlug).toBe("fortaleza")
  })

  it("keeps the actor seed stable when the workspace route changes later", () => {
    resolveRuntimeBootstrapSession("fortaleza")

    const session = resolveRuntimeBootstrapSession("recife")

    expect(session.workspace.municipalitySlug).toBe("recife")
    expect(session.actor.municipality.slug).toBe("fortaleza")
    expect(session.grant.permissions).toEqual([])
  })
})
