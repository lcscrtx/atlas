import { Briefcase } from "lucide-react"

import {
  createModuleDefinition,
  createModuleRoute,
} from "@/modules/module-definition"
import {
  servicesReadAccess,
  servicesWriteAccess,
} from "@/modules/services/access"

export const servicesModule = createModuleDefinition({
  key: "services",
  label: "Serviços",
  description:
    "Catálogo e configuração dos serviços municipais, com situação, categoria e área responsável.",
  segment: "services",
  icon: Briefcase,
  access: servicesReadAccess,
  indexDescription:
    "Definição dos serviços oferecidos pelo município, com categoria, situação e área responsável.",
  indexRoute: {
    lazy: async () => {
      const { ServicesPage } =
        await import("@/modules/services/pages/services-page")

      return { Component: ServicesPage }
    },
  },
  routes: [
    createModuleRoute({
      path: "new",
      moduleKey: "services",
      access: servicesWriteAccess,
      title: "Novo serviço",
      description:
        "Cadastro de um novo serviço do município, com categoria, situação e área responsável.",
      kind: "create",
      lazy: async () => {
        const { ServiceCreatePage } =
          await import("@/modules/services/pages/service-create-page")

        return { Component: ServiceCreatePage }
      },
    }),
    createModuleRoute({
      path: ":serviceId",
      moduleKey: "services",
      access: servicesReadAccess,
      title: "Detalhe do serviço",
      description:
        "Definição completa do serviço, com categoria, situação e área responsável.",
      kind: "detail",
      lazy: async () => {
        const { ServiceDetailPage } =
          await import("@/modules/services/pages/service-detail-page")

        return { Component: ServiceDetailPage }
      },
    }),
  ],
})
