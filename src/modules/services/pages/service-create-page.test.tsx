import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { beforeEach, describe, expect, it } from "vitest"

import { ActorProvider } from "@/app/providers/actor-provider"
import { WorkspaceProvider } from "@/app/providers/workspace-provider"
import { ServiceCreatePage } from "@/modules/services/pages/service-create-page"
import { ServiceDetailPage } from "@/modules/services/pages/service-detail-page"
import { resetServiceRepository } from "@/modules/services/repositories/service-repository"

describe("ServiceCreatePage", () => {
  beforeEach(() => {
    resetServiceRepository()
  })

  it("creates a new service and opens its detail page", async () => {
    render(
      <WorkspaceProvider municipalitySlug="fortaleza">
        <ActorProvider>
          <MemoryRouter initialEntries={["/fortaleza/services/new?status=active"]}>
            <Routes>
              <Route
                element={<ServiceCreatePage />}
                path="/:municipalitySlug/services/new"
              />
              <Route
                element={<ServiceDetailPage />}
                path="/:municipalitySlug/services/:serviceId"
              />
            </Routes>
          </MemoryRouter>
        </ActorProvider>
      </WorkspaceProvider>
    )

    fireEvent.change(screen.getByLabelText("Nome do serviço"), {
      target: { value: "Emissão de alvará de funcionamento" },
    })
    fireEvent.change(screen.getByLabelText("Categoria"), {
      target: { value: "document_request" },
    })
    fireEvent.change(screen.getByLabelText("Descrição"), {
      target: {
        value: "Serviço para solicitar emissão e atualização de alvará municipal.",
      },
    })
    fireEvent.change(screen.getByLabelText("Área responsável"), {
      target: { value: "economic-development" },
    })

    fireEvent.click(screen.getByRole("button", { name: "Cadastrar serviço" }))

    expect(screen.getByText("Cadastrando serviço...")).toBeInTheDocument()

    await waitFor(() => {
      expect(
        screen.getByRole("heading", {
          name: "Emissão de alvará de funcionamento",
        })
      ).toBeInTheDocument()
      expect(
        screen.getByRole("link", { name: "Voltar para o catálogo" })
      ).toHaveAttribute("href", "/fortaleza/services?status=active")
      expect(
        screen.getByText("Secretaria de Desenvolvimento Econômico", {
          selector: "dd",
        })
      ).toBeInTheDocument()
    })
  })

  it("shows clear validation feedback before creating the service", async () => {
    render(
      <WorkspaceProvider municipalitySlug="fortaleza">
        <ActorProvider>
          <MemoryRouter initialEntries={["/fortaleza/services/new"]}>
            <Routes>
              <Route
                element={<ServiceCreatePage />}
                path="/:municipalitySlug/services/new"
              />
            </Routes>
          </MemoryRouter>
        </ActorProvider>
      </WorkspaceProvider>
    )

    fireEvent.click(screen.getByRole("button", { name: "Cadastrar serviço" }))

    await waitFor(() => {
      expect(
        screen.getByText(
          "Revise os campos obrigatórios antes de cadastrar o serviço."
        )
      ).toBeInTheDocument()
      expect(screen.getByText("Informe o nome do serviço.")).toBeInTheDocument()
      expect(
        screen.getByText("Selecione a categoria do serviço.")
      ).toBeInTheDocument()
      expect(
        screen.getByText("Selecione a área responsável.")
      ).toBeInTheDocument()
    })
  })
})
