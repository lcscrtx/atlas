import { ShieldAlert } from "lucide-react"

import { getActorRoleLabel } from "@/app/actor/actor-display"
import { useActor } from "@/app/providers/use-actor"
import { useWorkspace } from "@/app/providers/use-workspace"
import { PagePanel } from "@/components/blocks/page-panel"
import { PageContainer } from "@/components/core/page-container"
import { PageHeading } from "@/components/core/page-heading"
import { Badge } from "@/components/ui/badge"

type AccessDeniedStateProps = {
  title: string
  description?: string
}

export function AccessDeniedState({
  title,
  description,
}: AccessDeniedStateProps) {
  const { actor } = useActor()
  const { municipalityName } = useWorkspace()

  return (
    <PageContainer>
      <PageHeading
        eyebrow="Acesso restrito"
        title={title}
        description={
          description ??
          "Esta área existe no espaço de trabalho atual, mas o perfil em uso não tem autorização para visualizá-la."
        }
      />

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.95fr)]">
        <PagePanel
          title="Ação bloqueada"
          description="O Atlas manteve a navegação estável e interrompeu apenas a renderização do conteúdo protegido."
          items={[
            `Perfil em uso: ${actor.name} (${getActorRoleLabel(actor.role)})`,
            `Município em contexto: ${municipalityName}`,
            "Se este acesso for necessário, a política poderá ser ampliada sem alterar a estrutura da rota.",
          ]}
        />

        <PagePanel title="Próximo passo">
          <div className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
            <Badge className="mt-0.5" variant="secondary">
              <ShieldAlert className="size-3.5" />
              Controle
            </Badge>
            <p>
              O módulo permanece disponível na arquitetura, mas o ator atual não
              atende aos papéis e permissões definidos para esta superfície.
            </p>
          </div>
        </PagePanel>
      </section>
    </PageContainer>
  )
}
