import Link from './SiteLink'
import SiteHeader from './SiteHeader'
import SiteFooter from './SiteFooter'
import { productionServices } from '../layanan/services'
import { priceCategories } from '../harga/packages'
import { workSamples } from '../contoh-foto-video/samples'
import { whatsappLink } from '../contact'


type PageKind = 'layanan' | 'harga' | 'contoh'

const pageCopy: Record<PageKind, { eyebrow: string; title: string; description: string }> = {
  layanan: {
    eyebrow: 'Layanan produksi',
    title: 'Foto dan video untuk kebutuhan bisnis Anda.',
    description: 'Pilih layanan dan lihat cakupannya. Format, jadwal, dan kebutuhan produksi dibahas bersama tim North Production.',
  },
  harga: {
    eyebrow: 'Ruang lingkup produksi',
    title: 'Rencana produksi disesuaikan dengan kebutuhan proyek.',
    description: 'Biaya bergantung pada durasi, lokasi, jumlah kru, perlengkapan, serta hasil akhir yang dibutuhkan. Ceritakan kebutuhan Anda untuk mendapat penawaran yang sesuai.',
  },
  contoh: {
    eyebrow: 'Contoh foto dan video',
    title: 'Beragam format, satu cerita visual yang kuat.',
    description: 'Lihat beberapa contoh pendekatan untuk portrait, event, produk, dan produksi komersial. Hasil setiap proyek disesuaikan dengan brief dan karakter brand.',
  },
}

export default function InfoPage({ kind }: { kind: PageKind }) {
  const copy = pageCopy[kind]
  return <>
    <a className="skip-link" href="#main">Lewati ke konten utama</a>
    <SiteHeader />
    <main id="main" className="info-page" data-page={kind}>
      <section className="info-hero">
        <p className="info-eyebrow">NORTH PRODUCTION <span>·</span> {copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <div className="info-hero-bottom">
          <p>{copy.description}</p>
          <a className="np-btn-primary" href={whatsappLink('Halo, saya ingin berdiskusi tentang proyek bersama North Production.')} target="_blank" rel="noreferrer">Diskusikan proyek</a>
        </div>
      </section>

      {kind === 'layanan' && <section className="info-section">
        <div className="info-section-heading"><p className="np-section-tag">Ruang lingkup</p><h2>Layanan produksi</h2></div>
        <div className="info-service-grid">
          {productionServices.map((service, index) => <Link className="info-service" href={`/layanan/${service.slug}`} key={service.slug}>
            <span className="info-service-topline"><span className="info-number">0{index + 1}</span><span className="info-service-category">{service.eyebrow}</span></span>
            <h3>{service.name}</h3><p>{service.summary}</p>
            <span className="info-service-link">Lihat detail <span aria-hidden="true">↗</span></span>
          </Link>)}
        </div>
      </section>}

      {kind === 'harga' && <section className="info-section">
        <div className="info-section-heading"><p className="np-section-tag">Estimasi dan penawaran</p><h2>Mulai dari kebutuhan Anda</h2></div>
        <div className="info-price-grid">
          {priceCategories.map(category => <Link className="info-price-card" href={`/harga/${category.slug}`} key={category.slug}>
            <p className="np-section-tag">{category.name}</p><p>{category.summary}</p>
            <span className="info-service-link">Lihat detail harga</span>
          </Link>)}
        </div>
      </section>}

      {kind === 'contoh' && <section className="info-section">
        <div className="info-section-heading"><p className="np-section-tag">Pilihan visual</p><h2>Foto & video</h2></div>
        <div className="info-sample-grid">
          {workSamples.map((sample, index) => <Link href={`/contoh-foto-video/${sample.slug}`} className={`info-sample info-sample-${index + 1}`} key={sample.slug} aria-label={`Lihat contoh ${sample.label}`}>
            <img src={sample.src} alt={sample.alt} loading="lazy" />
            <span className="info-sample-caption">{sample.label}</span>
          </Link>)}
        </div>
      </section>}

      <section className="info-next">
        <p className="np-section-tag">North Production · Yogyakarta</p>
        <h2>Sudah punya gambaran proyeknya?</h2>
        <a href={whatsappLink('Halo, saya ingin menghubungi tim North Production.')} className="np-btn-primary" target="_blank" rel="noreferrer">Hubungi tim kami</a>
      </section>
    </main>
    <SiteFooter />
  </>
}
