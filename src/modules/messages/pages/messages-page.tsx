import { ModulePageIntro } from "@/components/blocks/module-page-intro"
import { PagePanel } from "@/components/blocks/page-panel"
import { PageContainer } from "@/components/core/page-container"
import { PageHeading } from "@/components/core/page-heading"
import { PageSection } from "@/components/core/page-section"

export function MessagesPage() {
  return (
    <PageContainer>
      <PageHeading
        description="Base para comunicações internas e com cidadãos dentro do Atlas."
        eyebrow="Módulo municipal"
        title="Mensagens"
      />

      <ModulePageIntro
        boundaries={[
          "Estabelecer a rota para experiências de caixa de entrada, conversas e acompanhamento.",
          "Preparar um espaço para modelos de comunicação e regras de roteamento.",
          "Evitar adicionar conversas reais ou integrações de canais na Fase 1.",
        ]}
        purpose="Mensagens apoiam a comunicação operacional, os acompanhamentos e a resposta coordenada entre equipes e canais."
      />

      <PageSection
        description="Essas áreas estruturais representam as principais superfícies de comunicação de que o módulo vai precisar."
        title="Superfícies de comunicação"
      >
        <div className="grid gap-4 lg:grid-cols-3">
          <PagePanel
            description="Uma futura visão em lista para conversas, triagem e acompanhamento operacional."
            title="Caixa de entrada de conversas"
          />
          <PagePanel
            description="Reservado para histórico da conversa, contexto e ações do operador dentro do atendimento."
            title="Detalhe da conversa"
          />
          <PagePanel
            description="Um limite para trabalhos de comunicação pendentes que exigem tratamento adicional."
            title="Fila de acompanhamento"
          />
        </div>
      </PageSection>

      <PageSection
        description="A rota está pronta para blocos específicos de comunicação assim que essas funcionalidades começarem."
        title="Estrutura de governança e roteamento"
      >
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <PagePanel
            description="Preparada para futuras regras de roteamento entre canais de entrada e equipes."
            title="Roteamento de canais"
          />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-2">
            <PagePanel
              description="Reservado para padrões de alerta e lembrete ligados à comunicação."
              title="Regras de notificação"
            />
            <PagePanel
              description="Um espaço futuro para rascunhos reutilizáveis e estruturas aprovadas de resposta."
              title="Modelos de resposta"
            />
          </div>
        </div>
      </PageSection>
    </PageContainer>
  )
}
