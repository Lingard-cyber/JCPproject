import type { Metadata } from 'next'
import Link from '../../components/SiteLink'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import SiteFooter from '../../components/SiteFooter'
import SiteHeader from '../../components/SiteHeader'
import { whatsappLink } from '../../contact'
import { readCmsContent } from '../../../lib/cms-store'
import SampleViewer from '../../components/SampleViewer'
import PortfolioApproach from '../../components/PortfolioApproach'
import PortfolioProjectPicker from '../../components/PortfolioProjectPicker'

export const dynamic = 'force-dynamic'

type SamplePageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: SamplePageProps): Promise<Metadata> {
  const { slug } = await params
  const content = await readCmsContent()
  const sample = content.workSamples.find(item => item.slug === slug)
  return sample
    ? { title: `${sample.label} | North Production`, description: sample.description }
    : { title: 'Portofolio tidak ditemukan | North Production' }
}

export default async function SamplePage({ params }: SamplePageProps) {
  await connection()
  const { slug } = await params
  const content = await readCmsContent()
  const sampleIndex = content.workSamples.findIndex(item => item.slug === slug)
  if (sampleIndex < 0) notFound()

  const sample = content.workSamples[sampleIndex]

  return <>
    <a className="skip-link" href="#main">Lewati ke konten utama</a>
    <SiteHeader
      variant="dark-glass"
      services={content.services}
      categories={content.priceCategories}
      samples={content.workSamples}
      whatsappNumber={content.contact.whatsappNumber}
    />
    <main id="main" className="service-detail-page portfolio-detail-page reference-page">
      <section className="service-detail-hero">
        <div className="service-detail-copy">
          <nav className="service-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">{sample.label}</span>
          </nav>
          <p className="np-section-tag">Contoh foto dan video · 0{sampleIndex + 1}</p>
          <h1>{sample.title}</h1>
          <p className="service-detail-summary">{sample.description}</p>
          <div className="portfolio-hero-actions">
            <a href={whatsappLink(`Halo, saya ingin mendiskusikan proyek serupa dengan contoh ${sample.label}.`, content.contact.whatsappNumber)} className="np-btn-primary" target="_blank" rel="noreferrer">Diskusikan proyek serupa</a>
            <a className="price-secondary-link" href="#pendekatan-visual">Lihat pendekatan <span aria-hidden="true">↓</span></a>
          </div>
          <div className="portfolio-facts" aria-label="Detail produksi">
            {sample.facts.map(fact => <div className="portfolio-fact" key={fact.label}><span>{fact.label}</span><strong>{fact.value}</strong></div>)}
          </div>
        </div>
        <SampleViewer src={sample.src} alt={sample.alt} label={sample.label} />
      </section>
      <PortfolioApproach sample={sample} />
      <section className="service-detail-more">
        <div className="service-more-heading">
          <div><h2>Contoh karya</h2></div>
        </div>
        <p className="portfolio-gallery-note">Foto referensi dari Unsplash, bukan dokumentasi proyek North Production.</p>
        <div className="portfolio-gallery-grid">
          {sample.gallery.map(photo => (
            <figure className="portfolio-gallery-card" key={photo.src}>
              <img src={photo.src} alt={photo.alt} width={1200} height={830} loading="lazy" decoding="async" />
              <figcaption>{photo.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>
      <section className="portfolio-detail-cta" aria-labelledby="portfolio-contact-title">
        <div className="portfolio-detail-cta-copy">
          <p className="np-section-tag">North Production · Yogyakarta &amp; nationwide</p>
          <h2 id="portfolio-contact-title">Diskusikan kebutuhan visual Anda.</h2>
          <p>Pilih format yang ingin dibahas. Pilihan Anda akan ikut disertakan saat menghubungi tim North Production.</p>
          <a href="#portfolio-project-picker" className="np-btn-primary">Pilih format produksi</a>
        </div>
        <PortfolioProjectPicker sampleLabel={sample.label} whatsappNumber={content.contact.whatsappNumber} />
      </section>
    </main>
    <SiteFooter services={content.services} contact={content.contact} />
  </>
}
