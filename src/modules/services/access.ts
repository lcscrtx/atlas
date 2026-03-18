import {
  createMunicipalityAccess,
  municipalityAdministrativeRoles,
  municipalityOperationalRoles,
} from "@/modules/access"

export const servicesReadAccess = createMunicipalityAccess(
  ["services:read"],
  municipalityOperationalRoles
)

export const servicesWriteAccess = createMunicipalityAccess(
  ["services:write"],
  municipalityAdministrativeRoles
)
