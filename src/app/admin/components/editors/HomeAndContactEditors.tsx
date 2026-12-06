'use client'

import { useState } from 'react'
import type { CmsContent } from '../../../../lib/cms-types'
import { PlusIcon, TrashIcon } from '../AdminIcons'

type EditorProps = {
  content: CmsContent
  onChange: (next: CmsContent) => void
}

type HomeTab = 'hero' | 'about' | 'cta'

export function HomeEditor({ content, onChange }: EditorProps) {
  const [activeTab, setActiveTab] = useState<HomeTab>('hero')
  const { hero, about, ctaBand } = content

  function updateHero(patch: Partial<CmsContent['hero']>) {
    onChange({ ...content, hero: { ...hero, ...patch } })
  }

  function updateAbout(patch: Partial<CmsContent['about']>) {
    onChange({ ...content, about: { ...about, ...patch } })
  }

  function updateCta(patch: Partial<CmsContent['ctaBand']>) {
    onChange({ ...content, ctaBand: { ...ctaBand, ...patch } })
  }

  return (
    <section className="np-admin-panel" aria-labelledby="home-editor-heading">
      <div className="np-admin-panel-header">
        <div>
          <h2 id="home-editor-heading">Beranda &amp; Identitas Studio</h2>
          <p>Kelola bagian pembuka, pita teks berjalan, prinsip studio, dan ajakan kolaborasi di halaman depan.</p>
        </div>
        <div className="np-adm-tabs" role="tablist" aria-label="Subbagian beranda">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'hero'}
            className={`np-adm-tab${activeTab === 'hero' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('hero')}
          >
            Hero &amp; Marquee
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'about'}
            className={`np-adm-tab${activeTab === 'about' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('about')}
          >
            Tentang Kami
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'cta'}
            className={`np-adm-tab${activeTab === 'cta' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('cta')}
          >
            Ajakan Kolaborasi
          </button>
        </div>
      </div>

      {activeTab === 'hero' && (
        <>
          <div className="np-admin-studio-preview" aria-label="Pratinjau headline hero">
            <span className="np-admin-studio-preview-tag">{hero.eyebrow || 'EYEBROW HERO'}</span>
            <p className="np-admin-studio-preview-title">
              {hero.titleLead}
              <em>{hero.titleAccent}</em>
              {hero.titleTail}
            </p>
          </div>

          <div className="np-admin-grid-2">
            <div className="np-admin-field">
              <label htmlFor="hero-eyebrow">Label atas hero</label>
              <input
                id="hero-eyebrow"
                className="np-admin-input"
                value={hero.eyebrow}
                onChange={event => updateHero({ eyebrow: event.target.value })}
              />
            </div>
            <div className="np-admin-grid-3">
              <div className="np-admin-field">
                <label htmlFor="hero-title-lead">Judul awal</label>
                <input
                  id="hero-title-lead"
                  className="np-admin-input"
                  value={hero.titleLead}
                  onChange={event => updateHero({ titleLead: event.target.value })}
                />
              </div>
              <div className="np-admin-field">
                <label htmlFor="hero-title-accent">Sorotan ungu</label>
                <input
                  id="hero-title-accent"
                  className="np-admin-input"
                  value={hero.titleAccent}
                  onChange={event => updateHero({ titleAccent: event.target.value })}
                />
              </div>
              <div className="np-admin-field">
                <label htmlFor="hero-title-tail">Judul akhir</label>
                <input
                  id="hero-title-tail"
                  className="np-admin-input"
                  value={hero.titleTail}
                  onChange={event => updateHero({ titleTail: event.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="np-admin-field">
            <label htmlFor="hero-desc">Deskripsi utama hero</label>
            <textarea
              id="hero-desc"
              className="np-admin-textarea"
              value={hero.description}
              onChange={event => updateHero({ description: event.target.value })}
            />
          </div>

          <div className="np-admin-grid-2">
            <div className="np-admin-field">
              <label htmlFor="hero-cta-1">Tombol utama</label>
              <input
                id="hero-cta-1"
                className="np-admin-input"
                value={hero.primaryCtaLabel}
                onChange={event => updateHero({ primaryCtaLabel: event.target.value })}
              />
            </div>
            <div className="np-admin-field">
              <label htmlFor="hero-cta-2">Tombol WhatsApp</label>
              <input
                id="hero-cta-2"
                className="np-admin-input"
                value={hero.secondaryCtaLabel}
                onChange={event => updateHero({ secondaryCtaLabel: event.target.value })}
              />
            </div>
          </div>

          <div className="np-adm-divider-block">
            <div className="np-adm-block-head">
              <h3>Pita Teks Berjalan (Marquee)</h3>
              <button
                type="button"
                className="np-admin-btn-secondary"
                onClick={() => updateHero({ marqueeItems: [...hero.marqueeItems, 'TEKS BARU'] })}
              >
                <PlusIcon />
                <span>Tambah Item Pita</span>
              </button>
            </div>

            {hero.marqueeItems.length === 0 ? (
              <p className="np-admin-field-hint">Belum ada teks marquee. Klik Tambah Item Pita untuk mengisi.</p>
            ) : (
              <div className="np-adm-table-wrap">
                <table className="np-adm-table">
                  <thead>
                    <tr>
                      <th scope="col">No.</th>
                      <th scope="col">Teks / Pemisah Pita</th>
                      <th scope="col" className="np-adm-col-actions">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hero.marqueeItems.map((item, index) => (
                      <tr key={`marquee-${index}`}>
                        <td className="np-adm-col-num">{String(index + 1).padStart(2, '0')}</td>
                        <td>
                          <label htmlFor={`marquee-item-${index}`} className="sr-only">
                            Item marquee {index + 1}
                          </label>
                          <input
                            id={`marquee-item-${index}`}
                            className="np-admin-input"
                            value={item}
                            onChange={event => {
                              const next = [...hero.marqueeItems]
                              next[index] = event.target.value
                              updateHero({ marqueeItems: next })
                            }}
                          />
                        </td>
                        <td className="np-adm-col-actions">
                          <button
                            type="button"
                            className="np-adm-table-btn is-danger"
                            aria-label={`Hapus item marquee ${index + 1}`}
                            onClick={() =>
                              updateHero({ marqueeItems: hero.marqueeItems.filter((_, idx) => idx !== index) })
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
            )}
          </div>
        </>
      )}

      {activeTab === 'about' && (
        <>
          <div className="np-admin-grid-3">
            <div className="np-admin-field">
              <label htmlFor="about-eyebrow">Label bagian</label>
              <input
                id="about-eyebrow"
                className="np-admin-input"
                value={about.eyebrow}
                onChange={event => updateAbout({ eyebrow: event.target.value })}
              />
            </div>
            <div className="np-admin-field">
              <label htmlFor="about-line-1">Judul baris pertama</label>
              <input
                id="about-line-1"
                className="np-admin-input"
                value={about.titleLineOne}
                onChange={event => updateAbout({ titleLineOne: event.target.value })}
              />
            </div>
            <div className="np-admin-field">
              <label htmlFor="about-line-2">Judul baris kedua</label>
              <input
                id="about-line-2"
                className="np-admin-input"
                value={about.titleLineTwo}
                onChange={event => updateAbout({ titleLineTwo: event.target.value })}
              />
            </div>
          </div>

          <div className="np-admin-grid-2">
            <div className="np-admin-field">
              <label htmlFor="about-intro">Paragraf pengantar</label>
              <textarea
                id="about-intro"
                className="np-admin-textarea"
                value={about.intro}
                onChange={event => updateAbout({ intro: event.target.value })}
              />
            </div>
            <div className="np-admin-field">
              <label htmlFor="about-link-label">Label tombol ajakan</label>
              <input
                id="about-link-label"
                className="np-admin-input"
                value={about.linkLabel}
                onChange={event => updateAbout({ linkLabel: event.target.value })}
              />
            </div>
          </div>

          <div className="np-adm-divider-block">
            <div className="np-adm-block-head">
              <h3>Prinsip Studio</h3>
            </div>
            <div className="np-adm-table-wrap">
              <table className="np-adm-table">
                <thead>
                  <tr>
                    <th scope="col">No.</th>
                    <th scope="col">Judul Prinsip</th>
                    <th scope="col">Penjelasan</th>
                  </tr>
                </thead>
                <tbody>
                  {about.principles.map((principle, index) => (
                    <tr key={`principle-${index}`}>
                      <td className="np-adm-col-num">0{index + 1}</td>
                      <td>
                        <label htmlFor={`principle-title-${index}`} className="sr-only">
                          Prinsip 0{index + 1}
                        </label>
                        <input
                          id={`principle-title-${index}`}
                          className="np-admin-input"
                          value={principle.title}
                          onChange={event => {
                            const next = [...about.principles]
                            next[index] = { ...principle, title: event.target.value }
                            updateAbout({ principles: next })
                          }}
                        />
                      </td>
                      <td>
                        <label htmlFor={`principle-desc-${index}`} className="sr-only">
                          Penjelasan prinsip 0{index + 1}
                        </label>
                        <input
                          id={`principle-desc-${index}`}
                          className="np-admin-input"
                          value={principle.description}
                          onChange={event => {
                            const next = [...about.principles]
                            next[index] = { ...principle, description: event.target.value }
                            updateAbout({ principles: next })
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'cta' && (
        <>
          <div className="np-admin-grid-3">
            <div className="np-admin-field">
              <label htmlFor="cta-eyebrow">Label atas CTA</label>
              <input
                id="cta-eyebrow"
                className="np-admin-input"
                value={ctaBand.eyebrow}
                onChange={event => updateCta({ eyebrow: event.target.value })}
              />
            </div>
            <div className="np-admin-field">
              <label htmlFor="cta-prefix">Judul awal</label>
              <input
                id="cta-prefix"
                className="np-admin-input"
                value={ctaBand.headingPrefix}
                onChange={event => updateCta({ headingPrefix: event.target.value })}
              />
            </div>
            <div className="np-admin-field">
              <label htmlFor="cta-emphasis">Kata penekanan</label>
              <input
                id="cta-emphasis"
                className="np-admin-input"
                value={ctaBand.headingEmphasis}
                onChange={event => updateCta({ headingEmphasis: event.target.value })}
              />
            </div>
          </div>

          <div className="np-admin-grid-2">
            <div className="np-admin-field">
              <label htmlFor="cta-desc">Deskripsi CTA</label>
              <textarea
                id="cta-desc"
                className="np-admin-textarea"
                value={ctaBand.description}
                onChange={event => updateCta({ description: event.target.value })}
              />
            </div>
            <div className="np-admin-field">
              <label htmlFor="cta-btn">Label tombol CTA</label>
              <input
                id="cta-btn"
                className="np-admin-input"
                value={ctaBand.buttonLabel}
                onChange={event => updateCta({ buttonLabel: event.target.value })}
              />
            </div>
          </div>
        </>
      )}
    </section>
  )
}

export function ContactEditor({ content, onChange }: EditorProps) {
  const { contact } = content

  function updateContact(patch: Partial<CmsContent['contact']>) {
    onChange({ ...content, contact: { ...contact, ...patch } })
  }

  const sanitizedNumber = contact.whatsappNumber.replace(/[^\d]/g, '')
  const previewWaHref = sanitizedNumber ? `https://wa.me/${sanitizedNumber}` : ''

  return (
    <section className="np-admin-panel" aria-labelledby="contact-settings-heading">
      <div className="np-admin-panel-header">
        <div>
          <h2 id="contact-settings-heading">Kontak Studio &amp; Identitas Footer</h2>
          <p>Nomor WhatsApp dan akun sosial ini dipakai di seluruh tombol kontak situs publik.</p>
        </div>
      </div>

      <div className="np-admin-grid-2">
        <div className="np-admin-field">
          <label htmlFor="contact-wa">Nomor WhatsApp (kode negara tanpa +)</label>
          <input
            id="contact-wa"
            className="np-admin-input"
            value={contact.whatsappNumber}
            placeholder="6285600604388"
            onChange={event => updateContact({ whatsappNumber: event.target.value })}
          />
          <span className="np-admin-field-hint">
            Format aktif: {previewWaHref || 'Isi nomor WhatsApp untuk mengaktifkan tautan.'}
          </span>
        </div>

        <div className="np-admin-field">
          <label htmlFor="contact-ig-handle">Handle Instagram</label>
          <input
            id="contact-ig-handle"
            className="np-admin-input"
            value={contact.instagramHandle}
            onChange={event => updateContact({ instagramHandle: event.target.value })}
          />
        </div>
      </div>

      <div className="np-admin-grid-2">
        <div className="np-admin-field">
          <label htmlFor="contact-ig-url">URL Profil Instagram</label>
          <input
            id="contact-ig-url"
            type="url"
            className="np-admin-input"
            value={contact.instagramUrl}
            onChange={event => updateContact({ instagramUrl: event.target.value })}
          />
        </div>

        <div className="np-admin-field">
          <label htmlFor="contact-location">Lokasi studio di footer</label>
          <input
            id="contact-location"
            className="np-admin-input"
            value={contact.locationLabel}
            onChange={event => updateContact({ locationLabel: event.target.value })}
          />
        </div>
      </div>

      <div className="np-admin-field">
        <label htmlFor="contact-copyright">Teks hak cipta footer</label>
        <input
          id="contact-copyright"
          className="np-admin-input"
          value={contact.copyrightText}
          onChange={event => updateContact({ copyrightText: event.target.value })}
        />
      </div>

      <div className="np-admin-row-actions">
        {previewWaHref && (
          <a href={previewWaHref} target="_blank" rel="noreferrer" className="np-admin-btn-secondary">
            Uji Tautan WhatsApp
          </a>
        )}
        {contact.instagramUrl && (
          <a href={contact.instagramUrl} target="_blank" rel="noreferrer" className="np-admin-btn-secondary">
            Buka Profil Instagram
          </a>
        )}
      </div>
    </section>
  )
}
