'use client'
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const STATS = [
  { value: '2,400+', label: 'Contracts audited' },
  { value: '98.3%', label: 'Vulnerability detection rate' },
  { value: '<30s', label: 'Average audit time' },
]

const FEATURES = [
  {
    icon: '⬡',
    title: 'Slither-powered analysis',
    desc: 'Industry-standard static analysis catches reentrancy, tx.origin misuse, overflow, and 80+ vulnerability patterns.',
  },
  {
    icon: '⬡',
    title: 'AI auto-fix',
    desc: 'Groq LLaMA generates corrected Solidity code instantly — not just reports, actual working fixes.',
  },
  {
    icon: '⬡',
    title: 'Verification pass',
    desc: 'Fixed contracts are re-analyzed to confirm vulnerabilities are resolved before the report is displayed.',
  },
  {
    icon: '⬡',
    title: 'Full audit trail',
    desc: 'Every analysis is logged — original code, findings, fix — all searchable in your personal dashboard.',
  },
]

export default function Home() {
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState(null)
  const [user, setUser] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadMsg, setUploadMsg] = useState('')
  const fileRef = useRef()
  const router = useRouter()

  useEffect(() => {
    fetch('/api/user').then(r => r.json()).then(u => setUser(u)).catch(() => {})
  }, [])

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f?.name.endsWith('.sol')) setFile(f)
  }

  const handleFile = (f) => {
    if (f?.name.endsWith('.sol')) setFile(f)
  }

  const handleLaunch = async () => {
    if (!file) return

    // Not logged in → redirect to Google
    if (!user) {
      window.location.href = '/api/auth/google'
      return
    }

    // Logged in → upload directly like dashboard
    setUploading(true)
    setUploadMsg('⏳ Uploading...')
    const form = new FormData()
    form.append('file', file)
    try {
      const res = await fetch('/api/analyze', { method: 'POST', body: form })
      const data = await res.json()
      if (data.error) {
        setUploadMsg(`❌ ${data.error}`)
        setUploading(false)
        return
      }
      setUploadMsg('✅ Audit started!')
      setTimeout(() => router.push('/dashboard'), 1200)
    } catch {
      setUploadMsg('❌ Upload failed. Try again.')
      setUploading(false)
    }
  }

  return (
    <div style={{ paddingTop: '60px' }}>

      {/* Hero */}
      <section style={{
        minHeight: '100vh',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '80px 24px',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Glow orb */}
        <div style={{
          position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)',
          width: '600px', height: '600px',
          background: 'radial-gradient(circle, rgba(74,222,128,0.07) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}/>

        <style>{`
          @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
          @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        `}</style>

        {/* Badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          padding: '6px 14px', borderRadius: '20px',
          border: '1px solid var(--border-2)', background: 'var(--green-glow)',
          fontSize: '12px', fontWeight: 500, color: 'var(--green)',
          marginBottom: '32px', fontFamily: 'var(--font-mono)',
        }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--green)', display: 'inline-block', animation: 'pulse 2s infinite' }}/>
          Powered by Slither + Groq LLaMA
        </div>

        {/* Title */}
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(42px, 7vw, 80px)',
          lineHeight: 1.1, textAlign: 'center',
          maxWidth: '760px', marginBottom: '24px',
          animation: 'fadeUp 0.6s ease forwards',
        }}>
          Audit your smart contract<br/>
          <em style={{ color: 'var(--green)', fontStyle: 'italic' }}>before it costs you.</em>
        </h1>

        <p style={{
          color: 'var(--text-2)', fontSize: '18px', textAlign: 'center',
          maxWidth: '520px', lineHeight: 1.7, marginBottom: '56px',
          animation: 'fadeUp 0.6s 0.1s ease forwards', opacity: 0, animationFillMode: 'forwards',
        }}>
          Drop a <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--green)', fontSize: '15px' }}>.sol</span> file.
          Get vulnerabilities detected, auto-fixed, and verified — in under 30 seconds.
        </p>

        {/* Upload card */}
        <div style={{
          width: '100%', maxWidth: '560px',
          background: 'var(--bg-2)',
          border: `1px solid ${dragging ? 'var(--green)' : 'var(--border)'}`,
          borderRadius: 'var(--radius-lg)', padding: '32px',
          animation: 'fadeUp 0.6s 0.2s ease forwards', opacity: 0, animationFillMode: 'forwards',
          transition: 'border-color var(--transition)',
          position: 'relative', zIndex: 1,
        }}>

          {/* Drop zone */}
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => !uploading && fileRef.current.click()}
            style={{
              border: `1.5px dashed ${dragging ? 'var(--green)' : file ? 'rgba(74,222,128,0.4)' : 'var(--border-2)'}`,
              borderRadius: 'var(--radius)', padding: '32px', textAlign: 'center',
              cursor: uploading ? 'not-allowed' : 'pointer',
              background: dragging ? 'var(--green-glow)' : file ? 'rgba(34,197,94,0.05)' : 'var(--bg-1)',
              transition: 'all var(--transition)', marginBottom: '20px',
            }}>
            <input ref={fileRef} type="file" accept=".sol" style={{ display: 'none' }}
              onChange={e => handleFile(e.target.files[0])} />
            {file ? (
              <div>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: '10px',
                  padding: '8px 16px', borderRadius: '8px',
                  background: 'var(--green-glow)', border: '1px solid var(--border-2)',
                }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2" strokeLinecap="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                  </svg>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--green)' }}>{file.name}</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-3)' }}>({(file.size / 1024).toFixed(1)} KB)</span>
                </div>
                <p style={{ marginTop: '8px', fontSize: '12px', color: 'var(--text-3)' }}>Click to change file</p>
              </div>
            ) : (
              <>
                <div style={{ fontSize: '32px', marginBottom: '12px', opacity: 0.5 }}>⬆</div>
                <p style={{ fontWeight: 500, color: 'var(--text)', marginBottom: '4px' }}>Drop your .sol file here</p>
                <p style={{ fontSize: '13px', color: 'var(--text-3)' }}>or click to browse — max 500 KB</p>
              </>
            )}
          </div>

          {/* Status message */}
          {uploadMsg && (
            <p style={{ textAlign: 'center', fontSize: '13px', marginBottom: '12px', color: uploadMsg.startsWith('✅') ? 'var(--green)' : uploadMsg.startsWith('❌') ? '#f87171' : 'var(--text-3)' }}>
              {uploadMsg}
            </p>
          )}

          {/* Launch button */}
          <button
            disabled={!file || uploading}
            onClick={handleLaunch}
            style={{
              width: '100%', height: '48px',
              background: file && !uploading ? 'var(--green)' : 'var(--surface)',
              color: file && !uploading ? '#030a04' : 'var(--text-3)',
              border: 'none', borderRadius: 'var(--radius)',
              fontSize: '14px', fontWeight: 600,
              cursor: file && !uploading ? 'pointer' : 'not-allowed',
              transition: 'all var(--transition)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
            }}>
            {user ? (
              /* Logged in → direct upload */
              uploading ? 'Uploading...' : (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
                  </svg>
                  Launch audit
                </>
              )
            ) : (
              /* Not logged in → Google */
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill={file ? '#030a04' : '#555'}/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill={file ? '#030a04' : '#555'}/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill={file ? '#030a04' : '#555'}/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill={file ? '#030a04' : '#555'}/>
                </svg>
                Sign in with Google to launch audit
              </>
            )}
          </button>

          <p style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-3)', marginTop: '12px' }}>
            Free forever · No credit card required
          </p>
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', gap: '40px', marginTop: '56px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {STATS.map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '32px', color: 'var(--green)' }}>{s.value}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '2px' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '80px 24px', maxWidth: '1100px', margin: '0 auto' }}>
        <h2 style={{
          fontFamily: 'var(--font-display)', fontSize: 'clamp(28px, 4vw, 44px)',
          textAlign: 'center', marginBottom: '16px',
        }}>Everything you need to ship secure.</h2>
        <p style={{ textAlign: 'center', color: 'var(--text-2)', maxWidth: '500px', margin: '0 auto 56px' }}>
          Professional-grade security tooling, completely free.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
          {FEATURES.map((f, i) => (
            <div key={i} style={{
              background: 'var(--bg-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '28px',
              transition: 'border-color var(--transition), transform var(--transition)',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-2)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)' }}
            >
              <div style={{ fontSize: '20px', color: 'var(--green)', marginBottom: '14px' }}>{f.icon}</div>
              <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '8px' }}>{f.title}</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border)', padding: '24px',
        display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '24px',
        flexWrap: 'wrap',
      }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '15px', color: 'var(--text-3)' }}>ContractShield</span>
        <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>© 2026 All rights reserved</span>
        {['Privacy', 'Terms', 'Security'].map(l => (
          <Link key={l} href="#" style={{ fontSize: '12px', color: 'var(--text-3)', textDecoration: 'none' }}>{l}</Link>
        ))}
      </footer>

    </div>
  )
}