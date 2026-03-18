import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { beforeEach, describe, expect, it } from "vitest"

import { WorkspaceProvider } from "@/app/providers/workspace-provider"
import { ProtocolsPage } from "@/modules/protocols/pages/protocols-page"
import {
  resetProtocolRepository,
  setProtocolRepositoryFailureMode,
} from "@/modules/protocols/repositories/protocol-repository"

function renderProtocolsPage(initialEntries = ["/fortaleza/protocols"]) {
  render(
    <WorkspaceProvider municipalitySlug="fortaleza">
      <MemoryRouter initialEntries={initialEntries}>
        <ProtocolsPage />
      </MemoryRouter>
    </WorkspaceProvider>
  )
}

describe("ProtocolsPage", () => {
  beforeEach(() => {
    resetProtocolRepository()
  })

  it("shows a controlled error state and supports retry when the list cannot be loaded", async () => {
    setProtocolRepositoryFailureMode("list")
    renderProtocolsPage()

    expect(
      await screen.findByText("Não foi possível carregar os protocolos")
    ).toBeInTheDocument()

    setProtocolRepositoryFailureMode(null)
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }))

    expect(
      await screen.findByText("Solicitação de poda preventiva em via pública")
    ).toBeInTheDocument()
  })

  it("shows a no-results state when the applied filters remove all records", async () => {
    renderProtocolsPage()

    expect(
      await screen.findByText("Solicitação de poda preventiva em via pública")
    ).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Buscar"), {
      target: { value: "sem correspondência operacional" },
    })

    await waitFor(() => {
      expect(
        screen.getByText("Nenhum protocolo encontrado com esses filtros")
      ).toBeInTheDocument()
      expect(
        screen.getByText(
          "Ajuste a busca ou limpe os filtros para voltar à fila completa."
        )
      ).toBeInTheDocument()
    })
  })

  it("initializes the queue from URL filters", async () => {
    renderProtocolsPage(["/fortaleza/protocols?status=in_progress"])

    expect(
      await screen.findByText("Encaminhamento interno para vistoria de calçamento")
    ).toBeInTheDocument()
    expect(
      screen.queryByText("Solicitação de poda preventiva em via pública")
    ).not.toBeInTheDocument()
  })

  it("updates the filtered queue immediately after a quick status change", async () => {
    renderProtocolsPage(["/fortaleza/protocols?status=open"])

    await screen.findByText(
      "Solicitação de poda preventiva em via pública"
    )

    fireEvent.click(screen.getByRole("button", { name: "Ações rápidas" }))
    const actionsPanel = screen.getByRole("group", {
      name: "Movimentação do protocolo PRT-2026-00124",
    })

    expect(actionsPanel).not.toBeNull()

    fireEvent.change(within(actionsPanel!).getByLabelText("Status"), {
      target: { value: "in_progress" },
    })

    await waitFor(() => {
      expect(
        screen.getByText("Nenhum protocolo encontrado com esses filtros")
      ).toBeInTheDocument()
      expect(
        screen.getByText(
          "Ajuste a busca ou limpe os filtros para voltar à fila completa."
        )
      ).toBeInTheDocument()
    })
  })

  it("applies quick assignment changes without leaving the queue", async () => {
    renderProtocolsPage(["/fortaleza/protocols?status=in_progress"])

    await screen.findByText(
      "Encaminhamento interno para vistoria de calçamento"
    )

    fireEvent.click(screen.getByRole("button", { name: "Ações rápidas" }))
    const actionsPanel = screen.getByRole("group", {
      name: "Movimentação do protocolo PRT-2026-00118",
    })

    expect(actionsPanel).not.toBeNull()

    await waitFor(() => {
      expect(
        within(actionsPanel!).getByLabelText("Responsável")
      ).not.toBeDisabled()
    })

    fireEvent.change(within(actionsPanel!).getByLabelText("Responsável"), {
      target: { value: "actor:fortaleza:operator:paulo-mendes" },
    })

    await waitFor(() => {
      expect(within(actionsPanel!).getByLabelText("Responsável")).toHaveValue(
        "actor:fortaleza:operator:paulo-mendes"
      )
    })
  })
})
