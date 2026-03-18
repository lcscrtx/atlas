import { useCallback, useMemo } from "react"
import { useSearchParams } from "react-router-dom"

import { useWorkspace } from "@/app/providers/use-workspace"
import { PagePanel } from "@/components/blocks/page-panel"
import { PageContainer } from "@/components/core/page-container"
import { PageHeading } from "@/components/core/page-heading"
import { PageSection } from "@/components/core/page-section"
import { Button } from "@/components/ui/button"
import { ProtocolList } from "@/modules/protocols/components/protocol-list"
import { ProtocolListFilters } from "@/modules/protocols/components/protocol-list-filters"
import {
  filterProtocols,
  hasActiveProtocolFilters,
} from "@/modules/protocols/lib/filter-protocols"
import type {
  ProtocolPriority,
  ProtocolStatus,
} from "@/modules/protocols/models/protocol"
import {
  isProtocolPriority,
  isProtocolStatus,
} from "@/modules/protocols/models/protocol"
import { useProtocolAssigneesQuery } from "@/modules/protocols/queries/use-protocol-assignees-query"
import { useProtocolListQuery } from "@/modules/protocols/queries/use-protocol-list-query"
import { getProtocolRepository } from "@/modules/protocols/repositories/protocol-repository"

function parseStatusFilter(value: string | null): ProtocolStatus | "all" {
  if (isProtocolStatus(value)) {
    return value
  }

  return "all"
}

function parsePriorityFilter(value: string | null): ProtocolPriority | "all" {
  if (isProtocolPriority(value)) {
    return value
  }

  return "all"
}

export function ProtocolsPage() {
  const { municipalityName, municipalitySlug } = useWorkspace()
  const [searchParams, setSearchParams] = useSearchParams()
  const repository = useMemo(() => getProtocolRepository(), [])
  const municipality = useMemo(
    () => ({
      slug: municipalitySlug,
      name: municipalityName,
    }),
    [municipalityName, municipalitySlug]
  )
  const { errorMessage, isLoading, protocols, refetch } = useProtocolListQuery({
    municipality,
  })
  const {
    assignees,
    errorMessage: assigneesErrorMessage,
    isLoading: isAssigneesLoading,
  } = useProtocolAssigneesQuery({
    municipality,
  })
  const searchFilter = searchParams.get("search") ?? ""
  const statusFilter = parseStatusFilter(searchParams.get("status"))
  const priorityFilter = parsePriorityFilter(searchParams.get("priority"))
  const protocolRecords = protocols
  const filters = {
    search: searchFilter,
    status: statusFilter,
    priority: priorityFilter,
  } as const
  const filteredProtocols = filterProtocols(protocolRecords, filters)
  const hasActiveFilters = hasActiveProtocolFilters(filters)
  const handleStatusChange = useCallback(
    (protocolId: string, status: ProtocolStatus) => {
      return repository.updateStatus({ municipality, protocolId, status })
    },
    [municipality, repository]
  )
  const handlePriorityChange = useCallback(
    (protocolId: string, priority: ProtocolPriority) => {
      return repository.updatePriority({ municipality, priority, protocolId })
    },
    [municipality, repository]
  )
  const handleAssign = useCallback(
    (protocolId: string, assigneeId: string | null) => {
      return repository.assign({ municipality, assigneeId, protocolId })
    },
    [municipality, repository]
  )

  const updateSearchParams = (
    nextFilters: Partial<{
      search: string
      status: ProtocolStatus | "all"
      priority: ProtocolPriority | "all"
    }>
  ) => {
    const nextSearch = nextFilters.search ?? searchFilter
    const nextStatus = nextFilters.status ?? statusFilter
    const nextPriority = nextFilters.priority ?? priorityFilter
    const nextParams = new URLSearchParams()

    if (nextSearch.trim().length > 0) {
      nextParams.set("search", nextSearch)
    }

    if (nextStatus !== "all") {
      nextParams.set("status", nextStatus)
    }

    if (nextPriority !== "all") {
      nextParams.set("priority", nextPriority)
    }

    setSearchParams(nextParams)
  }

  return (
    <PageContainer>
      <PageHeading
        description="Organize a fila, distribua responsáveis e acompanhe cada caso até o encerramento."
        eyebrow="Operação municipal"
        title="Protocolos"
      />

      <PageSection title="Fila operacional">
        {errorMessage ? (
          <PagePanel description={errorMessage} title="Não foi possível carregar os protocolos">
            <Button onClick={refetch} type="button" variant="outline">
              Tentar novamente
            </Button>
          </PagePanel>
        ) : (
          <div className="space-y-4">
            <ProtocolListFilters
              isLoading={isLoading}
              onClear={() => {
                setSearchParams(new URLSearchParams())
              }}
              onPriorityChange={(value) => {
                updateSearchParams({ priority: value })
              }}
              onSearchChange={(value) => {
                updateSearchParams({ search: value })
              }}
              onStatusChange={(value) => {
                updateSearchParams({ status: value })
              }}
              priority={priorityFilter}
              search={searchFilter}
              status={statusFilter}
              totalCount={protocolRecords.length}
              visibleCount={filteredProtocols.length}
            />

            <ProtocolList
              assignees={assignees}
              assigneesErrorMessage={assigneesErrorMessage}
              emptyDescription={
                hasActiveFilters
                  ? "Ajuste a busca ou limpe os filtros para voltar à fila completa."
                  : "Os casos aparecem aqui assim que um novo protocolo é registrado no município."
              }
              emptyTitle={
                hasActiveFilters
                  ? "Nenhum protocolo encontrado com esses filtros"
                  : "Nenhum protocolo na fila"
              }
              isLoading={isLoading}
              isAssigneesLoading={isAssigneesLoading}
              onAssign={handleAssign}
              onPriorityChange={handlePriorityChange}
              onStatusChange={handleStatusChange}
              protocols={filteredProtocols}
            />
          </div>
        )}
      </PageSection>
    </PageContainer>
  )
}
