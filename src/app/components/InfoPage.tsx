import Link from './SiteLink'
import SiteHeader from './SiteHeader'
import SiteFooter from './SiteFooter'
import { priceCategories } from '../harga/packages'
import { whatsappLink } from '../contact'


type PageKind = 'harga'

const pageCopy: Record<PageKind, { eyebrow: string; title: string; description: string }> = {
  harga: {
    eyebrow: 'Ruang lingkup produksi',
    title: 'Rencana produksi disesuaikan dengan kebutuhan proyek.',
    description: 'Biaya bergantung pada durasi, lokasi, jumlah kru, perlengkapan, serta hasil akhir yang dibutuhkan. Ceritakan kebutuhan Anda untuk mendapat penawaran yang sesuai.',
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

      {kind === 'harga' && <section className="info-section">
        <div className="info-section-heading"><p className="np-section-tag">Estimasi dan penawaran</p><h2>Mulai dari kebutuhan Anda</h2></div>
        <div className="info-price-grid">
          {priceCategories.map(category => <Link className="info-price-card" href={`/harga/${category.slug}`} key={category.slug}>
            <p className="np-section-tag">{category.name}</p><p>{category.summary}</p>
            <span className="info-service-link">Lihat detail harga</span>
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
