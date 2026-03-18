import {
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { getActorRoleLabel } from "@/app/actor/actor-display"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  getProtocolPriorityOptions,
  getProtocolStatusTransitionOptions,
} from "@/modules/protocols/lib/protocol-workflow"
import type {
  Protocol,
  ProtocolAssignee,
  ProtocolPriority,
  ProtocolStatus,
} from "@/modules/protocols/models/protocol"

type ProtocolActionsPanelProps = {
  protocol: Protocol
  assignees: readonly ProtocolAssignee[]
  isAssigneesLoading?: boolean
  assigneesErrorMessage?: string | null
  variant?: "default" | "compact"
  onAssign: (assigneeId: string | null) => Promise<unknown> | unknown
  onPriorityChange: (priority: ProtocolPriority) => Promise<unknown> | unknown
  onStatusChange: (status: ProtocolStatus) => Promise<unknown> | unknown
  onRetryAssignees?: () => void
}

type ProtocolActionField = "status" | "priority" | "assignee"

type ProtocolActionFeedback = {
  field: ProtocolActionField
  message: string
  tone: "pending" | "success" | "error"
}

const fieldClassName =
  "h-9 w-full rounded-4xl border border-input bg-input/30 px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"

const ACTION_FEEDBACK_DELAY_MS = 260
const SUCCESS_FEEDBACK_DURATION_MS = 4200

function getActionFeedbackCopy(field: ProtocolActionField) {
  if (field === "status") {
    return {
      error: "Não foi possível atualizar o status. Tente novamente.",
      pending: "Alterando status...",
      success: "Status alterado.",
    }
  }

  if (field === "priority") {
    return {
      error: "Não foi possível atualizar a prioridade. Tente novamente.",
      pending: "Alterando prioridade...",
      success: "Prioridade alterada.",
    }
  }

  return {
    error: "Não foi possível atualizar o responsável. Tente novamente.",
    pending: "Alterando responsável...",
    success: "Responsável alterado.",
  }
}

function ActionFeedbackNotice({
  compact = false,
  feedback,
}: {
  compact?: boolean
  feedback: ProtocolActionFeedback
}) {
  const iconClassName = compact ? "size-3.5" : "size-4"

  if (feedback.tone === "pending") {
    return (
      <div
        aria-live="polite"
        className={cn(
          "flex items-center gap-2 rounded-xl border border-border/80 bg-muted/20 text-muted-foreground",
          compact ? "px-3 py-2 text-xs" : "px-3.5 py-2.5 text-sm"
        )}
        role="status"
      >
        <LoaderCircle className={cn(iconClassName, "animate-spin")} />
        <span>{feedback.message}</span>
      </div>
    )
  }

  if (feedback.tone === "success") {
    return (
      <div
        aria-live="polite"
        className={cn(
          "flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 text-primary",
          compact ? "px-3 py-2 text-xs" : "px-3.5 py-2.5 text-sm"
        )}
        role="status"
      >
        <CheckCircle2 className={iconClassName} />
        <span>{feedback.message}</span>
      </div>
    )
  }

  return (
    <div
      aria-live="polite"
      className={cn(
        "flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 text-destructive",
        compact ? "px-3 py-2 text-xs" : "px-3.5 py-2.5 text-sm"
      )}
      role="alert"
    >
      <AlertCircle className={iconClassName} />
      <span>{feedback.message}</span>
    </div>
  )
}

function ActionEditor({
  children,
  compact = false,
  helperText,
  isConfirmed = false,
  title,
}: {
  children: ReactNode
  compact?: boolean
  helperText?: string
  isConfirmed?: boolean
  title: string
}) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-muted/10",
        isConfirmed ? "border-primary/20 bg-primary/5" : "border-border/80",
        compact ? "space-y-2.5 p-3" : "space-y-3 p-4"
      )}
    >
      <div className="space-y-1">
        <p className="text-[0.7rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
          {title}
        </p>
        {!compact && helperText ? (
          <p className="text-sm text-muted-foreground">{helperText}</p>
        ) : null}
      </div>
      {children}
    </div>
  )
}

export function ProtocolActionsPanel({
  protocol,
  assignees,
  isAssigneesLoading = false,
  assigneesErrorMessage = null,
  variant = "default",
  onAssign,
  onPriorityChange,
  onStatusChange,
  onRetryAssignees,
}: ProtocolActionsPanelProps) {
  const assignmentOptions =
    protocol.assignedTo &&
    !assignees.some((assignee) => assignee.id === protocol.assignedTo?.id)
      ? [protocol.assignedTo, ...assignees]
      : assignees
  const isAssignmentPending =
    isAssigneesLoading && assignmentOptions.length === 0
  const isAssignmentUnavailable = Boolean(assigneesErrorMessage)
  const isCompact = variant === "compact"
  const [feedback, setFeedback] = useState<ProtocolActionFeedback | null>(null)
  const [recentlyCompletedField, setRecentlyCompletedField] =
    useState<ProtocolActionField | null>(null)
  const feedbackTimeoutRef = useRef<number | null>(null)
  const isMountedRef = useRef(true)
  const actionGridClassName = cn(
    "grid gap-3",
    isCompact ? "md:grid-cols-3" : "xl:grid-cols-3"
  )
  const isUpdating = feedback?.tone === "pending"

  useEffect(() => {
    return () => {
      isMountedRef.current = false

      if (feedbackTimeoutRef.current) {
        window.clearTimeout(feedbackTimeoutRef.current)
      }
    }
  }, [])

  const clearFeedbackTimeout = () => {
    if (feedbackTimeoutRef.current) {
      window.clearTimeout(feedbackTimeoutRef.current)
      feedbackTimeoutRef.current = null
    }
  }

  const runFieldAction = async <T,>(
    field: ProtocolActionField,
    value: T,
    action: (nextValue: T) => Promise<unknown> | unknown
  ) => {
    const copy = getActionFeedbackCopy(field)

    clearFeedbackTimeout()
    setRecentlyCompletedField(null)
    setFeedback({
      field,
      message: copy.pending,
      tone: "pending",
    })

    const [actionResult] = await Promise.allSettled([
      Promise.resolve(action(value)),
      new Promise<void>((resolve) => {
        window.setTimeout(resolve, ACTION_FEEDBACK_DELAY_MS)
      }),
    ])

    if (!isMountedRef.current) {
      return
    }

    if (actionResult.status === "fulfilled") {
      setRecentlyCompletedField(field)
      setFeedback({
        field,
        message: copy.success,
        tone: "success",
      })
      feedbackTimeoutRef.current = window.setTimeout(() => {
        setFeedback((currentFeedback) =>
          currentFeedback?.field === field &&
          currentFeedback.tone === "success"
            ? null
            : currentFeedback
        )
        setRecentlyCompletedField((currentField) =>
          currentField === field ? null : currentField
        )
        feedbackTimeoutRef.current = null
      }, SUCCESS_FEEDBACK_DURATION_MS)
      return
    }

    setFeedback({
      field,
      message:
        actionResult.reason instanceof Error
          ? actionResult.reason.message
          : copy.error,
      tone: "error",
    })
  }

  return (
    <div className="space-y-3">
      {feedback ? (
        <ActionFeedbackNotice compact={isCompact} feedback={feedback} />
      ) : null}

      <div className={actionGridClassName}>
        <ActionEditor
          compact={isCompact}
          helperText="Escolha o próximo status do protocolo."
          isConfirmed={recentlyCompletedField === "status"}
          title="Status"
        >
          <select
            aria-label="Status"
            className={fieldClassName}
            disabled={isUpdating}
            onChange={(event) => {
              void runFieldAction(
                "status",
                event.target.value as ProtocolStatus,
                onStatusChange
              )
            }}
            value={protocol.status}
          >
            {getProtocolStatusTransitionOptions(protocol.status).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </ActionEditor>

        <ActionEditor
          compact={isCompact}
          helperText="Defina a prioridade conforme a urgência do atendimento."
          isConfirmed={recentlyCompletedField === "priority"}
          title="Prioridade"
        >
          <select
            aria-label="Prioridade"
            className={fieldClassName}
            disabled={isUpdating}
            onChange={(event) => {
              void runFieldAction(
                "priority",
                event.target.value as ProtocolPriority,
                onPriorityChange
              )
            }}
            value={protocol.priority}
          >
            {getProtocolPriorityOptions().map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </ActionEditor>

        <ActionEditor
          compact={isCompact}
          helperText="Defina quem fica responsável pelo andamento do caso."
          isConfirmed={recentlyCompletedField === "assignee"}
          title="Responsável"
        >
          <div className="space-y-3">
            <select
              aria-label="Responsável"
              className={fieldClassName}
              disabled={isUpdating || isAssignmentPending || isAssignmentUnavailable}
              onChange={(event) => {
                void runFieldAction(
                  "assignee",
                  event.target.value || null,
                  onAssign
                )
              }}
              value={protocol.assignedTo?.id ?? ""}
            >
              <option value="">
                {isAssignmentPending
                  ? "Carregando responsáveis..."
                  : isAssignmentUnavailable
                    ? "Não foi possível carregar"
                    : "Sem responsável"}
              </option>
              {assignmentOptions.map((assignee) => (
                <option key={assignee.id} value={assignee.id}>
                  {assignee.name} · {getActorRoleLabel(assignee.role)}
                </option>
              ))}
            </select>

            {assigneesErrorMessage ? (
              <div className="space-y-2">
                <p className={cn("text-muted-foreground", isCompact ? "text-xs" : "text-sm")}>
                  {assigneesErrorMessage}
                </p>
                {onRetryAssignees ? (
                  <Button
                    onClick={onRetryAssignees}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    Tentar novamente
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
        </ActionEditor>
      </div>
    </div>
  )
}
