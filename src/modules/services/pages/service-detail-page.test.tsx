import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { beforeEach, describe, expect, it } from "vitest"

import { ActorProvider } from "@/app/providers/actor-provider"
import { WorkspaceProvider } from "@/app/providers/workspace-provider"
import { ServiceDetailPage } from "@/modules/services/pages/service-detail-page"
import {
  resetServiceRepository,
  setServiceRepositoryFailureMode,
} from "@/modules/services/repositories/service-repository"

describe("ServiceDetailPage", () => {
  beforeEach(() => {
    resetServiceRepository()
  })

  it("shows the service details and applies basic edits immediately", async () => {
    render(
      <WorkspaceProvider municipalitySlug="fortaleza">
        <ActorProvider>
          <MemoryRouter
            initialEntries={["/fortaleza/services/SRV-002?status=active"]}
          >
            <Routes>
              <Route
                element={<ServiceDetailPage />}
                path="/:municipalitySlug/services/:serviceId"
              />
            </Routes>
          </MemoryRouter>
        </ActorProvider>
      </WorkspaceProvider>
    )

    expect(
      await screen.findByRole("heading", {
        name: "Solicitação de poda em via pública",
      })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("link", { name: "Voltar para o catálogo" })
    ).toHaveAttribute("href", "/fortaleza/services?status=active")

    fireEvent.change(screen.getByLabelText("Nome do serviço"), {
      target: { value: "Solicitação de poda e recolhimento em via pública" },
    })
    fireEvent.change(screen.getByLabelText("Categoria"), {
      target: { value: "appointment" },
    })
    fireEvent.change(screen.getByLabelText("Área responsável"), {
      target: { value: "citizen-service" },
    })
    fireEvent.change(screen.getByLabelText("Situação"), {
      target: { value: "inactive" },
    })

    fireEvent.click(screen.getByRole("button", { name: "Salvar serviço" }))

    expect(screen.getByText("Salvando serviço...")).toBeInTheDocument()

    await waitFor(() => {
      expect(
        screen.getByRole("heading", {
          name: "Solicitação de poda e recolhimento em via pública",
        })
      ).toBeInTheDocument()
      expect(
        screen.getByText("Central de Atendimento ao Cidadão", {
          selector: "dd",
        })
      ).toBeInTheDocument()
      expect(
        screen.getByText("Agendamentos", {
          selector: "dd",
        })
      ).toBeInTheDocument()
      expect(screen.getAllByText("Inativo").length).toBeGreaterThan(0)
    })
  })

  it("renders a controlled error state when the detail cannot be loaded", async () => {
    setServiceRepositoryFailureMode("detail")

    render(
      <WorkspaceProvider municipalitySlug="fortaleza">
        <ActorProvider>
          <MemoryRouter initialEntries={["/fortaleza/services/SRV-002"]}>
            <Routes>
              <Route
                element={<ServiceDetailPage />}
                path="/:municipalitySlug/services/:serviceId"
              />
            </Routes>
          </MemoryRouter>
        </ActorProvider>
      </WorkspaceProvider>
    )

    expect(
      await screen.findByRole("heading", {
        name: "Não foi possível carregar o serviço",
      })
    ).toBeInTheDocument()
    expect(screen.getByText("Serviço indisponível")).toBeInTheDocument()
  })

  it("shows a controlled inline error when an update cannot be completed", async () => {
    setServiceRepositoryFailureMode("update")

    render(
      <WorkspaceProvider municipalitySlug="fortaleza">
        <ActorProvider>
          <MemoryRouter initialEntries={["/fortaleza/services/SRV-002"]}>
            <Routes>
              <Route
                element={<ServiceDetailPage />}
                path="/:municipalitySlug/services/:serviceId"
              />
            </Routes>
          </MemoryRouter>
        </ActorProvider>
      </WorkspaceProvider>
    )

    expect(
      await screen.findByRole("heading", {
        name: "Solicitação de poda em via pública",
      })
    ).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Situação"), {
      target: { value: "inactive" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Salvar serviço" }))

    await waitFor(() => {
      expect(
        screen.getByText("Não foi possível salvar o serviço. Tente novamente.")
      ).toBeInTheDocument()
      expect(screen.getAllByText("Ativo").length).toBeGreaterThan(0)
    })
  })

  it("shows clear field validation instead of silently ignoring invalid edits", async () => {
    render(
      <WorkspaceProvider municipalitySlug="fortaleza">
        <ActorProvider>
          <MemoryRouter initialEntries={["/fortaleza/services/SRV-002"]}>
            <Routes>
              <Route
                element={<ServiceDetailPage />}
                path="/:municipalitySlug/services/:serviceId"
              />
            </Routes>
          </MemoryRouter>
        </ActorProvider>
      </WorkspaceProvider>
    )

    expect(
      await screen.findByRole("heading", {
        name: "Solicitação de poda em via pública",
      })
    ).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Nome do serviço"), {
      target: { value: "   " },
    })
    fireEvent.click(screen.getByRole("button", { name: "Salvar serviço" }))

    await waitFor(() => {
      expect(
        screen.getByText("Revise os campos obrigatórios antes de salvar o serviço.")
      ).toBeInTheDocument()
      expect(screen.getByText("Informe o nome do serviço.")).toBeInTheDocument()
      expect(
        screen.getByRole("heading", {
          name: "Solicitação de poda em via pública",
        })
      ).toBeInTheDocument()
    })
  })
})
