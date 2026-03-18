import { render, screen } from "@testing-library/react"
import { createMemoryRouter, RouterProvider } from "react-router-dom"
import { describe, expect, it } from "vitest"

import { applyProtectedRouteBoundaries } from "@/app/access/protected-route"
import { ThemeProvider } from "@/app/providers/theme-provider"
import { WorkspaceShellRoute } from "@/app/workspace-shell-route"
import type { AppAccessPolicy } from "@/types/navigation"

describe("AppShell", () => {
  it("renders a municipality-scoped shell for a routed page", async () => {
    const access = {
      scope: "municipality" as const,
      permissions: ["overview:read"] as const,
      roles: [
        "municipality-admin",
        "municipality-manager",
        "municipality-operator",
      ] as const,
    } satisfies AppAccessPolicy

    const router = createMemoryRouter(
      [
        {
          path: "/:municipalitySlug",
          element: <WorkspaceShellRoute />,
          children: applyProtectedRouteBoundaries([
            {
              path: "overview",
              handle: {
                moduleKey: "overview",
                title: "Visão Geral",
                description:
                  "Ponto de entrada transversal para as operações municipais.",
                access,
                kind: "section" as const,
              },
              children: [
                {
                  index: true,
                  element: <div>Overview test content</div>,
                  handle: {
                    moduleKey: "overview",
                    title: "Visão Geral",
                    description:
                      "Ponto de entrada transversal para as operações municipais.",
                    access,
                    kind: "index" as const,
                  },
                },
              ],
            },
          ]),
        },
      ],
      {
        initialEntries: ["/fortaleza/overview"],
      }
    )

    render(
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    )

    expect(
      await screen.findByRole("button", { name: "Abrir navegação" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("navigation", { name: "Principal" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("link", { name: /Protocolos/i })
    ).toBeInTheDocument()
    expect(screen.getAllByText("Marina Rocha").length).toBeGreaterThan(0)
    expect(
      screen.queryByRole("link", { name: /Configurações/i })
    ).not.toBeInTheDocument()
    expect(screen.getAllByText("Fortaleza").length).toBeGreaterThan(0)
    expect(screen.getByRole("link", { name: /Protocolos/i })).toHaveAttribute(
      "href",
      "/fortaleza/protocols"
    )
    expect(screen.getByText("Overview test content")).toBeInTheDocument()
  })

  it("keeps the shell mounted and blocks protected content when access is denied", async () => {
    const settingsAccess = {
      scope: "municipality" as const,
      permissions: ["settings:read"] as const,
      roles: ["municipality-admin"] as const,
    } satisfies AppAccessPolicy

    const router = createMemoryRouter(
      [
        {
          path: "/:municipalitySlug",
          element: <WorkspaceShellRoute />,
          children: applyProtectedRouteBoundaries([
            {
              path: "settings",
              handle: {
                moduleKey: "settings",
                title: "Configurações",
                description: "Configurações da plataforma e do município.",
                access: settingsAccess,
                kind: "section" as const,
              },
              children: [
                {
                  index: true,
                  element: <div>Restricted settings content</div>,
                  handle: {
                    moduleKey: "settings",
                    title: "Configurações",
                    description: "Configurações da plataforma e do município.",
                    access: settingsAccess,
                    kind: "index" as const,
                  },
                },
              ],
            },
          ]),
        },
      ],
      {
        initialEntries: ["/fortaleza/settings"],
      }
    )

    render(
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    )

    expect(
      (await screen.findAllByRole("navigation", { name: "Principal" })).length
    ).toBeGreaterThan(0)
    expect((await screen.findAllByText("Acesso restrito")).length).toBeGreaterThan(0)
    expect(screen.getAllByText("Ação bloqueada").length).toBeGreaterThan(0)
    expect(
      screen.queryByText("Restricted settings content")
    ).not.toBeInTheDocument()
  })

  it("blocks nested content when an ancestor route is restricted", async () => {
    const deniedSectionAccess = {
      scope: "municipality" as const,
      permissions: ["settings:read"] as const,
      roles: ["municipality-admin"] as const,
    } satisfies AppAccessPolicy
    const allowedChildAccess = {
      scope: "municipality" as const,
      permissions: ["overview:read"] as const,
      roles: ["municipality-operator"] as const,
    } satisfies AppAccessPolicy

    const router = createMemoryRouter(
      [
        {
          path: "/:municipalitySlug",
          element: <WorkspaceShellRoute />,
          children: applyProtectedRouteBoundaries([
            {
              path: "settings",
              handle: {
                moduleKey: "settings",
                title: "Configurações",
                description: "Configurações da plataforma e do município.",
                access: deniedSectionAccess,
                kind: "section" as const,
              },
              children: [
                {
                  path: "audit",
                  element: <div>Nested restricted content</div>,
                  handle: {
                    moduleKey: "settings",
                    title: "Auditoria",
                    description: "Superfície de auditoria.",
                    access: allowedChildAccess,
                    kind: "detail" as const,
                  },
                },
              ],
            },
          ]),
        },
      ],
      {
        initialEntries: ["/fortaleza/settings/audit"],
      }
    )

    render(
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    )

    expect((await screen.findAllByText("Acesso restrito")).length).toBeGreaterThan(0)
    expect(
      screen.queryByText("Nested restricted content")
    ).not.toBeInTheDocument()
  })
})
