'use client'

import { useState } from 'react'
import type { CmsContent, SelectedWorkItem, SocialPostItem } from '../../../../lib/cms-types'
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

type WorksEditorProps = {
  content: CmsContent
  onChange: (next: CmsContent) => void
  onPickMedia: (req: MediaRequest) => void
  onRequestDelete: (label: string, onConfirm: () => void) => void
}

function renumberWorks(items: SelectedWorkItem[]): SelectedWorkItem[] {
  return items.map((item, idx) => ({
    ...item,
    num: String(idx + 1).padStart(2, '0'),
  }))
}

export function WorksEditor({ content, onChange, onPickMedia, onRequestDelete }: WorksEditorProps) {
  const [search, setSearch] = useState('')
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const works = content.works

  const indexedWorks = works.map((item, index) => ({ item, index }))
  const filtered = indexedWorks.filter(({ item }) => {
    if (!search.trim()) return true
    const needle = search.trim().toLowerCase()
    return (
      item.title.toLowerCase().includes(needle) ||
      item.type.toLowerCase().includes(needle) ||
      item.id.toLowerCase().includes(needle)
    )
  })

  const editingItem = editingIndex !== null ? works[editingIndex] ?? null : null

  function updateWork(index: number, patch: Partial<SelectedWorkItem>) {
    const next = [...works]
    next[index] = { ...next[index], ...patch }
    onChange({ ...content, works: next })
  }

  function addWork() {
    const num = String(works.length + 1).padStart(2, '0')
    const created: SelectedWorkItem = {
      id: `karya-${Date.now()}`,
      num,
      type: 'PHOTO PRODUCTION',
      title: 'Judul Karya Baru',
      src: '/references/portrait-editorial.jpg',
      alt: 'Deskripsi foto karya baru',
    }
    const next = [...works, created]
    onChange({ ...content, works: next })
    setEditingIndex(next.length - 1)
  }

  function moveWork(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= works.length) return
    const next = [...works]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    onChange({ ...content, works: renumberWorks(next) })
    if (editingIndex === index) setEditingIndex(target)
  }

  return (
    <section className="np-admin-panel" aria-labelledby="works-editor-heading">
      <div className="np-admin-panel-header">
        <div>
          <h2 id="works-editor-heading">Karya Pilihan (Selected Work)</h2>
          <p>Klik Edit pada baris mana saja untuk menyunting judul, kategori, dan foto di panel kanan.</p>
        </div>
        <button type="button" className="np-admin-btn-primary" onClick={addWork}>
          <PlusIcon />
          <span>Tambah Karya Pilihan</span>
        </button>
      </div>

      <div className="np-admin-toolbar">
        <div className="np-admin-search-wrap">
          <label htmlFor="works-search" className="sr-only">
            Cari judul atau kategori karya
          </label>
          <input
            id="works-search"
            type="search"
            className="np-admin-input"
            placeholder="Cari judul atau kategori karya..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
        </div>
        <p className="np-admin-field-hint">
          Menampilkan {filtered.length} dari {works.length} karya
        </p>
      </div>

      {works.length === 0 ? (
        <div className="np-admin-state-box">
          <h3>Belum ada karya pilihan</h3>
          <p>Tambahkan kartu karya pertama agar bagian Selected Work di beranda terisi.</p>
          <button type="button" className="np-admin-btn-primary" onClick={addWork}>
            Tambah Karya Pertama
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="np-admin-state-box">
          <h3>Tidak ada karya yang cocok</h3>
          <p>Pencarian &quot;{search.trim()}&quot; tidak menemukan item di daftar karya pilihan.</p>
          <button type="button" className="np-admin-btn-secondary" onClick={() => setSearch('')}>
            Reset Pencarian
          </button>
        </div>
      ) : (
        <div className="np-adm-table-wrap">
          <table className="np-adm-table">
            <thead>
              <tr>
                <th scope="col">No.</th>
                <th scope="col">Karya &amp; Pratinjau</th>
                <th scope="col">Kategori</th>
                <th scope="col" className="np-adm-col-actions">Urutan &amp; Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(({ item, index }) => (
                <tr key={`${item.id}-${index}`} className={editingIndex === index ? 'is-editing' : undefined}>
                  <td className="np-adm-col-num">{item.num}</td>
                  <td>
                    <div className="np-adm-media-cell">
                      <div className="np-adm-row-thumb">
                        {item.src ? (
                          <img src={item.src} alt={item.alt || item.title} width={136} height={96} />
                        ) : (
                          <span>Kosong</span>
                        )}
                      </div>
                      <div className="np-adm-cell-copy">
                        <p className="np-adm-cell-title">{item.title || 'Tanpa judul'}</p>
                        <p className="np-adm-cell-sub">{item.alt || item.src}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="np-adm-chip">{item.type || 'Umum'}</span>
                  </td>
                  <td className="np-adm-col-actions">
                    <div className="np-adm-action-group">
                      <button
                        type="button"
                        className="np-adm-table-btn"
                        disabled={index === 0}
                        aria-label={`Naikkan urutan ${item.title}`}
                        onClick={() => moveWork(index, -1)}
                      >
                        <ArrowUpIcon />
                      </button>
                      <button
                        type="button"
                        className="np-adm-table-btn"
                        disabled={index === works.length - 1}
                        aria-label={`Turunkan urutan ${item.title}`}
                        onClick={() => moveWork(index, 1)}
                      >
                        <ArrowDownIcon />
                      </button>
                      <button
                        type="button"
                        className="np-adm-table-btn is-edit"
                        aria-label={`Edit karya ${item.title}`}
                        onClick={() => setEditingIndex(index)}
                      >
                        <EditIcon />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className="np-adm-table-btn is-danger"
                        aria-label={`Hapus ${item.title}`}
                        onClick={() =>
                          onRequestDelete(`Hapus karya "${item.title}"?`, () => {
                            if (editingIndex === index) setEditingIndex(null)
                            onChange({
                              ...content,
                              works: renumberWorks(works.filter((_, idx) => idx !== index)),
                            })
                          })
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

      <EditorDrawer
        isOpen={editingItem !== null}
        codeLabel={editingItem ? `KARYA PILIHAN · ${editingItem.num}` : ''}
        title={editingItem?.title || 'Sunting Karya'}
        onClose={() => setEditingIndex(null)}
        hasPrev={editingIndex !== null && editingIndex > 0}
        hasNext={editingIndex !== null && editingIndex < works.length - 1}
        onPrev={() => editingIndex !== null && setEditingIndex(Math.max(0, editingIndex - 1))}
        onNext={() => editingIndex !== null && setEditingIndex(Math.min(works.length - 1, editingIndex + 1))}
      >
        {editingItem && editingIndex !== null && (
          <>
            <div className="np-adm-live-preview" aria-label="Pratinjau kartu di situs publik">
              <div className="np-adm-live-preview-media">
                {editingItem.src ? (
                  <img src={editingItem.src} alt={editingItem.alt || editingItem.title} width={256} height={192} />
                ) : (
                  <span className="np-adm-media-empty">Belum ada foto</span>
                )}
              </div>
              <div className="np-adm-live-preview-meta">
                <span>
                  {editingItem.num} · {editingItem.type}
                </span>
                <strong>{editingItem.title || 'Judul Karya'}</strong>
                <p>{editingItem.alt || 'Belum ada keterangan alt gambar.'}</p>
              </div>
            </div>

            <div className="np-admin-field">
              <label htmlFor="drawer-work-src">URL atau path gambar karya</label>
              <input
                id="drawer-work-src"
                className="np-admin-input"
                value={editingItem.src}
                placeholder="/references/nama-file.jpg"
                onChange={event => updateWork(editingIndex, { src: event.target.value })}
              />
              <div className="np-admin-media-actions">
                <button
                  type="button"
                  className="np-admin-btn-secondary"
                  onClick={() =>
                    onPickMedia({
                      acceptVideo: false,
                      currentUrl: editingItem.src,
                      onSelect: url => updateWork(editingIndex, { src: url }),
                    })
                  }
                >
                  <ImageIcon />
                  <span>Pilih / Unggah dari Pustaka</span>
                </button>
              </div>
            </div>

            <div className="np-admin-field">
              <label htmlFor="drawer-work-title">Judul karya</label>
              <input
                id="drawer-work-title"
                className="np-admin-input"
                value={editingItem.title}
                onChange={event => updateWork(editingIndex, { title: event.target.value })}
              />
            </div>

            <div className="np-admin-grid-2">
              <div className="np-admin-field">
                <label htmlFor="drawer-work-type">Kategori produksi</label>
                <input
                  id="drawer-work-type"
                  className="np-admin-input"
                  value={editingItem.type}
                  onChange={event => updateWork(editingIndex, { type: event.target.value })}
                />
              </div>
              <div className="np-admin-field">
                <label htmlFor="drawer-work-id">ID CSS / Anchor</label>
                <input
                  id="drawer-work-id"
                  className="np-admin-input"
                  value={editingItem.id}
                  onChange={event => updateWork(editingIndex, { id: event.target.value })}
                />
              </div>
            </div>

            <div className="np-admin-field">
              <label htmlFor="drawer-work-alt">Teks alternatif gambar (alt)</label>
              <textarea
                id="drawer-work-alt"
                className="np-admin-textarea"
                value={editingItem.alt}
                onChange={event => updateWork(editingIndex, { alt: event.target.value })}
              />
            </div>
          </>
        )}
      </EditorDrawer>
    </section>
  )
}

export function SocialEditor({ content, onChange, onPickMedia, onRequestDelete }: WorksEditorProps) {
  const [search, setSearch] = useState('')
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const posts = content.socialGallery

  const indexedPosts = posts.map((post, index) => ({ post, index }))
  const filtered = indexedPosts.filter(({ post }) => {
    if (!search.trim()) return true
    const needle = search.trim().toLowerCase()
    return (
      post.shortcode.toLowerCase().includes(needle) ||
      post.caption.toLowerCase().includes(needle) ||
      post.alt.toLowerCase().includes(needle)
    )
  })

  const editingPost = editingIndex !== null ? posts[editingIndex] ?? null : null

  function updatePost(index: number, patch: Partial<SocialPostItem>) {
    const next = [...posts]
    next[index] = { ...next[index], ...patch }
    onChange({ ...content, socialGallery: next })
  }

  function addPost() {
    const created: SocialPostItem = {
      shortcode: `NP${Date.now().toString().slice(-6)}`,
      image: '/social/DQd7UgJk8ea.webp',
      alt: 'Dokumentasi produksi North Production',
      caption: 'Keterangan postingan Instagram baru.',
    }
    const next = [created, ...posts]
    onChange({ ...content, socialGallery: next })
    setEditingIndex(0)
  }

  function movePost(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= posts.length) return
    const next = [...posts]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    onChange({ ...content, socialGallery: next })
    if (editingIndex === index) setEditingIndex(target)
  }

  return (
    <section className="np-admin-panel" aria-labelledby="social-editor-heading">
      <div className="np-admin-panel-header">
        <div>
          <h2 id="social-editor-heading">Galeri Instagram (@NORTH.PRODUCTION)</h2>
          <p>Daftar postingan foto dan video reel yang tampil pada track Instagram beranda.</p>
        </div>
        <button type="button" className="np-admin-btn-primary" onClick={addPost}>
          <PlusIcon />
          <span>Tambah Postingan</span>
        </button>
      </div>

      <div className="np-admin-toolbar">
        <div className="np-admin-search-wrap">
          <label htmlFor="social-search" className="sr-only">
            Cari shortcode atau caption Instagram
          </label>
          <input
            id="social-search"
            type="search"
            className="np-admin-input"
            placeholder="Cari shortcode atau caption..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
        </div>
        <p className="np-admin-field-hint">
          Menampilkan {filtered.length} dari {posts.length} postingan
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="np-admin-state-box">
          <h3>Belum ada postingan galeri sosial</h3>
          <p>Tambahkan foto atau video reel dari akun Instagram North Production.</p>
          <button type="button" className="np-admin-btn-primary" onClick={addPost}>
            Tambah Postingan Pertama
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="np-admin-state-box">
          <h3>Postingan tidak ditemukan</h3>
          <p>Tidak ada postingan yang sesuai dengan pencarian &quot;{search.trim()}&quot;.</p>
          <button type="button" className="np-admin-btn-secondary" onClick={() => setSearch('')}>
            Reset Pencarian
          </button>
        </div>
      ) : (
        <div className="np-adm-table-wrap">
          <table className="np-adm-table">
            <thead>
              <tr>
                <th scope="col">No.</th>
                <th scope="col">Postingan &amp; Caption</th>
                <th scope="col">Format</th>
                <th scope="col" className="np-adm-col-actions">Urutan &amp; Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(({ post, index }) => (
                <tr key={`${post.shortcode}-${index}`} className={editingIndex === index ? 'is-editing' : undefined}>
                  <td className="np-adm-col-num">{String(index + 1).padStart(2, '0')}</td>
                  <td>
                    <div className="np-adm-media-cell">
                      <div className="np-adm-row-thumb">
                        {post.image ? (
                          <img src={post.image} alt={post.alt || post.caption} width={136} height={96} />
                        ) : (
                          <span>Kosong</span>
                        )}
                      </div>
                      <div className="np-adm-cell-copy">
                        <p className="np-adm-cell-title">{post.shortcode}</p>
                        <p className="np-adm-cell-sub">{post.caption}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`np-adm-chip${post.video ? ' is-dark' : ''}`}>
                      {post.video ? 'Video Reel' : 'Foto'}
                    </span>
                  </td>
                  <td className="np-adm-col-actions">
                    <div className="np-adm-action-group">
                      <button
                        type="button"
                        className="np-adm-table-btn"
                        disabled={index === 0}
                        aria-label={`Naikkan urutan ${post.shortcode}`}
                        onClick={() => movePost(index, -1)}
                      >
                        <ArrowUpIcon />
                      </button>
                      <button
                        type="button"
                        className="np-adm-table-btn"
                        disabled={index === posts.length - 1}
                        aria-label={`Turunkan urutan ${post.shortcode}`}
                        onClick={() => movePost(index, 1)}
                      >
                        <ArrowDownIcon />
                      </button>
                      <button
                        type="button"
                        className="np-adm-table-btn is-edit"
                        aria-label={`Edit postingan ${post.shortcode}`}
                        onClick={() => setEditingIndex(index)}
                      >
                        <EditIcon />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className="np-adm-table-btn is-danger"
                        aria-label={`Hapus ${post.shortcode}`}
                        onClick={() =>
                          onRequestDelete(`Hapus postingan "${post.shortcode}" dari galeri?`, () => {
                            if (editingIndex === index) setEditingIndex(null)
                            onChange({
                              ...content,
                              socialGallery: posts.filter((_, idx) => idx !== index),
                            })
                          })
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

      <EditorDrawer
        isOpen={editingPost !== null}
        codeLabel={
          editingPost && editingIndex !== null
            ? `INSTAGRAM · #${String(editingIndex + 1).padStart(2, '0')}`
            : ''
        }
        title={editingPost?.shortcode || 'Sunting Postingan'}
        onClose={() => setEditingIndex(null)}
        hasPrev={editingIndex !== null && editingIndex > 0}
        hasNext={editingIndex !== null && editingIndex < posts.length - 1}
        onPrev={() => editingIndex !== null && setEditingIndex(Math.max(0, editingIndex - 1))}
        onNext={() => editingIndex !== null && setEditingIndex(Math.min(posts.length - 1, editingIndex + 1))}
      >
        {editingPost && editingIndex !== null && (
          <>
            <div className="np-adm-live-preview" aria-label="Pratinjau postingan Instagram">
              <div className="np-adm-live-preview-media">
                {editingPost.video ? (
                  <video src={editingPost.video} poster={editingPost.image} muted playsInline controls preload="metadata" />
                ) : editingPost.image ? (
                  <img src={editingPost.image} alt={editingPost.alt || editingPost.caption} width={256} height={192} />
                ) : (
                  <span className="np-adm-media-empty">Belum ada media</span>
                )}
              </div>
              <div className="np-adm-live-preview-meta">
                <span>@NORTH.PRODUCTION · {editingPost.video ? 'VIDEO REEL' : 'FOTO'}</span>
                <strong>{editingPost.shortcode}</strong>
                <p>{editingPost.caption}</p>
              </div>
            </div>

            <div className="np-admin-field">
              <label htmlFor="drawer-social-image">Poster / Gambar (.webp, .jpg)</label>
              <input
                id="drawer-social-image"
                className="np-admin-input"
                value={editingPost.image}
                onChange={event => updatePost(editingIndex, { image: event.target.value })}
              />
              <div className="np-admin-media-actions">
                <button
                  type="button"
                  className="np-admin-btn-secondary"
                  onClick={() =>
                    onPickMedia({
                      acceptVideo: false,
                      currentUrl: editingPost.image,
                      onSelect: url => updatePost(editingIndex, { image: url }),
                    })
                  }
                >
                  <ImageIcon />
                  <span>Pilih Gambar</span>
                </button>
              </div>
            </div>

            <div className="np-admin-field">
              <label htmlFor="drawer-social-video">Video MP4/WEBM (opsional)</label>
              <input
                id="drawer-social-video"
                className="np-admin-input"
                value={editingPost.video ?? ''}
                placeholder="Kosongkan jika postingan foto"
                onChange={event =>
                  updatePost(editingIndex, {
                    video: event.target.value.trim() ? event.target.value : undefined,
                  })
                }
              />
              <div className="np-admin-media-actions">
                <button
                  type="button"
                  className="np-admin-btn-secondary"
                  onClick={() =>
                    onPickMedia({
                      acceptVideo: true,
                      currentUrl: editingPost.video,
                      onSelect: url => updatePost(editingIndex, { video: url }),
                    })
                  }
                >
                  <ImageIcon />
                  <span>Pilih / Unggah Video</span>
                </button>
                {editingPost.video && (
                  <button
                    type="button"
                    className="np-admin-btn-danger"
                    onClick={() => updatePost(editingIndex, { video: undefined })}
                  >
                    Lepas Video
                  </button>
                )}
              </div>
            </div>

            <div className="np-admin-grid-2">
              <div className="np-admin-field">
                <label htmlFor="drawer-social-shortcode">Shortcode Instagram</label>
                <input
                  id="drawer-social-shortcode"
                  className="np-admin-input"
                  value={editingPost.shortcode}
                  onChange={event => updatePost(editingIndex, { shortcode: event.target.value })}
                />
              </div>
              <div className="np-admin-field">
                <label htmlFor="drawer-social-alt">Teks alternatif (alt)</label>
                <input
                  id="drawer-social-alt"
                  className="np-admin-input"
                  value={editingPost.alt}
                  onChange={event => updatePost(editingIndex, { alt: event.target.value })}
                />
              </div>
            </div>

            <div className="np-admin-field">
              <label htmlFor="drawer-social-caption">Caption postingan</label>
              <textarea
                id="drawer-social-caption"
                className="np-admin-textarea"
                value={editingPost.caption}
                onChange={event => updatePost(editingIndex, { caption: event.target.value })}
              />
            </div>
          </>
        )}
      </EditorDrawer>
    </section>
  )
}
