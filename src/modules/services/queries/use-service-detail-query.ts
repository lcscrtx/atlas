import { useCallback, useEffect, useMemo, useState } from "react"

import type {
  MunicipalService,
  ServiceId,
  ServiceMunicipality,
} from "@/modules/services/models/service"
import { getServiceRepository } from "@/modules/services/repositories/service-repository"

type UseServiceDetailQueryArgs = {
  municipality: ServiceMunicipality
  serviceId?: ServiceId
}

type ServiceDetailQueryState = {
  isLoading: boolean
  service: MunicipalService | null
  errorMessage: string | null
  refetch: () => void
}

export function useServiceDetailQuery({
  municipality,
  serviceId,
}: UseServiceDetailQueryArgs): ServiceDetailQueryState {
  const repository = useMemo(() => getServiceRepository(), [])
  const queryKey = serviceId
    ? `${municipality.slug}:${municipality.name}:${serviceId}`
    : "idle"
  const [requestKey, setRequestKey] = useState(0)
  const [state, setState] = useState<{
    service: MunicipalService | null
    resolvedKey: string
    errorMessage: string | null
  }>({
    service: null,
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

    if (!serviceId) {
      return
    }

    const syncService = () => {
      void repository
        .findById({ municipality, serviceId })
        .then((record) => {
          if (!isMounted) {
            return
          }

          setState({
            service: record,
            resolvedKey: queryKey,
            errorMessage: null,
          })
        })
        .catch((error: unknown) => {
          if (!isMounted) {
            return
          }

          setState({
            service: null,
            resolvedKey: queryKey,
            errorMessage:
              error instanceof Error
                ? error.message
                : "Não foi possível carregar este serviço. Tente novamente.",
          })
        })
    }

    syncService()
    const unsubscribe = repository.subscribe(syncService)

    return () => {
      isMounted = false
      unsubscribe()
    }
  }, [municipality, queryKey, repository, requestKey, serviceId])

  if (!serviceId) {
    return {
      isLoading: false,
      service: null,
      errorMessage: null,
      refetch,
    }
  }

  return {
    isLoading: state.resolvedKey !== queryKey,
    service: state.resolvedKey === queryKey ? state.service : null,
    errorMessage: state.resolvedKey === queryKey ? state.errorMessage : null,
    refetch,
  }
}
