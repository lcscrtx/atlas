import { ChevronRight } from "lucide-react"
import { useState } from "react"
import { Link, useLocation } from "react-router-dom"

import { useWorkspace } from "@/app/providers/use-workspace"
import { PagePanel } from "@/components/blocks/page-panel"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ProtocolActionsPanel } from "@/modules/protocols/components/protocol-actions-panel"
import { ProtocolPriorityBadge } from "@/modules/protocols/components/protocol-priority-badge"
import { ProtocolStatusBadge } from "@/modules/protocols/components/protocol-status-badge"
import {
  formatProtocolDate,
  formatProtocolDateTime,
} from "@/modules/protocols/lib/protocol-formatters"
import {
  getProtocolOriginModel,
  type Protocol,
  type ProtocolAssignee,
  type ProtocolPriority,
  type ProtocolStatus,
} from "@/modules/protocols/models/protocol"

type ProtocolListProps = {
  protocols: readonly Protocol[]
  assignees?: readonly ProtocolAssignee[]
  assigneesErrorMessage?: string | null
  isLoading?: boolean
  isAssigneesLoading?: boolean
  emptyTitle?: string
  emptyDescription?: string
  onAssign?: (
    protocolId: string,
    assigneeId: string | null
  ) => Promise<unknown> | unknown
  onPriorityChange?: (
    protocolId: string,
    priority: ProtocolPriority
  ) => Promise<unknown> | unknown
  onStatusChange?: (
    protocolId: string,
    status: ProtocolStatus
  ) => Promise<unknown> | unknown
}

const queueActionColumnLabel = "Ações"
const primaryQueueActionLabel = "Ações rápidas"

function ProtocolListHeader({
  actionLabel = queueActionColumnLabel,
  mobileVisible = false,
}: {
  actionLabel?: string
  mobileVisible?: boolean
}) {
  return (
    <div
      className={cn(
        "border-b border-border bg-muted/30 px-4 py-3 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase",
        mobileVisible
          ? "grid gap-3 lg:grid-cols-[minmax(0,1fr)_8rem]"
          : "hidden lg:grid lg:grid-cols-[minmax(0,1fr)_8rem] lg:gap-3"
      )}
    >
      <span>Protocolo</span>
      <span>{actionLabel}</span>
      <span className="sr-only">Abrir detalhes</span>
    </div>
  )
}

export function ProtocolList({
  protocols,
  assignees = [],
  assigneesErrorMessage = null,
  isLoading = false,
  isAssigneesLoading = false,
  emptyTitle = "Nenhum protocolo na fila",
  emptyDescription =
    "Os casos aparecem aqui assim que um novo protocolo é registrado.",
  onAssign,
  onPriorityChange,
  onStatusChange,
}: ProtocolListProps) {
  const location = useLocation()
  const { municipalitySlug } = useWorkspace()
  const [expandedActionProtocolId, setExpandedActionProtocolId] = useState<
    string | null
  >(null)

  const toggleActionsPanel = (protocolId: string) => {
    setExpandedActionProtocolId((current) =>
      current === protocolId ? null : protocolId
    )
  }

  if (isLoading) {
    return (
      <div className="overflow-hidden rounded-2xl border border-border">
        <ProtocolListHeader mobileVisible />

        <div className="divide-y divide-border">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="grid animate-pulse gap-4 px-4 py-4 lg:grid-cols-[minmax(0,1fr)_8rem] lg:items-center"
            >
              <div className="space-y-2">
                <div className="h-4 w-3/4 rounded-full bg-muted" />
                <div className="h-3 w-full max-w-xl rounded-full bg-muted/70" />
                <div className="h-3 w-2/3 rounded-full bg-muted/60" />
              </div>
              <div className="flex justify-start lg:justify-end">
                <div className="h-9 w-24 rounded-4xl bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (protocols.length === 0) {
    return <PagePanel description={emptyDescription} title={emptyTitle} />
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      <ProtocolListHeader />

      <div className="divide-y divide-border">
        {protocols.map((protocol) => {
          const latestMovement = protocol.history[protocol.history.length - 1] ?? null
          const isActionsExpanded = expandedActionProtocolId === protocol.id

          return (
            <div
              key={protocol.id}
              className="px-4 py-3.5"
            >
              <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_8rem] lg:items-start">
                <Link
                  aria-label={`Abrir detalhes do protocolo ${protocol.id}`}
                  className={cn(
                    "block rounded-xl outline-none transition-colors hover:bg-muted/30 focus-visible:bg-muted/30",
                    "focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  )}
                  to={`/${municipalitySlug}/protocols/${protocol.id}${location.search}`}
                >
                  <div className="min-w-0 space-y-2.5 p-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-semibold tracking-tight">
                            {protocol.title}
                          </p>
                          <span className="rounded-full border border-border px-2 py-0.5 text-[0.7rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                            {protocol.id}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <ProtocolStatusBadge status={protocol.status} />
                          <ProtocolPriorityBadge priority={protocol.priority} />
                          <span
                            className={cn(
                              "inline-flex h-7 items-center rounded-full border border-border/80 px-2.5 font-medium text-foreground",
                              protocol.assignedTo
                                ? "bg-muted/15"
                                : "border-dashed text-muted-foreground"
                            )}
                          >
                            {protocol.assignedTo ? protocol.assignedTo.name : "Sem responsável"}
                          </span>
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-muted/10 px-2.5 py-1 text-muted-foreground">
                            <span className="font-medium text-foreground">
                              {latestMovement?.title ?? "Sem atualização recente"}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{formatProtocolDateTime(protocol.updatedAt)}</span>
                          </span>
                        </div>
                      </div>

                      <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground" />
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span>{getProtocolOriginModel(protocol.origin).label}</span>
                      {protocol.citizenName ? (
                        <span>Solicitante: {protocol.citizenName}</span>
                      ) : null}
                      <span>Abertura: {formatProtocolDate(protocol.createdAt)}</span>
                    </div>
                  </div>
                </Link>

                <div className="flex lg:justify-end lg:pt-1">
                  <Button
                    aria-expanded={isActionsExpanded}
                    onClick={() => {
                      toggleActionsPanel(protocol.id)
                    }}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    {isActionsExpanded ? "Fechar ações" : primaryQueueActionLabel}
                  </Button>
                </div>
              </div>

              {isActionsExpanded ? (
                <div
                  aria-label={`Movimentação do protocolo ${protocol.id}`}
                  className="mt-3 rounded-xl border border-border/80 bg-muted/10 p-3"
                  role="group"
                >
                  <ProtocolActionsPanel
                    assignees={assignees}
                    assigneesErrorMessage={assigneesErrorMessage}
                    isAssigneesLoading={isAssigneesLoading}
                    onAssign={(assigneeId) => {
                      onAssign?.(protocol.id, assigneeId)
                    }}
                    onPriorityChange={(priority) => {
                      onPriorityChange?.(protocol.id, priority)
                    }}
                    onStatusChange={(status) => {
                      onStatusChange?.(protocol.id, status)
                    }}
                    protocol={protocol}
                    variant="compact"
                  />
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}
