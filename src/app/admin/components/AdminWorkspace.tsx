'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import type { CmsContent, StudioMediaAsset } from '../../../lib/cms-types'
import { HomeEditor, ContactEditor } from './editors/HomeAndContactEditors'
import { WorksEditor, SocialEditor } from './editors/WorksAndSocialEditors'
import { ServicesEditor, PricingEditor, SamplesEditor } from './editors/CatalogEditors'
import {
  AlertIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  ExternalLinkIcon,
  LogoutIcon,
  MenuIcon,
  RefreshIcon,
} from './AdminIcons'
import MediaPickerModal from './MediaPickerModal'
import ConfirmDialog from './ConfirmDialog'
import { useDialogA11y } from './useDialogA11y'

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
  if (!iso) return 'Data bawaan studio'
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
  const mobileDrawerRef = useRef<HTMLDivElement>(null)
  const mobileMenuTriggerRef = useRef<HTMLButtonElement>(null)
  const mobileCloseBtnRef = useRef<HTMLButtonElement>(null)

  const [mediaModal, setMediaModal] = useState<{
    isOpen: boolean
    acceptVideo: boolean
    currentUrl?: string
    onSelect: (url: string) => void
  }>({
    isOpen: false,
    acceptVideo: false,
    currentUrl: undefined,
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

  useDialogA11y({
    isOpen: mobileMenuOpen,
    containerRef: mobileDrawerRef,
    initialFocusRef: mobileCloseBtnRef,
    restoreFocusRef: mobileMenuTriggerRef,
    onClose: () => setMobileMenuOpen(false),
  })

  const isDirty = content !== null && JSON.stringify(content) !== savedSnapshot
  const currentNav = NAV_ITEMS.find(item => item.id === activeSection) ?? NAV_ITEMS[0]

  useEffect(() => {
    if (!isDirty) return
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isDirty])

  const handleSave = useCallback(async () => {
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
  }, [content, onLoggedOut])

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        if (isDirty && !saving && loadState === 'ready') {
          void handleSave()
        }
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [handleSave, isDirty, loadState, saving])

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

  async function performLogout() {
    await fetch('/api/admin/auth', { method: 'DELETE' }).catch(() => {})
    onLoggedOut()
  }

  function handleLogoutClick() {
    if (isDirty) {
      setConfirmState({
        isOpen: true,
        title: 'Keluar Tanpa Menyimpan?',
        message: 'Masih ada perubahan yang belum disimpan. Jika keluar sekarang, suntingan tersebut akan hilang.',
        confirmLabel: 'Tetap Keluar',
        onConfirm: () => {
          setConfirmState(prev => ({ ...prev, isOpen: false }))
          void performLogout()
        },
      })
      return
    }
    void performLogout()
  }

  function openMediaPicker(req: { acceptVideo?: boolean; currentUrl?: string; onSelect: (url: string) => void }) {
    setMediaModal({
      isOpen: true,
      acceptVideo: Boolean(req.acceptVideo),
      currentUrl: req.currentUrl,
      onSelect: req.onSelect,
    })
  }

  function renderNavContent(onSelectSection: (id: SectionId) => void, isRailCollapsed: boolean) {
    return (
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
                    aria-label={count !== null ? `${item.num} ${item.label} (${count} item)` : `${item.num} ${item.label}`}
                    title={isRailCollapsed ? `${item.num} · ${item.label}` : undefined}
                    onClick={() => onSelectSection(item.id)}
                  >
                    <span className="np-admin-nav-main">
                      <span className="np-admin-nav-num" aria-hidden="true">
                        {item.num}
                      </span>
                      <span className="np-admin-nav-text">{item.label}</span>
                    </span>
                    {count !== null && (
                      <span className="np-admin-nav-count" aria-hidden="true">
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
    )
  }

  return (
    <div className="np-admin-root" data-scroll-reveal="off">
      <a href="#main" className="skip-link">
        Lewati ke area editor
      </a>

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
                title={collapsed ? 'Perluas bilah navigasi' : 'Perkecil bilah navigasi'}
                onClick={() => setCollapsed(value => !value)}
              >
                {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
              </button>
            </div>

            {renderNavContent(id => setActiveSection(id), collapsed)}
          </div>

          <div className="np-admin-rail-footer">
            <Link
              href="/"
              target="_blank"
              rel="noreferrer"
              className="np-admin-rail-action"
              title={collapsed ? 'Lihat Situs Publik' : undefined}
              aria-label="Lihat Situs Publik (buka tab baru)"
            >
              <ExternalLinkIcon />
              <span>Lihat Situs</span>
            </Link>
            <button
              type="button"
              className="np-admin-rail-action is-quiet"
              title={collapsed ? 'Keluar' : undefined}
              aria-label="Keluar dari panel admin"
              onClick={handleLogoutClick}
            >
              <LogoutIcon />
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
                <MenuIcon />
                <span>Menu</span>
              </button>
              <div className="np-admin-topbar-heading">
                <p className="np-admin-section-code">
                  {currentNav.num} · {currentNav.group}
                </p>
                <h1>{currentNav.label}</h1>
              </div>
            </div>

            <div className="np-admin-topbar-actions">
              <div
                className={`np-admin-save-status${isDirty ? ' is-dirty' : content?.updatedAt ? ' is-saved' : ''}`}
                role="status"
                aria-live="polite"
              >
                <span className="np-admin-status-dot" aria-hidden="true" />
                <span>
                  {isDirty
                    ? 'Belum disimpan'
                    : content?.updatedAt
                      ? `Tersimpan · ${formatSavedTime(content.updatedAt)}`
                      : 'Data bawaan studio'}
                </span>
              </div>

              <div className="np-admin-topbar-buttons">
                <button
                  type="button"
                  className="np-admin-btn-ghost"
                  disabled={saving || loadState === 'loading'}
                  onClick={() => void loadContent()}
                >
                  <RefreshIcon />
                  <span>Muat Ulang</span>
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
            </div>
          </header>

          <main id="main" tabIndex={-1} className="np-admin-content">
            {feedback && (
              <div
                className={`np-admin-alert${feedback.kind === 'success' ? ' is-success' : ''}`}
                role={feedback.kind === 'error' ? 'alert' : 'status'}
              >
                {feedback.kind === 'success' ? <CheckIcon /> : <AlertIcon />}
                <span>{feedback.message}</span>
              </div>
            )}

            {loadState === 'loading' && (
              <section className="np-admin-panel" aria-busy="true" aria-label="Memuat data konten">
                <div className="np-admin-panel-header">
                  <div>
                    <h2>Memuat konten studio North Production...</h2>
                    <p>Menyiapkan data halaman, katalog layanan, paket harga, dan media studio.</p>
                  </div>
                </div>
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
                {activeSection === 'home' && <HomeEditor content={content} onChange={setContent} />}
                {activeSection === 'works' && (
                  <WorksEditor
                    content={content}
                    onChange={setContent}
                    onPickMedia={openMediaPicker}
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
                    onPickMedia={openMediaPicker}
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
                    onPickMedia={openMediaPicker}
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
                    onPickMedia={openMediaPicker}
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
                    onPickMedia={openMediaPicker}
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
            }
          }}
        >
          <div
            ref={mobileDrawerRef}
            id="np-admin-mobile-drawer"
            className="np-admin-mobile-drawer np-admin-dark-surface"
            role="dialog"
            aria-modal="true"
            aria-label="Navigasi mobile CMS North Production"
          >
            <nav className="np-admin-mobile-drawer-nav" aria-label="Menu bagian CMS">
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
                    className="np-admin-collapse-btn"
                    aria-label="Tutup menu navigasi"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <CloseIcon />
                  </button>
                </div>
                {renderNavContent(id => {
                  setActiveSection(id)
                  setMobileMenuOpen(false)
                }, false)}
              </div>

              <div className="np-admin-rail-footer">
                <Link href="/" target="_blank" rel="noreferrer" className="np-admin-rail-action">
                  <ExternalLinkIcon />
                  <span>Lihat Situs</span>
                </Link>
                <button
                  type="button"
                  className="np-admin-rail-action is-quiet"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    handleLogoutClick()
                  }}
                >
                  <LogoutIcon />
                  <span>Keluar</span>
                </button>
              </div>
            </nav>
          </div>
        </div>
      )}

      <MediaPickerModal
        isOpen={mediaModal.isOpen}
        acceptVideo={mediaModal.acceptVideo}
        currentUrl={mediaModal.currentUrl}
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
