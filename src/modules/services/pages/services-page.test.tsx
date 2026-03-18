import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { beforeEach, describe, expect, it } from "vitest"

import { ActorProvider } from "@/app/providers/actor-provider"
import { WorkspaceProvider } from "@/app/providers/workspace-provider"
import { ServicesPage } from "@/modules/services/pages/services-page"
import {
  resetServiceRepository,
  setServiceRepositoryFailureMode,
} from "@/modules/services/repositories/service-repository"

function renderServicesPage(initialEntries = ["/fortaleza/services"]) {
  render(
    <WorkspaceProvider municipalitySlug="fortaleza">
      <ActorProvider>
        <MemoryRouter initialEntries={initialEntries}>
          <ServicesPage />
        </MemoryRouter>
      </ActorProvider>
    </WorkspaceProvider>
  )
}

describe("ServicesPage", () => {
  beforeEach(() => {
    resetServiceRepository()
  })

  it("shows a controlled error state and supports retry when the catalog cannot be loaded", async () => {
    setServiceRepositoryFailureMode("list")
    renderServicesPage()

    expect(
      await screen.findByText("Não foi possível carregar os serviços")
    ).toBeInTheDocument()

    setServiceRepositoryFailureMode(null)
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }))

    expect(
      await screen.findByText("Emissão de segunda via de inscrição municipal")
    ).toBeInTheDocument()
  })

  it("initializes the catalog from URL filters", async () => {
    renderServicesPage([
      "/fortaleza/services?status=active&category=maintenance_request&department=urban-conservation&q=poda",
    ])

    expect(
      await screen.findByText("Solicitação de poda em via pública")
    ).toBeInTheDocument()
    expect(
      screen.queryByText("Emissão de segunda via de inscrição municipal")
    ).not.toBeInTheDocument()
  })

  it("filters the catalog by search, category, responsible department, and status", async () => {
    renderServicesPage()

    expect(
      await screen.findByText("Emissão de segunda via de inscrição municipal")
    ).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Buscar"), {
      target: { value: "cadastro" },
    })
    fireEvent.change(screen.getByLabelText("Categoria"), {
      target: { value: "registration" },
    })
    fireEvent.change(screen.getByLabelText("Área responsável"), {
      target: { value: "economic-development" },
    })
    fireEvent.change(screen.getByLabelText("Situação"), {
      target: { value: "active" },
    })

    await waitFor(() => {
      expect(
        screen.getByText("Cadastro para feira municipal")
      ).toBeInTheDocument()
      expect(
        screen.queryByText("Solicitação de poda em via pública")
      ).not.toBeInTheDocument()
    })
  })

  it("shows the service creation entry point for catalog managers", async () => {
    renderServicesPage()

    expect(
      await screen.findByText("Emissão de segunda via de inscrição municipal")
    ).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Novo serviço" })).toHaveAttribute(
      "href",
      "/fortaleza/services/new"
    )
  })
})
