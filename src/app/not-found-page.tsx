import { Link } from "react-router-dom"

import {
  getFirstNavigationItemForAccess,
  getModuleHref,
  getMunicipalityHref,
} from "@/app/config/navigation"
import { useActor } from "@/app/providers/use-actor"
import { useWorkspace } from "@/app/providers/use-workspace"
import { PagePanel } from "@/components/blocks/page-panel"
import { PageContainer } from "@/components/core/page-container"
import { PageHeading } from "@/components/core/page-heading"
import { Button } from "@/components/ui/button"

export function NotFoundPage() {
  const { municipalityName, municipalitySlug } = useWorkspace()
  const { grant } = useActor()
  const firstAccessibleItem = getFirstNavigationItemForAccess(grant)
  const recoveryHref = firstAccessibleItem
    ? getModuleHref(municipalitySlug, firstAccessibleItem.segment)
    : getMunicipalityHref(municipalitySlug)

  return (
    <PageContainer>
      <PageHeading
        description={`Esta rota está fora do espaço de trabalho configurado para ${municipalityName}.`}
        eyebrow="Navegação"
        title="Rota não encontrada"
      />

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
        <PagePanel
          description="Use a navegação do produto para permanecer nas áreas configuradas do Atlas."
          title="Rota indisponível"
        />
        <div className="flex lg:justify-end">
          <Button asChild variant="outline">
            <Link to={recoveryHref}>
              Voltar ao espaço de trabalho
            </Link>
          </Button>
        </div>
      </section>
    </PageContainer>
  )
}
