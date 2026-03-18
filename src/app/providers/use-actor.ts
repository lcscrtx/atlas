import { useContext } from "react"

import { ActorContext } from "@/app/providers/actor-context"

export function useActor() {
  const value = useContext(ActorContext)

  if (!value) {
    throw new Error("useActor must be used within an ActorProvider.")
  }

  return value
}
