import { ModulePageIntro } from "@/components/blocks/module-page-intro"
import { PagePanel } from "@/components/blocks/page-panel"
import { PageContainer } from "@/components/core/page-container"
import { PageHeading } from "@/components/core/page-heading"
import { PageSection } from "@/components/core/page-section"

export function ReportsPage() {
  return (
    <PageContainer>
      <PageHeading
        description="Base para relatórios operacionais, exportações e futuros fluxos analíticos."
        eyebrow="Módulo municipal"
        title="Relatórios"
      />

      <ModulePageIntro
        boundaries={[
          "Preparar a rota para fluxos de relatórios e exportação.",
          "Reservar espaço para detalhamento do relatório e painéis de configuração.",
          "Manter a fundação livre de métricas, gráficos ou análises sintéticas.",
        ]}
        purpose="Relatórios se tornam o espaço estruturado para gerar, revisar e entregar saídas operacionais entre áreas do Atlas."
      />

      <PageSection
        description="Estas são as superfícies principais que o módulo já está pronto para receber à medida que os relatórios forem introduzidos."
        title="Ciclo de vida do relatório"
      >
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="grid gap-4">
            <PagePanel
              description="Um ponto de entrada futuro para navegar pelos relatórios operacionais e saídas disponíveis."
              title="Biblioteca de relatórios"
            />
            <PagePanel
              description="Um limite para geração de arquivos, fluxos de download e ações de entrega."
              title="Área de exportação"
            />
          </div>
          <PagePanel
            description="Reservado para filtros, contexto e metadados específicos do relatório."
            items={[
              "Padrões de acesso em nível de lista.",
              "Superfícies de contexto e parâmetros no detalhe.",
              "Espaço claro para futuros fluxos de criação e edição.",
            ]}
            title="Detalhe do relatório"
          />
        </div>
      </PageSection>

      <PageSection
        description="A página foi desenhada de forma intencional para padrões de interação próprios de relatórios nas próximas fases."
        title="Estrutura de entrega operacional"
      >
        <div className="grid gap-4 lg:grid-cols-3">
          <PagePanel
            description="Preparada para fluxos de configuração do relatório sem definir ainda filtros ou parâmetros reais."
            title="Formulários de parâmetros"
          />
          <PagePanel
            description="Reservado para configurações reutilizáveis de relatórios e pontos de acesso específicos do operador."
            title="Visões salvas"
          />
          <PagePanel
            description="Um espaço futuro para distribuição agendada e lógica de compartilhamento de relatórios."
            title="Fluxos de entrega"
          />
        </div>
      </PageSection>
    </PageContainer>
  )
}
