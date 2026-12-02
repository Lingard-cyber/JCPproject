import type { Metadata } from 'next'
import Link from '../../components/SiteLink'
import { notFound } from 'next/navigation'
import SiteFooter from '../../components/SiteFooter'
import SiteHeader from '../../components/SiteHeader'
import { whatsappLink } from '../../contact'
import { workSamples } from '../samples'
import SampleViewer from '../../components/SampleViewer'
import PortfolioApproach from '../../components/PortfolioApproach'

type SamplePageProps = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return workSamples.map(sample => ({ slug: sample.slug }))
}

export async function generateMetadata({ params }: SamplePageProps): Promise<Metadata> {
  const { slug } = await params
  const sample = workSamples.find(item => item.slug === slug)
  return sample
    ? { title: `${sample.label} | North Production`, description: sample.description }
    : { title: 'Portofolio tidak ditemukan | North Production' }
}

export default async function SamplePage({ params }: SamplePageProps) {
  const { slug } = await params
  const sampleIndex = workSamples.findIndex(item => item.slug === slug)
  if (sampleIndex < 0) notFound()

  const sample = workSamples[sampleIndex]
  const relatedSamples = sample.relatedSlugs
    .map(relatedSlug => workSamples.find(item => item.slug === relatedSlug))
    .filter((item): item is (typeof workSamples)[number] => Boolean(item))

  return <>
    <a className="skip-link" href="#main">Lewati ke konten utama</a>
    <SiteHeader variant="dark-glass" />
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
            <a href={whatsappLink(`Halo, saya ingin mendiskusikan proyek serupa dengan contoh ${sample.label}.`)} className="np-btn-primary" target="_blank" rel="noreferrer">Diskusikan proyek serupa</a>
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
          <div><p className="np-section-tag">Pilihan visual lain</p><h2>Jelajahi portofolio</h2></div>
        </div>
        <div className="service-more-grid">
          {relatedSamples.map(item => <Link href={`/contoh-foto-video/${item.slug}`} className="portfolio-related-card" key={item.slug}>
            <img src={item.src} alt="" aria-hidden="true" width={736} height={920} loading="lazy" />
            <span>{item.label}</span><h3>{item.title}</h3><p>{item.description}</p><span className="portfolio-related-link">Lihat portofolio</span>
          </Link>)}
        </div>
      </section>
      <section className="portfolio-detail-cta" aria-labelledby="portfolio-contact-title">
        <div className="portfolio-detail-cta-copy">
          <p className="np-section-tag">North Production · Yogyakarta &amp; nationwide</p>
          <h2 id="portfolio-contact-title">Diskusikan kebutuhan visual Anda.</h2>
          <p>Bagikan jenis proyek, timeline, dan hasil akhir yang Anda butuhkan. Kami siap berkolaborasi menghadirkan visual yang berkarakter kuat dan berdampak.</p>
          <a href={whatsappLink('Halo, saya ingin berdiskusi tentang kebutuhan visual bersama North Production.')} className="np-btn-primary" target="_blank" rel="noreferrer">Hubungi kami sekarang</a>
        </div>
        <figure className="portfolio-detail-cta-media">
          <img src={sample.src} alt={sample.alt} width={1400} height={1000} loading="lazy" />
          <figcaption>{sample.label}</figcaption>
        </figure>
      </section>
    </main>
    <SiteFooter />
  </>
}
