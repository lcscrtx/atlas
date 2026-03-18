import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { beforeEach, describe, expect, it } from "vitest"

import { WorkspaceProvider } from "@/app/providers/workspace-provider"
import { ProtocolDetailPage } from "@/modules/protocols/pages/protocol-detail-page"
import {
  resetProtocolRepository,
  setProtocolRepositoryFailureMode,
} from "@/modules/protocols/repositories/protocol-repository"

describe("ProtocolDetailPage", () => {
  beforeEach(() => {
    resetProtocolRepository()
  })

  it("applies workflow actions and reflects them immediately in the detail UI", async () => {
    render(
      <WorkspaceProvider municipalitySlug="fortaleza">
        <MemoryRouter
          initialEntries={[
            "/fortaleza/protocols/PRT-2026-00118?status=open&priority=high",
          ]}
        >
          <Routes>
            <Route
              element={<ProtocolDetailPage />}
              path="/:municipalitySlug/protocols/:protocolId"
            />
          </Routes>
        </MemoryRouter>
      </WorkspaceProvider>
    )

    expect(
      await screen.findByRole("heading", {
        name: "Encaminhamento interno para vistoria de calçamento",
      })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("link", { name: "Voltar para a fila" })
    ).toHaveAttribute("href", "/fortaleza/protocols?status=open&priority=high")

    const assigneeField = screen.getByLabelText("Responsável")

    await waitFor(() => {
      expect(assigneeField).not.toBeDisabled()
    })

    fireEvent.change(screen.getByLabelText("Status"), {
      target: { value: "resolved" },
    })

    expect(screen.getByText("Alterando status...")).toBeInTheDocument()
    expect(screen.getByLabelText("Prioridade")).toBeDisabled()

    await waitFor(() => {
      expect(screen.getAllByText("Resolvido").length).toBeGreaterThan(0)
      expect(
        screen.getAllByText("Status alterado para Resolvido").length
      ).toBeGreaterThan(0)
      expect(screen.getByText("Desfecho do protocolo")).toBeInTheDocument()
      expect(screen.getByText("Status alterado.")).toBeInTheDocument()
      expect(
        screen.getByText("Encerramento registrado como resolvido.")
      ).toBeInTheDocument()
    })

    fireEvent.change(screen.getByLabelText("Prioridade"), {
      target: { value: "urgent" },
    })

    await waitFor(() => {
      expect(screen.getAllByText("Urgente").length).toBeGreaterThan(0)
      expect(
        screen.getAllByText("Prioridade ajustada para Urgente").length
      ).toBeGreaterThan(0)
      expect(screen.getByText("Prioridade alterada.")).toBeInTheDocument()
    })

    await waitFor(() => {
      expect(screen.getByLabelText("Responsável")).not.toBeDisabled()
    })

    const nextAssigneeField = await screen.findByLabelText("Responsável")

    fireEvent.change(nextAssigneeField, {
      target: { value: "actor:fortaleza:operator:paulo-mendes" },
    })

    await waitFor(() => {
      expect(screen.getByText("Paulo Mendes (Operador)")).toBeInTheDocument()
      expect(
        screen.getAllByText("Responsável atualizado").length
      ).toBeGreaterThan(0)
      expect(screen.getByText("Responsável alterado.")).toBeInTheDocument()
    })
  })

  it("renders a controlled error state when the detail cannot be loaded", async () => {
    setProtocolRepositoryFailureMode("detail")

    render(
      <WorkspaceProvider municipalitySlug="fortaleza">
        <MemoryRouter initialEntries={["/fortaleza/protocols/PRT-2026-00118"]}>
          <Routes>
            <Route
              element={<ProtocolDetailPage />}
              path="/:municipalitySlug/protocols/:protocolId"
            />
          </Routes>
        </MemoryRouter>
      </WorkspaceProvider>
    )

    expect(
      await screen.findByRole("heading", {
        name: "Não foi possível carregar o protocolo",
      })
    ).toBeInTheDocument()
    expect(screen.getAllByText("Protocolo indisponível").length).toBeGreaterThan(0)
    expect(
      screen.queryByText("Encaminhamento interno para vistoria de calçamento")
    ).not.toBeInTheDocument()
  })

  it("keeps the resolution surface coherent for waiting protocols", async () => {
    render(
      <WorkspaceProvider municipalitySlug="fortaleza">
        <MemoryRouter initialEntries={["/fortaleza/protocols/PRT-2026-00112"]}>
          <Routes>
            <Route
              element={<ProtocolDetailPage />}
              path="/:municipalitySlug/protocols/:protocolId"
            />
          </Routes>
        </MemoryRouter>
      </WorkspaceProvider>
    )

    expect(
      await screen.findByRole("heading", {
        name: "Solicitação aguardando complemento documental",
      })
    ).toBeInTheDocument()
    expect(screen.getAllByText("Próximo encaminhamento").length).toBeGreaterThan(0)
    expect(screen.queryByText("Responsável atual")).not.toBeInTheDocument()
    expect(screen.queryByText("Última atualização")).not.toBeInTheDocument()
    expect(
      screen.getByText("O protocolo depende do retorno pendente.")
    ).toBeInTheDocument()
    expect(
      screen.getAllByText("Acompanhar o envio do comprovante complementar.").length
    ).toBeGreaterThan(0)
  })

  it("shows a controlled inline error when an update cannot be completed", async () => {
    setProtocolRepositoryFailureMode("status_update")

    render(
      <WorkspaceProvider municipalitySlug="fortaleza">
        <MemoryRouter initialEntries={["/fortaleza/protocols/PRT-2026-00118"]}>
          <Routes>
            <Route
              element={<ProtocolDetailPage />}
              path="/:municipalitySlug/protocols/:protocolId"
            />
          </Routes>
        </MemoryRouter>
      </WorkspaceProvider>
    )

    expect(
      await screen.findByRole("heading", {
        name: "Encaminhamento interno para vistoria de calçamento",
      })
    ).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Status"), {
      target: { value: "resolved" },
    })

    expect(screen.getByText("Alterando status...")).toBeInTheDocument()

    await waitFor(() => {
      expect(
        screen.getByText("Não foi possível atualizar o status. Tente novamente.")
      ).toBeInTheDocument()
      expect(screen.getAllByText("Em andamento").length).toBeGreaterThan(0)
    })
  })
})
