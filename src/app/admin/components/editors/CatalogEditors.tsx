'use client'

import { useState } from 'react'
import type { CmsContent } from '../../../../lib/cms-types'
import {
  cleanNonEmptyLines,
  firstFieldErrorMessage,
  generateUniqueKey,
  validatePriceFactor,
  validatePricePackage,
  validateSampleDetail,
  validateSampleGalleryPhoto,
  validateServiceStep,
} from '../../../../lib/cms-validation'
import type { ProductionService } from '../../../layanan/services'
import type { PriceCategory } from '../../../harga/packages'
import type { WorkSample } from '../../../contoh-foto-video/samples'
import AdminTabs, { type AdminTabOption } from '../AdminTabs'
import EditorDrawer from '../EditorDrawer'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  EditIcon,
  ImageIcon,
  PlusIcon,
  TrashIcon,
} from '../AdminIcons'

type MediaRequest = {
  acceptVideo?: boolean
  currentUrl?: string
  onSelect: (url: string) => void
}

type CatalogEditorProps = {
  content: CmsContent
  onChange: (next: CmsContent) => void
  onPickMedia: (req: MediaRequest) => void
  onRequestDelete: (label: string, onConfirm: () => void, confirmLabel?: string) => void
  showValidation?: boolean
}

type MasterListItem = {
  key: string
  title: string
  subtitle: string
}

function isBlank(value: string): boolean {
  return value.trim().length === 0
}

function getSlugError(slug: string, allSlugs: string[], currentIndex: number): string | undefined {
  const trimmed = slug.trim()
  if (!trimmed) return 'Slug URL wajib diisi.'
  if (trimmed.includes('/')) return 'Slug URL tidak boleh mengandung "/".'
  if (allSlugs.some((other, idx) => idx !== currentIndex && other.trim() === trimmed)) {
    return `Slug "${trimmed}" sudah digunakan item lain.`
  }
  return undefined
}

function moveArrayItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction
  if (target < 0 || target >= items.length) return items
  const next = [...items]
  const [moved] = next.splice(index, 1)
  next.splice(target, 0, moved)
  return next
}

function CatalogMasterList({
  ariaLabel,
  items,
  activeIndex,
  onSelect,
  onMove,
}: {
  ariaLabel: string
  items: MasterListItem[]
  activeIndex: number
  onSelect: (index: number) => void
  onMove: (index: number, direction: -1 | 1) => void
}) {
  return (
    <div className="np-admin-master-list" role="region" aria-label={ariaLabel}>
      {items.map((item, idx) => {
        const isSelected = idx === activeIndex
        return (
          <div
            key={item.key}
            className={`np-admin-master-row${isSelected ? ' is-selected' : ''}`}
          >
            <button
              type="button"
              className="np-admin-master-item"
              aria-current={isSelected ? 'true' : undefined}
              onClick={() => onSelect(idx)}
            >
              <strong>
                {String(idx + 1).padStart(2, '0')} · {item.title}
              </strong>
              <span>{item.subtitle}</span>
            </button>
            <div className="np-admin-master-reorder">
              <button
                type="button"
                className="np-admin-master-move-btn"
                disabled={idx === 0}
                aria-label={`Naikkan urutan ${item.title}`}
                onClick={() => onMove(idx, -1)}
              >
                <ArrowUpIcon />
              </button>
              <button
                type="button"
                className="np-admin-master-move-btn"
                disabled={idx === items.length - 1}
                aria-label={`Turunkan urutan ${item.title}`}
                onClick={() => onMove(idx, 1)}
              >
                <ArrowDownIcon />
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function FactsListEditor({
  idPrefix,
  title,
  facts,
  onChange,
  onRequestDelete,
  showValidation = false,
}: {
  idPrefix: string
  title: string
  facts: { label: string; value: string }[]
  onChange: (nextFacts: { label: string; value: string }[]) => void
  onRequestDelete: (label: string, onConfirm: () => void, confirmLabel?: string) => void
  showValidation?: boolean
}) {
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  return (
    <div className="np-adm-divider-block">
      <div className="np-adm-block-head">
        <div>
          <h3>
            {title} ({facts.length})
          </h3>
          <p className="np-admin-field-hint">Ditampilkan sebagai ringkasan cepat di bagian atas halaman detail.</p>
        </div>
        <button
          type="button"
          className="np-admin-btn-secondary"
          onClick={() => onChange([...facts, { label: 'Label baru', value: 'Nilai ringkas' }])}
        >
          <PlusIcon />
          <span>Tambah Fakta</span>
        </button>
      </div>

      {facts.length === 0 ? (
        <p className="np-admin-field-hint">Belum ada fakta ringkas. Klik Tambah Fakta untuk mengisi.</p>
      ) : (
        <div className="np-adm-inline-list">
          {facts.map((fact, idx) => {
            const labelInvalid = isBlank(fact.label) && (showValidation || Boolean(touched[`label-${idx}`]))
            const valueInvalid = isBlank(fact.value) && (showValidation || Boolean(touched[`value-${idx}`]))
            return (
              <div key={`${idPrefix}-fact-${idx}`} className="np-adm-fact-row">
                <span className="np-adm-row-num" aria-hidden="true">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="np-adm-fact-inputs">
                  <div className="np-admin-field">
                    <label htmlFor={`${idPrefix}-fact-label-${idx}`} className="sr-only">
                      Label fakta {idx + 1}
                    </label>
                    <input
                      id={`${idPrefix}-fact-label-${idx}`}
                      className="np-admin-input"
                      placeholder="Label (misal: Format)"
                      value={fact.label}
                      aria-invalid={labelInvalid}
                      onChange={event => {
                        const next = [...facts]
                        next[idx] = { ...fact, label: event.target.value }
                        onChange(next)
                      }}
                      onBlur={() => setTouched(prev => ({ ...prev, [`label-${idx}`]: true }))}
                    />
                    {labelInvalid && <p className="np-admin-field-error">Label fakta wajib diisi.</p>}
                  </div>
                  <div className="np-admin-field">
                    <label htmlFor={`${idPrefix}-fact-val-${idx}`} className="sr-only">
                      Nilai fakta {idx + 1}
                    </label>
                    <input
                      id={`${idPrefix}-fact-val-${idx}`}
                      className="np-admin-input"
                      placeholder="Nilai (misal: Foto & video)"
                      value={fact.value}
                      aria-invalid={valueInvalid}
                      onChange={event => {
                        const next = [...facts]
                        next[idx] = { ...fact, value: event.target.value }
                        onChange(next)
                      }}
                      onBlur={() => setTouched(prev => ({ ...prev, [`value-${idx}`]: true }))}
                    />
                    {valueInvalid && <p className="np-admin-field-error">Nilai fakta wajib diisi.</p>}
                  </div>
                </div>
                <button
                  type="button"
                  className="np-adm-table-btn is-danger"
                  aria-label={`Hapus fakta ${fact.label || idx + 1}`}
                  onClick={() =>
                    onRequestDelete(
                      `Hapus fakta "${fact.label.trim() || `0${idx + 1}`}"?`,
                      () => onChange(facts.filter((_, i) => i !== idx)),
                      'Hapus Fakta',
                    )
                  }
                >
                  <TrashIcon />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

type ServiceTab = 'info' | 'workflow'

export function ServicesEditor({
  content,
  onChange,
  onPickMedia,
  onRequestDelete,
  showValidation = false,
}: CatalogEditorProps) {
  const services = content.services
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [tab, setTab] = useState<ServiceTab>('info')
  const [editingStepIdx, setEditingStepIdx] = useState<number | null>(null)
  const [stepDrawerSubmitted, setStepDrawerSubmitted] = useState(false)
  const [stepTouched, setStepTouched] = useState<Record<string, boolean>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  const activeIndex = services.length > 0 ? Math.min(selectedIndex, services.length - 1) : 0
  const active = services[activeIndex]

  function markTouched(key: string) {
    const scoped = `${activeIndex}-${key}`
    setTouched(prev => (prev[scoped] ? prev : { ...prev, [scoped]: true }))
  }

  function showErr(key: string, invalid: boolean): boolean {
    const scoped = `${activeIndex}-${key}`
    return invalid && (showValidation || Boolean(touched[scoped]))
  }

  const serviceTabs: AdminTabOption<ServiceTab>[] = [
    { id: 'info', label: 'Info & Foto Utama' },
    { id: 'workflow', label: 'Cakupan & Timeline', badge: active?.timeline.length ?? 0 },
  ]

  function updateService(patch: Partial<ProductionService>) {
    if (!active) return
    const next = [...services]
    next[activeIndex] = { ...active, ...patch }
    onChange({ ...content, services: next })
  }

  function openStepDrawer(idx: number | null) {
    setEditingStepIdx(idx)
    setStepDrawerSubmitted(false)
    setStepTouched({})
  }

  function addService() {
    const slug = generateUniqueKey('layanan-baru', services.map(item => item.slug))
    const created: ProductionService = {
      slug,
      name: 'Layanan Produksi Baru',
      eyebrow: 'Kategori produksi',
      summary: 'Ringkasan singkat layanan produksi.',
      detailTitle: 'Judul detail layanan.',
      description: 'Penjelasan alur dan ruang lingkup layanan produksi.',
      ctaTitle: 'Siapkan proyek Anda bersama kami.',
      scope: ['Lingkup utama produksi'],
      timeline: [
        { title: 'Brief dan konsep', description: 'Menentukan arah visual dan target publikasi.' },
        { title: 'Produksi', description: 'Pengambilan foto dan video di lokasi.' },
      ],
      image: '/hero-studio-background.png',
      imageAlt: 'Ilustrasi layanan produksi baru',
    }
    const next = [...services, created]
    onChange({ ...content, services: next })
    setSelectedIndex(next.length - 1)
    setTab('info')
    openStepDrawer(null)
  }

  function moveService(index: number, direction: -1 | 1) {
    const next = moveArrayItem(services, index, direction)
    if (next === services) return
    onChange({ ...content, services: next })
    if (activeIndex === index) {
      setSelectedIndex(index + direction)
    } else if (activeIndex === index + direction) {
      setSelectedIndex(index)
    }
  }

  function moveTimelineStep(index: number, direction: -1 | 1) {
    if (!active) return
    const next = moveArrayItem(active.timeline, index, direction)
    if (next === active.timeline) return
    updateService({ timeline: next })
    if (editingStepIdx === index) setEditingStepIdx(index + direction)
    else if (editingStepIdx === index + direction) setEditingStepIdx(index)
  }

  const editingStep = active && editingStepIdx !== null ? active.timeline[editingStepIdx] ?? null : null
  const stepErrors = editingStep ? validateServiceStep(editingStep) : {}

  function validateStepDrawer(): boolean {
    if (Object.keys(stepErrors).length > 0) {
      setStepDrawerSubmitted(true)
      return false
    }
    setStepDrawerSubmitted(false)
    return true
  }

  function stepFieldError(field: string): string | undefined {
    if (!stepDrawerSubmitted && !showValidation && !stepTouched[field]) return undefined
    return stepErrors[field]
  }

  const slugErrMsg = active
    ? getSlugError(
        active.slug,
        services.map(item => item.slug),
        activeIndex,
      )
    : undefined

  return (
    <section className="np-admin-panel" aria-labelledby="services-editor-heading">
      <div className="np-admin-panel-header">
        <div>
          <h2 id="services-editor-heading">Layanan Produksi</h2>
          <p>Mengatur kartu layanan di beranda sekaligus konten halaman detail `/layanan/[slug]`.</p>
        </div>
        <button type="button" className="np-admin-btn-primary" onClick={addService}>
          <PlusIcon />
          <span>Tambah Layanan</span>
        </button>
      </div>

      {services.length === 0 ? (
        <div className="np-admin-state-box">
          <h3>Belum ada layanan produksi</h3>
          <p>Tambahkan minimal satu layanan agar menu navigasi dan daftar layanan di beranda tampil.</p>
          <button type="button" className="np-admin-btn-primary" onClick={addService}>
            Tambah Layanan Pertama
          </button>
        </div>
      ) : (
        <div className="np-admin-split">
          <CatalogMasterList
            ariaLabel="Daftar layanan untuk disunting"
            activeIndex={activeIndex}
            items={services.map((service, idx) => ({
              key: `svc-${idx}`,
              title: service.name || 'Layanan tanpa nama',
              subtitle: `/layanan/${service.slug || '-'} · ${service.timeline.length} tahap`,
            }))}
            onSelect={idx => {
              setSelectedIndex(idx)
              openStepDrawer(null)
            }}
            onMove={moveService}
          />

          {active && (
            <div className="np-admin-detail-pane">
              <div className="np-adm-block-head">
                <AdminTabs
                  idPrefix="svc"
                  ariaLabel="Tab detail layanan"
                  tabs={serviceTabs}
                  activeTab={tab}
                  onChange={setTab}
                />

                <button
                  type="button"
                  className="np-admin-btn-danger"
                  onClick={() =>
                    onRequestDelete(
                      `Hapus layanan "${active.name || active.slug}"?`,
                      () => {
                        const next = services.filter((_, idx) => idx !== activeIndex)
                        onChange({ ...content, services: next })
                        setSelectedIndex(Math.max(0, activeIndex - 1))
                        openStepDrawer(null)
                      },
                      'Hapus Layanan',
                    )
                  }
                >
                  <TrashIcon />
                  <span>Hapus Layanan</span>
                </button>
              </div>

              {tab === 'info' && (
                <div
                  id="svc-panel-info"
                  role="tabpanel"
                  aria-labelledby="svc-tab-info"
                  className="np-adm-tab-panel"
                >
                  <div className="np-admin-media-box">
                    <div className="np-admin-thumb">
                      {active.image ? (
                        <img src={active.image} alt={active.imageAlt || active.name} width={296} height={222} />
                      ) : (
                        <span>Belum ada foto</span>
                      )}
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="svc-image">Foto utama layanan *</label>
                      <input
                        id="svc-image"
                        className="np-admin-input"
                        value={active.image}
                        aria-invalid={showErr('image', isBlank(active.image))}
                        onChange={event => updateService({ image: event.target.value })}
                        onBlur={() => markTouched('image')}
                      />
                      {showErr('image', isBlank(active.image)) && (
                        <p className="np-admin-field-error">Foto utama layanan wajib diisi.</p>
                      )}
                      <div className="np-admin-media-actions">
                        <button
                          type="button"
                          className="np-admin-btn-secondary"
                          onClick={() =>
                            onPickMedia({
                              acceptVideo: false,
                              currentUrl: active.image,
                              onSelect: url => updateService({ image: url }),
                            })
                          }
                        >
                          <ImageIcon />
                          <span>Pilih / Unggah Foto</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="np-admin-grid-2">
                    <div className="np-admin-field">
                      <label htmlFor="svc-name">Nama layanan *</label>
                      <input
                        id="svc-name"
                        className="np-admin-input"
                        value={active.name}
                        aria-invalid={showErr('name', isBlank(active.name))}
                        onChange={event => updateService({ name: event.target.value })}
                        onBlur={() => markTouched('name')}
                      />
                      {showErr('name', isBlank(active.name)) && (
                        <p className="np-admin-field-error">Nama layanan wajib diisi.</p>
                      )}
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="svc-slug">Slug URL *</label>
                      <input
                        id="svc-slug"
                        className="np-admin-input"
                        value={active.slug}
                        aria-invalid={showErr('slug', Boolean(slugErrMsg))}
                        onChange={event => updateService({ slug: event.target.value })}
                        onBlur={() => markTouched('slug')}
                      />
                      {showErr('slug', Boolean(slugErrMsg)) && (
                        <p className="np-admin-field-error">{slugErrMsg}</p>
                      )}
                    </div>
                  </div>

                  <div className="np-admin-grid-2">
                    <div className="np-admin-field">
                      <label htmlFor="svc-eyebrow">Label eyebrow *</label>
                      <input
                        id="svc-eyebrow"
                        className="np-admin-input"
                        value={active.eyebrow}
                        aria-invalid={showErr('eyebrow', isBlank(active.eyebrow))}
                        onChange={event => updateService({ eyebrow: event.target.value })}
                        onBlur={() => markTouched('eyebrow')}
                      />
                      {showErr('eyebrow', isBlank(active.eyebrow)) && (
                        <p className="np-admin-field-error">Label eyebrow wajib diisi.</p>
                      )}
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="svc-detail-title">Judul halaman detail *</label>
                      <input
                        id="svc-detail-title"
                        className="np-admin-input"
                        value={active.detailTitle}
                        aria-invalid={showErr('detailTitle', isBlank(active.detailTitle))}
                        onChange={event => updateService({ detailTitle: event.target.value })}
                        onBlur={() => markTouched('detailTitle')}
                      />
                      {showErr('detailTitle', isBlank(active.detailTitle)) && (
                        <p className="np-admin-field-error">Judul halaman detail wajib diisi.</p>
                      )}
                    </div>
                  </div>

                  <div className="np-admin-field">
                    <label htmlFor="svc-summary">Ringkasan kartu di beranda *</label>
                    <input
                      id="svc-summary"
                      className="np-admin-input"
                      value={active.summary}
                      aria-invalid={showErr('summary', isBlank(active.summary))}
                      onChange={event => updateService({ summary: event.target.value })}
                      onBlur={() => markTouched('summary')}
                    />
                    {showErr('summary', isBlank(active.summary)) && (
                      <p className="np-admin-field-error">Ringkasan kartu di beranda wajib diisi.</p>
                    )}
                  </div>

                  <div className="np-admin-field">
                    <label htmlFor="svc-description">Deskripsi lengkap layanan *</label>
                    <textarea
                      id="svc-description"
                      className="np-admin-textarea"
                      value={active.description}
                      aria-invalid={showErr('description', isBlank(active.description))}
                      onChange={event => updateService({ description: event.target.value })}
                      onBlur={() => markTouched('description')}
                    />
                    {showErr('description', isBlank(active.description)) && (
                      <p className="np-admin-field-error">Deskripsi lengkap layanan wajib diisi.</p>
                    )}
                  </div>

                  <div className="np-admin-grid-2">
                    <div className="np-admin-field">
                      <label htmlFor="svc-cta">Judul ajakan konsultasi *</label>
                      <input
                        id="svc-cta"
                        className="np-admin-input"
                        value={active.ctaTitle}
                        aria-invalid={showErr('ctaTitle', isBlank(active.ctaTitle))}
                        onChange={event => updateService({ ctaTitle: event.target.value })}
                        onBlur={() => markTouched('ctaTitle')}
                      />
                      {showErr('ctaTitle', isBlank(active.ctaTitle)) && (
                        <p className="np-admin-field-error">Judul ajakan konsultasi wajib diisi.</p>
                      )}
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="svc-alt">Alt teks foto layanan *</label>
                      <input
                        id="svc-alt"
                        className="np-admin-input"
                        value={active.imageAlt}
                        aria-invalid={showErr('imageAlt', isBlank(active.imageAlt))}
                        onChange={event => updateService({ imageAlt: event.target.value })}
                        onBlur={() => markTouched('imageAlt')}
                      />
                      {showErr('imageAlt', isBlank(active.imageAlt)) && (
                        <p className="np-admin-field-error">Alt teks foto layanan wajib diisi.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {tab === 'workflow' && (
                <div
                  id="svc-panel-workflow"
                  role="tabpanel"
                  aria-labelledby="svc-tab-workflow"
                  className="np-adm-tab-panel"
                >
                  <div className="np-adm-block-head">
                    <h3>Cakupan Layanan ({active.scope.length})</h3>
                    <button
                      type="button"
                      className="np-admin-btn-secondary"
                      onClick={() => updateService({ scope: [...active.scope, 'Cakupan baru'] })}
                    >
                      <PlusIcon />
                      <span>Tambah Cakupan</span>
                    </button>
                  </div>

                  {active.scope.length === 0 ? (
                    <p className="np-admin-field-hint">Belum ada poin cakupan layanan.</p>
                  ) : (
                    <ol className="np-adm-inline-list" aria-label="Poin cakupan layanan">
                      {active.scope.map((scopeItem, sIdx) => {
                        const scopeInvalid = showErr(`scope-${sIdx}`, isBlank(scopeItem))
                        return (
                          <li key={`scope-${sIdx}`} className="np-adm-inline-row">
                            <span className="np-adm-row-num" aria-hidden="true">
                              {String(sIdx + 1).padStart(2, '0')}
                            </span>
                            <div className="np-adm-inline-input">
                              <label htmlFor={`svc-scope-${sIdx}`} className="sr-only">
                                Cakupan {sIdx + 1}
                              </label>
                              <input
                                id={`svc-scope-${sIdx}`}
                                className="np-admin-input"
                                value={scopeItem}
                                aria-invalid={scopeInvalid}
                                onChange={event => {
                                  const nextScope = [...active.scope]
                                  nextScope[sIdx] = event.target.value
                                  updateService({ scope: nextScope })
                                }}
                                onBlur={() => markTouched(`scope-${sIdx}`)}
                              />
                              {scopeInvalid && (
                                <p className="np-admin-field-error">Poin cakupan #{sIdx + 1} wajib diisi.</p>
                              )}
                            </div>
                            <div className="np-adm-action-group">
                              <button
                                type="button"
                                className="np-adm-table-btn"
                                disabled={sIdx === 0}
                                aria-label={`Naikkan cakupan ${sIdx + 1}`}
                                onClick={() =>
                                  updateService({ scope: moveArrayItem(active.scope, sIdx, -1) })
                                }
                              >
                                <ArrowUpIcon />
                              </button>
                              <button
                                type="button"
                                className="np-adm-table-btn"
                                disabled={sIdx === active.scope.length - 1}
                                aria-label={`Turunkan cakupan ${sIdx + 1}`}
                                onClick={() =>
                                  updateService({ scope: moveArrayItem(active.scope, sIdx, 1) })
                                }
                              >
                                <ArrowDownIcon />
                              </button>
                              <button
                                type="button"
                                className="np-adm-table-btn is-danger"
                                aria-label={`Hapus cakupan ${sIdx + 1}`}
                                onClick={() =>
                                  onRequestDelete(
                                    `Hapus cakupan "${scopeItem.trim() || `0${sIdx + 1}`}"?`,
                                    () =>
                                      updateService({
                                        scope: active.scope.filter((_, i) => i !== sIdx),
                                      }),
                                    'Hapus Cakupan',
                                  )
                                }
                              >
                                <TrashIcon />
                              </button>
                            </div>
                          </li>
                        )
                      })}
                    </ol>
                  )}

                  <div className="np-adm-divider-block">
                    <div className="np-adm-block-head">
                      <h3>Tahapan Timeline Produksi ({active.timeline.length})</h3>
                      <button
                        type="button"
                        className="np-admin-btn-secondary"
                        onClick={() => {
                          const nextTimeline = [
                            ...active.timeline,
                            { title: 'Tahap baru', description: 'Deskripsi langkah produksi.' },
                          ]
                          updateService({ timeline: nextTimeline })
                          openStepDrawer(nextTimeline.length - 1)
                        }}
                      >
                        <PlusIcon />
                        <span>Tambah Tahap</span>
                      </button>
                    </div>

                    <div className="np-adm-table-wrap">
                      <table className="np-adm-table">
                        <thead>
                          <tr>
                            <th scope="col">Tahap</th>
                            <th scope="col">Judul &amp; Penjelasan</th>
                            <th scope="col" className="np-adm-col-actions">Urutan &amp; Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {active.timeline.map((step, tIdx) => (
                            <tr key={`step-${tIdx}`} className={editingStepIdx === tIdx ? 'is-editing' : undefined}>
                              <td className="np-adm-col-num">0{tIdx + 1}</td>
                              <td>
                                <p className="np-adm-cell-title">{step.title || 'Tanpa judul'}</p>
                                <p className="np-adm-cell-sub">{step.description || 'Tanpa deskripsi'}</p>
                              </td>
                              <td className="np-adm-col-actions">
                                <div className="np-adm-action-group">
                                  <button
                                    type="button"
                                    className="np-adm-table-btn"
                                    disabled={tIdx === 0}
                                    aria-label={`Naikkan tahap ${step.title || tIdx + 1}`}
                                    onClick={() => moveTimelineStep(tIdx, -1)}
                                  >
                                    <ArrowUpIcon />
                                  </button>
                                  <button
                                    type="button"
                                    className="np-adm-table-btn"
                                    disabled={tIdx === active.timeline.length - 1}
                                    aria-label={`Turunkan tahap ${step.title || tIdx + 1}`}
                                    onClick={() => moveTimelineStep(tIdx, 1)}
                                  >
                                    <ArrowDownIcon />
                                  </button>
                                  <button
                                    type="button"
                                    className="np-adm-table-btn is-edit"
                                    aria-label={`Edit tahap ${step.title || tIdx + 1}`}
                                    onClick={() => openStepDrawer(tIdx)}
                                  >
                                    <EditIcon />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    className="np-adm-table-btn is-danger"
                                    aria-label={`Hapus tahap ${step.title || tIdx + 1}`}
                                    onClick={() =>
                                      onRequestDelete(
                                        `Hapus tahap "${step.title.trim() || `0${tIdx + 1}`}"?`,
                                        () => {
                                          if (editingStepIdx === tIdx) openStepDrawer(null)
                                          else if (editingStepIdx !== null && editingStepIdx > tIdx) {
                                            setEditingStepIdx(editingStepIdx - 1)
                                          }
                                          updateService({
                                            timeline: active.timeline.filter((_, i) => i !== tIdx),
                                          })
                                        },
                                        'Hapus Tahap',
                                      )
                                    }
                                  >
                                    <TrashIcon />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <EditorDrawer
        isOpen={editingStep !== null}
        codeLabel={editingStepIdx !== null ? `TIMELINE · TAHAP 0${editingStepIdx + 1}` : ''}
        title={editingStep?.title || 'Sunting Tahap'}
        onClose={() => openStepDrawer(null)}
        onValidate={validateStepDrawer}
        validationMessage={stepDrawerSubmitted ? firstFieldErrorMessage(stepErrors) : null}
        hasPrev={editingStepIdx !== null && editingStepIdx > 0}
        hasNext={active !== undefined && editingStepIdx !== null && editingStepIdx < active.timeline.length - 1}
        onPrev={() => editingStepIdx !== null && openStepDrawer(Math.max(0, editingStepIdx - 1))}
        onNext={() =>
          active && editingStepIdx !== null && openStepDrawer(Math.min(active.timeline.length - 1, editingStepIdx + 1))
        }
      >
        {editingStep && editingStepIdx !== null && active && (
          <>
            <div className="np-admin-field">
              <label htmlFor="drawer-step-title">Judul tahap *</label>
              <input
                id="drawer-step-title"
                className="np-admin-input"
                value={editingStep.title}
                aria-invalid={Boolean(stepFieldError('title'))}
                aria-describedby={stepFieldError('title') ? 'drawer-step-title-error' : undefined}
                onChange={event => {
                  const nextTimeline = [...active.timeline]
                  nextTimeline[editingStepIdx] = { ...editingStep, title: event.target.value }
                  updateService({ timeline: nextTimeline })
                }}
                onBlur={() => setStepTouched(prev => ({ ...prev, title: true }))}
              />
              {stepFieldError('title') && (
                <p id="drawer-step-title-error" className="np-admin-field-error">
                  {stepFieldError('title')}
                </p>
              )}
            </div>
            <div className="np-admin-field">
              <label htmlFor="drawer-step-desc">Deskripsi tahap *</label>
              <textarea
                id="drawer-step-desc"
                className="np-admin-textarea"
                value={editingStep.description}
                aria-invalid={Boolean(stepFieldError('description'))}
                aria-describedby={stepFieldError('description') ? 'drawer-step-desc-error' : undefined}
                onChange={event => {
                  const nextTimeline = [...active.timeline]
                  nextTimeline[editingStepIdx] = { ...editingStep, description: event.target.value }
                  updateService({ timeline: nextTimeline })
                }}
                onBlur={() => setStepTouched(prev => ({ ...prev, description: true }))}
              />
              {stepFieldError('description') && (
                <p id="drawer-step-desc-error" className="np-admin-field-error">
                  {stepFieldError('description')}
                </p>
              )}
            </div>
          </>
        )}
      </EditorDrawer>
    </section>
  )
}

type PricingTab = 'info' | 'factors' | 'packages'

export function PricingEditor({
  content,
  onChange,
  onPickMedia,
  onRequestDelete,
  showValidation = false,
}: CatalogEditorProps) {
  const categories = content.priceCategories
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [tab, setTab] = useState<PricingTab>('info')
  const [editingFactorIdx, setEditingFactorIdx] = useState<number | null>(null)
  const [editingPkgIdx, setEditingPkgIdx] = useState<number | null>(null)
  const [factorSubmitted, setFactorSubmitted] = useState(false)
  const [factorTouched, setFactorTouched] = useState<Record<string, boolean>>({})
  const [pkgSubmitted, setPkgSubmitted] = useState(false)
  const [pkgTouched, setPkgTouched] = useState<Record<string, boolean>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  const activeIndex = categories.length > 0 ? Math.min(selectedIndex, categories.length - 1) : 0
  const active = categories[activeIndex]

  function markTouched(key: string) {
    const scoped = `${activeIndex}-${key}`
    setTouched(prev => (prev[scoped] ? prev : { ...prev, [scoped]: true }))
  }

  function showErr(key: string, invalid: boolean): boolean {
    const scoped = `${activeIndex}-${key}`
    return invalid && (showValidation || Boolean(touched[scoped]))
  }

  const pricingTabs: AdminTabOption<PricingTab>[] = [
    { id: 'info', label: 'Info & Fakta' },
    { id: 'factors', label: 'Faktor Biaya', badge: active?.factors.length ?? 0 },
    { id: 'packages', label: 'Paket Tier', badge: active?.packages.length ?? 0 },
  ]

  function updateCategory(patch: Partial<PriceCategory>) {
    if (!active) return
    const next = [...categories]
    next[activeIndex] = { ...active, ...patch }
    onChange({ ...content, priceCategories: next })
  }

  function openFactorDrawer(idx: number | null) {
    setEditingFactorIdx(idx)
    setFactorSubmitted(false)
    setFactorTouched({})
  }

  function openPkgDrawer(idx: number | null) {
    setEditingPkgIdx(idx)
    setPkgSubmitted(false)
    setPkgTouched({})
  }

  function addCategory() {
    const slug = generateUniqueKey('kategori-harga', categories.map(item => item.slug))
    const created: PriceCategory = {
      slug,
      name: 'Kategori Harga Baru',
      eyebrow: 'Estimasi produksi',
      summary: 'Ringkasan cakupan biaya produksi.',
      description: 'Penjelasan bagaimana penawaran dihitung berdasarkan kebutuhan proyek.',
      factors: [{ title: 'Durasi produksi', description: 'Menyesuaikan jadwal di lapangan.', tag: 'Waktu produksi' }],
      facts: [{ label: 'Format', value: 'Foto & video' }],
      packages: [
        {
          tier: 'Tier 01',
          name: 'Essential',
          description: 'Cakupan inti untuk kebutuhan produksi ringkas.',
          features: ['Kru inti produksi', 'File digital final'],
          action: 'Minta estimasi biaya',
        },
      ],
      image: '/references/harga-event-confetti.jpg',
      imageAlt: 'Ilustrasi kategori harga baru',
    }
    const next = [...categories, created]
    onChange({ ...content, priceCategories: next })
    setSelectedIndex(next.length - 1)
    setTab('info')
    openFactorDrawer(null)
    openPkgDrawer(null)
  }

  function moveCategory(index: number, direction: -1 | 1) {
    const next = moveArrayItem(categories, index, direction)
    if (next === categories) return
    onChange({ ...content, priceCategories: next })
    if (activeIndex === index) {
      setSelectedIndex(index + direction)
    } else if (activeIndex === index + direction) {
      setSelectedIndex(index)
    }
  }

  const editingFactor = active && editingFactorIdx !== null ? active.factors[editingFactorIdx] ?? null : null
  const editingPkg = active && editingPkgIdx !== null ? active.packages[editingPkgIdx] ?? null : null

  const factorErrors = editingFactor ? validatePriceFactor(editingFactor) : {}
  const pkgErrors = editingPkg ? validatePricePackage(editingPkg) : {}

  function validateFactorDrawer(): boolean {
    if (Object.keys(factorErrors).length > 0) {
      setFactorSubmitted(true)
      return false
    }
    setFactorSubmitted(false)
    return true
  }

  function validatePkgDrawer(): boolean {
    if (Object.keys(pkgErrors).length > 0) {
      setPkgSubmitted(true)
      return false
    }
    setPkgSubmitted(false)
    if (active && editingPkg && editingPkgIdx !== null) {
      const cleanedFeatures = cleanNonEmptyLines(editingPkg.features)
      if (cleanedFeatures.length !== editingPkg.features.length) {
        const next = [...active.packages]
        next[editingPkgIdx] = { ...editingPkg, features: cleanedFeatures }
        updateCategory({ packages: next })
      }
    }
    return true
  }

  function factorFieldError(field: string): string | undefined {
    if (!factorSubmitted && !showValidation && !factorTouched[field]) return undefined
    return factorErrors[field]
  }

  function pkgFieldError(field: string): string | undefined {
    if (!pkgSubmitted && !showValidation && !pkgTouched[field]) return undefined
    return pkgErrors[field]
  }

  const slugErrMsg = active
    ? getSlugError(
        active.slug,
        categories.map(item => item.slug),
        activeIndex,
      )
    : undefined

  return (
    <section className="np-admin-panel" aria-labelledby="pricing-editor-heading">
      <div className="np-admin-panel-header">
        <div>
          <h2 id="pricing-editor-heading">Daftar Harga &amp; Paket Produksi</h2>
          <p>Mengatur informasi harga, fakta ringkas, faktor biaya, dan tier paket pada halaman `/harga/[slug]`.</p>
        </div>
        <button type="button" className="np-admin-btn-primary" onClick={addCategory}>
          <PlusIcon />
          <span>Tambah Kategori Harga</span>
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="np-admin-state-box">
          <h3>Belum ada kategori harga</h3>
          <p>Tambahkan kategori harga untuk menampilkan kalkulator faktor biaya dan paket.</p>
          <button type="button" className="np-admin-btn-primary" onClick={addCategory}>
            Tambah Kategori Pertama
          </button>
        </div>
      ) : (
        <div className="np-admin-split">
          <CatalogMasterList
            ariaLabel="Pilih kategori harga"
            activeIndex={activeIndex}
            items={categories.map((cat, idx) => ({
              key: `price-${idx}`,
              title: cat.name || 'Kategori tanpa nama',
              subtitle: `/harga/${cat.slug || '-'} · ${cat.packages.length} paket`,
            }))}
            onSelect={idx => {
              setSelectedIndex(idx)
              openFactorDrawer(null)
              openPkgDrawer(null)
            }}
            onMove={moveCategory}
          />

          {active && (
            <div className="np-admin-detail-pane">
              <div className="np-adm-block-head">
                <AdminTabs
                  idPrefix="price"
                  ariaLabel="Tab detail harga"
                  tabs={pricingTabs}
                  activeTab={tab}
                  onChange={setTab}
                />

                <button
                  type="button"
                  className="np-admin-btn-danger"
                  onClick={() =>
                    onRequestDelete(
                      `Hapus kategori harga "${active.name || active.slug}"?`,
                      () => {
                        const next = categories.filter((_, idx) => idx !== activeIndex)
                        onChange({ ...content, priceCategories: next })
                        setSelectedIndex(Math.max(0, activeIndex - 1))
                        openFactorDrawer(null)
                        openPkgDrawer(null)
                      },
                      'Hapus Kategori',
                    )
                  }
                >
                  <TrashIcon />
                  <span>Hapus Kategori</span>
                </button>
              </div>

              {tab === 'info' && (
                <div
                  id="price-panel-info"
                  role="tabpanel"
                  aria-labelledby="price-tab-info"
                  className="np-adm-tab-panel"
                >
                  <div className="np-admin-media-box">
                    <div className="np-admin-thumb">
                      {active.image ? (
                        <img src={active.image} alt={active.imageAlt || active.name} width={296} height={222} />
                      ) : (
                        <span>Belum ada foto</span>
                      )}
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="price-img">Gambar kategori harga *</label>
                      <input
                        id="price-img"
                        className="np-admin-input"
                        value={active.image}
                        aria-invalid={showErr('image', isBlank(active.image))}
                        onChange={event => updateCategory({ image: event.target.value })}
                        onBlur={() => markTouched('image')}
                      />
                      {showErr('image', isBlank(active.image)) && (
                        <p className="np-admin-field-error">Gambar kategori harga wajib diisi.</p>
                      )}
                      <div className="np-admin-media-actions">
                        <button
                          type="button"
                          className="np-admin-btn-secondary"
                          onClick={() =>
                            onPickMedia({
                              acceptVideo: false,
                              currentUrl: active.image,
                              onSelect: url => updateCategory({ image: url }),
                            })
                          }
                        >
                          <ImageIcon />
                          <span>Pilih / Unggah Foto</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="np-admin-grid-2">
                    <div className="np-admin-field">
                      <label htmlFor="price-name">Nama kategori *</label>
                      <input
                        id="price-name"
                        className="np-admin-input"
                        value={active.name}
                        aria-invalid={showErr('name', isBlank(active.name))}
                        onChange={event => updateCategory({ name: event.target.value })}
                        onBlur={() => markTouched('name')}
                      />
                      {showErr('name', isBlank(active.name)) && (
                        <p className="np-admin-field-error">Nama kategori harga wajib diisi.</p>
                      )}
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="price-slug">Slug URL *</label>
                      <input
                        id="price-slug"
                        className="np-admin-input"
                        value={active.slug}
                        aria-invalid={showErr('slug', Boolean(slugErrMsg))}
                        onChange={event => updateCategory({ slug: event.target.value })}
                        onBlur={() => markTouched('slug')}
                      />
                      {showErr('slug', Boolean(slugErrMsg)) && (
                        <p className="np-admin-field-error">{slugErrMsg}</p>
                      )}
                    </div>
                  </div>

                  <div className="np-admin-grid-2">
                    <div className="np-admin-field">
                      <label htmlFor="price-eyebrow">Label eyebrow *</label>
                      <input
                        id="price-eyebrow"
                        className="np-admin-input"
                        value={active.eyebrow}
                        aria-invalid={showErr('eyebrow', isBlank(active.eyebrow))}
                        onChange={event => updateCategory({ eyebrow: event.target.value })}
                        onBlur={() => markTouched('eyebrow')}
                      />
                      {showErr('eyebrow', isBlank(active.eyebrow)) && (
                        <p className="np-admin-field-error">Label eyebrow wajib diisi.</p>
                      )}
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="price-img-alt">Alt teks gambar *</label>
                      <input
                        id="price-img-alt"
                        className="np-admin-input"
                        value={active.imageAlt}
                        aria-invalid={showErr('imageAlt', isBlank(active.imageAlt))}
                        onChange={event => updateCategory({ imageAlt: event.target.value })}
                        onBlur={() => markTouched('imageAlt')}
                      />
                      {showErr('imageAlt', isBlank(active.imageAlt)) && (
                        <p className="np-admin-field-error">Alt teks gambar wajib diisi.</p>
                      )}
                    </div>
                  </div>

                  <div className="np-admin-field">
                    <label htmlFor="price-summary">Ringkasan *</label>
                    <input
                      id="price-summary"
                      className="np-admin-input"
                      value={active.summary}
                      aria-invalid={showErr('summary', isBlank(active.summary))}
                      onChange={event => updateCategory({ summary: event.target.value })}
                      onBlur={() => markTouched('summary')}
                    />
                    {showErr('summary', isBlank(active.summary)) && (
                      <p className="np-admin-field-error">Ringkasan kategori harga wajib diisi.</p>
                    )}
                  </div>

                  <div className="np-admin-field">
                    <label htmlFor="price-desc">Deskripsi penawaran *</label>
                    <textarea
                      id="price-desc"
                      className="np-admin-textarea"
                      value={active.description}
                      aria-invalid={showErr('description', isBlank(active.description))}
                      onChange={event => updateCategory({ description: event.target.value })}
                      onBlur={() => markTouched('description')}
                    />
                    {showErr('description', isBlank(active.description)) && (
                      <p className="np-admin-field-error">Deskripsi penawaran wajib diisi.</p>
                    )}
                  </div>

                  <FactsListEditor
                    idPrefix="price"
                    title="Fakta Ringkas Hero"
                    facts={active.facts}
                    onChange={facts => updateCategory({ facts })}
                    onRequestDelete={onRequestDelete}
                    showValidation={showValidation}
                  />
                </div>
              )}

              {tab === 'factors' && (
                <div
                  id="price-panel-factors"
                  role="tabpanel"
                  aria-labelledby="price-tab-factors"
                  className="np-adm-tab-panel"
                >
                  <div className="np-adm-block-head">
                    <h3>Faktor Penentu Biaya ({active.factors.length})</h3>
                    <button
                      type="button"
                      className="np-admin-btn-secondary"
                      onClick={() => {
                        const nextFactors = [
                          ...active.factors,
                          { title: 'Faktor baru', description: 'Penjelasan faktor biaya.', tag: 'Kategori' },
                        ]
                        updateCategory({ factors: nextFactors })
                        openFactorDrawer(nextFactors.length - 1)
                      }}
                    >
                      <PlusIcon />
                      <span>Tambah Faktor</span>
                    </button>
                  </div>

                  <div className="np-adm-table-wrap">
                    <table className="np-adm-table">
                      <thead>
                        <tr>
                          <th scope="col">No.</th>
                          <th scope="col">Faktor &amp; Penjelasan</th>
                          <th scope="col">Tag</th>
                          <th scope="col" className="np-adm-col-actions">Urutan &amp; Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {active.factors.map((factor, fIdx) => (
                          <tr key={`factor-${fIdx}`} className={editingFactorIdx === fIdx ? 'is-editing' : undefined}>
                            <td className="np-adm-col-num">0{fIdx + 1}</td>
                            <td>
                              <p className="np-adm-cell-title">{factor.title || 'Tanpa judul'}</p>
                              <p className="np-adm-cell-sub">{factor.description || 'Tanpa penjelasan'}</p>
                            </td>
                            <td>
                              <span className="np-adm-chip">{factor.tag || 'Tanpa tag'}</span>
                            </td>
                            <td className="np-adm-col-actions">
                              <div className="np-adm-action-group">
                                <button
                                  type="button"
                                  className="np-adm-table-btn"
                                  disabled={fIdx === 0}
                                  aria-label={`Naikkan faktor ${factor.title || fIdx + 1}`}
                                  onClick={() => {
                                    updateCategory({ factors: moveArrayItem(active.factors, fIdx, -1) })
                                    if (editingFactorIdx === fIdx) setEditingFactorIdx(fIdx - 1)
                                    else if (editingFactorIdx === fIdx - 1) setEditingFactorIdx(fIdx)
                                  }}
                                >
                                  <ArrowUpIcon />
                                </button>
                                <button
                                  type="button"
                                  className="np-adm-table-btn"
                                  disabled={fIdx === active.factors.length - 1}
                                  aria-label={`Turunkan faktor ${factor.title || fIdx + 1}`}
                                  onClick={() => {
                                    updateCategory({ factors: moveArrayItem(active.factors, fIdx, 1) })
                                    if (editingFactorIdx === fIdx) setEditingFactorIdx(fIdx + 1)
                                    else if (editingFactorIdx === fIdx + 1) setEditingFactorIdx(fIdx)
                                  }}
                                >
                                  <ArrowDownIcon />
                                </button>
                                <button
                                  type="button"
                                  className="np-adm-table-btn is-edit"
                                  aria-label={`Edit faktor ${factor.title || fIdx + 1}`}
                                  onClick={() => openFactorDrawer(fIdx)}
                                >
                                  <EditIcon />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  className="np-adm-table-btn is-danger"
                                  aria-label={`Hapus faktor ${factor.title || fIdx + 1}`}
                                  onClick={() =>
                                    onRequestDelete(
                                      `Hapus faktor biaya "${factor.title.trim() || `0${fIdx + 1}`}"?`,
                                      () => {
                                        if (editingFactorIdx === fIdx) openFactorDrawer(null)
                                        else if (editingFactorIdx !== null && editingFactorIdx > fIdx) {
                                          setEditingFactorIdx(editingFactorIdx - 1)
                                        }
                                        updateCategory({
                                          factors: active.factors.filter((_, idx) => idx !== fIdx),
                                        })
                                      },
                                      'Hapus Faktor',
                                    )
                                  }
                                >
                                  <TrashIcon />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'packages' && (
                <div
                  id="price-panel-packages"
                  role="tabpanel"
                  aria-labelledby="price-tab-packages"
                  className="np-adm-tab-panel"
                >
                  <div className="np-adm-block-head">
                    <div>
                      <h3>Paket Tier ({active.packages.length})</h3>
                      <p className="np-admin-field-hint">
                        Paket dengan sorotan opsional otomatis tampil dengan kartu gelap di halaman harga.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="np-admin-btn-secondary"
                      onClick={() => {
                        const nextPkgs = [
                          ...active.packages,
                          {
                            tier: `Tier 0${active.packages.length + 1}`,
                            name: 'Paket Baru',
                            description: 'Deskripsi paket produksi.',
                            features: ['Deliverables utama'],
                            action: 'Minta estimasi biaya',
                          },
                        ]
                        updateCategory({ packages: nextPkgs })
                        openPkgDrawer(nextPkgs.length - 1)
                      }}
                    >
                      <PlusIcon />
                      <span>Tambah Paket</span>
                    </button>
                  </div>

                  {active.packages.length === 0 ? (
                    <div className="np-admin-state-box">
                      <h3>Belum ada paket tier</h3>
                      <p>Tambahkan paket pertama agar pilihan tier harga tampil di halaman ini.</p>
                    </div>
                  ) : (
                    <div className="np-adm-tier-grid">
                      {active.packages.map((pkg, pIdx) => (
                        <article
                          className={`np-adm-tier-card${pkg.badge ? ' is-featured' : ''}${editingPkgIdx === pIdx ? ' is-editing' : ''}`}
                          key={`tier-${pIdx}`}
                        >
                          <div className="np-adm-tier-card-top">
                            <span className="np-adm-tier-num">{pkg.tier || `Tier 0${pIdx + 1}`}</span>
                            {pkg.badge && <span className="np-adm-tier-badge">{pkg.badge}</span>}
                          </div>

                          <h4>{pkg.name || 'Paket tanpa nama'}</h4>
                          <p className="np-adm-tier-desc">{pkg.description || 'Tanpa deskripsi'}</p>

                          <p className="np-adm-tier-meta">
                            {cleanNonEmptyLines(pkg.features).length} cakupan · CTA: {pkg.action || '-'}
                          </p>

                          <div className="np-adm-tier-actions">
                            <div className="np-adm-action-group">
                              <button
                                type="button"
                                className="np-adm-table-btn"
                                disabled={pIdx === 0}
                                aria-label={`Naikkan urutan paket ${pkg.name || pkg.tier}`}
                                onClick={() => {
                                  updateCategory({ packages: moveArrayItem(active.packages, pIdx, -1) })
                                  if (editingPkgIdx === pIdx) setEditingPkgIdx(pIdx - 1)
                                  else if (editingPkgIdx === pIdx - 1) setEditingPkgIdx(pIdx)
                                }}
                              >
                                <ArrowUpIcon />
                              </button>
                              <button
                                type="button"
                                className="np-adm-table-btn"
                                disabled={pIdx === active.packages.length - 1}
                                aria-label={`Turunkan urutan paket ${pkg.name || pkg.tier}`}
                                onClick={() => {
                                  updateCategory({ packages: moveArrayItem(active.packages, pIdx, 1) })
                                  if (editingPkgIdx === pIdx) setEditingPkgIdx(pIdx + 1)
                                  else if (editingPkgIdx === pIdx + 1) setEditingPkgIdx(pIdx)
                                }}
                              >
                                <ArrowDownIcon />
                              </button>
                            </div>
                            <div className="np-adm-action-group">
                              <button
                                type="button"
                                className="np-adm-table-btn is-edit"
                                aria-label={`Edit paket ${pkg.name || pkg.tier}`}
                                onClick={() => openPkgDrawer(pIdx)}
                              >
                                <EditIcon />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                className="np-adm-table-btn is-danger"
                                aria-label={`Hapus paket ${pkg.name || pkg.tier}`}
                                onClick={() =>
                                  onRequestDelete(
                                    `Hapus paket "${pkg.name.trim() || pkg.tier || `0${pIdx + 1}`}"?`,
                                    () => {
                                      if (editingPkgIdx === pIdx) openPkgDrawer(null)
                                      else if (editingPkgIdx !== null && editingPkgIdx > pIdx) {
                                        setEditingPkgIdx(editingPkgIdx - 1)
                                      }
                                      updateCategory({
                                        packages: active.packages.filter((_, idx) => idx !== pIdx),
                                      })
                                    },
                                    'Hapus Paket',
                                  )
                                }
                              >
                                <TrashIcon />
                              </button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <EditorDrawer
        isOpen={editingFactor !== null}
        codeLabel={editingFactorIdx !== null ? `FAKTOR BIAYA · 0${editingFactorIdx + 1}` : ''}
        title={editingFactor?.title || 'Sunting Faktor Biaya'}
        onClose={() => openFactorDrawer(null)}
        onValidate={validateFactorDrawer}
        validationMessage={factorSubmitted ? firstFieldErrorMessage(factorErrors) : null}
        hasPrev={editingFactorIdx !== null && editingFactorIdx > 0}
        hasNext={active !== undefined && editingFactorIdx !== null && editingFactorIdx < active.factors.length - 1}
        onPrev={() => editingFactorIdx !== null && openFactorDrawer(Math.max(0, editingFactorIdx - 1))}
        onNext={() =>
          active && editingFactorIdx !== null && openFactorDrawer(Math.min(active.factors.length - 1, editingFactorIdx + 1))
        }
      >
        {editingFactor && editingFactorIdx !== null && active && (
          <>
            <div className="np-admin-grid-2">
              <div className="np-admin-field">
                <label htmlFor="drawer-factor-title">Judul faktor *</label>
                <input
                  id="drawer-factor-title"
                  className="np-admin-input"
                  value={editingFactor.title}
                  aria-invalid={Boolean(factorFieldError('title'))}
                  aria-describedby={factorFieldError('title') ? 'drawer-factor-title-error' : undefined}
                  onChange={event => {
                    const next = [...active.factors]
                    next[editingFactorIdx] = { ...editingFactor, title: event.target.value }
                    updateCategory({ factors: next })
                  }}
                  onBlur={() => setFactorTouched(prev => ({ ...prev, title: true }))}
                />
                {factorFieldError('title') && (
                  <p id="drawer-factor-title-error" className="np-admin-field-error">
                    {factorFieldError('title')}
                  </p>
                )}
              </div>
              <div className="np-admin-field">
                <label htmlFor="drawer-factor-tag">Tag faktor *</label>
                <input
                  id="drawer-factor-tag"
                  className="np-admin-input"
                  value={editingFactor.tag}
                  aria-invalid={Boolean(factorFieldError('tag'))}
                  aria-describedby={factorFieldError('tag') ? 'drawer-factor-tag-error' : undefined}
                  onChange={event => {
                    const next = [...active.factors]
                    next[editingFactorIdx] = { ...editingFactor, tag: event.target.value }
                    updateCategory({ factors: next })
                  }}
                  onBlur={() => setFactorTouched(prev => ({ ...prev, tag: true }))}
                />
                {factorFieldError('tag') && (
                  <p id="drawer-factor-tag-error" className="np-admin-field-error">
                    {factorFieldError('tag')}
                  </p>
                )}
              </div>
            </div>
            <div className="np-admin-field">
              <label htmlFor="drawer-factor-desc">Penjelasan *</label>
              <textarea
                id="drawer-factor-desc"
                className="np-admin-textarea"
                value={editingFactor.description}
                aria-invalid={Boolean(factorFieldError('description'))}
                aria-describedby={factorFieldError('description') ? 'drawer-factor-desc-error' : undefined}
                onChange={event => {
                  const next = [...active.factors]
                  next[editingFactorIdx] = { ...editingFactor, description: event.target.value }
                  updateCategory({ factors: next })
                }}
                onBlur={() => setFactorTouched(prev => ({ ...prev, description: true }))}
              />
              {factorFieldError('description') && (
                <p id="drawer-factor-desc-error" className="np-admin-field-error">
                  {factorFieldError('description')}
                </p>
              )}
            </div>
          </>
        )}
      </EditorDrawer>

      <EditorDrawer
        isOpen={editingPkg !== null}
        codeLabel={editingPkg ? `PAKET · ${editingPkg.tier || 'TIER'}` : ''}
        title={editingPkg?.name || 'Sunting Paket'}
        onClose={() => openPkgDrawer(null)}
        onValidate={validatePkgDrawer}
        validationMessage={pkgSubmitted ? firstFieldErrorMessage(pkgErrors) : null}
        hasPrev={editingPkgIdx !== null && editingPkgIdx > 0}
        hasNext={active !== undefined && editingPkgIdx !== null && editingPkgIdx < active.packages.length - 1}
        onPrev={() => editingPkgIdx !== null && openPkgDrawer(Math.max(0, editingPkgIdx - 1))}
        onNext={() =>
          active && editingPkgIdx !== null && openPkgDrawer(Math.min(active.packages.length - 1, editingPkgIdx + 1))
        }
      >
        {editingPkg && editingPkgIdx !== null && active && (
          <>
            <div className="np-admin-grid-2">
              <div className="np-admin-field">
                <label htmlFor="drawer-pkg-tier">Label tier *</label>
                <input
                  id="drawer-pkg-tier"
                  className="np-admin-input"
                  value={editingPkg.tier}
                  aria-invalid={Boolean(pkgFieldError('tier'))}
                  aria-describedby={pkgFieldError('tier') ? 'drawer-pkg-tier-error' : undefined}
                  onChange={event => {
                    const next = [...active.packages]
                    next[editingPkgIdx] = { ...editingPkg, tier: event.target.value }
                    updateCategory({ packages: next })
                  }}
                  onBlur={() => setPkgTouched(prev => ({ ...prev, tier: true }))}
                />
                {pkgFieldError('tier') && (
                  <p id="drawer-pkg-tier-error" className="np-admin-field-error">
                    {pkgFieldError('tier')}
                  </p>
                )}
              </div>
              <div className="np-admin-field">
                <label htmlFor="drawer-pkg-name">Nama paket *</label>
                <input
                  id="drawer-pkg-name"
                  className="np-admin-input"
                  value={editingPkg.name}
                  aria-invalid={Boolean(pkgFieldError('name'))}
                  aria-describedby={pkgFieldError('name') ? 'drawer-pkg-name-error' : undefined}
                  onChange={event => {
                    const next = [...active.packages]
                    next[editingPkgIdx] = { ...editingPkg, name: event.target.value }
                    updateCategory({ packages: next })
                  }}
                  onBlur={() => setPkgTouched(prev => ({ ...prev, name: true }))}
                />
                {pkgFieldError('name') && (
                  <p id="drawer-pkg-name-error" className="np-admin-field-error">
                    {pkgFieldError('name')}
                  </p>
                )}
              </div>
            </div>

            <div className="np-admin-grid-2">
              <div className="np-admin-field">
                <label htmlFor="drawer-pkg-badge">Sorotan paket (opsional)</label>
                <input
                  id="drawer-pkg-badge"
                  className="np-admin-input"
                  value={editingPkg.badge ?? ''}
                  placeholder="Misal: Paling direkomendasikan"
                  onChange={event => {
                    const next = [...active.packages]
                    next[editingPkgIdx] = {
                      ...editingPkg,
                      badge: event.target.value.trim() ? event.target.value : undefined,
                    }
                    updateCategory({ packages: next })
                  }}
                />
              </div>
              <div className="np-admin-field">
                <label htmlFor="drawer-pkg-action">Label tombol CTA *</label>
                <input
                  id="drawer-pkg-action"
                  className="np-admin-input"
                  value={editingPkg.action}
                  aria-invalid={Boolean(pkgFieldError('action'))}
                  aria-describedby={pkgFieldError('action') ? 'drawer-pkg-action-error' : undefined}
                  onChange={event => {
                    const next = [...active.packages]
                    next[editingPkgIdx] = { ...editingPkg, action: event.target.value }
                    updateCategory({ packages: next })
                  }}
                  onBlur={() => setPkgTouched(prev => ({ ...prev, action: true }))}
                />
                {pkgFieldError('action') && (
                  <p id="drawer-pkg-action-error" className="np-admin-field-error">
                    {pkgFieldError('action')}
                  </p>
                )}
              </div>
            </div>

            <div className="np-admin-field">
              <label htmlFor="drawer-pkg-desc">Deskripsi paket *</label>
              <textarea
                id="drawer-pkg-desc"
                className="np-admin-textarea"
                value={editingPkg.description}
                aria-invalid={Boolean(pkgFieldError('description'))}
                aria-describedby={pkgFieldError('description') ? 'drawer-pkg-desc-error' : undefined}
                onChange={event => {
                  const next = [...active.packages]
                  next[editingPkgIdx] = { ...editingPkg, description: event.target.value }
                  updateCategory({ packages: next })
                }}
                onBlur={() => setPkgTouched(prev => ({ ...prev, description: true }))}
              />
              {pkgFieldError('description') && (
                <p id="drawer-pkg-desc-error" className="np-admin-field-error">
                  {pkgFieldError('description')}
                </p>
              )}
            </div>

            <div className="np-admin-field">
              <label htmlFor="drawer-pkg-features">Daftar fitur (satu baris per item) *</label>
              <textarea
                id="drawer-pkg-features"
                className="np-admin-textarea"
                style={{ minHeight: '140px' }}
                value={editingPkg.features.join('\n')}
                aria-invalid={Boolean(pkgFieldError('features'))}
                aria-describedby={pkgFieldError('features') ? 'drawer-pkg-features-error' : undefined}
                onChange={event => {
                  const next = [...active.packages]
                  next[editingPkgIdx] = {
                    ...editingPkg,
                    features: event.target.value.split('\n'),
                  }
                  updateCategory({ packages: next })
                }}
                onBlur={() => setPkgTouched(prev => ({ ...prev, features: true }))}
              />
              {pkgFieldError('features') && (
                <p id="drawer-pkg-features-error" className="np-admin-field-error">
                  {pkgFieldError('features')}
                </p>
              )}
            </div>
          </>
        )}
      </EditorDrawer>
    </section>
  )
}

type SampleTab = 'info' | 'approach' | 'gallery'

export function SamplesEditor({
  content,
  onChange,
  onPickMedia,
  onRequestDelete,
  showValidation = false,
}: CatalogEditorProps) {
  const samples = content.workSamples
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [tab, setTab] = useState<SampleTab>('info')
  const [editingPhotoIdx, setEditingPhotoIdx] = useState<number | null>(null)
  const [editingDetailIdx, setEditingDetailIdx] = useState<number | null>(null)
  const [detailSubmitted, setDetailSubmitted] = useState(false)
  const [detailTouched, setDetailTouched] = useState<Record<string, boolean>>({})
  const [photoSubmitted, setPhotoSubmitted] = useState(false)
  const [photoTouched, setPhotoTouched] = useState<Record<string, boolean>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})

  const activeIndex = samples.length > 0 ? Math.min(selectedIndex, samples.length - 1) : 0
  const active = samples[activeIndex]

  function markTouched(key: string) {
    const scoped = `${activeIndex}-${key}`
    setTouched(prev => (prev[scoped] ? prev : { ...prev, [scoped]: true }))
  }

  function showErr(key: string, invalid: boolean): boolean {
    const scoped = `${activeIndex}-${key}`
    return invalid && (showValidation || Boolean(touched[scoped]))
  }

  const sampleTabs: AdminTabOption<SampleTab>[] = [
    { id: 'info', label: 'Info & Sampul' },
    { id: 'approach', label: 'Pendekatan & Fakta', badge: active?.details.length ?? 0 },
    { id: 'gallery', label: 'Galeri Foto', badge: active?.gallery.length ?? 0 },
  ]

  function updateSample(patch: Partial<WorkSample>) {
    if (!active) return
    const next = [...samples]
    next[activeIndex] = { ...active, ...patch }
    onChange({ ...content, workSamples: next })
  }

  function openDetailDrawer(idx: number | null) {
    setEditingDetailIdx(idx)
    setDetailSubmitted(false)
    setDetailTouched({})
  }

  function openPhotoDrawer(idx: number | null) {
    setEditingPhotoIdx(idx)
    setPhotoSubmitted(false)
    setPhotoTouched({})
  }

  function addSample() {
    const slug = generateUniqueKey('contoh-baru', samples.map(item => item.slug))
    const created: WorkSample = {
      slug,
      label: 'Contoh Baru',
      title: 'Judul Contoh Karya',
      description: 'Deskripsi singkat kategori portofolio.',
      context: 'Konteks lengkap pendekatan produksi.',
      details: [
        { title: 'Konsep visual', description: 'Arah kreatif produksi.', tags: ['Moodboard', 'Production'] },
      ],
      facts: [{ label: 'Format', value: 'Foto & video' }],
      gallery: [],
      src: '/references/portrait-editorial.jpg',
      alt: 'Sampul contoh karya baru',
    }
    const next = [...samples, created]
    onChange({ ...content, workSamples: next })
    setSelectedIndex(next.length - 1)
    setTab('info')
    openPhotoDrawer(null)
    openDetailDrawer(null)
  }

  function moveSample(index: number, direction: -1 | 1) {
    const next = moveArrayItem(samples, index, direction)
    if (next === samples) return
    onChange({ ...content, workSamples: next })
    if (activeIndex === index) {
      setSelectedIndex(index + direction)
    } else if (activeIndex === index + direction) {
      setSelectedIndex(index)
    }
  }

  function moveGalleryPhoto(index: number, direction: -1 | 1) {
    if (!active) return
    const next = moveArrayItem(active.gallery, index, direction)
    if (next === active.gallery) return
    updateSample({ gallery: next })
    if (editingPhotoIdx === index) setEditingPhotoIdx(index + direction)
    else if (editingPhotoIdx === index + direction) setEditingPhotoIdx(index)
  }

  const editingPhoto = active && editingPhotoIdx !== null ? active.gallery[editingPhotoIdx] ?? null : null
  const editingDetail = active && editingDetailIdx !== null ? active.details[editingDetailIdx] ?? null : null

  const detailErrors = editingDetail ? validateSampleDetail(editingDetail) : {}
  const photoErrors = editingPhoto ? validateSampleGalleryPhoto(editingPhoto) : {}

  function validateDetailDrawer(): boolean {
    if (Object.keys(detailErrors).length > 0) {
      setDetailSubmitted(true)
      return false
    }
    setDetailSubmitted(false)
    if (active && editingDetail && editingDetailIdx !== null) {
      const cleanedTags = cleanNonEmptyLines(editingDetail.tags)
      if (cleanedTags.length !== editingDetail.tags.length) {
        const next = [...active.details]
        next[editingDetailIdx] = { ...editingDetail, tags: cleanedTags }
        updateSample({ details: next })
      }
    }
    return true
  }

  function validatePhotoDrawer(): boolean {
    if (Object.keys(photoErrors).length > 0) {
      setPhotoSubmitted(true)
      return false
    }
    setPhotoSubmitted(false)
    return true
  }

  function detailFieldError(field: string): string | undefined {
    if (!detailSubmitted && !showValidation && !detailTouched[field]) return undefined
    return detailErrors[field]
  }

  function photoFieldError(field: string): string | undefined {
    if (!photoSubmitted && !showValidation && !photoTouched[field]) return undefined
    return photoErrors[field]
  }

  const slugErrMsg = active
    ? getSlugError(
        active.slug,
        samples.map(item => item.slug),
        activeIndex,
      )
    : undefined

  return (
    <section className="np-admin-panel" aria-labelledby="samples-editor-heading">
      <div className="np-admin-panel-header">
        <div>
          <h2 id="samples-editor-heading">Contoh Foto &amp; Video</h2>
          <p>Mengatur halaman kategori portofolio `/contoh-foto-video/[slug]`, pendekatan visual, fakta, dan galeri.</p>
        </div>
        <button type="button" className="np-admin-btn-primary" onClick={addSample}>
          <PlusIcon />
          <span>Tambah Kategori Contoh</span>
        </button>
      </div>

      {samples.length === 0 ? (
        <div className="np-admin-state-box">
          <h3>Belum ada kategori contoh foto dan video</h3>
          <p>Tambahkan satu kategori contoh untuk mengisi menu Contoh Foto dan Video.</p>
          <button type="button" className="np-admin-btn-primary" onClick={addSample}>
            Tambah Kategori Pertama
          </button>
        </div>
      ) : (
        <div className="np-admin-split">
          <CatalogMasterList
            ariaLabel="Pilih kategori contoh"
            activeIndex={activeIndex}
            items={samples.map((sample, idx) => ({
              key: `sample-${idx}`,
              title: sample.label || 'Contoh tanpa nama',
              subtitle: `/contoh-foto-video/${sample.slug || '-'} · ${sample.gallery.length} foto`,
            }))}
            onSelect={idx => {
              setSelectedIndex(idx)
              openPhotoDrawer(null)
              openDetailDrawer(null)
            }}
            onMove={moveSample}
          />

          {active && (
            <div className="np-admin-detail-pane">
              <div className="np-adm-block-head">
                <AdminTabs
                  idPrefix="sample"
                  ariaLabel="Tab contoh portofolio"
                  tabs={sampleTabs}
                  activeTab={tab}
                  onChange={setTab}
                />

                <button
                  type="button"
                  className="np-admin-btn-danger"
                  onClick={() =>
                    onRequestDelete(
                      `Hapus kategori contoh "${active.label || active.slug}"?`,
                      () => {
                        const next = samples.filter((_, idx) => idx !== activeIndex)
                        onChange({ ...content, workSamples: next })
                        setSelectedIndex(Math.max(0, activeIndex - 1))
                        openPhotoDrawer(null)
                        openDetailDrawer(null)
                      },
                      'Hapus Kategori',
                    )
                  }
                >
                  <TrashIcon />
                  <span>Hapus Kategori</span>
                </button>
              </div>

              {tab === 'info' && (
                <div
                  id="sample-panel-info"
                  role="tabpanel"
                  aria-labelledby="sample-tab-info"
                  className="np-adm-tab-panel"
                >
                  <div className="np-admin-media-box">
                    <div className="np-admin-thumb">
                      {active.src ? (
                        <img src={active.src} alt={active.alt || active.title} width={296} height={222} />
                      ) : (
                        <span>Belum ada foto</span>
                      )}
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="sample-cover">Foto sampul utama *</label>
                      <input
                        id="sample-cover"
                        className="np-admin-input"
                        value={active.src}
                        aria-invalid={showErr('src', isBlank(active.src))}
                        onChange={event => updateSample({ src: event.target.value })}
                        onBlur={() => markTouched('src')}
                      />
                      {showErr('src', isBlank(active.src)) && (
                        <p className="np-admin-field-error">Foto sampul utama wajib diisi.</p>
                      )}
                      <div className="np-admin-media-actions">
                        <button
                          type="button"
                          className="np-admin-btn-secondary"
                          onClick={() =>
                            onPickMedia({
                              acceptVideo: false,
                              currentUrl: active.src,
                              onSelect: url => updateSample({ src: url }),
                            })
                          }
                        >
                          <ImageIcon />
                          <span>Pilih / Unggah Sampul</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="np-admin-grid-3">
                    <div className="np-admin-field">
                      <label htmlFor="sample-label">Nama di menu *</label>
                      <input
                        id="sample-label"
                        className="np-admin-input"
                        value={active.label}
                        aria-invalid={showErr('label', isBlank(active.label))}
                        onChange={event => updateSample({ label: event.target.value })}
                        onBlur={() => markTouched('label')}
                      />
                      {showErr('label', isBlank(active.label)) && (
                        <p className="np-admin-field-error">Nama di menu wajib diisi.</p>
                      )}
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="sample-title">Judul halaman *</label>
                      <input
                        id="sample-title"
                        className="np-admin-input"
                        value={active.title}
                        aria-invalid={showErr('title', isBlank(active.title))}
                        onChange={event => updateSample({ title: event.target.value })}
                        onBlur={() => markTouched('title')}
                      />
                      {showErr('title', isBlank(active.title)) && (
                        <p className="np-admin-field-error">Judul halaman wajib diisi.</p>
                      )}
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="sample-slug">Slug URL *</label>
                      <input
                        id="sample-slug"
                        className="np-admin-input"
                        value={active.slug}
                        aria-invalid={showErr('slug', Boolean(slugErrMsg))}
                        onChange={event => updateSample({ slug: event.target.value })}
                        onBlur={() => markTouched('slug')}
                      />
                      {showErr('slug', Boolean(slugErrMsg)) && (
                        <p className="np-admin-field-error">{slugErrMsg}</p>
                      )}
                    </div>
                  </div>

                  <div className="np-admin-grid-2">
                    <div className="np-admin-field">
                      <label htmlFor="sample-desc">Ringkasan halaman *</label>
                      <input
                        id="sample-desc"
                        className="np-admin-input"
                        value={active.description}
                        aria-invalid={showErr('description', isBlank(active.description))}
                        onChange={event => updateSample({ description: event.target.value })}
                        onBlur={() => markTouched('description')}
                      />
                      {showErr('description', isBlank(active.description)) && (
                        <p className="np-admin-field-error">Ringkasan halaman wajib diisi.</p>
                      )}
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="sample-alt">Alt teks sampul utama *</label>
                      <input
                        id="sample-alt"
                        className="np-admin-input"
                        value={active.alt}
                        aria-invalid={showErr('alt', isBlank(active.alt))}
                        onChange={event => updateSample({ alt: event.target.value })}
                        onBlur={() => markTouched('alt')}
                      />
                      {showErr('alt', isBlank(active.alt)) && (
                        <p className="np-admin-field-error">Alt teks sampul utama wajib diisi.</p>
                      )}
                    </div>
                  </div>

                  <div className="np-admin-field">
                    <label htmlFor="sample-context">Konteks pendekatan visual *</label>
                    <textarea
                      id="sample-context"
                      className="np-admin-textarea"
                      value={active.context}
                      aria-invalid={showErr('context', isBlank(active.context))}
                      onChange={event => updateSample({ context: event.target.value })}
                      onBlur={() => markTouched('context')}
                    />
                    {showErr('context', isBlank(active.context)) && (
                      <p className="np-admin-field-error">Konteks pendekatan visual wajib diisi.</p>
                    )}
                  </div>
                </div>
              )}

              {tab === 'approach' && (
                <div
                  id="sample-panel-approach"
                  role="tabpanel"
                  aria-labelledby="sample-tab-approach"
                  className="np-adm-tab-panel"
                >
                  <div className="np-adm-block-head">
                    <div>
                      <h3>Elemen Pendekatan Visual ({active.details.length})</h3>
                      <p className="np-admin-field-hint">
                        Daftar poin akordeon di bawah hero halaman portofolio.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="np-admin-btn-secondary"
                      onClick={() => {
                        const nextDetails = [
                          ...active.details,
                          { title: 'Elemen baru', description: 'Penjelasan elemen produksi.', tags: ['Studio'] },
                        ]
                        updateSample({ details: nextDetails })
                        openDetailDrawer(nextDetails.length - 1)
                      }}
                    >
                      <PlusIcon />
                      <span>Tambah Elemen</span>
                    </button>
                  </div>

                  <div className="np-adm-table-wrap">
                    <table className="np-adm-table">
                      <thead>
                        <tr>
                          <th scope="col">No.</th>
                          <th scope="col">Judul &amp; Penjelasan</th>
                          <th scope="col">Tag</th>
                          <th scope="col" className="np-adm-col-actions">Urutan &amp; Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {active.details.map((detail, dIdx) => (
                          <tr key={`detail-${dIdx}`} className={editingDetailIdx === dIdx ? 'is-editing' : undefined}>
                            <td className="np-adm-col-num">0{dIdx + 1}</td>
                            <td>
                              <p className="np-adm-cell-title">{detail.title || 'Tanpa judul'}</p>
                              <p className="np-adm-cell-sub">{detail.description || 'Tanpa penjelasan'}</p>
                            </td>
                            <td>
                              <span className="np-adm-chip">{cleanNonEmptyLines(detail.tags).length} tag</span>
                            </td>
                            <td className="np-adm-col-actions">
                              <div className="np-adm-action-group">
                                <button
                                  type="button"
                                  className="np-adm-table-btn"
                                  disabled={dIdx === 0}
                                  aria-label={`Naikkan elemen ${detail.title || dIdx + 1}`}
                                  onClick={() => {
                                    updateSample({ details: moveArrayItem(active.details, dIdx, -1) })
                                    if (editingDetailIdx === dIdx) setEditingDetailIdx(dIdx - 1)
                                    else if (editingDetailIdx === dIdx - 1) setEditingDetailIdx(dIdx)
                                  }}
                                >
                                  <ArrowUpIcon />
                                </button>
                                <button
                                  type="button"
                                  className="np-adm-table-btn"
                                  disabled={dIdx === active.details.length - 1}
                                  aria-label={`Turunkan elemen ${detail.title || dIdx + 1}`}
                                  onClick={() => {
                                    updateSample({ details: moveArrayItem(active.details, dIdx, 1) })
                                    if (editingDetailIdx === dIdx) setEditingDetailIdx(dIdx + 1)
                                    else if (editingDetailIdx === dIdx + 1) setEditingDetailIdx(dIdx)
                                  }}
                                >
                                  <ArrowDownIcon />
                                </button>
                                <button
                                  type="button"
                                  className="np-adm-table-btn is-edit"
                                  aria-label={`Edit elemen ${detail.title || dIdx + 1}`}
                                  onClick={() => openDetailDrawer(dIdx)}
                                >
                                  <EditIcon />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  className="np-adm-table-btn is-danger"
                                  aria-label={`Hapus elemen ${detail.title || dIdx + 1}`}
                                  onClick={() =>
                                    onRequestDelete(
                                      `Hapus elemen pendekatan "${detail.title.trim() || `0${dIdx + 1}`}"?`,
                                      () => {
                                        if (editingDetailIdx === dIdx) openDetailDrawer(null)
                                        else if (editingDetailIdx !== null && editingDetailIdx > dIdx) {
                                          setEditingDetailIdx(editingDetailIdx - 1)
                                        }
                                        updateSample({
                                          details: active.details.filter((_, idx) => idx !== dIdx),
                                        })
                                      },
                                      'Hapus Elemen',
                                    )
                                  }
                                >
                                  <TrashIcon />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <FactsListEditor
                    idPrefix="sample"
                    title="Fakta Produksi"
                    facts={active.facts}
                    onChange={facts => updateSample({ facts })}
                    onRequestDelete={onRequestDelete}
                    showValidation={showValidation}
                  />
                </div>
              )}

              {tab === 'gallery' && (
                <div
                  id="sample-panel-gallery"
                  role="tabpanel"
                  aria-labelledby="sample-tab-gallery"
                  className="np-adm-tab-panel"
                >
                  <div className="np-adm-block-head">
                    <h3>Galeri Foto ({active.gallery.length})</h3>
                    <button
                      type="button"
                      className="np-admin-btn-secondary"
                      onClick={() => {
                        const nextGallery = [
                          ...active.gallery,
                          {
                            src: '/references/portrait-editorial.jpg',
                            alt: 'Foto contoh produksi',
                            caption: 'Keterangan foto baru',
                          },
                        ]
                        updateSample({ gallery: nextGallery })
                        openPhotoDrawer(nextGallery.length - 1)
                      }}
                    >
                      <PlusIcon />
                      <span>Tambah Foto Galeri</span>
                    </button>
                  </div>

                  {active.gallery.length === 0 ? (
                    <div className="np-admin-state-box">
                      <h3>Belum ada foto di galeri ini</h3>
                      <p>Tambahkan foto untuk ditampilkan pada halaman {active.label}.</p>
                      <button
                        type="button"
                        className="np-admin-btn-primary"
                        onClick={() => {
                          updateSample({
                            gallery: [
                              {
                                src: '/references/portrait-editorial.jpg',
                                alt: 'Foto contoh produksi',
                                caption: 'Keterangan foto pertama',
                              },
                            ],
                          })
                          openPhotoDrawer(0)
                        }}
                      >
                        Tambah Foto Pertama
                      </button>
                    </div>
                  ) : (
                    <div className="np-adm-table-wrap">
                      <table className="np-adm-table">
                        <thead>
                          <tr>
                            <th scope="col">No.</th>
                            <th scope="col">Foto &amp; Caption</th>
                            <th scope="col" className="np-adm-col-actions">Urutan &amp; Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {active.gallery.map((photo, gIdx) => (
                            <tr key={`gal-${gIdx}`} className={editingPhotoIdx === gIdx ? 'is-editing' : undefined}>
                              <td className="np-adm-col-num">0{gIdx + 1}</td>
                              <td>
                                <div className="np-adm-media-cell">
                                  <div className="np-adm-row-thumb">
                                    {photo.src ? (
                                      <img src={photo.src} alt={photo.alt || photo.caption} width={136} height={96} />
                                    ) : (
                                      <span>Kosong</span>
                                    )}
                                  </div>
                                  <div className="np-adm-cell-copy">
                                    <p className="np-adm-cell-title">{photo.caption || 'Tanpa caption'}</p>
                                    <p className="np-adm-cell-sub">{photo.alt || 'Tanpa alt teks'}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="np-adm-col-actions">
                                <div className="np-adm-action-group">
                                  <button
                                    type="button"
                                    className="np-adm-table-btn"
                                    disabled={gIdx === 0}
                                    aria-label={`Naikkan foto ${gIdx + 1}`}
                                    onClick={() => moveGalleryPhoto(gIdx, -1)}
                                  >
                                    <ArrowUpIcon />
                                  </button>
                                  <button
                                    type="button"
                                    className="np-adm-table-btn"
                                    disabled={gIdx === active.gallery.length - 1}
                                    aria-label={`Turunkan foto ${gIdx + 1}`}
                                    onClick={() => moveGalleryPhoto(gIdx, 1)}
                                  >
                                    <ArrowDownIcon />
                                  </button>
                                  <button
                                    type="button"
                                    className="np-adm-table-btn is-edit"
                                    aria-label={`Edit foto ${photo.caption || gIdx + 1}`}
                                    onClick={() => openPhotoDrawer(gIdx)}
                                  >
                                    <EditIcon />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    className="np-adm-table-btn is-danger"
                                    aria-label={`Hapus foto ${gIdx + 1}`}
                                    onClick={() =>
                                      onRequestDelete(
                                        `Hapus foto "${photo.caption.trim() || `0${gIdx + 1}`}" dari galeri?`,
                                        () => {
                                          if (editingPhotoIdx === gIdx) openPhotoDrawer(null)
                                          else if (editingPhotoIdx !== null && editingPhotoIdx > gIdx) {
                                            setEditingPhotoIdx(editingPhotoIdx - 1)
                                          }
                                          updateSample({
                                            gallery: active.gallery.filter((_, idx) => idx !== gIdx),
                                          })
                                        },
                                        'Hapus Foto',
                                      )
                                    }
                                  >
                                    <TrashIcon />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <EditorDrawer
        isOpen={editingDetail !== null}
        codeLabel={editingDetailIdx !== null ? `PENDEKATAN · 0${editingDetailIdx + 1}` : ''}
        title={editingDetail?.title || 'Sunting Elemen Pendekatan'}
        onClose={() => openDetailDrawer(null)}
        onValidate={validateDetailDrawer}
        validationMessage={detailSubmitted ? firstFieldErrorMessage(detailErrors) : null}
        hasPrev={editingDetailIdx !== null && editingDetailIdx > 0}
        hasNext={active !== undefined && editingDetailIdx !== null && editingDetailIdx < active.details.length - 1}
        onPrev={() => editingDetailIdx !== null && openDetailDrawer(Math.max(0, editingDetailIdx - 1))}
        onNext={() =>
          active && editingDetailIdx !== null && openDetailDrawer(Math.min(active.details.length - 1, editingDetailIdx + 1))
        }
      >
        {editingDetail && editingDetailIdx !== null && active && (
          <>
            <div className="np-admin-field">
              <label htmlFor="drawer-detail-title">Judul elemen *</label>
              <input
                id="drawer-detail-title"
                className="np-admin-input"
                value={editingDetail.title}
                aria-invalid={Boolean(detailFieldError('title'))}
                aria-describedby={detailFieldError('title') ? 'drawer-detail-title-error' : undefined}
                onChange={event => {
                  const next = [...active.details]
                  next[editingDetailIdx] = { ...editingDetail, title: event.target.value }
                  updateSample({ details: next })
                }}
                onBlur={() => setDetailTouched(prev => ({ ...prev, title: true }))}
              />
              {detailFieldError('title') && (
                <p id="drawer-detail-title-error" className="np-admin-field-error">
                  {detailFieldError('title')}
                </p>
              )}
            </div>

            <div className="np-admin-field">
              <label htmlFor="drawer-detail-desc">Penjelasan elemen *</label>
              <textarea
                id="drawer-detail-desc"
                className="np-admin-textarea"
                value={editingDetail.description}
                aria-invalid={Boolean(detailFieldError('description'))}
                aria-describedby={detailFieldError('description') ? 'drawer-detail-desc-error' : undefined}
                onChange={event => {
                  const next = [...active.details]
                  next[editingDetailIdx] = { ...editingDetail, description: event.target.value }
                  updateSample({ details: next })
                }}
                onBlur={() => setDetailTouched(prev => ({ ...prev, description: true }))}
              />
              {detailFieldError('description') && (
                <p id="drawer-detail-desc-error" className="np-admin-field-error">
                  {detailFieldError('description')}
                </p>
              )}
            </div>

            <div className="np-admin-field">
              <label htmlFor="drawer-detail-tags">Tag (pisahkan per baris) *</label>
              <textarea
                id="drawer-detail-tags"
                className="np-admin-textarea"
                value={editingDetail.tags.join('\n')}
                aria-invalid={Boolean(detailFieldError('tags'))}
                aria-describedby={detailFieldError('tags') ? 'drawer-detail-tags-error' : undefined}
                onChange={event => {
                  const next = [...active.details]
                  next[editingDetailIdx] = {
                    ...editingDetail,
                    tags: event.target.value.split('\n'),
                  }
                  updateSample({ details: next })
                }}
                onBlur={() => setDetailTouched(prev => ({ ...prev, tags: true }))}
              />
              {detailFieldError('tags') && (
                <p id="drawer-detail-tags-error" className="np-admin-field-error">
                  {detailFieldError('tags')}
                </p>
              )}
            </div>
          </>
        )}
      </EditorDrawer>

      <EditorDrawer
        isOpen={editingPhoto !== null}
        codeLabel={editingPhotoIdx !== null ? `GALERI FOTO · 0${editingPhotoIdx + 1}` : ''}
        title={editingPhoto?.caption || 'Sunting Foto Galeri'}
        onClose={() => openPhotoDrawer(null)}
        onValidate={validatePhotoDrawer}
        validationMessage={photoSubmitted ? firstFieldErrorMessage(photoErrors) : null}
        hasPrev={editingPhotoIdx !== null && editingPhotoIdx > 0}
        hasNext={active !== undefined && editingPhotoIdx !== null && editingPhotoIdx < active.gallery.length - 1}
        onPrev={() => editingPhotoIdx !== null && openPhotoDrawer(Math.max(0, editingPhotoIdx - 1))}
        onNext={() =>
          active && editingPhotoIdx !== null && openPhotoDrawer(Math.min(active.gallery.length - 1, editingPhotoIdx + 1))
        }
      >
        {editingPhoto && editingPhotoIdx !== null && active && (
          <>
            <div className="np-adm-live-preview" aria-label="Pratinjau foto galeri">
              <div className="np-adm-live-preview-media">
                {editingPhoto.src ? (
                  <img src={editingPhoto.src} alt={editingPhoto.alt || editingPhoto.caption} width={256} height={192} />
                ) : (
                  <span className="np-adm-media-empty">Belum ada foto</span>
                )}
              </div>
              <div className="np-adm-live-preview-meta">
                <span>{active.label} · GALERI 0{editingPhotoIdx + 1}</span>
                <strong>{editingPhoto.caption || 'Caption foto'}</strong>
                <p>{editingPhoto.alt || 'Alt teks belum diisi.'}</p>
              </div>
            </div>

            <div className="np-admin-field">
              <label htmlFor="drawer-gal-src">URL / path foto *</label>
              <input
                id="drawer-gal-src"
                className="np-admin-input"
                value={editingPhoto.src}
                aria-invalid={Boolean(photoFieldError('src'))}
                aria-describedby={photoFieldError('src') ? 'drawer-gal-src-error' : undefined}
                onChange={event => {
                  const next = [...active.gallery]
                  next[editingPhotoIdx] = { ...editingPhoto, src: event.target.value }
                  updateSample({ gallery: next })
                }}
                onBlur={() => setPhotoTouched(prev => ({ ...prev, src: true }))}
              />
              {photoFieldError('src') && (
                <p id="drawer-gal-src-error" className="np-admin-field-error">
                  {photoFieldError('src')}
                </p>
              )}
              <div className="np-admin-media-actions">
                <button
                  type="button"
                  className="np-admin-btn-secondary"
                  onClick={() =>
                    onPickMedia({
                      acceptVideo: false,
                      currentUrl: editingPhoto.src,
                      onSelect: url => {
                        const next = [...active.gallery]
                        next[editingPhotoIdx] = { ...editingPhoto, src: url }
                        updateSample({ gallery: next })
                      },
                    })
                  }
                >
                  <ImageIcon />
                  <span>Pilih / Unggah Foto</span>
                </button>
              </div>
            </div>

            <div className="np-admin-field">
              <label htmlFor="drawer-gal-caption">Caption foto *</label>
              <input
                id="drawer-gal-caption"
                className="np-admin-input"
                value={editingPhoto.caption}
                aria-invalid={Boolean(photoFieldError('caption'))}
                aria-describedby={photoFieldError('caption') ? 'drawer-gal-caption-error' : undefined}
                onChange={event => {
                  const next = [...active.gallery]
                  next[editingPhotoIdx] = { ...editingPhoto, caption: event.target.value }
                  updateSample({ gallery: next })
                }}
                onBlur={() => setPhotoTouched(prev => ({ ...prev, caption: true }))}
              />
              {photoFieldError('caption') && (
                <p id="drawer-gal-caption-error" className="np-admin-field-error">
                  {photoFieldError('caption')}
                </p>
              )}
            </div>

            <div className="np-admin-field">
              <label htmlFor="drawer-gal-alt">Alt teks foto *</label>
              <textarea
                id="drawer-gal-alt"
                className="np-admin-textarea"
                value={editingPhoto.alt}
                aria-invalid={Boolean(photoFieldError('alt'))}
                aria-describedby={photoFieldError('alt') ? 'drawer-gal-alt-error' : undefined}
                onChange={event => {
                  const next = [...active.gallery]
                  next[editingPhotoIdx] = { ...editingPhoto, alt: event.target.value }
                  updateSample({ gallery: next })
                }}
                onBlur={() => setPhotoTouched(prev => ({ ...prev, alt: true }))}
              />
              {photoFieldError('alt') && (
                <p id="drawer-gal-alt-error" className="np-admin-field-error">
                  {photoFieldError('alt')}
                </p>
              )}
            </div>
          </>
        )}
      </EditorDrawer>
    </section>
  )
}
