'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

function ScoreBadge({ score }) {
  const color = score >= 85 ? '#4ade80' : score >= 60 ? '#fbbf24' : '#f87171'
  return (
    <div style={{
      width: '42px', height: '42px', borderRadius: '50%',
      border: `2px solid ${color}22`,
      background: `${color}11`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 600,
      color,
    }}>{score ?? '?'}</div>
  )
}

function StatusPill({ status }) {
  const cfg = status === 'clean'
    ? { bg: 'rgba(74,222,128,0.1)', color: '#4ade80', label: 'Clean' }
    : status === 'pending'
    ? { bg: 'rgba(148,163,184,0.1)', color: '#94a3b8', label: 'Pending' }
    : { bg: 'rgba(251,191,36,0.1)', color: '#fbbf24', label: 'Fixed' }
  return (
    <span style={{
      padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 500,
      background: cfg.bg, color: cfg.color,
    }}>{cfg.label}</span>
  )
}

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [analyses, setAnalyses] = useState([])
  const [stats, setStats] = useState({ total: 0, avgScore: 0, issuesFixed: 0, secured: 0 })
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadMsg, setUploadMsg] = useState('')
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/user')
      .then(r => r.json())
      .then(async (u) => {
        if (!u) { router.push('/'); return }
        setUser(u)
        // Load analyses from Supabase via API
        const res = await fetch('/api/analyses')
        const data = await res.json()
        setAnalyses(data || [])
        // Compute stats
        const total = data?.length || 0
        const scores = data?.filter(a => a.result?.score).map(a => a.result.score) || []
        const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0
        const issuesFixed = data?.filter(a => a.status === 'fixed').length || 0
        const secured = data?.filter(a => a.status === 'clean').length || 0
        setStats({ total, avgScore, issuesFixed, secured })
        setLoading(false)
      })
      .catch(() => { router.push('/') })
  }, [])

  const handleUpload = async (file) => {
    if (!file || !file.name.endsWith('.sol')) {
      setUploadMsg('❌ Please upload a .sol file')
      return
    }
    setUploading(true)
    setUploadMsg('⏳ Uploading...')
    const form = new FormData()
    form.append('file', file)
    try {
      const res = await fetch('/api/analyze', { method: 'POST', body: form })
      const data = await res.json()
      if (data.error) { setUploadMsg(`❌ ${data.error}`); setUploading(false); return }
      setUploadMsg('✅ Audit started! Check your email for the report.')
      // Refresh analyses list
      const r2 = await fetch('/api/analyses')
      setAnalyses(await r2.json())
    } catch {
      setUploadMsg('❌ Upload failed. Try again.')
    }
    setUploading(false)
  }

  const SUMMARY = [
    { label: 'Total audits', value: stats.total },
    { label: 'Issues fixed', value: stats.issuesFixed },
    { label: 'Avg. security score', value: stats.avgScore || '—' },
    { label: 'Contracts secured', value: stats.secured },
  ]

  if (loading) return (
    <div style={{ paddingTop: '80px', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>Loading dashboard...</p>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', padding: '80px 24px 60px' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: '40px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          {user?.avatar && (
            <img src={user.avatar} alt="" width={48} height={48} style={{ borderRadius: '50%', border: '2px solid var(--green)' }} />
          )}
          <div>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-3)', letterSpacing: '0.1em', marginBottom: '4px' }}>DASHBOARD</p>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '36px' }}>
              Welcome back, {user?.name?.split(' ')[0]} 👋
            </h1>
          </div>
        </div>

        {/* Summary cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '40px' }}>
          {SUMMARY.map(s => (
            <div key={s.label} style={{
              background: 'var(--bg-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '22px',
            }}>
              <p style={{ fontSize: '11px', color: 'var(--text-3)', fontFamily: 'var(--font-mono)', marginBottom: '8px' }}>{s.label.toUpperCase()}</p>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '36px', color: 'var(--green)' }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Upload zone */}
        <div style={{
          background: 'var(--bg-2)', border: `1px solid ${dragging ? 'var(--green)' : 'var(--border)'}`,
          borderRadius: 'var(--radius-lg)', padding: '28px', marginBottom: '32px',
          transition: 'border-color var(--transition)',
        }}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); handleUpload(e.dataTransfer.files[0]) }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h2 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '4px' }}>New audit</h2>
              <p style={{ fontSize: '13px', color: 'var(--text-2)' }}>
                {uploadMsg || 'Drop a .sol file or click to browse'}
              </p>
            </div>
            <button
              onClick={() => document.getElementById('dash-file').click()}
              disabled={uploading}
              style={{
                padding: '10px 22px', borderRadius: 'var(--radius)',
                background: uploading ? 'var(--surface)' : 'var(--green)', color: '#030a04',
                border: 'none', fontWeight: 600, fontSize: '14px', cursor: uploading ? 'not-allowed' : 'pointer',
              }}>
              {uploading ? 'Uploading...' : '+ Upload .sol'}
            </button>
            <input id="dash-file" type="file" accept=".sol" style={{ display: 'none' }}
              onChange={e => handleUpload(e.target.files[0])} />
          </div>
        </div>

        {/* Recent audits */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600 }}>Recent audits</h2>
            <Link href="/history" style={{ fontSize: '13px', color: 'var(--green)', textDecoration: 'none' }}>View all →</Link>
          </div>

          {analyses.length === 0 ? (
            <div style={{
              background: 'var(--bg-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '40px',
              textAlign: 'center', color: 'var(--text-3)', fontSize: '14px',
            }}>
              No audits yet. Upload your first .sol file above!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {analyses.slice(0, 5).map(a => (
                <Link key={a.id} href={`/result?id=${a.id}`} style={{
                  display: 'flex', alignItems: 'center', gap: '16px',
                  background: 'var(--bg-2)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)', padding: '18px 22px',
                  transition: 'border-color var(--transition)',
                  textDecoration: 'none',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-2)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  <ScoreBadge score={a.result?.score} />
                  <div style={{ flex: 1 }}>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 500, color: 'var(--text)', marginBottom: '2px' }}>{a.filename}</p>
                    <p style={{ fontSize: '12px', color: 'var(--text-3)' }}>{new Date(a.created_at).toLocaleDateString()}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    {a.result?.highs > 0 && <span style={{ fontSize: '11px', color: '#f87171', fontFamily: 'var(--font-mono)' }}>{a.result.highs}H</span>}
                    {a.result?.meds > 0 && <span style={{ fontSize: '11px', color: '#fbbf24', fontFamily: 'var(--font-mono)' }}>{a.result.meds}M</span>}
                    {a.result?.lows > 0 && <span style={{ fontSize: '11px', color: '#4ade80', fontFamily: 'var(--font-mono)' }}>{a.result.lows}L</span>}
                    <StatusPill status={a.status} />
                  </div>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
