import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import {
  getServiceStatusModel,
  type ServiceStatus,
} from "@/modules/services/models/service"

export function ServiceStatusBadge({ status }: { status: ServiceStatus }) {
  const model = getServiceStatusModel(status)

  return (
    <Badge
      className={cn(
        status === "active"
          ? "border-primary/20 bg-primary/5 text-primary"
          : "border-border bg-muted/20 text-muted-foreground"
      )}
      title={model.meaning}
      variant="outline"
    >
      {model.label}
    </Badge>
  )
}
