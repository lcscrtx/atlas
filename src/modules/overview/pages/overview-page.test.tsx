import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { OverviewPage } from "@/modules/overview/pages/overview-page"

describe("OverviewPage", () => {
  it("renders the updated overview foundation structure", () => {
    render(<OverviewPage />)

    expect(
      screen.getByRole("heading", { level: 1, name: "Visão Geral" })
    ).toBeInTheDocument()
    expect(screen.getByText("Papel operacional")).toBeInTheDocument()
    expect(screen.getByText("Limites da Fase 1")).toBeInTheDocument()
    expect(
      screen.getByText("Superfícies operacionais preparadas")
    ).toBeInTheDocument()
    expect(
      screen.getByText("Estrutura para expansão entre áreas")
    ).toBeInTheDocument()
  })
})
