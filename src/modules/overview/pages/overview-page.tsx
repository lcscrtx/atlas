import { ModulePageIntro } from "@/components/blocks/module-page-intro"
import { PagePanel } from "@/components/blocks/page-panel"
import { PageContainer } from "@/components/core/page-container"
import { PageHeading } from "@/components/core/page-heading"
import { PageSection } from "@/components/core/page-section"

export function OverviewPage() {
  return (
    <PageContainer>
      <PageHeading
        description="Ponto de entrada para operações do município e coordenação entre áreas."
        eyebrow="Módulo municipal"
        title="Visão Geral"
      />

      <ModulePageIntro
        boundaries={[
          "Reservar espaço para resumos entre áreas e frentes de atenção.",
          "Preparar a rota para futuras filas compartilhadas e atalhos.",
          "Manter a fundação estrutural sem introduzir dashboards.",
        ]}
        purpose="A Visão Geral concentra a visibilidade compartilhada do Atlas e oferece um ponto de partida claro antes da navegação para fluxos específicos."
      />

      <PageSection
        description="Estas são as primeiras áreas de composição que a rota de Visão Geral já pode receber."
        title="Superfícies operacionais preparadas"
      >
        <div className="grid gap-4 lg:grid-cols-3">
          <PagePanel
            description="Um espaço futuro para resumos concisos do status do município e contexto de prioridade."
            title="Resumo operacional"
          />
          <PagePanel
            description="Um limite para trabalhos que atravessam protocolos, serviços, agendamentos e mensagens."
            title="Filas entre módulos"
          />
          <PagePanel
            description="Um espaço para sinais operacionais prioritários que exigem visibilidade rápida."
            title="Áreas de atenção"
          />
        </div>
      </PageSection>

      <PageSection
        description="A página está estruturada para receber blocos compartilhados do produto mais adiante, sem mudanças de layout."
        title="Estrutura para expansão entre áreas"
      >
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <PagePanel
            description="Preparada para fluxos compartilhados de lista, detalhe e ação que possam ficar acima dos módulos, sem transformar a Visão Geral em uma tela apenas de dashboard."
            items={[
              "Blocos de resumo para visibilidade do município.",
              "Filtros compartilhados por unidade, data ou serviço.",
              "Faixas de ação para trabalhos que cruzam vários módulos.",
            ]}
            title="Camada de coordenação compartilhada"
          />
          <div className="grid gap-4">
            <PagePanel
              description="Reservada para atalhos compactos aos fluxos municipais mais frequentes."
              title="Área de ações rápidas"
            />
            <PagePanel
              description="Um espaço estável para futuras listas ou filas que precisem conectar múltiplos domínios sem alterar a estrutura da página."
              title="Próximas extensões de rota"
            />
          </div>
        </div>
      </PageSection>
    </PageContainer>
  )
}
