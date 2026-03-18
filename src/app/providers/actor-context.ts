import { createContext } from "react"

import type { ActorContextValue } from "@/types/actor"

export const ActorContext = createContext<ActorContextValue | null>(null)
