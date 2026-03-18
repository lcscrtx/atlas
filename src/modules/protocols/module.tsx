import { ScrollText } from "lucide-react"

import {
  createMunicipalityAccess,
  municipalityOperationalRoles,
} from "@/modules/access"
import {
  createModuleDefinition,
  createModuleRoute,
} from "@/modules/module-definition"

const protocolsModuleAccess = createMunicipalityAccess(
  ["protocols:read"],
  municipalityOperationalRoles
)

export const protocolsModule = createModuleDefinition({
  key: "protocols",
  label: "Protocolos",
  description:
    "Gestão dos casos operacionais abertos a partir das demandas do município.",
  segment: "protocols",
  icon: ScrollText,
  access: protocolsModuleAccess,
  indexRoute: {
    lazy: async () => {
      const { ProtocolsPage } =
        await import("@/modules/protocols/pages/protocols-page")

      return { Component: ProtocolsPage }
    },
  },
  routes: [
    createModuleRoute({
      path: ":protocolId",
      moduleKey: "protocols",
      access: protocolsModuleAccess,
      title: "Detalhe do protocolo",
      description:
        "Tratamento completo do caso, com responsável, histórico e desfecho.",
      kind: "detail",
      lazy: async () => {
        const { ProtocolDetailPage } =
          await import("@/modules/protocols/pages/protocol-detail-page")

        return { Component: ProtocolDetailPage }
      },
    }),
  ],
})
