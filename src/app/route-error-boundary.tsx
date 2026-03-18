import {
  Link,
  isRouteErrorResponse,
  useParams,
  useRouteError,
} from "react-router-dom"

import {
  getFirstNavigationItemForAccess,
  getModuleHref,
  getMunicipalityHref,
} from "@/app/config/navigation"
import { resolveRuntimeBootstrapSession } from "@/app/bootstrap/runtime-session"
import {
  formatMunicipalityName,
  normalizeMunicipalitySlug,
} from "@/app/config/runtime"
import { PagePanel } from "@/components/blocks/page-panel"
import { PageContainer } from "@/components/core/page-container"
import { PageHeading } from "@/components/core/page-heading"
import { Button } from "@/components/ui/button"

function getErrorMessage(error: unknown) {
  if (isRouteErrorResponse(error)) {
    return error.statusText || "A rota solicitada não pôde ser resolvida."
  }

  if (error instanceof Error) {
    return error.message
  }

  return "O Atlas encontrou uma falha inesperada de navegação ou renderização."
}

export function RouteErrorBoundary() {
  const error = useRouteError()
  const { municipalitySlug } = useParams()
  const normalizedMunicipalitySlug = normalizeMunicipalitySlug(
    municipalitySlug ?? "municipality"
  )
  const municipalityName = formatMunicipalityName(normalizedMunicipalitySlug)
  const runtimeSession = resolveRuntimeBootstrapSession(normalizedMunicipalitySlug)
  const firstAccessibleItem = getFirstNavigationItemForAccess(runtimeSession.grant)
  const description = municipalitySlug
    ? `O Atlas não conseguiu concluir esta solicitação no espaço de trabalho de ${municipalityName}.`
    : "O Atlas não conseguiu concluir esta solicitação."
  const recoveryHref = firstAccessibleItem
    ? getModuleHref(normalizedMunicipalitySlug, firstAccessibleItem.segment)
    : getMunicipalityHref(normalizedMunicipalitySlug)

  return (
    <PageContainer>
      <PageHeading
        description={description}
        eyebrow="Estado da aplicação"
        title="Erro de rota"
      />

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
        <PagePanel
          description={getErrorMessage(error)}
          title="Detalhe da falha"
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
