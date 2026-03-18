import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Dot,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  getProtocolPriorityModel,
  type ProtocolPriority,
} from "@/modules/protocols/models/protocol"

type ProtocolPriorityBadgeProps = {
  priority: ProtocolPriority
}

const priorityBadgeConfig = {
  low: {
    className: "border-border bg-transparent text-muted-foreground",
    icon: ArrowDown,
    variant: "outline",
  },
  medium: {
    className: "bg-secondary/80 text-secondary-foreground",
    icon: Dot,
    variant: "secondary",
  },
  high: {
    className: "border-primary/30 bg-primary/10 text-primary",
    icon: ArrowUp,
    variant: "outline",
  },
  urgent: {
    className: "bg-destructive/10 text-destructive",
    icon: AlertTriangle,
    variant: "destructive",
  },
} as const satisfies Record<
  ProtocolPriority,
  {
    className: string
    icon: LucideIcon
    variant: "default" | "secondary" | "destructive" | "outline"
  }
>

export function ProtocolPriorityBadge({
  priority,
}: ProtocolPriorityBadgeProps) {
  const model = getProtocolPriorityModel(priority)
  const config = priorityBadgeConfig[priority]
  const Icon = config.icon

  return (
    <Badge className={config.className} variant={config.variant}>
      <Icon className="size-3" />
      {model.label}
    </Badge>
  )
}
