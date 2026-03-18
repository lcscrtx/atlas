import {
  ArrowRight,
  Check,
  CircleDot,
  Pause,
  RotateCcw,
  Undo2,
  X,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  getProtocolStatusModel,
  type ProtocolStatus,
} from "@/modules/protocols/models/protocol"

type ProtocolStatusBadgeProps = {
  status: ProtocolStatus
}

const statusBadgeConfig = {
  open: {
    className: "border-border bg-input/25 text-foreground",
    icon: CircleDot,
    variant: "outline",
  },
  in_progress: {
    className: "bg-secondary text-secondary-foreground",
    icon: ArrowRight,
    variant: "secondary",
  },
  waiting: {
    className: "border-dashed border-border bg-muted/40 text-foreground",
    icon: Pause,
    variant: "outline",
  },
  returned: {
    className: "border-border bg-muted/70 text-foreground",
    icon: Undo2,
    variant: "outline",
  },
  reopened: {
    className: "border-primary/30 bg-primary/10 text-primary",
    icon: RotateCcw,
    variant: "outline",
  },
  resolved: {
    className: "bg-primary/90 text-primary-foreground",
    icon: Check,
    variant: "default",
  },
  canceled: {
    className: "bg-destructive/10 text-destructive",
    icon: X,
    variant: "destructive",
  },
} as const satisfies Record<
  ProtocolStatus,
  {
    className: string
    icon: LucideIcon
    variant: "default" | "secondary" | "destructive" | "outline"
  }
>

export function ProtocolStatusBadge({ status }: ProtocolStatusBadgeProps) {
  const model = getProtocolStatusModel(status)
  const config = statusBadgeConfig[status]
  const Icon = config.icon

  return (
    <Badge className={config.className} title={model.meaning} variant={config.variant}>
      <Icon className="size-3" />
      {model.label}
    </Badge>
  )
}
