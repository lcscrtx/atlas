import { useCallback, useEffect, useMemo, useState } from "react"

import type {
  MunicipalService,
  ServiceMunicipality,
} from "@/modules/services/models/service"
import { getServiceRepository } from "@/modules/services/repositories/service-repository"

type UseServiceListQueryArgs = {
  municipality: ServiceMunicipality
}

type ServiceListQueryState = {
  isLoading: boolean
  services: readonly MunicipalService[]
  errorMessage: string | null
  refetch: () => void
}

export function useServiceListQuery({
  municipality,
}: UseServiceListQueryArgs): ServiceListQueryState {
  const repository = useMemo(() => getServiceRepository(), [])
  const queryKey = `${municipality.slug}:${municipality.name}`
  const [requestKey, setRequestKey] = useState(0)
  const [state, setState] = useState<{
    resolvedKey: string
    services: readonly MunicipalService[]
    errorMessage: string | null
  }>({
    resolvedKey: "",
    services: [],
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

    const syncServices = () => {
      void repository
        .list({ municipality })
        .then((records) => {
          if (!isMounted) {
            return
          }

          setState({
            resolvedKey: queryKey,
            services: records,
            errorMessage: null,
          })
        })
        .catch((error: unknown) => {
          if (!isMounted) {
            return
          }

          setState({
            resolvedKey: queryKey,
            services: [],
            errorMessage:
              error instanceof Error
                ? error.message
                : "Não foi possível carregar os serviços. Tente novamente.",
          })
        })
    }

    syncServices()
    const unsubscribe = repository.subscribe(syncServices)

    return () => {
      isMounted = false
      unsubscribe()
    }
  }, [municipality, queryKey, repository, requestKey])

  return {
    isLoading: state.resolvedKey !== queryKey,
    services: state.resolvedKey === queryKey ? state.services : [],
    errorMessage: state.resolvedKey === queryKey ? state.errorMessage : null,
    refetch,
  }
}
