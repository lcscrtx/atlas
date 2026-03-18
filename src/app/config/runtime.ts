const FALLBACK_MUNICIPALITY_SLUG = "municipality"

function sanitizeMunicipalitySlug(value: string | undefined) {
  const normalizedValue = value
    ?.trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")

  return normalizedValue || FALLBACK_MUNICIPALITY_SLUG
}

export const defaultMunicipalitySlug = sanitizeMunicipalitySlug(
  import.meta.env.VITE_DEFAULT_MUNICIPALITY_SLUG
)

export function normalizeMunicipalitySlug(slug: string) {
  return sanitizeMunicipalitySlug(slug)
}

export function formatMunicipalityName(slug: string) {
  const normalizedSlug = normalizeMunicipalitySlug(slug)

  if (normalizedSlug === FALLBACK_MUNICIPALITY_SLUG) {
    return "Município"
  }

  return normalizedSlug
    .split("-")
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ")
}
