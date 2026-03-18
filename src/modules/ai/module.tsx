import { Bot } from "lucide-react"

import {
  createMunicipalityAccess,
  municipalityOperationalRoles,
} from "@/modules/access"
import { createModuleDefinition } from "@/modules/module-definition"

export const aiModule = createModuleDefinition({
  key: "ai",
  label: "IA",
  description: "Fluxos assistidos por IA e pontos de apoio à decisão.",
  segment: "ai",
  icon: Bot,
  access: createMunicipalityAccess(["ai:read"], municipalityOperationalRoles),
  indexRoute: {
    lazy: async () => {
      const { AiPage } = await import("@/modules/ai/pages/ai-page")

      return { Component: AiPage }
    },
  },
})
