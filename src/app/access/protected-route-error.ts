import type { AppRouteHandle } from "@/types/navigation"

export class AccessDeniedRouteError extends Error {
  description?: string
  title: string

  constructor({
    title,
    description,
  }: Pick<AppRouteHandle, "title" | "description">) {
    super(`Access denied for route: ${title}`)
    this.name = "AccessDeniedRouteError"
    this.title = title
    this.description = description
  }
}
