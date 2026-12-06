'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'

type AdminLoginProps = {
  onSuccess: () => void
}

export default function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!password.trim()) {
      setError('Masukkan kata sandi studio terlebih dahulu.')
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      const response = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const payload = (await response.json()) as { authenticated?: boolean; error?: string }

      if (!response.ok || !payload.authenticated) {
        setError(payload.error || 'Kata sandi tidak sesuai. Periksa kembali lalu coba lagi.')
        setSubmitting(false)
        return
      }

      onSuccess()
    } catch {
      setError('Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.')
      setSubmitting(false)
    }
  }

  return (
    <div className="np-admin-root">
      <main className="np-admin-login">
        <section className="np-admin-login-brand np-admin-dark-surface" aria-label="Identitas North Production">
          <div>
            <div className="np-admin-brand-mark">
              <img className="np-admin-brand-logo" src="/north-production-logo.png" alt="Logo North Production" width={52} height={38} />
              <span>NORTH PRODUCTION · STUDIO CMS</span>
            </div>
          </div>

          <div className="np-admin-login-copy">
            <h1>Panel pengelola konten North Production.</h1>
            <p>
              Atur karya pilihan, layanan produksi, daftar harga, contoh portofolio, galeri Instagram, dan kontak WhatsApp dari satu meja kerja editorial.
            </p>
          </div>

          <ol className="np-admin-login-pillars" aria-label="Prinsip kerja studio">
            <li>
              <span>01</span>
              <strong>RANCANG ARAH VISUAL</strong>
            </li>
            <li>
              <span>02</span>
              <strong>ABADIKAN KARYA TERBAIK</strong>
            </li>
            <li>
              <span>03</span>
              <strong>HIDUPKAN DI SETIAP KANAL</strong>
            </li>
          </ol>
        </section>

        <section className="np-admin-login-panel" aria-labelledby="admin-login-heading">
          <div className="np-admin-login-card">
            <h2 id="admin-login-heading">Masuk sebagai Admin</h2>
            <p className="np-admin-login-subtitle">
              Masukkan kata sandi studio untuk mengelola konten website North Production.
            </p>

            <form className="np-admin-form" onSubmit={handleSubmit} noValidate>
              <div className="np-admin-field">
                <label htmlFor="np-admin-pw">Kata sandi admin</label>
                <div className="np-admin-password-wrap">
                  <input
                    id="np-admin-pw"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="np-admin-input"
                    placeholder="Masukkan kata sandi"
                    value={password}
                    onChange={event => setPassword(event.target.value)}
                    disabled={submitting}
                    required
                  />
                  <button
                    type="button"
                    className="np-admin-pw-toggle"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    onClick={() => setShowPassword(value => !value)}
                  >
                    {showPassword ? 'Tutup' : 'Lihat'}
                  </button>
                </div>
              </div>

              {error && (
                <div className="np-admin-alert" role="alert">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M12 8v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <circle cx="12" cy="16" r="1" fill="currentColor" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              <button type="submit" className="np-admin-btn-primary" disabled={submitting}>
                {submitting ? 'Memeriksa kata sandi...' : 'Masuk ke Dashboard'}
              </button>
            </form>

            <Link href="/" className="np-admin-login-back">
              Kembali ke situs publik North Production
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}
