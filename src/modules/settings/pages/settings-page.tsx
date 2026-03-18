import { ModulePageIntro } from "@/components/blocks/module-page-intro"
import { PagePanel } from "@/components/blocks/page-panel"
import { PageContainer } from "@/components/core/page-container"
import { PageHeading } from "@/components/core/page-heading"
import { PageSection } from "@/components/core/page-section"

export function SettingsPage() {
  return (
    <PageContainer>
      <PageHeading
        description="Base para configurações da plataforma e regras operacionais do município."
        eyebrow="Módulo municipal"
        title="Configurações"
      />

      <ModulePageIntro
        boundaries={[
          "Estabelecer a rota para configurações da plataforma e do município.",
          "Preparar espaço para definição de regras, preferências e limites do sistema.",
          "Evitar implementar formulários reais de configuração na Fase 1.",
        ]}
        purpose="Configurações reúne a configuração do produto em um único ponto para regras operacionais, preferências organizacionais e comportamentos da plataforma."
      />

      <PageSection
        description="A página está pronta para evoluir para as primeiras superfícies de configuração de que o Atlas vai precisar."
        title="Camadas de configuração"
      >
        <div className="grid gap-4 lg:grid-cols-3">
          <PagePanel
            description="Um espaço futuro para identidade do município e contexto operacional."
            title="Perfil do município"
          />
          <PagePanel
            description="Reservado para regras de negócio que afetam o comportamento dos fluxos municipais."
            title="Regras operacionais"
          />
          <PagePanel
            description="Um limite para padrões do produto e controles válidos para todo o ambiente."
            title="Preferências do sistema"
          />
        </div>
      </PageSection>

      <PageSection
        description="Essas áreas de layout mantêm a rota pronta para padrões de configuração sem adicionar lógica ainda."
        title="Controles administrativos"
      >
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <PagePanel
            description="Preparada para configuração de comunicação, lembretes e escalonamento."
            title="Configurações de notificação"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <PagePanel
              description="Reservado para futuras conexões com sistemas externos e controles administrativos."
              title="Limites de integração"
            />
            <PagePanel
              description="Uma área futura para salvaguardas da plataforma, aprovações e políticas operacionais."
              title="Configurações de governança"
            />
          </div>
        </div>
      </PageSection>
    </PageContainer>
  )
}
