import { describe, expect, it } from "vitest"

import { getCanonicalMunicipalityPath } from "@/app/config/municipality-routing"

describe("municipality routing", () => {
  it("normalizes municipality slugs while preserving the module path", () => {
    expect(
      getCanonicalMunicipalityPath({
        municipalitySlug: "São Paulo",
        pathname: "/S%C3%A3o%20Paulo/protocols/detail/123",
      })
    ).toBe("/s-o-paulo/protocols/detail/123")
  })

  it("drops empty path segments when building the canonical route", () => {
    expect(
      getCanonicalMunicipalityPath({
        municipalitySlug: "FORTALEZA",
        pathname: "/FORTALEZA//overview/",
      })
    ).toBe("/fortaleza/overview")
  })
})
