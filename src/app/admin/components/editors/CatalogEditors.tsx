'use client'

import { useState } from 'react'
import type { CmsContent } from '../../../../lib/cms-types'
import type { ProductionService } from '../../../layanan/services'
import type { PriceCategory } from '../../../harga/packages'
import type { WorkSample } from '../../../contoh-foto-video/samples'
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
  onSelect: (url: string) => void
}

type CatalogEditorProps = {
  content: CmsContent
  onChange: (next: CmsContent) => void
  onPickMedia: (req: MediaRequest) => void
  onRequestDelete: (label: string, onConfirm: () => void) => void
}

export function ServicesEditor({ content, onChange, onPickMedia, onRequestDelete }: CatalogEditorProps) {
  const services = content.services
  const [selectedSlug, setSelectedSlug] = useState<string>(services[0]?.slug ?? '')
  const [tab, setTab] = useState<'info' | 'workflow'>('info')
  const [editingStepIdx, setEditingStepIdx] = useState<number | null>(null)

  const activeIndex = Math.max(
    0,
    services.findIndex(item => item.slug === selectedSlug),
  )
  const active = services[activeIndex]

  function updateService(patch: Partial<ProductionService>) {
    if (!active) return
    const next = [...services]
    next[activeIndex] = { ...active, ...patch }
    onChange({ ...content, services: next })
  }

  function addService() {
    const slug = `layanan-baru-${Date.now().toString().slice(-4)}`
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
    onChange({ ...content, services: [...services, created] })
    setSelectedSlug(slug)
    setTab('info')
  }

  function moveTimelineStep(index: number, direction: -1 | 1) {
    if (!active) return
    const target = index + direction
    if (target < 0 || target >= active.timeline.length) return
    const next = [...active.timeline]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    updateService({ timeline: next })
    if (editingStepIdx === index) setEditingStepIdx(target)
  }

  const editingStep = active && editingStepIdx !== null ? active.timeline[editingStepIdx] ?? null : null

  return (
    <section className="np-admin-panel" aria-labelledby="services-editor-heading">
      <div className="np-admin-panel-header">
        <div>
          <h2 id="services-editor-heading">Layanan Produksi</h2>
          <p>Mengatur daftar kartu layanan di beranda sekaligus isi halaman detail `/layanan/[slug]`.</p>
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
          <div className="np-admin-master-list" role="listbox" aria-label="Pilih layanan untuk diedit">
            {services.map((service, idx) => {
              const isSelected = idx === activeIndex
              return (
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  key={`${service.slug}-${idx}`}
                  className={`np-admin-master-item${isSelected ? ' is-selected' : ''}`}
                  onClick={() => {
                    setSelectedSlug(service.slug)
                    setEditingStepIdx(null)
                  }}
                >
                  <div>
                    <strong>
                      {String(idx + 1).padStart(2, '0')} · {service.name}
                    </strong>
                    <span>
                      /layanan/{service.slug} · {service.timeline.length} tahap
                    </span>
                  </div>
                </button>
              )
            })}
          </div>

          {active && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
              <div className="np-adm-block-head">
                <div className="np-adm-tabs" role="tablist" aria-label="Tab detail layanan">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'info'}
                    className={`np-adm-tab${tab === 'info' ? ' is-active' : ''}`}
                    onClick={() => setTab('info')}
                  >
                    Info &amp; Foto Utama
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'workflow'}
                    className={`np-adm-tab${tab === 'workflow' ? ' is-active' : ''}`}
                    onClick={() => setTab('workflow')}
                  >
                    Cakupan &amp; Timeline ({active.timeline.length})
                  </button>
                </div>

                <button
                  type="button"
                  className="np-admin-btn-danger"
                  onClick={() =>
                    onRequestDelete(`Hapus layanan "${active.name}"?`, () => {
                      const next = services.filter((_, idx) => idx !== activeIndex)
                      onChange({ ...content, services: next })
                      setSelectedSlug(next[0]?.slug ?? '')
                      setEditingStepIdx(null)
                    })
                  }
                >
                  <TrashIcon />
                  <span>Hapus Layanan</span>
                </button>
              </div>

              {tab === 'info' && (
                <>
                  <div className="np-admin-media-box">
                    <div className="np-admin-thumb">
                      {active.image ? (
                        <img src={active.image} alt={active.imageAlt || active.name} width={296} height={222} />
                      ) : (
                        <span>Belum ada foto</span>
                      )}
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="svc-image">Foto utama layanan</label>
                      <input
                        id="svc-image"
                        className="np-admin-input"
                        value={active.image}
                        onChange={event => updateService({ image: event.target.value })}
                      />
                      <div className="np-admin-media-actions">
                        <button
                          type="button"
                          className="np-admin-btn-secondary"
                          onClick={() =>
                            onPickMedia({
                              acceptVideo: false,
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
                      <label htmlFor="svc-name">Nama layanan</label>
                      <input
                        id="svc-name"
                        className="np-admin-input"
                        value={active.name}
                        onChange={event => updateService({ name: event.target.value })}
                      />
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="svc-slug">Slug URL</label>
                      <input
                        id="svc-slug"
                        className="np-admin-input"
                        value={active.slug}
                        onChange={event => {
                          const nextSlug = event.target.value
                          updateService({ slug: nextSlug })
                          setSelectedSlug(nextSlug)
                        }}
                      />
                    </div>
                  </div>

                  <div className="np-admin-grid-2">
                    <div className="np-admin-field">
                      <label htmlFor="svc-eyebrow">Label eyebrow</label>
                      <input
                        id="svc-eyebrow"
                        className="np-admin-input"
                        value={active.eyebrow}
                        onChange={event => updateService({ eyebrow: event.target.value })}
                      />
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="svc-detail-title">Judul halaman detail</label>
                      <input
                        id="svc-detail-title"
                        className="np-admin-input"
                        value={active.detailTitle}
                        onChange={event => updateService({ detailTitle: event.target.value })}
                      />
                    </div>
                  </div>

                  <div className="np-admin-field">
                    <label htmlFor="svc-summary">Ringkasan kartu di beranda</label>
                    <input
                      id="svc-summary"
                      className="np-admin-input"
                      value={active.summary}
                      onChange={event => updateService({ summary: event.target.value })}
                    />
                  </div>

                  <div className="np-admin-field">
                    <label htmlFor="svc-description">Deskripsi lengkap layanan</label>
                    <textarea
                      id="svc-description"
                      className="np-admin-textarea"
                      value={active.description}
                      onChange={event => updateService({ description: event.target.value })}
                    />
                  </div>

                  <div className="np-admin-grid-2">
                    <div className="np-admin-field">
                      <label htmlFor="svc-cta">Judul ajakan konsultasi</label>
                      <input
                        id="svc-cta"
                        className="np-admin-input"
                        value={active.ctaTitle}
                        onChange={event => updateService({ ctaTitle: event.target.value })}
                      />
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="svc-alt">Alt teks foto layanan</label>
                      <input
                        id="svc-alt"
                        className="np-admin-input"
                        value={active.imageAlt}
                        onChange={event => updateService({ imageAlt: event.target.value })}
                      />
                    </div>
                  </div>
                </>
              )}

              {tab === 'workflow' && (
                <>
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

                  <div className="np-adm-table-wrap">
                    <table className="np-adm-table">
                      <thead>
                        <tr>
                          <th scope="col">No.</th>
                          <th scope="col">Poin Cakupan</th>
                          <th scope="col" className="np-adm-col-actions">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {active.scope.map((scopeItem, sIdx) => (
                          <tr key={`scope-${sIdx}`}>
                            <td className="np-adm-col-num">0{sIdx + 1}</td>
                            <td>
                              <label htmlFor={`svc-scope-${sIdx}`} className="sr-only">
                                Cakupan {sIdx + 1}
                              </label>
                              <input
                                id={`svc-scope-${sIdx}`}
                                className="np-admin-input"
                                value={scopeItem}
                                onChange={event => {
                                  const nextScope = [...active.scope]
                                  nextScope[sIdx] = event.target.value
                                  updateService({ scope: nextScope })
                                }}
                              />
                            </td>
                            <td className="np-adm-col-actions">
                              <button
                                type="button"
                                className="np-adm-table-btn is-danger"
                                aria-label={`Hapus cakupan ${sIdx + 1}`}
                                onClick={() =>
                                  updateService({ scope: active.scope.filter((_, i) => i !== sIdx) })
                                }
                              >
                                <TrashIcon />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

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
                          setEditingStepIdx(nextTimeline.length - 1)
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
                                <p className="np-adm-cell-title">{step.title}</p>
                                <p className="np-adm-cell-sub">{step.description}</p>
                              </td>
                              <td className="np-adm-col-actions">
                                <div className="np-adm-action-group">
                                  <button
                                    type="button"
                                    className="np-adm-table-btn"
                                    disabled={tIdx === 0}
                                    aria-label={`Naikkan tahap ${step.title}`}
                                    onClick={() => moveTimelineStep(tIdx, -1)}
                                  >
                                    <ArrowUpIcon />
                                  </button>
                                  <button
                                    type="button"
                                    className="np-adm-table-btn"
                                    disabled={tIdx === active.timeline.length - 1}
                                    aria-label={`Turunkan tahap ${step.title}`}
                                    onClick={() => moveTimelineStep(tIdx, 1)}
                                  >
                                    <ArrowDownIcon />
                                  </button>
                                  <button
                                    type="button"
                                    className="np-adm-table-btn is-edit"
                                    onClick={() => setEditingStepIdx(tIdx)}
                                  >
                                    <EditIcon />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    className="np-adm-table-btn is-danger"
                                    aria-label={`Hapus tahap ${step.title}`}
                                    onClick={() => {
                                      if (editingStepIdx === tIdx) setEditingStepIdx(null)
                                      updateService({
                                        timeline: active.timeline.filter((_, i) => i !== tIdx),
                                      })
                                    }}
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
                </>
              )}
            </div>
          )}
        </div>
      )}

      <EditorDrawer
        isOpen={editingStep !== null}
        codeLabel={editingStepIdx !== null ? `TIMELINE · TAHAP 0${editingStepIdx + 1}` : ''}
        title={editingStep?.title || 'Sunting Tahap'}
        onClose={() => setEditingStepIdx(null)}
        hasPrev={editingStepIdx !== null && editingStepIdx > 0}
        hasNext={active !== undefined && editingStepIdx !== null && editingStepIdx < active.timeline.length - 1}
        onPrev={() => editingStepIdx !== null && setEditingStepIdx(Math.max(0, editingStepIdx - 1))}
        onNext={() =>
          active && editingStepIdx !== null && setEditingStepIdx(Math.min(active.timeline.length - 1, editingStepIdx + 1))
        }
      >
        {editingStep && editingStepIdx !== null && active && (
          <>
            <div className="np-admin-field">
              <label htmlFor="drawer-step-title">Judul tahap</label>
              <input
                id="drawer-step-title"
                className="np-admin-input"
                value={editingStep.title}
                onChange={event => {
                  const nextTimeline = [...active.timeline]
                  nextTimeline[editingStepIdx] = { ...editingStep, title: event.target.value }
                  updateService({ timeline: nextTimeline })
                }}
              />
            </div>
            <div className="np-admin-field">
              <label htmlFor="drawer-step-desc">Deskripsi tahap</label>
              <textarea
                id="drawer-step-desc"
                className="np-admin-textarea"
                value={editingStep.description}
                onChange={event => {
                  const nextTimeline = [...active.timeline]
                  nextTimeline[editingStepIdx] = { ...editingStep, description: event.target.value }
                  updateService({ timeline: nextTimeline })
                }}
              />
            </div>
          </>
        )}
      </EditorDrawer>
    </section>
  )
}

export function PricingEditor({ content, onChange, onPickMedia, onRequestDelete }: CatalogEditorProps) {
  const categories = content.priceCategories
  const [selectedSlug, setSelectedSlug] = useState<string>(categories[0]?.slug ?? '')
  const [tab, setTab] = useState<'info' | 'factors' | 'packages'>('info')
  const [editingFactorIdx, setEditingFactorIdx] = useState<number | null>(null)
  const [editingPkgIdx, setEditingPkgIdx] = useState<number | null>(null)

  const activeIndex = Math.max(
    0,
    categories.findIndex(item => item.slug === selectedSlug),
  )
  const active = categories[activeIndex]

  function updateCategory(patch: Partial<PriceCategory>) {
    if (!active) return
    const next = [...categories]
    next[activeIndex] = { ...active, ...patch }
    onChange({ ...content, priceCategories: next })
  }

  function addCategory() {
    const slug = `kategori-harga-${Date.now().toString().slice(-4)}`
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
    onChange({ ...content, priceCategories: [...categories, created] })
    setSelectedSlug(slug)
    setTab('info')
  }

  const editingFactor = active && editingFactorIdx !== null ? active.factors[editingFactorIdx] ?? null : null
  const editingPkg = active && editingPkgIdx !== null ? active.packages[editingPkgIdx] ?? null : null

  return (
    <section className="np-admin-panel" aria-labelledby="pricing-editor-heading">
      <div className="np-admin-panel-header">
        <div>
          <h2 id="pricing-editor-heading">Daftar Harga &amp; Paket Produksi</h2>
          <p>Mengatur faktor estimasi biaya dan tier paket pada halaman `/harga/[slug]`.</p>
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
          <div className="np-admin-master-list" role="listbox" aria-label="Pilih kategori harga">
            {categories.map((cat, idx) => {
              const isSelected = idx === activeIndex
              return (
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  key={`${cat.slug}-${idx}`}
                  className={`np-admin-master-item${isSelected ? ' is-selected' : ''}`}
                  onClick={() => {
                    setSelectedSlug(cat.slug)
                    setEditingFactorIdx(null)
                    setEditingPkgIdx(null)
                  }}
                >
                  <div>
                    <strong>
                      {String(idx + 1).padStart(2, '0')} · {cat.name}
                    </strong>
                    <span>
                      /harga/{cat.slug} · {cat.packages.length} paket
                    </span>
                  </div>
                </button>
              )
            })}
          </div>

          {active && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
              <div className="np-adm-block-head">
                <div className="np-adm-tabs" role="tablist" aria-label="Tab detail harga">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'info'}
                    className={`np-adm-tab${tab === 'info' ? ' is-active' : ''}`}
                    onClick={() => setTab('info')}
                  >
                    Info Kategori
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'factors'}
                    className={`np-adm-tab${tab === 'factors' ? ' is-active' : ''}`}
                    onClick={() => setTab('factors')}
                  >
                    Faktor Biaya ({active.factors.length})
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'packages'}
                    className={`np-adm-tab${tab === 'packages' ? ' is-active' : ''}`}
                    onClick={() => setTab('packages')}
                  >
                    Paket Tier ({active.packages.length})
                  </button>
                </div>

                <button
                  type="button"
                  className="np-admin-btn-danger"
                  onClick={() =>
                    onRequestDelete(`Hapus kategori harga "${active.name}"?`, () => {
                      const next = categories.filter((_, idx) => idx !== activeIndex)
                      onChange({ ...content, priceCategories: next })
                      setSelectedSlug(next[0]?.slug ?? '')
                      setEditingFactorIdx(null)
                      setEditingPkgIdx(null)
                    })
                  }
                >
                  <TrashIcon />
                  <span>Hapus Kategori</span>
                </button>
              </div>

              {tab === 'info' && (
                <>
                  <div className="np-admin-media-box">
                    <div className="np-admin-thumb">
                      <img src={active.image} alt={active.imageAlt || active.name} width={296} height={222} />
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="price-img">Gambar kategori harga</label>
                      <input
                        id="price-img"
                        className="np-admin-input"
                        value={active.image}
                        onChange={event => updateCategory({ image: event.target.value })}
                      />
                      <div className="np-admin-media-actions">
                        <button
                          type="button"
                          className="np-admin-btn-secondary"
                          onClick={() =>
                            onPickMedia({
                              acceptVideo: false,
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
                      <label htmlFor="price-name">Nama kategori</label>
                      <input
                        id="price-name"
                        className="np-admin-input"
                        value={active.name}
                        onChange={event => updateCategory({ name: event.target.value })}
                      />
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="price-slug">Slug URL</label>
                      <input
                        id="price-slug"
                        className="np-admin-input"
                        value={active.slug}
                        onChange={event => {
                          updateCategory({ slug: event.target.value })
                          setSelectedSlug(event.target.value)
                        }}
                      />
                    </div>
                  </div>

                  <div className="np-admin-grid-2">
                    <div className="np-admin-field">
                      <label htmlFor="price-eyebrow">Label eyebrow</label>
                      <input
                        id="price-eyebrow"
                        className="np-admin-input"
                        value={active.eyebrow}
                        onChange={event => updateCategory({ eyebrow: event.target.value })}
                      />
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="price-img-alt">Alt teks gambar</label>
                      <input
                        id="price-img-alt"
                        className="np-admin-input"
                        value={active.imageAlt}
                        onChange={event => updateCategory({ imageAlt: event.target.value })}
                      />
                    </div>
                  </div>

                  <div className="np-admin-field">
                    <label htmlFor="price-summary">Ringkasan</label>
                    <input
                      id="price-summary"
                      className="np-admin-input"
                      value={active.summary}
                      onChange={event => updateCategory({ summary: event.target.value })}
                    />
                  </div>

                  <div className="np-admin-field">
                    <label htmlFor="price-desc">Deskripsi penawaran</label>
                    <textarea
                      id="price-desc"
                      className="np-admin-textarea"
                      value={active.description}
                      onChange={event => updateCategory({ description: event.target.value })}
                    />
                  </div>
                </>
              )}

              {tab === 'factors' && (
                <>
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
                        setEditingFactorIdx(nextFactors.length - 1)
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
                          <th scope="col" className="np-adm-col-actions">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {active.factors.map((factor, fIdx) => (
                          <tr key={`factor-${fIdx}`} className={editingFactorIdx === fIdx ? 'is-editing' : undefined}>
                            <td className="np-adm-col-num">0{fIdx + 1}</td>
                            <td>
                              <p className="np-adm-cell-title">{factor.title}</p>
                              <p className="np-adm-cell-sub">{factor.description}</p>
                            </td>
                            <td>
                              <span className="np-adm-chip">{factor.tag}</span>
                            </td>
                            <td className="np-adm-col-actions">
                              <div className="np-adm-action-group">
                                <button
                                  type="button"
                                  className="np-adm-table-btn is-edit"
                                  onClick={() => setEditingFactorIdx(fIdx)}
                                >
                                  <EditIcon />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  className="np-adm-table-btn is-danger"
                                  aria-label={`Hapus faktor ${factor.title}`}
                                  onClick={() => {
                                    if (editingFactorIdx === fIdx) setEditingFactorIdx(null)
                                    updateCategory({
                                      factors: active.factors.filter((_, idx) => idx !== fIdx),
                                    })
                                  }}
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
                </>
              )}

              {tab === 'packages' && (
                <>
                  <div className="np-adm-block-head">
                    <h3>Paket Tier ({active.packages.length})</h3>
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
                        setEditingPkgIdx(nextPkgs.length - 1)
                      }}
                    >
                      <PlusIcon />
                      <span>Tambah Paket</span>
                    </button>
                  </div>

                  <div className="np-adm-tier-strip" aria-label="Pratinjau kartu tier harga">
                    {active.packages.map((pkg, pIdx) => (
                      <div
                        className={`np-adm-tier-preview-card${pkg.badge ? ' is-featured' : ''}`}
                        key={`tier-prev-${pIdx}`}
                      >
                        <span className="np-adm-tier-num">
                          {pkg.tier}
                          {pkg.badge ? ` · ${pkg.badge}` : ''}
                        </span>
                        <h4>{pkg.name}</h4>
                        <p>{pkg.description}</p>
                      </div>
                    ))}
                  </div>

                  <div className="np-adm-table-wrap">
                    <table className="np-adm-table">
                      <thead>
                        <tr>
                          <th scope="col">Tier</th>
                          <th scope="col">Paket &amp; Ringkasan</th>
                          <th scope="col">Fitur</th>
                          <th scope="col" className="np-adm-col-actions">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {active.packages.map((pkg, pIdx) => (
                          <tr key={`pkg-${pIdx}`} className={editingPkgIdx === pIdx ? 'is-editing' : undefined}>
                            <td className="np-adm-col-num">{pkg.tier}</td>
                            <td>
                              <p className="np-adm-cell-title">
                                {pkg.name}
                                {pkg.badge ? ` (${pkg.badge})` : ''}
                              </p>
                              <p className="np-adm-cell-sub">{pkg.description}</p>
                            </td>
                            <td>
                              <span className="np-adm-chip">{pkg.features.length} item</span>
                            </td>
                            <td className="np-adm-col-actions">
                              <div className="np-adm-action-group">
                                <button
                                  type="button"
                                  className="np-adm-table-btn is-edit"
                                  onClick={() => setEditingPkgIdx(pIdx)}
                                >
                                  <EditIcon />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  className="np-adm-table-btn is-danger"
                                  aria-label={`Hapus paket ${pkg.name}`}
                                  onClick={() => {
                                    if (editingPkgIdx === pIdx) setEditingPkgIdx(null)
                                    updateCategory({
                                      packages: active.packages.filter((_, idx) => idx !== pIdx),
                                    })
                                  }}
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
                </>
              )}
            </div>
          )}
        </div>
      )}

      <EditorDrawer
        isOpen={editingFactor !== null}
        codeLabel={editingFactorIdx !== null ? `FAKTOR BIAYA · 0${editingFactorIdx + 1}` : ''}
        title={editingFactor?.title || 'Sunting Faktor Biaya'}
        onClose={() => setEditingFactorIdx(null)}
        hasPrev={editingFactorIdx !== null && editingFactorIdx > 0}
        hasNext={active !== undefined && editingFactorIdx !== null && editingFactorIdx < active.factors.length - 1}
        onPrev={() => editingFactorIdx !== null && setEditingFactorIdx(Math.max(0, editingFactorIdx - 1))}
        onNext={() =>
          active && editingFactorIdx !== null && setEditingFactorIdx(Math.min(active.factors.length - 1, editingFactorIdx + 1))
        }
      >
        {editingFactor && editingFactorIdx !== null && active && (
          <>
            <div className="np-admin-grid-2">
              <div className="np-admin-field">
                <label htmlFor="drawer-factor-title">Judul faktor</label>
                <input
                  id="drawer-factor-title"
                  className="np-admin-input"
                  value={editingFactor.title}
                  onChange={event => {
                    const next = [...active.factors]
                    next[editingFactorIdx] = { ...editingFactor, title: event.target.value }
                    updateCategory({ factors: next })
                  }}
                />
              </div>
              <div className="np-admin-field">
                <label htmlFor="drawer-factor-tag">Tag faktor</label>
                <input
                  id="drawer-factor-tag"
                  className="np-admin-input"
                  value={editingFactor.tag}
                  onChange={event => {
                    const next = [...active.factors]
                    next[editingFactorIdx] = { ...editingFactor, tag: event.target.value }
                    updateCategory({ factors: next })
                  }}
                />
              </div>
            </div>
            <div className="np-admin-field">
              <label htmlFor="drawer-factor-desc">Penjelasan</label>
              <textarea
                id="drawer-factor-desc"
                className="np-admin-textarea"
                value={editingFactor.description}
                onChange={event => {
                  const next = [...active.factors]
                  next[editingFactorIdx] = { ...editingFactor, description: event.target.value }
                  updateCategory({ factors: next })
                }}
              />
            </div>
          </>
        )}
      </EditorDrawer>

      <EditorDrawer
        isOpen={editingPkg !== null}
        codeLabel={editingPkg ? `PAKET · ${editingPkg.tier}` : ''}
        title={editingPkg?.name || 'Sunting Paket'}
        onClose={() => setEditingPkgIdx(null)}
        hasPrev={editingPkgIdx !== null && editingPkgIdx > 0}
        hasNext={active !== undefined && editingPkgIdx !== null && editingPkgIdx < active.packages.length - 1}
        onPrev={() => editingPkgIdx !== null && setEditingPkgIdx(Math.max(0, editingPkgIdx - 1))}
        onNext={() =>
          active && editingPkgIdx !== null && setEditingPkgIdx(Math.min(active.packages.length - 1, editingPkgIdx + 1))
        }
      >
        {editingPkg && editingPkgIdx !== null && active && (
          <>
            <div className="np-admin-grid-2">
              <div className="np-admin-field">
                <label htmlFor="drawer-pkg-tier">Label tier</label>
                <input
                  id="drawer-pkg-tier"
                  className="np-admin-input"
                  value={editingPkg.tier}
                  onChange={event => {
                    const next = [...active.packages]
                    next[editingPkgIdx] = { ...editingPkg, tier: event.target.value }
                    updateCategory({ packages: next })
                  }}
                />
              </div>
              <div className="np-admin-field">
                <label htmlFor="drawer-pkg-name">Nama paket</label>
                <input
                  id="drawer-pkg-name"
                  className="np-admin-input"
                  value={editingPkg.name}
                  onChange={event => {
                    const next = [...active.packages]
                    next[editingPkgIdx] = { ...editingPkg, name: event.target.value }
                    updateCategory({ packages: next })
                  }}
                />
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
                <label htmlFor="drawer-pkg-action">Label tombol CTA</label>
                <input
                  id="drawer-pkg-action"
                  className="np-admin-input"
                  value={editingPkg.action}
                  onChange={event => {
                    const next = [...active.packages]
                    next[editingPkgIdx] = { ...editingPkg, action: event.target.value }
                    updateCategory({ packages: next })
                  }}
                />
              </div>
            </div>

            <div className="np-admin-field">
              <label htmlFor="drawer-pkg-desc">Deskripsi paket</label>
              <textarea
                id="drawer-pkg-desc"
                className="np-admin-textarea"
                value={editingPkg.description}
                onChange={event => {
                  const next = [...active.packages]
                  next[editingPkgIdx] = { ...editingPkg, description: event.target.value }
                  updateCategory({ packages: next })
                }}
              />
            </div>

            <div className="np-admin-field">
              <label htmlFor="drawer-pkg-features">Daftar fitur (satu baris per item)</label>
              <textarea
                id="drawer-pkg-features"
                className="np-admin-textarea"
                style={{ minHeight: '140px' }}
                value={editingPkg.features.join('\n')}
                onChange={event => {
                  const next = [...active.packages]
                  next[editingPkgIdx] = {
                    ...editingPkg,
                    features: event.target.value.split('\n'),
                  }
                  updateCategory({ packages: next })
                }}
              />
            </div>
          </>
        )}
      </EditorDrawer>
    </section>
  )
}

export function SamplesEditor({ content, onChange, onPickMedia, onRequestDelete }: CatalogEditorProps) {
  const samples = content.workSamples
  const [selectedSlug, setSelectedSlug] = useState<string>(samples[0]?.slug ?? '')
  const [tab, setTab] = useState<'info' | 'gallery'>('info')
  const [editingPhotoIdx, setEditingPhotoIdx] = useState<number | null>(null)

  const activeIndex = Math.max(
    0,
    samples.findIndex(item => item.slug === selectedSlug),
  )
  const active = samples[activeIndex]

  function updateSample(patch: Partial<WorkSample>) {
    if (!active) return
    const next = [...samples]
    next[activeIndex] = { ...active, ...patch }
    onChange({ ...content, workSamples: next })
  }

  function addSample() {
    const slug = `contoh-baru-${Date.now().toString().slice(-4)}`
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
    onChange({ ...content, workSamples: [...samples, created] })
    setSelectedSlug(slug)
    setTab('info')
  }

  function moveGalleryPhoto(index: number, direction: -1 | 1) {
    if (!active) return
    const target = index + direction
    if (target < 0 || target >= active.gallery.length) return
    const next = [...active.gallery]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    updateSample({ gallery: next })
    if (editingPhotoIdx === index) setEditingPhotoIdx(target)
  }

  const editingPhoto = active && editingPhotoIdx !== null ? active.gallery[editingPhotoIdx] ?? null : null

  return (
    <section className="np-admin-panel" aria-labelledby="samples-editor-heading">
      <div className="np-admin-panel-header">
        <div>
          <h2 id="samples-editor-heading">Contoh Foto &amp; Video</h2>
          <p>Mengatur halaman kategori portofolio pada `/contoh-foto-video/[slug]` dan galeri fotonya.</p>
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
          <div className="np-admin-master-list" role="listbox" aria-label="Pilih kategori contoh">
            {samples.map((sample, idx) => {
              const isSelected = idx === activeIndex
              return (
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  key={`${sample.slug}-${idx}`}
                  className={`np-admin-master-item${isSelected ? ' is-selected' : ''}`}
                  onClick={() => {
                    setSelectedSlug(sample.slug)
                    setEditingPhotoIdx(null)
                  }}
                >
                  <div>
                    <strong>
                      {String(idx + 1).padStart(2, '0')} · {sample.label}
                    </strong>
                    <span>
                      /contoh-foto-video/{sample.slug} · {sample.gallery.length} foto
                    </span>
                  </div>
                </button>
              )
            })}
          </div>

          {active && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
              <div className="np-adm-block-head">
                <div className="np-adm-tabs" role="tablist" aria-label="Tab contoh portofolio">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'info'}
                    className={`np-adm-tab${tab === 'info' ? ' is-active' : ''}`}
                    onClick={() => setTab('info')}
                  >
                    Info &amp; Sampul
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'gallery'}
                    className={`np-adm-tab${tab === 'gallery' ? ' is-active' : ''}`}
                    onClick={() => setTab('gallery')}
                  >
                    Galeri Foto ({active.gallery.length})
                  </button>
                </div>

                <button
                  type="button"
                  className="np-admin-btn-danger"
                  onClick={() =>
                    onRequestDelete(`Hapus kategori contoh "${active.label}"?`, () => {
                      const next = samples.filter((_, idx) => idx !== activeIndex)
                      onChange({ ...content, workSamples: next })
                      setSelectedSlug(next[0]?.slug ?? '')
                      setEditingPhotoIdx(null)
                    })
                  }
                >
                  <TrashIcon />
                  <span>Hapus Kategori</span>
                </button>
              </div>

              {tab === 'info' && (
                <>
                  <div className="np-admin-media-box">
                    <div className="np-admin-thumb">
                      <img src={active.src} alt={active.alt || active.title} width={296} height={222} />
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="sample-cover">Foto sampul utama</label>
                      <input
                        id="sample-cover"
                        className="np-admin-input"
                        value={active.src}
                        onChange={event => updateSample({ src: event.target.value })}
                      />
                      <div className="np-admin-media-actions">
                        <button
                          type="button"
                          className="np-admin-btn-secondary"
                          onClick={() =>
                            onPickMedia({
                              acceptVideo: false,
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
                      <label htmlFor="sample-label">Nama di menu</label>
                      <input
                        id="sample-label"
                        className="np-admin-input"
                        value={active.label}
                        onChange={event => updateSample({ label: event.target.value })}
                      />
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="sample-title">Judul halaman</label>
                      <input
                        id="sample-title"
                        className="np-admin-input"
                        value={active.title}
                        onChange={event => updateSample({ title: event.target.value })}
                      />
                    </div>
                    <div className="np-admin-field">
                      <label htmlFor="sample-slug">Slug URL</label>
                      <input
                        id="sample-slug"
                        className="np-admin-input"
                        value={active.slug}
                        onChange={event => {
                          updateSample({ slug: event.target.value })
                          setSelectedSlug(event.target.value)
                        }}
                      />
                    </div>
                  </div>

                  <div className="np-admin-field">
                    <label htmlFor="sample-desc">Ringkasan halaman</label>
                    <input
                      id="sample-desc"
                      className="np-admin-input"
                      value={active.description}
                      onChange={event => updateSample({ description: event.target.value })}
                    />
                  </div>

                  <div className="np-admin-field">
                    <label htmlFor="sample-context">Konteks pendekatan visual</label>
                    <textarea
                      id="sample-context"
                      className="np-admin-textarea"
                      value={active.context}
                      onChange={event => updateSample({ context: event.target.value })}
                    />
                  </div>
                </>
              )}

              {tab === 'gallery' && (
                <>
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
                        setEditingPhotoIdx(nextGallery.length - 1)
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
                          setEditingPhotoIdx(0)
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
                                    <img src={photo.src} alt={photo.alt || photo.caption} width={136} height={96} />
                                  </div>
                                  <div style={{ minWidth: 0 }}>
                                    <p className="np-adm-cell-title">{photo.caption || 'Tanpa caption'}</p>
                                    <p className="np-adm-cell-sub">{photo.alt}</p>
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
                                    onClick={() => setEditingPhotoIdx(gIdx)}
                                  >
                                    <EditIcon />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    className="np-adm-table-btn is-danger"
                                    aria-label={`Hapus foto ${gIdx + 1}`}
                                    onClick={() => {
                                      if (editingPhotoIdx === gIdx) setEditingPhotoIdx(null)
                                      updateSample({
                                        gallery: active.gallery.filter((_, idx) => idx !== gIdx),
                                      })
                                    }}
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
                </>
              )}
            </div>
          )}
        </div>
      )}

      <EditorDrawer
        isOpen={editingPhoto !== null}
        codeLabel={editingPhotoIdx !== null ? `GALERI FOTO · 0${editingPhotoIdx + 1}` : ''}
        title={editingPhoto?.caption || 'Sunting Foto Galeri'}
        onClose={() => setEditingPhotoIdx(null)}
        hasPrev={editingPhotoIdx !== null && editingPhotoIdx > 0}
        hasNext={active !== undefined && editingPhotoIdx !== null && editingPhotoIdx < active.gallery.length - 1}
        onPrev={() => editingPhotoIdx !== null && setEditingPhotoIdx(Math.max(0, editingPhotoIdx - 1))}
        onNext={() =>
          active && editingPhotoIdx !== null && setEditingPhotoIdx(Math.min(active.gallery.length - 1, editingPhotoIdx + 1))
        }
      >
        {editingPhoto && editingPhotoIdx !== null && active && (
          <>
            <div className="np-adm-live-preview" aria-label="Pratinjau foto galeri">
              <div className="np-adm-live-preview-media">
                <img src={editingPhoto.src} alt={editingPhoto.alt || editingPhoto.caption} width={256} height={192} />
              </div>
              <div className="np-adm-live-preview-meta">
                <span>{active.label} · GALERI 0{editingPhotoIdx + 1}</span>
                <strong>{editingPhoto.caption || 'Caption foto'}</strong>
                <p>{editingPhoto.alt || 'Alt teks belum diisi.'}</p>
              </div>
            </div>

            <div className="np-admin-field">
              <label htmlFor="drawer-gal-src">URL / path foto</label>
              <input
                id="drawer-gal-src"
                className="np-admin-input"
                value={editingPhoto.src}
                onChange={event => {
                  const next = [...active.gallery]
                  next[editingPhotoIdx] = { ...editingPhoto, src: event.target.value }
                  updateSample({ gallery: next })
                }}
              />
              <div className="np-admin-media-actions">
                <button
                  type="button"
                  className="np-admin-btn-secondary"
                  onClick={() =>
                    onPickMedia({
                      acceptVideo: false,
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
              <label htmlFor="drawer-gal-caption">Caption foto</label>
              <input
                id="drawer-gal-caption"
                className="np-admin-input"
                value={editingPhoto.caption}
                onChange={event => {
                  const next = [...active.gallery]
                  next[editingPhotoIdx] = { ...editingPhoto, caption: event.target.value }
                  updateSample({ gallery: next })
                }}
              />
            </div>

            <div className="np-admin-field">
              <label htmlFor="drawer-gal-alt">Alt teks foto</label>
              <textarea
                id="drawer-gal-alt"
                className="np-admin-textarea"
                value={editingPhoto.alt}
                onChange={event => {
                  const next = [...active.gallery]
                  next[editingPhotoIdx] = { ...editingPhoto, alt: event.target.value }
                  updateSample({ gallery: next })
                }}
              />
            </div>
          </>
        )}
      </EditorDrawer>
    </section>
  )
}
