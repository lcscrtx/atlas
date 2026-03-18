import { Search } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import type { ProtocolFilterValue } from "@/modules/protocols/lib/filter-protocols"
import {
  protocolPriorityOptions,
  protocolStatusOptions,
  type ProtocolPriority,
  type ProtocolStatus,
} from "@/modules/protocols/models/protocol"

type ProtocolListFiltersProps = {
  search: string
  status: ProtocolFilterValue<ProtocolStatus>
  priority: ProtocolFilterValue<ProtocolPriority>
  totalCount: number
  visibleCount: number
  isLoading?: boolean
  onSearchChange: (value: string) => void
  onStatusChange: (value: ProtocolFilterValue<ProtocolStatus>) => void
  onPriorityChange: (value: ProtocolFilterValue<ProtocolPriority>) => void
  onClear: () => void
}

const fieldClassName =
  "h-9 w-full rounded-4xl border border-input bg-input/30 px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"

function getCountText({
  isLoading,
  totalCount,
  visibleCount,
}: Pick<ProtocolListFiltersProps, "isLoading" | "totalCount" | "visibleCount">) {
  const protocolLabel = totalCount === 1 ? "protocolo" : "protocolos"

  if (isLoading) {
    return "Carregando fila..."
  }

  if (visibleCount === totalCount) {
    return `${totalCount} ${protocolLabel} na fila`
  }

  return `${visibleCount} de ${totalCount} ${protocolLabel}`
}

export function ProtocolListFilters({
  search,
  status,
  priority,
  totalCount,
  visibleCount,
  isLoading = false,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onClear,
}: ProtocolListFiltersProps) {
  const hasActiveFilters =
    search.trim().length > 0 || status !== "all" || priority !== "all"

  return (
    <section className="space-y-2.5 rounded-2xl border border-border p-3.5">
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">Busca e filtros</h2>
          <p className="text-sm text-muted-foreground">
            {getCountText({ isLoading, totalCount, visibleCount })}
          </p>
        </div>

        {hasActiveFilters && !isLoading ? (
          <Button onClick={onClear} size="sm" type="button" variant="outline">
            Limpar filtros
          </Button>
        ) : null}
      </div>

      <div className="grid gap-2.5 xl:grid-cols-[minmax(0,1fr)_16rem_16rem]">
        <label className="space-y-2">
          <span className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Buscar
          </span>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              disabled={isLoading}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Número, solicitante ou assunto"
              type="search"
              value={search}
            />
          </div>
        </label>

        <label className="space-y-2">
          <span className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Status
          </span>
          <select
            className={fieldClassName}
            disabled={isLoading}
            onChange={(event) =>
              onStatusChange(
                event.target.value as ProtocolFilterValue<ProtocolStatus>
              )
            }
            value={status}
          >
            <option value="all">Todos os status</option>
            {protocolStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Prioridade
          </span>
          <select
            className={fieldClassName}
            disabled={isLoading}
            onChange={(event) =>
              onPriorityChange(
                event.target.value as ProtocolFilterValue<ProtocolPriority>
              )
            }
            value={priority}
          >
            <option value="all">Todas as prioridades</option>
            {protocolPriorityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  )
}
