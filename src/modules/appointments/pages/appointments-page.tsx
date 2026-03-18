import { ModulePageIntro } from "@/components/blocks/module-page-intro"
import { PagePanel } from "@/components/blocks/page-panel"
import { PageContainer } from "@/components/core/page-container"
import { PageHeading } from "@/components/core/page-heading"
import { PageSection } from "@/components/core/page-section"

export function AppointmentsPage() {
  return (
    <PageContainer>
      <PageHeading
        description="Base para agendamentos, disponibilidade e vínculos com serviços."
        eyebrow="Módulo municipal"
        title="Agendamentos"
      />

      <ModulePageIntro
        boundaries={[
          "Preparar a rota para fluxos de agendamento e marcação.",
          "Reservar estrutura para superfícies de disponibilidade e detalhamento do agendamento.",
          "Manter a Fase 1 livre de calendários, horários e regras operacionais.",
        ]}
        purpose="Agendamentos apoiam a coordenação de marcações entre equipes municipais, serviços e pontos de atendimento ao cidadão."
      />

      <PageSection
        description="Essas áreas de layout definem como as capacidades de agendamento podem evoluir sem reestruturar a página."
        title="Estrutura de agendamento"
      >
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <PagePanel
            description="Um espaço futuro de coordenação para a atividade de marcações e o trabalho de agendamentos próximos."
            title="Visão de agendamentos"
          />
          <div className="grid gap-4">
            <PagePanel
              description="Reservado para superfícies de capacidade, horários de atendimento e disponibilidade de recursos."
              title="Gestão de disponibilidade"
            />
            <PagePanel
              description="Um limite para contexto do cidadão, vínculo com o serviço e ações de acompanhamento por agendamento."
              title="Detalhe do agendamento"
            />
          </div>
        </div>
      </PageSection>

      <PageSection
        description="A página foi estruturada de forma intencional para receber depois os principais padrões de agendamento."
        title="Fluxos futuros de agendamento"
      >
        <div className="grid gap-4 lg:grid-cols-3">
          <PagePanel
            description="Preparada para futuros fluxos de criação de agendamentos, tanto para o cidadão quanto para uso interno."
            title="Fluxos de criação"
          />
          <PagePanel
            description="Um espaço para remarcação, gestão de lista de espera e triagem operacional quando a capacidade estiver limitada."
            title="Gestão de filas"
          />
          <PagePanel
            description="Reservado para lógica de agendamento que dependa de requisitos ou fluxos de serviço."
            title="Agendamento vinculado ao serviço"
          />
        </div>
      </PageSection>
    </PageContainer>
  )
}
