import type { AppActorRole } from "@/types/actor"

const actorRoleLabels = {
  mayor: "Prefeito",
  secretary: "Secretário",
  operator: "Operador",
} as const satisfies Record<AppActorRole, string>

export function getActorRoleLabel(role: AppActorRole) {
  return actorRoleLabels[role]
}
