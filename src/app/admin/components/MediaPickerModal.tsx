'use client'

import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import type { StudioMediaAsset } from '../../../lib/cms-types'
import { AlertIcon, CloseIcon, PlusIcon } from './AdminIcons'
import { useDialogA11y } from './useDialogA11y'

type MediaPickerModalProps = {
  isOpen: boolean
  acceptVideo?: boolean
  currentUrl?: string
  assets: StudioMediaAsset[]
  onSelect: (url: string) => void
  onAssetsUpdated: (assets: StudioMediaAsset[]) => void
  onClose: () => void
}

export default function MediaPickerModal({
  isOpen,
  acceptVideo = false,
  currentUrl,
  assets,
  onSelect,
  onAssetsUpdated,
  onClose,
}: MediaPickerModalProps) {
  const [search, setSearch] = useState('')
  const [kindFilter, setKindFilter] = useState<'all' | 'image' | 'video'>('all')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!isOpen) return
    setUploadError(null)
    if (!acceptVideo) {
      setKindFilter('all')
    }
  }, [isOpen, acceptVideo])

  useDialogA11y({
    isOpen,
    containerRef: dialogRef,
    initialFocusRef: closeBtnRef,
    onClose,
  })

  if (!isOpen) return null

  const filtered = assets.filter(asset => {
    if (!acceptVideo && asset.kind === 'video') return false
    if (kindFilter !== 'all' && asset.kind !== kindFilter) return false
    if (!search.trim()) return true
    const needle = search.trim().toLowerCase()
    return (
      asset.name.toLowerCase().includes(needle) ||
      asset.folder.toLowerCase().includes(needle) ||
      asset.url.toLowerCase().includes(needle)
    )
  })

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    setUploadError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)
      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      })
      const payload = (await response.json()) as {
        url?: string
        assets?: StudioMediaAsset[]
        error?: string
      }

      if (!response.ok || !payload.url) {
        setUploadError(payload.error || 'Gagal mengunggah file media.')
        setUploading(false)
        return
      }

      if (payload.assets) {
        onAssetsUpdated(payload.assets)
      }
      onSelect(payload.url)
      onClose()
    } catch {
      setUploadError('Terjadi gangguan jaringan saat mengunggah media.')
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <div
      className="np-admin-backdrop"
      role="presentation"
      onClick={event => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        className="np-admin-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="media-picker-title"
      >
        <div className="np-admin-dialog-head">
          <div>
            <p className="np-admin-section-code">PUSTAKA STUDIO</p>
            <h2 id="media-picker-title">Pilih atau Unggah Media</h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="np-admin-btn-secondary"
            onClick={onClose}
          >
            <CloseIcon />
            <span>Tutup</span>
          </button>
        </div>

        <div className="np-admin-dialog-body">
          <div className="np-admin-media-toolbar">
            <div className="np-admin-search-wrap">
              <label htmlFor="media-search-input" className="sr-only">
                Cari nama file media
              </label>
              <input
                id="media-search-input"
                type="search"
                className="np-admin-input"
                placeholder="Cari file di /social, /references, atau Storage..."
                value={search}
                onChange={event => setSearch(event.target.value)}
              />
            </div>

            {acceptVideo && (
              <div className="np-adm-tabs" role="group" aria-label="Filter jenis media">
                <button
                  type="button"
                  aria-pressed={kindFilter === 'all'}
                  className={`np-adm-tab${kindFilter === 'all' ? ' is-active' : ''}`}
                  onClick={() => setKindFilter('all')}
                >
                  Semua
                </button>
                <button
                  type="button"
                  aria-pressed={kindFilter === 'image'}
                  className={`np-adm-tab${kindFilter === 'image' ? ' is-active' : ''}`}
                  onClick={() => setKindFilter('image')}
                >
                  Foto
                </button>
                <button
                  type="button"
                  aria-pressed={kindFilter === 'video'}
                  className={`np-adm-tab${kindFilter === 'video' ? ' is-active' : ''}`}
                  onClick={() => setKindFilter('video')}
                >
                  Video
                </button>
              </div>
            )}

            <div className="np-admin-upload-wrap">
              <input
                ref={fileInputRef}
                id="np-media-upload-input"
                type="file"
                accept={acceptVideo ? 'image/*,video/mp4,video/webm' : 'image/*'}
                onChange={handleFileChange}
                className="sr-only"
              />
              <button
                type="button"
                className="np-admin-btn-primary"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                <PlusIcon />
                <span>{uploading ? 'Mengunggah...' : 'Unggah Media Baru'}</span>
              </button>
            </div>
          </div>

          <p className="np-admin-field-hint">
            Format didukung: {acceptVideo ? 'PNG, JPG, WEBP, AVIF, MP4, WEBM' : 'PNG, JPG, WEBP, AVIF'} · Maks. 15 MB · Menampilkan {filtered.length} dari {assets.length} file.
          </p>

          {uploadError && (
            <div className="np-admin-alert" role="alert">
              <AlertIcon />
              <span>{uploadError}</span>
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="np-admin-state-box">
              <h3>Tidak ada media yang cocok</h3>
              <p>
                {search.trim()
                  ? `Tidak ada file dengan kata kunci "${search.trim()}" di pustaka studio.`
                  : 'Belum ada file media di folder publik studio.'}
              </p>
              {search.trim() && (
                <button
                  type="button"
                  className="np-admin-btn-secondary"
                  onClick={() => {
                    setSearch('')
                    setKindFilter('all')
                  }}
                >
                  Reset Pencarian
                </button>
              )}
            </div>
          ) : (
            <div className="np-admin-asset-grid">
              {filtered.map(asset => {
                const isSelected = currentUrl === asset.url
                return (
                  <button
                    type="button"
                    key={asset.url}
                    className={`np-admin-asset-card${isSelected ? ' is-selected' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      onSelect(asset.url)
                      onClose()
                    }}
                  >
                    <div className="np-admin-asset-preview">
                      {asset.kind === 'video' ? (
                        <video src={asset.url} muted playsInline preload="metadata" aria-label={asset.name} />
                      ) : (
                        <img src={asset.url} alt={asset.name} width={300} height={225} loading="lazy" />
                      )}
                      {isSelected && <span className="np-admin-asset-selected-tag">Dipilih</span>}
                    </div>
                    <div className="np-admin-asset-meta">
                      <strong>{asset.name}</strong>
                      <span>
                        {asset.folder === 'root' ? '/public' : `/${asset.folder}`} · {asset.kind === 'video' ? 'Video' : 'Foto'}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
