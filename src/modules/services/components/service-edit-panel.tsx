import { AlertCircle, CheckCircle2, LoaderCircle } from "lucide-react"
import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { serviceDepartmentOptions } from "@/modules/services/data/service-departments"
import {
  createComparableServiceFormDraft,
  type ServiceFormDraft,
  type ServiceFormValues,
  validateServiceFormDraft,
} from "@/modules/services/lib/service-form"
import {
  serviceCategoryOptions,
  serviceStatusOptions,
  type ServiceStatus,
} from "@/modules/services/models/service"

type ServiceEditPanelProps = {
  mode?: "create" | "edit"
  initialValues: ServiceFormDraft
  onSubmit: (values: ServiceFormValues) => Promise<unknown> | unknown
}

const fieldClassName =
  "min-h-24 w-full rounded-2xl border border-input bg-input/30 px-3 py-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"

export function ServiceEditPanel({
  initialValues,
  mode = "edit",
  onSubmit,
}: ServiceEditPanelProps) {
  const resetKey = [
    initialValues.name,
    initialValues.description,
    initialValues.category,
    initialValues.status,
    initialValues.responsibleDepartmentId,
    mode,
  ].join("|")

  return (
    <ServiceEditPanelContent
      initialValues={initialValues}
      key={resetKey}
      mode={mode}
      onSubmit={onSubmit}
    />
  )
}

function ServiceEditPanelContent({
  mode = "edit",
  initialValues,
  onSubmit,
}: ServiceEditPanelProps) {
  const [draft, setDraft] = useState(initialValues)
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ServiceFormDraft, string>>
  >({})
  const [feedback, setFeedback] = useState<{
    tone: "pending" | "success" | "error"
    message: string
  } | null>(null)

  const hasChanges = useMemo(() => {
    const comparableDraft = createComparableServiceFormDraft(draft)
    const comparableInitialValues = createComparableServiceFormDraft(initialValues)

    return (
      comparableDraft.name !== comparableInitialValues.name ||
      comparableDraft.description !== comparableInitialValues.description ||
      comparableDraft.category !== comparableInitialValues.category ||
      comparableDraft.status !== comparableInitialValues.status ||
      comparableDraft.responsibleDepartmentId !==
        comparableInitialValues.responsibleDepartmentId
    )
  }, [draft, initialValues])

  const isSaving = feedback?.tone === "pending"

  const handleSubmit = async () => {
    const validation = validateServiceFormDraft(draft)

    if (!validation.ok) {
      setFieldErrors(validation.errors)
      setFeedback({
        tone: "error",
        message:
          mode === "create"
            ? "Revise os campos obrigatórios antes de cadastrar o serviço."
            : "Revise os campos obrigatórios antes de salvar o serviço.",
      })
      return
    }

    setFieldErrors({})
    setFeedback({
      tone: "pending",
      message:
        mode === "create" ? "Cadastrando serviço..." : "Salvando serviço...",
    })

    try {
      await onSubmit(validation.values)

      setFeedback({
        tone: "success",
        message:
          mode === "create" ? "Serviço cadastrado." : "Serviço atualizado.",
      })
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : mode === "create"
              ? "Não foi possível cadastrar o serviço. Tente novamente."
              : "Não foi possível salvar o serviço. Tente novamente.",
      })
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-2">
        <label className="space-y-2">
          <span className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Nome do serviço
          </span>
          <Input
            disabled={isSaving}
            onChange={(event) => {
              setFeedback(null)
              setFieldErrors((currentErrors) => ({
                ...currentErrors,
                name: undefined,
              }))
              setDraft((currentDraft) => ({
                ...currentDraft,
                name: event.target.value,
              }))
            }}
            value={draft.name}
          />
          {fieldErrors.name ? (
            <p className="text-sm text-destructive">{fieldErrors.name}</p>
          ) : null}
        </label>

        <label className="space-y-2">
          <span className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Categoria
          </span>
          <select
            className="h-9 w-full rounded-4xl border border-input bg-input/30 px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            disabled={isSaving}
            onChange={(event) => {
              setFeedback(null)
              setFieldErrors((currentErrors) => ({
                ...currentErrors,
                category: undefined,
              }))
              setDraft((currentDraft) => ({
                ...currentDraft,
                category: event.target.value,
              }))
            }}
            value={draft.category}
          >
            <option value="">Selecione a categoria</option>
            {serviceCategoryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {fieldErrors.category ? (
            <p className="text-sm text-destructive">{fieldErrors.category}</p>
          ) : null}
        </label>
      </div>

      <label className="space-y-2">
        <span className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
          Descrição
        </span>
        <textarea
          className={fieldClassName}
          disabled={isSaving}
          onChange={(event) => {
            setFeedback(null)
            setFieldErrors((currentErrors) => ({
              ...currentErrors,
              description: undefined,
            }))
            setDraft((currentDraft) => ({
              ...currentDraft,
              description: event.target.value,
            }))
          }}
          value={draft.description}
        />
        {fieldErrors.description ? (
          <p className="text-sm text-destructive">{fieldErrors.description}</p>
        ) : null}
      </label>

      <div className="grid gap-4 xl:grid-cols-2">
        <label className="space-y-2">
          <span className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Área responsável
          </span>
          <select
            className="h-9 w-full rounded-4xl border border-input bg-input/30 px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            disabled={isSaving}
            onChange={(event) => {
              setFeedback(null)
              setFieldErrors((currentErrors) => ({
                ...currentErrors,
                responsibleDepartmentId: undefined,
              }))
              setDraft((currentDraft) => ({
                ...currentDraft,
                responsibleDepartmentId: event.target.value,
              }))
            }}
            value={draft.responsibleDepartmentId}
          >
            <option value="">Selecione a área responsável</option>
            {serviceDepartmentOptions.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
          {fieldErrors.responsibleDepartmentId ? (
            <p className="text-sm text-destructive">
              {fieldErrors.responsibleDepartmentId}
            </p>
          ) : null}
        </label>

        <label className="space-y-2">
          <span className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Situação
          </span>
          <select
            className="h-9 w-full rounded-4xl border border-input bg-input/30 px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            disabled={isSaving}
            onChange={(event) => {
              setFeedback(null)
              setDraft((currentDraft) => ({
                ...currentDraft,
                status: event.target.value as ServiceStatus,
              }))
            }}
            value={draft.status}
          >
            {serviceStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {feedback ? (
        <div
          className={
            feedback.tone === "error"
              ? "flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-3.5 py-2.5 text-sm text-destructive"
              : feedback.tone === "success"
                ? "flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3.5 py-2.5 text-sm text-primary"
                : "flex items-center gap-2 rounded-xl border border-border/80 bg-muted/20 px-3.5 py-2.5 text-sm text-muted-foreground"
          }
          role={feedback.tone === "error" ? "alert" : "status"}
        >
          {feedback.tone === "pending" ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : feedback.tone === "success" ? (
            <CheckCircle2 className="size-4" />
          ) : (
            <AlertCircle className="size-4" />
          )}
          <span>{feedback.message}</span>
        </div>
      ) : null}

      <div className="flex justify-end">
        <Button
          disabled={(mode === "edit" && !hasChanges) || isSaving}
          onClick={() => {
            void handleSubmit()
          }}
          type="button"
        >
          {isSaving
            ? mode === "create"
              ? "Cadastrando..."
              : "Salvando..."
            : mode === "create"
              ? "Cadastrar serviço"
              : "Salvar serviço"}
        </Button>
      </div>
    </div>
  )
}
