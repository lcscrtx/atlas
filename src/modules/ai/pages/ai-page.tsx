import { ModulePageIntro } from "@/components/blocks/module-page-intro"
import { PagePanel } from "@/components/blocks/page-panel"
import { PageContainer } from "@/components/core/page-container"
import { PageHeading } from "@/components/core/page-heading"
import { PageSection } from "@/components/core/page-section"

export function AiPage() {
  return (
    <PageContainer>
      <PageHeading
        description="Base para fluxos assistidos por IA com limites explícitos de revisão e aprovação."
        eyebrow="Módulo municipal"
        title="IA"
      />

      <ModulePageIntro
        boundaries={[
          "Reservar a rota para espaços de trabalho com IA e fluxos de revisão.",
          "Preparar estrutura para superfícies de prompt, contexto e aprovação.",
          "Evitar adicionar resultados gerados, automação ou lógica de modelo na Fase 1.",
        ]}
        purpose="A IA apoia o Atlas como uma camada de assistência ao operador, e não como um produto isolado dos fluxos municipais."
      />

      <PageSection
        description="Essas áreas estruturais definem como operações assistidas por IA podem ser introduzidas com segurança no futuro."
        title="Padrão de trabalho assistido"
      >
        <div className="grid gap-4 lg:grid-cols-3">
          <PagePanel
            description="Um espaço futuro para assistência guiada dentro dos fluxos municipais."
            title="Espaço do assistente"
          />
          <PagePanel
            description="Reservado para validação humana das saídas apoiadas por IA antes do uso operacional."
            title="Fila de revisão"
          />
          <PagePanel
            description="Um limite para padrões reutilizáveis de prompt ligados aos domínios e tarefas do Atlas."
            title="Biblioteca de prompts"
          />
        </div>
      </PageSection>

      <PageSection
        description="A página está pronta para padrões responsáveis de interação com IA, sem introduzi-los antes da hora."
        title="Pontos de controle"
      >
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <PagePanel
            description="Preparada para pontos de revisão antes que sugestões de IA afetem o trabalho operacional."
            title="Etapas de aprovação humana"
          />
          <div className="grid gap-4">
            <PagePanel
              description="Reservado para futuras superfícies de entrada que reúnam o contexto adequado do município para tarefas com IA."
              title="Montagem de contexto"
            />
            <PagePanel
              description="Uma área futura para rastreabilidade, revisão e responsabilização operacional."
              title="Histórico de ações"
            />
          </div>
        </div>
      </PageSection>
    </PageContainer>
  )
}
