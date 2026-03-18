import { normalizeMunicipalitySlug } from "@/app/config/runtime"

type CanonicalMunicipalityPathArgs = {
  municipalitySlug: string
  pathname: string
}

export function getCanonicalMunicipalityPath({
  municipalitySlug,
  pathname,
}: CanonicalMunicipalityPathArgs) {
  const normalizedSlug = normalizeMunicipalitySlug(municipalitySlug)
  const restPath = pathname.split("/").slice(2).filter(Boolean).join("/")

  return `/${normalizedSlug}${restPath ? `/${restPath}` : ""}`
}
