import { ArrowLeft } from "lucide-react"
import { useMemo } from "react"
import { Link, useLocation, useParams } from "react-router-dom"

import { hasAccessPolicy } from "@/app/access/access-policy"
import { useActor } from "@/app/providers/use-actor"
import { PagePanel } from "@/components/blocks/page-panel"
import { PageContainer } from "@/components/core/page-container"
import { PageHeading } from "@/components/core/page-heading"
import { Button } from "@/components/ui/button"
import { servicesWriteAccess } from "@/modules/services/access"
import { ServiceEditPanel } from "@/modules/services/components/service-edit-panel"
import { ServiceStatusBadge } from "@/modules/services/components/service-status-badge"
import { getServiceDepartment } from "@/modules/services/data/service-departments"
import { createServiceFormDraft } from "@/modules/services/lib/service-form"
import {
  getServiceCategoryModel,
  type ServiceCategory,
  type ServiceStatus,
} from "@/modules/services/models/service"
import type { ServiceDepartmentId } from "@/modules/services/models/service-department"
import { useServiceDetailQuery } from "@/modules/services/queries/use-service-detail-query"
import { getServiceRepository } from "@/modules/services/repositories/service-repository"
import { useWorkspace } from "@/app/providers/use-workspace"

function ServiceBackAction() {
  const { municipalitySlug } = useWorkspace()
  const location = useLocation()

  return (
    <Button asChild variant="outline">
      <Link to={`/${municipalitySlug}/services${location.search}`}>
        <ArrowLeft />
        Voltar para o catálogo
      </Link>
    </Button>
  )
}

function DetailField({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="space-y-1">
      <dt className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="text-sm leading-6 text-foreground">{value}</dd>
    </div>
  )
}

export function ServiceDetailPage() {
  const { municipalityName, municipalitySlug } = useWorkspace()
  const { grant } = useActor()
  const { serviceId } = useParams()
  const repository = useMemo(() => getServiceRepository(), [])
  const municipality = useMemo(
    () => ({
      slug: municipalitySlug,
      name: municipalityName,
    }),
    [municipalityName, municipalitySlug]
  )
  const {
    errorMessage,
    isLoading,
    service,
    refetch,
  } = useServiceDetailQuery({
    municipality,
    serviceId,
  })
  const canManageServices = hasAccessPolicy(servicesWriteAccess, grant)
  const serviceFormInitialValues = useMemo(
    () =>
      service
        ? createServiceFormDraft({
            name: service.name,
            description: service.description,
            category: service.category,
            status: service.status,
            responsibleDepartmentId: service.responsibleDepartmentId,
          })
        : null,
    [service]
  )

  if (isLoading) {
    return (
      <PageContainer>
        <PageHeading
          actions={<ServiceBackAction />}
          description="Carregando os dados do serviço."
          eyebrow="Serviços"
          title="Abrindo serviço"
        />

        <section className="grid gap-4 xl:grid-cols-2">
          <PagePanel
            description="As informações principais do serviço estão sendo carregadas."
            title="Resumo do serviço"
          />
          <PagePanel
            description="A configuração básica aparece em seguida."
            title="Configuração do serviço"
          />
        </section>
      </PageContainer>
    )
  }

  if (errorMessage) {
    return (
      <PageContainer>
        <PageHeading
          actions={<ServiceBackAction />}
          description="Não foi possível abrir este serviço agora."
          eyebrow="Serviços"
          title="Não foi possível carregar o serviço"
        />

        <PagePanel description={errorMessage} title="Serviço indisponível">
          <Button onClick={refetch} type="button" variant="outline">
            Tentar novamente
          </Button>
        </PagePanel>
      </PageContainer>
    )
  }

  if (!service) {
    return (
      <PageContainer>
        <PageHeading
          actions={<ServiceBackAction />}
          description="Esse serviço não está disponível nesta visualização."
          eyebrow="Serviços"
          title="Serviço não encontrado"
        />

        <PagePanel
          description="Confira o identificador informado ou volte para o catálogo para continuar a gestão."
          title="Serviço indisponível"
        />
      </PageContainer>
    )
  }

  const handleSave = (values: {
    name: string
    description: string
    category: ServiceCategory
    status: ServiceStatus
    responsibleDepartmentId: ServiceDepartmentId
  }) => {
    return repository.update({
      municipality,
      serviceId: service.id,
      ...values,
    })
  }

  return (
    <PageContainer>
      <PageHeading
        actions={<ServiceBackAction />}
        description={service.description}
        eyebrow={service.id}
        title={service.name}
      />

      <div className="grid gap-4 2xl:grid-cols-[minmax(0,1fr)_minmax(24rem,0.95fr)]">
        <PagePanel title="Definição do serviço">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <ServiceStatusBadge status={service.status} />
              <span className="inline-flex rounded-full border border-border/80 bg-muted/15 px-2.5 py-1 text-xs font-medium text-foreground">
                {getServiceCategoryModel(service.category).label}
              </span>
            </div>

            <dl className="grid gap-4 sm:grid-cols-2">
              <DetailField label="Serviço" value={service.name} />
              <DetailField label="Código" value={service.id} />
              <DetailField
                label="Categoria"
                value={getServiceCategoryModel(service.category).label}
              />
              <DetailField
                label="Área responsável"
                value={getServiceDepartment(service.responsibleDepartmentId).name}
              />
            </dl>

            <div className="space-y-1">
              <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                Descrição
              </p>
              <p className="text-sm leading-6 text-foreground">
                {service.description}
              </p>
            </div>
          </div>
        </PagePanel>

        <PagePanel title="Configuração do serviço">
          {canManageServices ? (
            <ServiceEditPanel
              initialValues={serviceFormInitialValues ?? createServiceFormDraft()}
              key={service.id}
              mode="edit"
              onSubmit={handleSave}
            />
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-foreground">
                A configuração do catálogo fica disponível para gestores do
                município.
              </p>
              <p className="text-sm text-muted-foreground">
                Você ainda pode consultar os dados do serviço e seguir com a
                operação do catálogo.
              </p>
            </div>
          )}
        </PagePanel>
      </div>
    </PageContainer>
  )
}
