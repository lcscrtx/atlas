import { BarChart3 } from "lucide-react"

import {
  createMunicipalityAccess,
  municipalityAnalystRoles,
} from "@/modules/access"
import { createModuleDefinition } from "@/modules/module-definition"

export const reportsModule = createModuleDefinition({
  key: "reports",
  label: "Relatórios",
  description: "Relatórios operacionais, exportações e análises.",
  segment: "reports",
  icon: BarChart3,
  access: createMunicipalityAccess(["reports:read"], municipalityAnalystRoles),
  indexRoute: {
    lazy: async () => {
      const { ReportsPage } =
        await import("@/modules/reports/pages/reports-page")

      return { Component: ReportsPage }
    },
  },
})
