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
  const [initialContent, initialAssets] = authenticated
    ? await Promise.all([readCmsContent(), listPublicMediaAssets()])
    : [null, []]

  return (
    <AdminShellClient
      initiallyAuthenticated={authenticated}
      initialContent={initialContent}
      initialAssets={initialAssets}
    />
  )
}
