import type {
  Protocol,
  ProtocolPriority,
  ProtocolStatus,
} from "@/modules/protocols/models/protocol"

export type ProtocolFilterValue<T extends string> = T | "all"

export type ProtocolListFilters = {
  search: string
  status: ProtocolFilterValue<ProtocolStatus>
  priority: ProtocolFilterValue<ProtocolPriority>
}

export function hasActiveProtocolFilters(filters: ProtocolListFilters) {
  return (
    filters.search.trim().length > 0 ||
    filters.status !== "all" ||
    filters.priority !== "all"
  )
}

const protocolStatusQueueRank = {
  reopened: 0,
  open: 1,
  in_progress: 2,
  waiting: 3,
  returned: 4,
  resolved: 5,
  canceled: 6,
} as const satisfies Record<ProtocolStatus, number>

const protocolPriorityQueueRank = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
} as const satisfies Record<ProtocolPriority, number>

function normalizeProtocolSearchValue(value: string) {
  return value
    .trim()
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function getProtocolSearchIndex(protocol: Protocol) {
  return [
    protocol.id,
    protocol.title,
    protocol.citizenName ?? "",
    protocol.description,
  ]
    .map(normalizeProtocolSearchValue)
    .filter(Boolean)
    .join(" ")
}

function compareProtocolsForQueue(a: Protocol, b: Protocol) {
  const statusDifference =
    protocolStatusQueueRank[a.status] - protocolStatusQueueRank[b.status]

  if (statusDifference !== 0) {
    return statusDifference
  }

  const priorityDifference =
    protocolPriorityQueueRank[a.priority] - protocolPriorityQueueRank[b.priority]

  if (priorityDifference !== 0) {
    return priorityDifference
  }

  const updatedAtDifference =
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()

  if (updatedAtDifference !== 0) {
    return updatedAtDifference
  }

  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
}

export function filterProtocols(
  protocols: readonly Protocol[],
  filters: ProtocolListFilters
) {
  const normalizedSearch = normalizeProtocolSearchValue(filters.search)

  return [...protocols]
    .filter((protocol) => {
      const matchesStatus =
        filters.status === "all" || protocol.status === filters.status
      const matchesPriority =
        filters.priority === "all" || protocol.priority === filters.priority
      const matchesSearch =
        normalizedSearch.length === 0 ||
        getProtocolSearchIndex(protocol).includes(normalizedSearch)

      return matchesStatus && matchesPriority && matchesSearch
    })
    .sort(compareProtocolsForQueue)
}
