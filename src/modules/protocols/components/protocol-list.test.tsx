import { fireEvent, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it } from "vitest"

import { WorkspaceProvider } from "@/app/providers/workspace-provider"
import { ProtocolList } from "@/modules/protocols/components/protocol-list"
import type { Protocol } from "@/modules/protocols/models/protocol"

const baseProtocol: Protocol = {
  id: "PRT-2026-00124",
  title: "Solicitação de poda preventiva em via pública",
  description: "Pedido registrado para avaliação e execução de poda.",
  citizenName: "Lúcia Martins",
  origin: "citizen_request",
  status: "open",
  priority: "high",
  createdAt: "2026-03-14T09:20:00-03:00",
  updatedAt: "2026-03-14T09:20:00-03:00",
  assignedTo: null,
  history: [
    {
      id: "movement:test:opened",
      occurredAt: "2026-03-14T09:20:00-03:00",
      title: "Abertura registrada",
      description: "Registro incluído na fila operacional.",
    },
  ],
  resolutionContext: {
    summary: "Aguardando triagem inicial.",
    nextStep: "Definir equipe responsável.",
  },
  municipality: {
    slug: "fortaleza",
    name: "Fortaleza",
  },
}

describe("ProtocolList", () => {
  it("renders an empty state when there are no protocols", () => {
    render(
      <WorkspaceProvider municipalitySlug="fortaleza">
        <MemoryRouter>
          <ProtocolList protocols={[]} />
        </MemoryRouter>
      </WorkspaceProvider>
    )

    expect(screen.getByText("Nenhum protocolo na fila")).toBeInTheDocument()
  })

  it("renders clickable rows for existing protocols", () => {
    render(
      <WorkspaceProvider municipalitySlug="fortaleza">
        <MemoryRouter initialEntries={["/fortaleza/protocols?status=open"]}>
          <ProtocolList protocols={[baseProtocol]} />
        </MemoryRouter>
      </WorkspaceProvider>
    )

    const rowLink = screen
      .getByText("Solicitação de poda preventiva em via pública")
      .closest("a")

    expect(rowLink).not.toBeNull()
    expect(
      rowLink
    ).toHaveAttribute("href", "/fortaleza/protocols/PRT-2026-00124?status=open")
    expect(screen.getAllByText("Aberto").length).toBeGreaterThan(0)
    expect(screen.getAllByText("Alta").length).toBeGreaterThan(0)
    expect(
      screen.getByLabelText("Abrir detalhes do protocolo PRT-2026-00124")
    ).toHaveAttribute("href", "/fortaleza/protocols/PRT-2026-00124?status=open")
    expect(screen.getByText("Sem responsável")).toBeInTheDocument()
    expect(screen.getByText("Abertura registrada")).toBeInTheDocument()
  })

  it("opens the default frequent action directly from the queue", () => {
    render(
      <WorkspaceProvider municipalitySlug="fortaleza">
        <MemoryRouter>
          <ProtocolList protocols={[baseProtocol]} />
        </MemoryRouter>
      </WorkspaceProvider>
    )

    expect(screen.queryByLabelText("Status")).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Ações rápidas" })
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Ações rápidas" }))

    expect(
      screen.getByRole("group", { name: "Movimentação do protocolo PRT-2026-00124" })
    ).toBeInTheDocument()
    expect(screen.getByLabelText("Status")).toBeInTheDocument()
  })

  it("shows all queue actions together after opening the quick-actions panel", () => {
    render(
      <WorkspaceProvider municipalitySlug="fortaleza">
        <MemoryRouter>
          <ProtocolList protocols={[baseProtocol]} />
        </MemoryRouter>
      </WorkspaceProvider>
    )

    fireEvent.click(screen.getByRole("button", { name: "Ações rápidas" }))

    expect(screen.getByLabelText("Prioridade")).toBeInTheDocument()
    expect(screen.getByLabelText("Responsável")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Fechar ações" }))
    fireEvent.click(screen.getByRole("button", { name: "Ações rápidas" }))

    expect(screen.getByLabelText("Status")).toBeInTheDocument()
  })

  it("renders a loading-ready structure before list data arrives", () => {
    render(
      <WorkspaceProvider municipalitySlug="fortaleza">
        <MemoryRouter>
          <ProtocolList isLoading protocols={[]} />
        </MemoryRouter>
      </WorkspaceProvider>
    )

    expect(screen.getAllByText("Protocolo").length).toBeGreaterThan(0)
    expect(screen.getAllByText("Ações").length).toBeGreaterThan(0)
  })
})
