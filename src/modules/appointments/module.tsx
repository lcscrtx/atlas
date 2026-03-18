import { CalendarDays } from "lucide-react"

import {
  createMunicipalityAccess,
  municipalityOperationalRoles,
} from "@/modules/access"
import { createModuleDefinition } from "@/modules/module-definition"

export const appointmentsModule = createModuleDefinition({
  key: "appointments",
  label: "Agendamentos",
  description: "Fluxos de agendamento para cidadãos e equipes municipais.",
  segment: "appointments",
  icon: CalendarDays,
  access: createMunicipalityAccess(
    ["appointments:read"],
    municipalityOperationalRoles
  ),
  indexRoute: {
    lazy: async () => {
      const { AppointmentsPage } =
        await import("@/modules/appointments/pages/appointments-page")

      return { Component: AppointmentsPage }
    },
  },
})
