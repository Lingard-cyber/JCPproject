import type { Metadata } from 'next'
import { isAdminAuthenticated } from '../../lib/admin-auth'
import { listPublicMediaAssets, readCmsContent } from '../../lib/cms-store'
import AdminShellClient from './components/AdminShellClient'
import './admin.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Studio Admin | North Production',
  description: 'Panel pengelola isi konten website North Production.',
  robots: { index: false, follow: false },
}

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated()
  let initialContent = null
  let initialAssets: Awaited<ReturnType<typeof listPublicMediaAssets>> = []

  if (authenticated) {
    try {
      ;[initialContent, initialAssets] = await Promise.all([
        readCmsContent({ strict: true }),
        listPublicMediaAssets(),
      ])
    } catch {
      initialContent = null
      initialAssets = await listPublicMediaAssets().catch(() => [])
    }
  }

  return (
    <AdminShellClient
      initiallyAuthenticated={authenticated}
      initialContent={initialContent}
      initialAssets={initialAssets}
    />
  )
}
