import { useCallback, useEffect, useMemo, useState } from "react"

import { getProtocolRepository } from "@/modules/protocols/repositories/protocol-repository"
import type {
  ProtocolAssignee,
  ProtocolMunicipality,
} from "@/modules/protocols/models/protocol"

type UseProtocolAssigneesQueryArgs = {
  municipality: ProtocolMunicipality
}

export function useProtocolAssigneesQuery({
  municipality,
}: UseProtocolAssigneesQueryArgs) {
  const repository = useMemo(() => getProtocolRepository(), [])
  const queryKey = `${municipality.slug}:${municipality.name}:assignees`
  const [requestKey, setRequestKey] = useState(0)
  const [state, setState] = useState<{
    assignees: readonly ProtocolAssignee[]
    resolvedKey: string
    errorMessage: string | null
  }>({
    assignees: [],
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

    void repository
      .listAssignableActors({ municipality })
      .then((assignees) => {
        if (!isMounted) {
          return
        }

        setState({
          assignees,
          resolvedKey: queryKey,
          errorMessage: null,
        })
      })
      .catch((error: unknown) => {
        if (!isMounted) {
          return
        }

        setState({
          assignees: [],
          resolvedKey: queryKey,
          errorMessage:
            error instanceof Error
              ? error.message
              : "Não foi possível carregar os responsáveis. Tente novamente.",
        })
      })

    return () => {
      isMounted = false
    }
  }, [municipality, queryKey, repository, requestKey])

  return {
    isLoading: state.resolvedKey !== queryKey,
    assignees: state.resolvedKey === queryKey ? state.assignees : [],
    errorMessage: state.resolvedKey === queryKey ? state.errorMessage : null,
    refetch,
  }
}
