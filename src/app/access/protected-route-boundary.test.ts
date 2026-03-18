import type { LoaderFunctionArgs } from "react-router-dom"
import { describe, expect, it } from "vitest"

import { createProtectedRouteLoader } from "@/app/access/protected-route"
import { AccessDeniedRouteError } from "@/app/access/protected-route-error"
import { resolveRuntimeBootstrapSession } from "@/app/bootstrap/runtime-session"

describe("protected route boundary", () => {
  it("allows the route loader to continue when the bootstrap grant satisfies the policy", async () => {
    const session = resolveRuntimeBootstrapSession()
    const loader = createProtectedRouteLoader({
      title: "Visão Geral",
      description: "Entrada operacional",
      access: {
        scope: "municipality",
        roles: ["municipality-manager"],
        permissions: ["overview:read"],
      },
    })
    const args = {
      params: {
        municipalitySlug: session.workspace.municipalitySlug,
      },
      request: new Request(
        `http://localhost/${session.workspace.municipalitySlug}/overview`
      ),
      context: undefined,
      unstable_pattern: "",
    } as unknown as LoaderFunctionArgs

    expect(loader(args)).toBeNull()
  })

  it("throws a controlled access error before protected content is composed", async () => {
    const session = resolveRuntimeBootstrapSession()
    const loader = createProtectedRouteLoader({
      title: "Configurações",
      description: "Área administrativa",
      access: {
        scope: "municipality",
        roles: ["municipality-admin"],
        permissions: ["settings:read"],
      },
    })
    const args = {
      params: {
        municipalitySlug: session.workspace.municipalitySlug,
      },
      request: new Request(
        `http://localhost/${session.workspace.municipalitySlug}/settings`
      ),
      context: undefined,
      unstable_pattern: "",
    } as unknown as LoaderFunctionArgs

    expect(() => loader(args)).toThrow(AccessDeniedRouteError)
  })
})
