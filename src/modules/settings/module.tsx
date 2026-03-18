import { Settings } from "lucide-react"

import {
  createMunicipalityAccess,
  municipalityOwnerRoles,
} from "@/modules/access"
import { createModuleDefinition } from "@/modules/module-definition"

export const settingsModule = createModuleDefinition({
  key: "settings",
  label: "Configurações",
  description: "Configurações da plataforma e do município.",
  segment: "settings",
  icon: Settings,
  access: createMunicipalityAccess(["settings:read"], municipalityOwnerRoles),
  indexRoute: {
    lazy: async () => {
      const { SettingsPage } =
        await import("@/modules/settings/pages/settings-page")

      return { Component: SettingsPage }
    },
  },
})
