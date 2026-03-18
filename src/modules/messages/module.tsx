import { MessageSquare } from "lucide-react"

import {
  createMunicipalityAccess,
  municipalityOperationalRoles,
} from "@/modules/access"
import { createModuleDefinition } from "@/modules/module-definition"

export const messagesModule = createModuleDefinition({
  key: "messages",
  label: "Mensagens",
  description: "Fluxos de comunicação, conversas e acompanhamentos.",
  segment: "messages",
  icon: MessageSquare,
  access: createMunicipalityAccess(
    ["messages:read"],
    municipalityOperationalRoles
  ),
  indexRoute: {
    lazy: async () => {
      const { MessagesPage } =
        await import("@/modules/messages/pages/messages-page")

      return { Component: MessagesPage }
    },
  },
})
