import { connection } from 'next/server'
import HomeClient from './components/HomeClient'
import { readCmsContent } from '../lib/cms-store'

export const dynamic = 'force-dynamic'

export default async function NorthProductionPage() {
  await connection()
  const content = await readCmsContent()
  return <HomeClient content={content} />
}
