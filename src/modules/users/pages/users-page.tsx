import { ModulePageIntro } from "@/components/blocks/module-page-intro"
import { PagePanel } from "@/components/blocks/page-panel"
import { PageContainer } from "@/components/core/page-container"
import { PageHeading } from "@/components/core/page-heading"
import { PageSection } from "@/components/core/page-section"

export function UsersPage() {
  return (
    <PageContainer>
      <PageHeading
        description="Base para administração de usuários, papéis e governança de acesso."
        eyebrow="Módulo municipal"
        title="Usuários"
      />

      <ModulePageIntro
        boundaries={[
          "Preparar a rota para diretório de usuários e superfícies de gestão de acesso.",
          "Reservar estrutura para administração de papéis e permissões.",
          "Manter a Fase 1 livre de registros reais de usuários ou regras de acesso.",
        ]}
        purpose="Usuários concentra identidade, limites de acesso e administração interna no Atlas sem acoplar esses temas aos domínios individuais."
      />

      <PageSection
        description="Estas são as primeiras áreas operacionais para as quais o módulo de Usuários foi desenhado."
        title="Superfícies de administração de identidade"
      >
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <PagePanel
            description="Um índice futuro de pessoas, contas e visibilidade organizacional na plataforma."
            title="Diretório de usuários"
          />
          <div className="grid gap-4">
            <PagePanel
              description="Reservado para atribuição de papéis, agrupamento de permissões e fluxos de governança."
              title="Gestão de papéis"
            />
            <PagePanel
              description="Um limite para revisar quem pode acessar o quê e por quê."
              title="Revisões de acesso"
            />
          </div>
        </div>
      </PageSection>

      <PageSection
        description="Esses blocos mantêm os temas de acesso e administração prontos para expansão futura."
        title="Estrutura de governança"
      >
        <div className="grid gap-4 lg:grid-cols-3">
          <PagePanel
            description="Preparada para revisão estruturada de acessos sem definir ainda o modelo de permissões."
            title="Matrizes de permissão"
          />
          <PagePanel
            description="Reservado para contexto individual da conta, atribuições e ações administrativas."
            title="Detalhe do perfil"
          />
          <PagePanel
            description="Uma área futura para histórico de alterações de acesso e responsabilização operacional."
            title="Limites de auditoria"
          />
        </div>
      </PageSection>
    </PageContainer>
  )
}
