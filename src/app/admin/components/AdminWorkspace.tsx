'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import type { CmsContent, StudioMediaAsset } from '../../../lib/cms-types'
import { HomeEditor, ContactEditor } from './editors/HomeAndContactEditors'
import { WorksEditor, SocialEditor } from './editors/WorksAndSocialEditors'
import { ServicesEditor, PricingEditor, SamplesEditor } from './editors/CatalogEditors'
import MediaPickerModal from './MediaPickerModal'
import ConfirmDialog from './ConfirmDialog'

type SectionId = 'home' | 'works' | 'services' | 'pricing' | 'samples' | 'social' | 'contact'

type NavItem = {
  id: SectionId
  num: string
  label: string
  group: 'HALAMAN UTAMA' | 'KATALOG PRODUKSI' | 'MEDIA & KONTAK'
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', num: '01', label: 'Beranda & Identitas', group: 'HALAMAN UTAMA' },
  { id: 'works', num: '02', label: 'Karya Pilihan', group: 'HALAMAN UTAMA' },
  { id: 'services', num: '03', label: 'Layanan Produksi', group: 'KATALOG PRODUKSI' },
  { id: 'pricing', num: '04', label: 'Daftar Harga', group: 'KATALOG PRODUKSI' },
  { id: 'samples', num: '05', label: 'Contoh Portofolio', group: 'KATALOG PRODUKSI' },
  { id: 'social', num: '06', label: 'Galeri Instagram', group: 'MEDIA & KONTAK' },
  { id: 'contact', num: '07', label: 'Kontak & Footer', group: 'MEDIA & KONTAK' },
]

const NAV_GROUPS: NavItem['group'][] = ['HALAMAN UTAMA', 'KATALOG PRODUKSI', 'MEDIA & KONTAK']

type AdminWorkspaceProps = {
  initialContent: CmsContent | null
  initialAssets: StudioMediaAsset[]
  onLoggedOut: () => void
}

function formatSavedTime(iso: string | null): string {
  if (!iso) return 'Menggunakan data bawaan studio'
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export default function AdminWorkspace({
  initialContent,
  initialAssets,
  onLoggedOut,
}: AdminWorkspaceProps) {
  const [activeSection, setActiveSection] = useState<SectionId>('home')
  const [content, setContent] = useState<CmsContent | null>(initialContent)
  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    initialContent ? JSON.stringify(initialContent) : '',
  )
  const [assets, setAssets] = useState<StudioMediaAsset[]>(initialAssets)
  const [loadState, setLoadState] = useState<'ready' | 'loading' | 'error'>(
    initialContent ? 'ready' : 'loading',
  )
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)
  const [collapsed, setCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const mobileMenuTriggerRef = useRef<HTMLButtonElement>(null)
  const mobileCloseBtnRef = useRef<HTMLButtonElement>(null)

  const [mediaModal, setMediaModal] = useState<{
    isOpen: boolean
    acceptVideo: boolean
    onSelect: (url: string) => void
  }>({
    isOpen: false,
    acceptVideo: false,
    onSelect: () => {},
  })

  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean
    title: string
    message: string
    confirmLabel: string
    onConfirm: () => void
  }>({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Konfirmasi',
    onConfirm: () => {},
  })

  const loadContent = useCallback(async () => {
    setLoadState('loading')
    setLoadError(null)
    try {
      const response = await fetch('/api/admin/content', { cache: 'no-store' })
      if (response.status === 401) {
        onLoggedOut()
        return
      }
      const payload = (await response.json()) as {
        content?: CmsContent
        assets?: StudioMediaAsset[]
        error?: string
      }
      if (!response.ok || !payload.content) {
        setLoadError(payload.error || 'Gagal memuat konten studio dari server.')
        setLoadState('error')
        return
      }
      setContent(payload.content)
      setSavedSnapshot(JSON.stringify(payload.content))
      setAssets(payload.assets ?? [])
      setLoadState('ready')
    } catch {
      setLoadError('Tidak dapat menghubungi server CMS. Periksa koneksi lalu coba lagi.')
      setLoadState('error')
    }
  }, [onLoggedOut])

  useEffect(() => {
    if (!initialContent) {
      void loadContent()
    }
  }, [initialContent, loadContent])

  useEffect(() => {
    if (!mobileMenuOpen) return
    mobileCloseBtnRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false)
        mobileMenuTriggerRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileMenuOpen])

  const isDirty = content !== null && JSON.stringify(content) !== savedSnapshot
  const currentNav = NAV_ITEMS.find(item => item.id === activeSection) ?? NAV_ITEMS[0]

  function getItemCount(id: SectionId): string | null {
    if (!content) return null
    switch (id) {
      case 'works':
        return String(content.works.length)
      case 'services':
        return String(content.services.length)
      case 'pricing':
        return String(content.priceCategories.length)
      case 'samples':
        return String(content.workSamples.length)
      case 'social':
        return String(content.socialGallery.length)
      default:
        return null
    }
  }

  async function handleSave() {
    if (!content) return
    setSaving(true)
    setFeedback(null)

    try {
      const response = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      if (response.status === 401) {
        onLoggedOut()
        return
      }
      const payload = (await response.json()) as {
        ok?: boolean
        content?: CmsContent
        error?: string
      }
      if (!response.ok || !payload.ok || !payload.content) {
        setFeedback({
          kind: 'error',
          message: payload.error || 'Gagal menyimpan perubahan. Silakan coba lagi.',
        })
        return
      }
      setContent(payload.content)
      setSavedSnapshot(JSON.stringify(payload.content))
      setFeedback({
        kind: 'success',
        message: `Perubahan berhasil disimpan (${formatSavedTime(payload.content.updatedAt)}).`,
      })
    } catch {
      setFeedback({
        kind: 'error',
        message: 'Terjadi gangguan jaringan saat menyimpan perubahan.',
      })
    } finally {
      setSaving(false)
    }
  }

  async function handleResetToDefaults() {
    setSaving(true)
    setFeedback(null)
    try {
      const response = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset' }),
      })
      if (response.status === 401) {
        onLoggedOut()
        return
      }
      const payload = (await response.json()) as {
        ok?: boolean
        content?: CmsContent
        error?: string
      }
      if (!response.ok || !payload.content) {
        setFeedback({
          kind: 'error',
          message: payload.error || 'Gagal mengatur ulang konten ke data awal.',
        })
        return
      }
      setContent(payload.content)
      setSavedSnapshot(JSON.stringify(payload.content))
      setFeedback({
        kind: 'success',
        message: 'Konten berhasil dikembalikan ke data awal North Production.',
      })
    } catch {
      setFeedback({
        kind: 'error',
        message: 'Gagal terhubung ke server saat mengatur ulang konten.',
      })
    } finally {
      setSaving(false)
      setConfirmState(prev => ({ ...prev, isOpen: false }))
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/auth', { method: 'DELETE' }).catch(() => {})
    onLoggedOut()
  }

  function renderNavContent(onSelectSection: (id: SectionId) => void) {
    return (
      <>
        <div className="np-admin-nav-groups">
          {NAV_GROUPS.map(group => (
            <div key={group}>
              <p className="np-admin-nav-group-label">{group}</p>
              <div className="np-admin-nav-list">
                {NAV_ITEMS.filter(item => item.group === group).map(item => {
                  const isActive = item.id === activeSection
                  const count = getItemCount(item.id)
                  return (
                    <button
                      type="button"
                      key={item.id}
                      className={`np-admin-nav-item${isActive ? ' is-active' : ''}`}
                      aria-current={isActive ? 'page' : undefined}
                      aria-label={`${item.num} ${item.label}`}
                      title={collapsed ? `${item.num} ${item.label}` : undefined}
                      onClick={() => onSelectSection(item.id)}
                    >
                      <span className="np-admin-nav-main">
                        <span className="np-admin-nav-num" aria-hidden="true">
                          {item.num}
                        </span>
                        <span className="np-admin-nav-text">{item.label}</span>
                      </span>
                      {count !== null && (
                        <span className="np-admin-nav-count" aria-label={`${count} item`}>
                          {count}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </>
    )
  }

  return (
    <div className="np-admin-root">
      <div className={`np-admin-shell${collapsed ? ' is-collapsed' : ''}`}>
        <aside className="np-admin-rail np-admin-dark-surface" aria-label="Navigasi CMS North Production">
          <div className="np-admin-rail-top">
            <div className="np-admin-rail-header">
              <div className="np-admin-brand-mark">
                <img
                  className="np-admin-brand-logo"
                  src="/north-production-logo.png"
                  alt="Logo North Production"
                  width={44}
                  height={32}
                />
                <span className="np-admin-brand-text">NORTH CMS</span>
              </div>
              <button
                type="button"
                className="np-admin-collapse-btn"
                aria-expanded={!collapsed}
                aria-label={collapsed ? 'Perluas bilah navigasi' : 'Perkecil bilah navigasi'}
                onClick={() => setCollapsed(value => !value)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  {collapsed ? (
                    <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  ) : (
                    <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  )}
                </svg>
              </button>
            </div>

            {renderNavContent(id => setActiveSection(id))}
          </div>

          <div className="np-admin-rail-footer">
            <Link href="/" target="_blank" rel="noreferrer" className="np-admin-rail-action">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M14 5h5v5M10 14L19 5M19 14v5H5V5h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Lihat Situs</span>
            </Link>
            <button type="button" className="np-admin-rail-action" onClick={handleLogout}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Keluar</span>
            </button>
          </div>
        </aside>

        <div className="np-admin-main">
          <header className="np-admin-topbar">
            <div className="np-admin-topbar-left">
              <button
                ref={mobileMenuTriggerRef}
                type="button"
                className="np-admin-mobile-menu-btn"
                aria-expanded={mobileMenuOpen}
                aria-controls="np-admin-mobile-drawer"
                onClick={() => setMobileMenuOpen(true)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <span>Menu</span>
              </button>
              <div>
                <p className="np-admin-section-code">BAGIAN {currentNav.num}</p>
                <h1>{currentNav.label}</h1>
              </div>
            </div>

            <div className="np-admin-topbar-actions">
              <div
                className={`np-admin-save-status${isDirty ? ' is-dirty' : ''}`}
                role="status"
                aria-live="polite"
              >
                <span>
                  {isDirty
                    ? 'Perubahan belum disimpan'
                    : `Tersimpan · ${formatSavedTime(content?.updatedAt ?? null)}`}
                </span>
              </div>

              <button
                type="button"
                className="np-admin-btn-secondary"
                disabled={saving || loadState === 'loading'}
                onClick={() => void loadContent()}
              >
                Muat Ulang
              </button>

              <button
                type="button"
                className="np-admin-btn-secondary"
                disabled={saving || loadState !== 'ready'}
                onClick={() =>
                  setConfirmState({
                    isOpen: true,
                    title: 'Reset ke Data Awal?',
                    message:
                      'Seluruh suntingan konten yang pernah disimpan akan diganti kembali dengan data bawaan North Production.',
                    confirmLabel: 'Reset Data Awal',
                    onConfirm: () => void handleResetToDefaults(),
                  })
                }
              >
                Reset Awal
              </button>

              <button
                type="button"
                className="np-admin-btn-primary"
                disabled={saving || !isDirty || loadState !== 'ready'}
                onClick={() => void handleSave()}
              >
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </header>

          <main id="main" className="np-admin-content">
            {feedback && (
              <div
                className={`np-admin-alert${feedback.kind === 'success' ? ' is-success' : ''}`}
                role={feedback.kind === 'error' ? 'alert' : 'status'}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  {feedback.kind === 'success' ? (
                    <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  ) : (
                    <>
                      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
                      <path d="M12 8v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                      <circle cx="12" cy="16" r="1" fill="currentColor" />
                    </>
                  )}
                </svg>
                <span>{feedback.message}</span>
              </div>
            )}

            {loadState === 'loading' && (
              <section className="np-admin-panel" aria-busy="true" aria-label="Memuat data konten">
                <h2>Memuat konten studio North Production...</h2>
                <div className="np-admin-skeleton-grid">
                  <div className="np-admin-skeleton-bar" style={{ width: '42%' }} />
                  <div className="np-admin-skeleton-bar" style={{ width: '100%', height: '64px' }} />
                  <div className="np-admin-skeleton-bar" style={{ width: '88%', height: '64px' }} />
                </div>
              </section>
            )}

            {loadState === 'error' && (
              <section className="np-admin-state-box" role="alert">
                <h3>Gagal memuat konten CMS</h3>
                <p>{loadError || 'Terjadi kendala saat mengambil data konten studio.'}</p>
                <button type="button" className="np-admin-btn-primary" onClick={() => void loadContent()}>
                  Coba Lagi
                </button>
              </section>
            )}

            {loadState === 'ready' && content && (
              <>
                <section className="np-admin-summary-bar np-admin-dark-surface" aria-label="Ringkasan jumlah konten aktif">
                  <div className="np-admin-summary-item">
                    <span>Karya Pilihan</span>
                    <strong>{content.works.length}</strong>
                  </div>
                  <div className="np-admin-summary-item">
                    <span>Layanan</span>
                    <strong>{content.services.length}</strong>
                  </div>
                  <div className="np-admin-summary-item">
                    <span>Kategori Harga</span>
                    <strong>{content.priceCategories.length}</strong>
                  </div>
                  <div className="np-admin-summary-item">
                    <span>Contoh Karya</span>
                    <strong>{content.workSamples.length}</strong>
                  </div>
                  <div className="np-admin-summary-item">
                    <span>Galeri Instagram</span>
                    <strong>{content.socialGallery.length}</strong>
                  </div>
                </section>

                {activeSection === 'home' && <HomeEditor content={content} onChange={setContent} />}
                {activeSection === 'works' && (
                  <WorksEditor
                    content={content}
                    onChange={setContent}
                    onPickMedia={req =>
                      setMediaModal({
                        isOpen: true,
                        acceptVideo: Boolean(req.acceptVideo),
                        onSelect: req.onSelect,
                      })
                    }
                    onRequestDelete={(label, onConfirm) =>
                      setConfirmState({
                        isOpen: true,
                        title: 'Konfirmasi Hapus',
                        message: label,
                        confirmLabel: 'Hapus Item',
                        onConfirm: () => {
                          onConfirm()
                          setConfirmState(prev => ({ ...prev, isOpen: false }))
                        },
                      })
                    }
                  />
                )}
                {activeSection === 'services' && (
                  <ServicesEditor
                    content={content}
                    onChange={setContent}
                    onPickMedia={req =>
                      setMediaModal({
                        isOpen: true,
                        acceptVideo: Boolean(req.acceptVideo),
                        onSelect: req.onSelect,
                      })
                    }
                    onRequestDelete={(label, onConfirm) =>
                      setConfirmState({
                        isOpen: true,
                        title: 'Konfirmasi Hapus',
                        message: label,
                        confirmLabel: 'Hapus Layanan',
                        onConfirm: () => {
                          onConfirm()
                          setConfirmState(prev => ({ ...prev, isOpen: false }))
                        },
                      })
                    }
                  />
                )}
                {activeSection === 'pricing' && (
                  <PricingEditor
                    content={content}
                    onChange={setContent}
                    onPickMedia={req =>
                      setMediaModal({
                        isOpen: true,
                        acceptVideo: Boolean(req.acceptVideo),
                        onSelect: req.onSelect,
                      })
                    }
                    onRequestDelete={(label, onConfirm) =>
                      setConfirmState({
                        isOpen: true,
                        title: 'Konfirmasi Hapus',
                        message: label,
                        confirmLabel: 'Hapus Kategori',
                        onConfirm: () => {
                          onConfirm()
                          setConfirmState(prev => ({ ...prev, isOpen: false }))
                        },
                      })
                    }
                  />
                )}
                {activeSection === 'samples' && (
                  <SamplesEditor
                    content={content}
                    onChange={setContent}
                    onPickMedia={req =>
                      setMediaModal({
                        isOpen: true,
                        acceptVideo: Boolean(req.acceptVideo),
                        onSelect: req.onSelect,
                      })
                    }
                    onRequestDelete={(label, onConfirm) =>
                      setConfirmState({
                        isOpen: true,
                        title: 'Konfirmasi Hapus',
                        message: label,
                        confirmLabel: 'Hapus Kategori',
                        onConfirm: () => {
                          onConfirm()
                          setConfirmState(prev => ({ ...prev, isOpen: false }))
                        },
                      })
                    }
                  />
                )}
                {activeSection === 'social' && (
                  <SocialEditor
                    content={content}
                    onChange={setContent}
                    onPickMedia={req =>
                      setMediaModal({
                        isOpen: true,
                        acceptVideo: Boolean(req.acceptVideo),
                        onSelect: req.onSelect,
                      })
                    }
                    onRequestDelete={(label, onConfirm) =>
                      setConfirmState({
                        isOpen: true,
                        title: 'Konfirmasi Hapus',
                        message: label,
                        confirmLabel: 'Hapus Postingan',
                        onConfirm: () => {
                          onConfirm()
                          setConfirmState(prev => ({ ...prev, isOpen: false }))
                        },
                      })
                    }
                  />
                )}
                {activeSection === 'contact' && <ContactEditor content={content} onChange={setContent} />}
              </>
            )}
          </main>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          className="np-admin-mobile-drawer-backdrop"
          role="presentation"
          onClick={event => {
            if (event.target === event.currentTarget) {
              setMobileMenuOpen(false)
              mobileMenuTriggerRef.current?.focus()
            }
          }}
        >
          <nav
            id="np-admin-mobile-drawer"
            className="np-admin-mobile-drawer np-admin-dark-surface"
            aria-label="Navigasi mobile CMS North Production"
          >
            <div className="np-admin-rail-top">
              <div className="np-admin-rail-header">
                <div className="np-admin-brand-mark">
                  <img
                    className="np-admin-brand-logo"
                    src="/north-production-logo.png"
                    alt="Logo North Production"
                    width={44}
                    height={32}
                  />
                  <span>NORTH CMS</span>
                </div>
                <button
                  ref={mobileCloseBtnRef}
                  type="button"
                  className="np-admin-btn-dark"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    mobileMenuTriggerRef.current?.focus()
                  }}
                >
                  Tutup
                </button>
              </div>
              {renderNavContent(id => {
                setActiveSection(id)
                setMobileMenuOpen(false)
                mobileMenuTriggerRef.current?.focus()
              })}
            </div>

            <div className="np-admin-rail-footer">
              <Link href="/" target="_blank" rel="noreferrer" className="np-admin-rail-action">
                <span>Lihat Situs</span>
              </Link>
              <button type="button" className="np-admin-rail-action" onClick={handleLogout}>
                <span>Keluar</span>
              </button>
            </div>
          </nav>
        </div>
      )}

      <MediaPickerModal
        isOpen={mediaModal.isOpen}
        acceptVideo={mediaModal.acceptVideo}
        assets={assets}
        onSelect={mediaModal.onSelect}
        onAssetsUpdated={setAssets}
        onClose={() => setMediaModal(prev => ({ ...prev, isOpen: false }))}
      />

      <ConfirmDialog
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  )
}
