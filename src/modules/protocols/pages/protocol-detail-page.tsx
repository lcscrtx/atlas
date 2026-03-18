import { ArrowLeft } from "lucide-react"
import { useMemo } from "react"
import { Link, useLocation, useParams } from "react-router-dom"

import { getActorRoleLabel } from "@/app/actor/actor-display"
import { useWorkspace } from "@/app/providers/use-workspace"
import { PagePanel } from "@/components/blocks/page-panel"
import { PageContainer } from "@/components/core/page-container"
import { PageHeading } from "@/components/core/page-heading"
import { Button } from "@/components/ui/button"
import { ProtocolActionsPanel } from "@/modules/protocols/components/protocol-actions-panel"
import { ProtocolPriorityBadge } from "@/modules/protocols/components/protocol-priority-badge"
import { ProtocolStatusBadge } from "@/modules/protocols/components/protocol-status-badge"
import { formatProtocolDateTime } from "@/modules/protocols/lib/protocol-formatters"
import {
  getProtocolStatusOperationalContext,
  isProtocolStatusFinal,
} from "@/modules/protocols/lib/protocol-workflow"
import {
  getProtocolOriginModel,
  type ProtocolStatus,
} from "@/modules/protocols/models/protocol"
import { useProtocolAssigneesQuery } from "@/modules/protocols/queries/use-protocol-assignees-query"
import { useProtocolDetailQuery } from "@/modules/protocols/queries/use-protocol-detail-query"
import { getProtocolRepository } from "@/modules/protocols/repositories/protocol-repository"

function ProtocolBackAction() {
  const { municipalitySlug } = useWorkspace()
  const location = useLocation()

  return (
    <Button asChild variant="outline">
      <Link to={`/${municipalitySlug}/protocols${location.search}`}>
        <ArrowLeft />
        Voltar para a fila
      </Link>
    </Button>
  )
}

function DetailField({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="text-sm leading-6 text-foreground">{value}</dd>
    </div>
  )
}

function getResolutionConditionText(status: ProtocolStatus) {
  if (status === "waiting") {
    return "O protocolo depende do retorno pendente."
  }

  if (status === "returned") {
    return "O protocolo depende do ajuste solicitado."
  }

  if (status === "reopened") {
    return "O protocolo voltou para análise."
  }

  if (status === "in_progress") {
    return "O protocolo ainda está em atendimento."
  }

  if (status === "open") {
    return "O protocolo ainda precisa passar pela triagem."
  }

  return "Encerramento registrado."
}

function normalizeDetailText(value: string) {
  return value.trim().replace(/\s+/g, " ").toLocaleLowerCase("pt-BR")
}

function isDistinctDetailText(primary: string, secondary: string) {
  return normalizeDetailText(primary) !== normalizeDetailText(secondary)
}

export function ProtocolDetailPage() {
  const { municipalityName, municipalitySlug } = useWorkspace()
  const { protocolId } = useParams()
  const repository = useMemo(() => getProtocolRepository(), [])
  const municipality = useMemo(
    () => ({
      slug: municipalitySlug,
      name: municipalityName,
    }),
    [municipalityName, municipalitySlug]
  )
  const {
    assignees,
    errorMessage: assigneesErrorMessage,
    isLoading: isAssigneesLoading,
    refetch: refetchAssignees,
  } = useProtocolAssigneesQuery({
    municipality,
  })
  const {
    errorMessage,
    isLoading,
    protocol,
    refetch,
  } = useProtocolDetailQuery({
    municipality,
    protocolId,
  })
  if (isLoading) {
    return (
      <PageContainer>
        <PageHeading
          actions={<ProtocolBackAction />}
          description="Carregando os dados do protocolo."
          eyebrow="Protocolos"
          title="Abrindo protocolo"
        />

        <section className="grid gap-4 xl:grid-cols-2">
          <PagePanel
            description="Os dados principais do protocolo estão sendo carregados."
            title="Dados do protocolo"
          />
          <PagePanel
            description="As ações e o histórico aparecem em seguida."
            title="Movimentação do protocolo"
          />
        </section>
      </PageContainer>
    )
  }

  if (errorMessage) {
    return (
      <PageContainer>
        <PageHeading
          actions={<ProtocolBackAction />}
          description="Não foi possível abrir este protocolo agora."
          eyebrow="Protocolos"
          title="Não foi possível carregar o protocolo"
        />

        <PagePanel
          description={errorMessage}
          title="Protocolo indisponível"
        >
          <Button onClick={refetch} type="button" variant="outline">
            Tentar novamente
          </Button>
        </PagePanel>
      </PageContainer>
    )
  }

  if (!protocol) {
    return (
      <PageContainer>
        <PageHeading
          actions={<ProtocolBackAction />}
          description="Esse protocolo não está disponível nesta visualização."
          eyebrow="Protocolos"
          title="Protocolo não encontrado"
        />

        <PagePanel
          description="Confira o número informado ou volte para a fila para continuar o atendimento."
          title="Protocolo indisponível"
        />
      </PageContainer>
    )
  }

  const latestMovement = protocol.history[protocol.history.length - 1] ?? null
  const timelineMovements = [...protocol.history].reverse()
  const statusContext = getProtocolStatusOperationalContext(protocol.status)
  const isFinalStatus = isProtocolStatusFinal(protocol.status)
  const ownershipText = protocol.assignedTo
    ? `${protocol.assignedTo.name} (${getActorRoleLabel(protocol.assignedTo.role)})`
    : "Sem responsável"
  const nextStepText = protocol.resolutionContext.nextStep ?? statusContext.nextStep
  const outcomeText = statusContext.outcome
  const resolutionSummaryText = protocol.resolutionContext.summary || outcomeText
  const outcomeNotesText =
    protocol.resolutionContext.outcomeNotes ??
    latestMovement?.description ??
    outcomeText
  const shouldShowOutcomeNotes =
    isDistinctDetailText(outcomeNotesText, resolutionSummaryText)
  const closureContextText =
    protocol.resolutionContext.closureContext ??
    getResolutionConditionText(protocol.status)
  const shouldShowClosureContext = isDistinctDetailText(
    closureContextText,
    resolutionSummaryText
  )
  const shouldShowResolutionDetails =
    shouldShowClosureContext || Boolean(protocol.resolutionContext.recordedAt)
  const resolutionRecordedAtText = protocol.resolutionContext.recordedAt
    ? formatProtocolDateTime(protocol.resolutionContext.recordedAt)
    : "Ainda não registrado"

  const handleStatusChange = (status: typeof protocol.status) => {
    return repository.updateStatus({
      municipality,
      protocolId: protocol.id,
      status,
    })
  }

  const handlePriorityChange = (priority: typeof protocol.priority) => {
    return repository.updatePriority({
      municipality,
      protocolId: protocol.id,
      priority,
    })
  }

  const handleAssign = (assigneeId: string | null) => {
    return repository.assign({
      municipality,
      protocolId: protocol.id,
      assigneeId,
    })
  }

  return (
    <PageContainer>
      <PageHeading
        actions={<ProtocolBackAction />}
        description={protocol.description}
        eyebrow={protocol.id}
        title={protocol.title}
      />

      <div className="grid gap-4 2xl:grid-cols-[minmax(0,1.2fr)_minmax(22rem,0.8fr)]">
        <PagePanel title="Dados do protocolo">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <ProtocolStatusBadge status={protocol.status} />
              <ProtocolPriorityBadge priority={protocol.priority} />
            </div>

            <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <DetailField label="Protocolo" value={protocol.id} />
              <DetailField
                label="Origem"
                value={getProtocolOriginModel(protocol.origin).label}
              />
              <DetailField
                label="Solicitante"
                value={protocol.citizenName ?? "Demanda interna"}
              />
              <DetailField label="Responsável" value={ownershipText} />
              <DetailField
                label="Criado em"
                value={formatProtocolDateTime(protocol.createdAt)}
              />
              <DetailField
                label="Atualizado em"
                value={formatProtocolDateTime(protocol.updatedAt)}
              />
            </dl>
          </div>
        </PagePanel>

        <PagePanel title="Movimentação do protocolo">
          <ProtocolActionsPanel
            assignees={assignees}
            assigneesErrorMessage={assigneesErrorMessage}
            isAssigneesLoading={isAssigneesLoading}
            onAssign={handleAssign}
            onPriorityChange={handlePriorityChange}
            onRetryAssignees={refetchAssignees}
            onStatusChange={handleStatusChange}
            protocol={protocol}
          />
        </PagePanel>
      </div>

      <div className="grid gap-4 2xl:grid-cols-[minmax(0,1.2fr)_minmax(22rem,0.8fr)]">
        <PagePanel title="Histórico do protocolo">
          <ol className="space-y-3">
            {timelineMovements.map((movement) => (
              <li
                key={movement.id}
                className="border-l border-border pl-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium tracking-tight">
                    {movement.title}
                  </p>
                  <span className="text-xs text-muted-foreground">
                    {formatProtocolDateTime(movement.occurredAt)}
                  </span>
                </div>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {movement.description}
                </p>
              </li>
            ))}
          </ol>
        </PagePanel>
        <PagePanel
          title={isFinalStatus ? "Desfecho do protocolo" : "Próximo encaminhamento"}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <ProtocolStatusBadge status={protocol.status} />
              <span className="text-sm text-muted-foreground">
                {isFinalStatus ? "Atendimento encerrado" : "Atendimento em aberto"}
              </span>
            </div>

            <p className="text-sm leading-6 text-foreground">
              {resolutionSummaryText}
            </p>

            {shouldShowResolutionDetails ? (
              <dl className="grid gap-4 sm:grid-cols-2">
                {shouldShowClosureContext ? (
                  <DetailField
                    label={isFinalStatus ? "Condição" : "Situação"}
                    value={closureContextText}
                  />
                ) : null}
                {protocol.resolutionContext.recordedAt ? (
                  <DetailField
                    label={isFinalStatus ? "Encerrado em" : "Registrado em"}
                    value={resolutionRecordedAtText}
                  />
                ) : null}
              </dl>
            ) : null}

            {!isFinalStatus && nextStepText ? (
              <div className="space-y-2">
                <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  Próximo encaminhamento
                </p>
                <p className="text-sm leading-6 text-muted-foreground">
                  {nextStepText}
                </p>
              </div>
            ) : null}

            {shouldShowOutcomeNotes ? (
              <div className="space-y-2">
                <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  Observações
                </p>
                <p className="text-sm leading-6 text-muted-foreground">
                  {outcomeNotesText}
                </p>
              </div>
            ) : null}
          </div>
        </PagePanel>
      </div>
    </PageContainer>
  )
}
