import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import SiteFooter from '../../components/SiteFooter'
import SiteHeader from '../../components/SiteHeader'
import { productionServices } from '../services'
import ServiceDetailExperience from '../../components/ServiceDetailExperience'

type ServicePageProps = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return productionServices.map(service => ({ slug: service.slug }))
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params
  const service = productionServices.find(item => item.slug === slug)
  if (!service) return { title: 'Layanan tidak ditemukan | North Production' }
  return {
    title: `${service.name} | North Production`,
    description: service.summary,
  }
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params
  const serviceIndex = productionServices.findIndex(item => item.slug === slug)
  if (serviceIndex < 0) notFound()

  const service = productionServices[serviceIndex]

  return <>
    <a className="skip-link" href="#main">Lewati ke konten utama</a>
    <SiteHeader variant="dark-glass" />
    <main id="main" className="service-detail-page reference-page">
      <ServiceDetailExperience key={service.slug} service={service} serviceIndex={serviceIndex} />
    </main>
    <SiteFooter />
  </>
}
