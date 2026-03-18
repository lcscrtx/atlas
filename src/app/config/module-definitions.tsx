import type { AppModuleDefinition } from "@/types/navigation"
import { aiModule } from "@/modules/ai/module"
import { appointmentsModule } from "@/modules/appointments/module"
import { messagesModule } from "@/modules/messages/module"
import { overviewModule } from "@/modules/overview/module"
import { protocolsModule } from "@/modules/protocols/module"
import { reportsModule } from "@/modules/reports/module"
import { servicesModule } from "@/modules/services/module"
import { settingsModule } from "@/modules/settings/module"
import { usersModule } from "@/modules/users/module"

export const moduleDefinitions = [
  overviewModule,
  protocolsModule,
  servicesModule,
  appointmentsModule,
  messagesModule,
  reportsModule,
  aiModule,
  usersModule,
  settingsModule,
] satisfies AppModuleDefinition[]
