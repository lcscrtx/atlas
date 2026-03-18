import { PagePanel } from "@/components/blocks/page-panel"

type ModulePageIntroProps = {
  purpose: string
  boundaries: string[]
  planningNote?: string
}

export function ModulePageIntro({
  purpose,
  boundaries,
  planningNote = "Esta fase estabelece limites duradouros de rotas, estrutura base e páginas sem entregar funcionalidades operacionais neste momento.",
}: ModulePageIntroProps) {
  return (
    <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <PagePanel description={purpose} title="Papel operacional" />
      <PagePanel
        description={planningNote}
        items={boundaries}
        title="Limites da Fase 1"
      />
    </section>
  )
}
