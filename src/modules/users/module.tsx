import { Users } from "lucide-react"

import {
  createMunicipalityAccess,
  municipalityAdministrativeRoles,
} from "@/modules/access"
import { createModuleDefinition } from "@/modules/module-definition"

export const usersModule = createModuleDefinition({
  key: "users",
  label: "Usuários",
  description: "Administração de usuários, papéis e limites de acesso.",
  segment: "users",
  icon: Users,
  access: createMunicipalityAccess(
    ["users:read"],
    municipalityAdministrativeRoles
  ),
  indexRoute: {
    lazy: async () => {
      const { UsersPage } = await import("@/modules/users/pages/users-page")

      return { Component: UsersPage }
    },
  },
})
