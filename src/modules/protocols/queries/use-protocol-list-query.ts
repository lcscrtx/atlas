import { useCallback, useEffect, useMemo, useState } from "react"

import { getProtocolRepository } from "@/modules/protocols/repositories/protocol-repository"
import type { Protocol, ProtocolMunicipality } from "@/modules/protocols/models/protocol"

type UseProtocolListQueryArgs = {
  municipality: ProtocolMunicipality
}

type ProtocolListQueryState = {
  isLoading: boolean
  protocols: readonly Protocol[]
  errorMessage: string | null
  refetch: () => void
}

export function useProtocolListQuery({
  municipality,
}: UseProtocolListQueryArgs): ProtocolListQueryState {
  const repository = useMemo(() => getProtocolRepository(), [])
  const queryKey = `${municipality.slug}:${municipality.name}`
  const [requestKey, setRequestKey] = useState(0)
  const [state, setState] = useState<{
    resolvedKey: string
    protocols: readonly Protocol[]
    errorMessage: string | null
  }>({
    resolvedKey: "",
    protocols: [],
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

    const syncProtocols = () => {
      void repository
        .list({ municipality })
        .then((records) => {
          if (!isMounted) {
            return
          }

          setState({
            resolvedKey: queryKey,
            protocols: records,
            errorMessage: null,
          })
        })
        .catch((error: unknown) => {
          if (!isMounted) {
            return
          }

          setState({
            resolvedKey: queryKey,
            protocols: [],
            errorMessage:
              error instanceof Error
                ? error.message
                : "Não foi possível carregar os protocolos. Tente novamente.",
          })
        })
    }

    syncProtocols()
    const unsubscribe = repository.subscribe(syncProtocols)

    return () => {
      isMounted = false
      unsubscribe()
    }
  }, [municipality, queryKey, repository, requestKey])

  return {
    isLoading: state.resolvedKey !== queryKey,
    protocols: state.resolvedKey === queryKey ? state.protocols : [],
    errorMessage: state.resolvedKey === queryKey ? state.errorMessage : null,
    refetch,
  }
}
