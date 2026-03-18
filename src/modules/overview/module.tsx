import { LayoutGrid } from "lucide-react"

import {
  createMunicipalityAccess,
  municipalityOperationalRoles,
} from "@/modules/access"
import { createModuleDefinition } from "@/modules/module-definition"

export const overviewModule = createModuleDefinition({
  key: "overview",
  label: "Visão Geral",
  description: "Ponto de entrada transversal para as operações municipais.",
  segment: "overview",
  icon: LayoutGrid,
  access: createMunicipalityAccess(
    ["overview:read"],
    municipalityOperationalRoles
  ),
  indexRoute: {
    lazy: async () => {
      const { OverviewPage } =
        await import("@/modules/overview/pages/overview-page")

      return { Component: OverviewPage }
    },
  },
})
