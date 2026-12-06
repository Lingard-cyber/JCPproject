import Link from './SiteLink'
import GradientWaves from './GradientWaves'
import { whatsappLink } from '../contact'
import { productionServices, type ProductionService } from '../layanan/services'
import type { ContactSettings } from '../../lib/cms-types'

type SiteFooterProps = {
  services?: ProductionService[]
  contact?: ContactSettings
}

export default function SiteFooter({ services = productionServices, contact }: SiteFooterProps) {
  const waNumber = contact?.whatsappNumber
  const instagramUrl = contact?.instagramUrl || 'https://www.instagram.com/north.production/'
  const locationLabel = contact?.locationLabel || 'Yogyakarta · Indonesia'
  const copyrightText = contact?.copyrightText || '© 2025 PT Jogja Creative Production'

  return <footer className="np-footer">
    <div className="np-footer-scene">
      <div className="np-footer-waves" aria-hidden="true">
        <GradientWaves
          className="np-footer-waves-canvas"
          horizonColor="#A855F7"
          waveColor="#5212BA"
          crestColor="#C084FC"
          backgroundColor="transparent"
          speed={0.16}
          amplitude={2.2}
          waveScale={0.62}
          turbulence={16}
          quality="medium"
          opacity={0.72}
          intro
          mouseInteraction
        />
      </div>
      <div className="np-footer-frame">
        <div className="np-footer-topline">
          <Link className="np-footer-logo-link" href="/" aria-label="North Production — beranda">
            <img className="np-footer-logo" src="/north-production-logo.png" alt="" />
            <span className="np-footer-brand-name">NORTH PRODUCTION</span>
          </Link>
          <p>PHOTO &middot; VIDEO<br />PRODUCTION</p>
        </div>

        <a className="np-footer-cta" href={whatsappLink('Halo, saya ingin memulai proyek kreatif bersama North Production.', waNumber)} target="_blank" rel="noreferrer">
          <span>Mulai proyek kreatif Anda</span>
        </a>

        <div className="np-footer-grid">
          <div className="np-footer-col">
            <h2 className="np-footer-col-title">Jelajahi</h2>
            <Link href="/">Beranda</Link>
            <a href={whatsappLink('Halo, saya ingin menghubungi North Production.', waNumber)} target="_blank" rel="noreferrer">Kontak</a>
            <Link href="/admin">Studio Admin</Link>
          </div>
          <div className="np-footer-col">
            <h2 className="np-footer-col-title">Layanan</h2>
            {services.map(service => <Link href={`/layanan/${service.slug}`} key={service.slug}>{service.name}</Link>)}
          </div>
          <div className="np-footer-col np-footer-featured">
            <h2 className="np-footer-col-title">Terhubung</h2>
            <a href={instagramUrl} target="_blank" rel="noreferrer">Instagram</a>
            <a href={whatsappLink('Halo, saya ingin menghubungi North Production.', waNumber)} target="_blank" rel="noreferrer">WhatsApp</a>
            <a className="np-footer-message" href={whatsappLink('Halo, saya ingin mendiskusikan proyek bersama North Production.', waNumber)} target="_blank" rel="noreferrer">Diskusikan proyek</a>
          </div>
        </div>

        <p className="np-footer-wordmark" aria-label="North Production">
          NORTH PRODUCTION
        </p>
        <div className="np-footer-bottom">
          <span>{copyrightText}</span>
          <span>{locationLabel}</span>
        </div>
      </div>
    </div>
  </footer>
}
