import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import SiteFooter from '../../components/SiteFooter'
import SiteHeader from '../../components/SiteHeader'
import { readCmsContent } from '../../../lib/cms-store'
import PriceDetailExperience from '../../components/PriceDetailExperience'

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
  const categoryIndex = content.priceCategories.findIndex(item => item.slug === slug)
  if (categoryIndex < 0) notFound()
  const category = content.priceCategories[categoryIndex]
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
      <PriceDetailExperience
        key={category.slug}
        category={category}
        categoryIndex={categoryIndex}
        allCategories={content.priceCategories}
        whatsappNumber={content.contact.whatsappNumber}
      />
    </main>
    <SiteFooter services={content.services} contact={content.contact} />
  </>
}
