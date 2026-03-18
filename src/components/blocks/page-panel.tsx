import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/lib/utils"

type PagePanelProps = ComponentProps<"div"> & {
  title: string
  description?: string
  items?: string[]
  children?: ReactNode
}

export function PagePanel({
  title,
  description,
  items,
  children,
  className,
  ...props
}: PagePanelProps) {
  return (
    <div
      className={cn("rounded-2xl border border-border p-5", className)}
      {...props}
    >
      <div className="space-y-2">
        <h3 className="text-sm font-semibold tracking-tight">{title}</h3>
        {description ? (
          <p className="text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>

      {items?.length ? (
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}

      {children ? <div className="mt-4">{children}</div> : null}
    </div>
  )
}
