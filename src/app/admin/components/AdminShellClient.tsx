'use client'

import { useState } from 'react'
import type { CmsContent, StudioMediaAsset } from '../../../lib/cms-types'
import AdminLogin from './AdminLogin'
import AdminWorkspace from './AdminWorkspace'

type AdminShellClientProps = {
  initiallyAuthenticated: boolean
  initialContent: CmsContent | null
  initialAssets: StudioMediaAsset[]
  initialAdminWriteWarning?: string | null
}

export default function AdminShellClient({
  initiallyAuthenticated,
  initialContent,
  initialAssets,
  initialAdminWriteWarning = null,
}: AdminShellClientProps) {
  const [authenticated, setAuthenticated] = useState(initiallyAuthenticated)

  if (!authenticated) {
    return <AdminLogin onSuccess={() => setAuthenticated(true)} />
  }

  return (
    <AdminWorkspace
      initialContent={initialContent}
      initialAssets={initialAssets}
      initialAdminWriteWarning={initialAdminWriteWarning}
      onLoggedOut={() => setAuthenticated(false)}
    />
  )
}
