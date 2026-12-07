import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import SiteFooter from '../../components/SiteFooter'
import SiteHeader from '../../components/SiteHeader'
import { readCmsContent } from '../../../lib/cms-store'
import ServiceDetailExperience from '../../components/ServiceDetailExperience'

export const dynamic = 'force-dynamic'

type ServicePageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params
  const content = await readCmsContent()
  const service = content.services.find(item => item.slug === slug)
  if (!service) return { title: 'Layanan tidak ditemukan | North Production' }
  return {
    title: `${service.name} | North Production`,
    description: service.summary,
  }
}

export default async function ServicePage({ params }: ServicePageProps) {
  await connection()
  const { slug } = await params
  const content = await readCmsContent()
  const serviceIndex = content.services.findIndex(item => item.slug === slug)
  if (serviceIndex < 0) notFound()

  const service = content.services[serviceIndex]

  return <>
    <a className="skip-link" href="#main">Lewati ke konten utama</a>
    <SiteHeader
      variant="dark-glass"
      services={content.services}
      categories={content.priceCategories}
      samples={content.workSamples}
      whatsappNumber={content.contact.whatsappNumber}
    />
    <main id="main" className="service-detail-page reference-page">
      <ServiceDetailExperience
        key={service.slug}
        service={service}
        serviceIndex={serviceIndex}
        workSamples={content.workSamples}
        socialGallery={content.socialGallery}
        whatsappNumber={content.contact.whatsappNumber}
      />
    </main>
    <SiteFooter services={content.services} contact={content.contact} />
  </>
}
