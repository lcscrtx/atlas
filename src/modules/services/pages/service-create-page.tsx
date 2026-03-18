import { ArrowLeft } from "lucide-react"
import { useMemo } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"

import { PagePanel } from "@/components/blocks/page-panel"
import { PageContainer } from "@/components/core/page-container"
import { PageHeading } from "@/components/core/page-heading"
import { Button } from "@/components/ui/button"
import { ServiceEditPanel } from "@/modules/services/components/service-edit-panel"
import { createEmptyServiceFormDraft } from "@/modules/services/lib/service-form"
import type { ServiceCategory, ServiceStatus } from "@/modules/services/models/service"
import type { ServiceDepartmentId } from "@/modules/services/models/service-department"
import { getServiceRepository } from "@/modules/services/repositories/service-repository"
import { useWorkspace } from "@/app/providers/use-workspace"

function ServiceCreateBackAction() {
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

export function ServiceCreatePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { municipalityName, municipalitySlug } = useWorkspace()
  const repository = useMemo(() => getServiceRepository(), [])
  const initialValues = useMemo(() => createEmptyServiceFormDraft(), [])
  const municipality = useMemo(
    () => ({
      slug: municipalitySlug,
      name: municipalityName,
    }),
    [municipalityName, municipalitySlug]
  )

  const handleCreate = async (values: {
    name: string
    description: string
    category: ServiceCategory
    status: ServiceStatus
    responsibleDepartmentId: ServiceDepartmentId
  }) => {
    const createdService = await repository.create({
      municipality,
      ...values,
    })

    navigate(`/${municipalitySlug}/services/${createdService.id}${location.search}`, {
      replace: true,
    })

    return createdService
  }

  return (
    <PageContainer>
      <PageHeading
        actions={<ServiceCreateBackAction />}
        description="Cadastre um serviço do município com categoria, situação e área responsável."
        eyebrow="Serviços"
        title="Novo serviço"
      />

      <PagePanel title="Cadastro do serviço">
        <ServiceEditPanel
          initialValues={initialValues}
          mode="create"
          onSubmit={handleCreate}
        />
      </PagePanel>
    </PageContainer>
  )
}
