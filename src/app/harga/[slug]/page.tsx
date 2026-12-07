import type { Metadata } from 'next'
import Link from '../../components/SiteLink'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import SiteFooter from '../../components/SiteFooter'
import SiteHeader from '../../components/SiteHeader'
import { whatsappLink } from '../../contact'
import { readCmsContent } from '../../../lib/cms-store'
import PriceEstimator from '../../components/PriceEstimator'
import ServicePageBackdrop from '../../components/ServicePageBackdrop'

export const dynamic = 'force-dynamic'

type PricePageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PricePageProps): Promise<Metadata> {
  const { slug } = await params
  const content = await readCmsContent()
  const category = content.priceCategories.find(item => item.slug === slug)
  return category
    ? { title: `${category.name} | North Production`, description: category.summary }
    : { title: 'Harga tidak ditemukan | North Production' }
}

export default async function PricePage({ params }: PricePageProps) {
  await connection()
  const { slug } = await params
  const content = await readCmsContent()
  const category = content.priceCategories.find(item => item.slug === slug)
  if (!category) notFound()
  return <>
    <a className="skip-link" href="#main">Lewati ke konten utama</a>
    <SiteHeader
      variant="dark-glass"
      services={content.services}
      categories={content.priceCategories}
      samples={content.workSamples}
      whatsappNumber={content.contact.whatsappNumber}
    />
    <main id="main" className="service-detail-page price-detail-page reference-page">
      <section className="service-detail-hero">
        <ServicePageBackdrop wrapped />
        <div className="service-detail-copy">
          <nav className="service-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">{category.name}</span>
          </nav>
          <p className="np-section-tag">{category.eyebrow} · 0{content.priceCategories.indexOf(category) + 1}</p>
          <h1>{category.slug === 'dokumentasi-event'
            ? <>Harga<br />Produksi <span className="price-title-accent">Event</span></>
            : category.name}</h1>
          <p className="service-detail-summary">{category.summary}</p>
          <div className="price-hero-actions">
            <a href="#diskusi" className="np-btn-primary">Minta penawaran</a>
            <a className="price-secondary-link" href="#faktor-estimasi">Pelajari faktor biaya <span aria-hidden="true">↓</span></a>
          </div>
          <div className="price-facts" aria-label="Ringkasan produksi">
            {category.facts.map(fact => <div className="price-fact" key={fact.label}>
              <span>{fact.label}</span><strong>{fact.value}</strong>
            </div>)}
          </div>
        </div>
        <div className="service-detail-image">
          <img src={category.image} alt={category.imageAlt} width={1400} height={1400} fetchPriority="high" />
          <span>{category.eyebrow}</span>
        </div>
      </section>
      <PriceEstimator
        category={category}
        whatsAppBase={whatsappLink(undefined, content.contact.whatsappNumber)}
      />
    </main>
    <SiteFooter services={content.services} contact={content.contact} />
  </>
}
