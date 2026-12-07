'use client'

import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import type { StudioMediaAsset } from '../../../lib/cms-types'

type MediaPickerModalProps = {
  isOpen: boolean
  acceptVideo?: boolean
  assets: StudioMediaAsset[]
  onSelect: (url: string) => void
  onAssetsUpdated: (assets: StudioMediaAsset[]) => void
  onClose: () => void
}

export default function MediaPickerModal({
  isOpen,
  acceptVideo = false,
  assets,
  onSelect,
  onAssetsUpdated,
  onClose,
}: MediaPickerModalProps) {
  const [search, setSearch] = useState('')
  const [kindFilter, setKindFilter] = useState<'all' | 'image' | 'video'>('all')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!isOpen) return
    setUploadError(null)
    closeBtnRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const filtered = assets.filter(asset => {
    if (!acceptVideo && asset.kind === 'video') return false
    if (kindFilter !== 'all' && asset.kind !== kindFilter) return false
    if (!search.trim()) return true
    const needle = search.trim().toLowerCase()
    return asset.name.toLowerCase().includes(needle) || asset.url.toLowerCase().includes(needle)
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
        className="np-admin-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="media-picker-title"
      >
        <div className="np-admin-dialog-head">
          <h2 id="media-picker-title">Pustaka Media Studio</h2>
          <button
            ref={closeBtnRef}
            type="button"
            className="np-admin-btn-secondary"
            onClick={onClose}
          >
            Tutup
          </button>
        </div>

        <div className="np-admin-dialog-body">
          <div className="np-admin-toolbar">
            <div className="np-admin-search-wrap">
              <label htmlFor="media-search-input" className="np-admin-field-hint">
                Cari nama file media
              </label>
              <input
                id="media-search-input"
                type="search"
                className="np-admin-input"
                placeholder="Cari di /social, /references, atau Supabase Storage..."
                value={search}
                onChange={event => setSearch(event.target.value)}
              />
            </div>

            {acceptVideo && (
              <div className="np-admin-row-actions" role="group" aria-label="Filter jenis media">
                <button
                  type="button"
                  className={kindFilter === 'all' ? 'np-admin-btn-dark' : 'np-admin-btn-secondary'}
                  onClick={() => setKindFilter('all')}
                >
                  Semua
                </button>
                <button
                  type="button"
                  className={kindFilter === 'image' ? 'np-admin-btn-dark' : 'np-admin-btn-secondary'}
                  onClick={() => setKindFilter('image')}
                >
                  Foto
                </button>
                <button
                  type="button"
                  className={kindFilter === 'video' ? 'np-admin-btn-dark' : 'np-admin-btn-secondary'}
                  onClick={() => setKindFilter('video')}
                >
                  Video
                </button>
              </div>
            )}

            <div>
              <input
                ref={fileInputRef}
                id="np-media-upload-input"
                type="file"
                accept={acceptVideo ? 'image/*,video/mp4,video/webm' : 'image/*'}
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="np-admin-btn-primary"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploading ? 'Mengunggah...' : 'Unggah Media Baru'}
              </button>
            </div>
          </div>

          {uploadError && (
            <div className="np-admin-alert" role="alert">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
                <path d="M12 8v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <circle cx="12" cy="16" r="1" fill="currentColor" />
              </svg>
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
              {filtered.map(asset => (
                <button
                  type="button"
                  key={asset.url}
                  className="np-admin-asset-card"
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
                  </div>
                  <div className="np-admin-asset-meta">
                    <strong>{asset.name}</strong>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
