import { useCallback, useEffect, useMemo, useState } from "react"

import { getProtocolRepository } from "@/modules/protocols/repositories/protocol-repository"
import type {
  Protocol,
  ProtocolId,
  ProtocolMunicipality,
} from "@/modules/protocols/models/protocol"

type UseProtocolDetailQueryArgs = {
  municipality: ProtocolMunicipality
  protocolId?: ProtocolId
}

type ProtocolDetailQueryState = {
  isLoading: boolean
  protocol: Protocol | null
  errorMessage: string | null
  refetch: () => void
}

export function useProtocolDetailQuery({
  municipality,
  protocolId,
}: UseProtocolDetailQueryArgs): ProtocolDetailQueryState {
  const repository = useMemo(() => getProtocolRepository(), [])
  const queryKey = protocolId
    ? `${municipality.slug}:${municipality.name}:${protocolId}`
    : "idle"
  const [requestKey, setRequestKey] = useState(0)
  const [state, setState] = useState<{
    protocol: Protocol | null
    resolvedKey: string
    errorMessage: string | null
  }>({
    protocol: null,
    resolvedKey: "",
    errorMessage: null,
  })
  const refetch = useCallback(() => {
    setState((currentState) => ({
      ...currentState,
      resolvedKey: "",
      errorMessage: null,
    }))
    setRequestKey((currentValue) => currentValue + 1)
  }, [])

  useEffect(() => {
    let isMounted = true

    if (!protocolId) {
      return
    }

    const syncProtocol = () => {
      void repository
        .findById({ municipality, protocolId })
        .then((record) => {
          if (!isMounted) {
            return
          }

          setState({
            protocol: record,
            resolvedKey: queryKey,
            errorMessage: null,
          })
        })
        .catch((error: unknown) => {
          if (!isMounted) {
            return
          }

          setState({
            protocol: null,
            resolvedKey: queryKey,
            errorMessage:
              error instanceof Error
                ? error.message
                : "Não foi possível carregar este protocolo. Tente novamente.",
          })
        })
    }

    syncProtocol()
    const unsubscribe = repository.subscribe(syncProtocol)

    return () => {
      isMounted = false
      unsubscribe()
    }
  }, [municipality, protocolId, queryKey, repository, requestKey])

  if (!protocolId) {
    return {
      isLoading: false,
      protocol: null,
      errorMessage: null,
      refetch,
    }
  }

  return {
    isLoading: state.resolvedKey !== queryKey,
    protocol: state.resolvedKey === queryKey ? state.protocol : null,
    errorMessage: state.resolvedKey === queryKey ? state.errorMessage : null,
    refetch,
  }
}
