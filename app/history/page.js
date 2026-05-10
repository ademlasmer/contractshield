'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function History() {
  const [analyses, setAnalyses] = useState([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/user').then(r => r.json()).then(u => {
      if (!u) { router.push('/'); return }
      fetch('/api/analyses')
        .then(r => r.json())
        .then(data => { setAnalyses(data || []); setLoading(false) })
    })
  }, [])

  const filtered = analyses.filter(a => {
    const matchQ = a.filename?.toLowerCase().includes(query.toLowerCase())
    const matchF = filter === 'all' || a.status === filter
    return matchQ && matchF
  })

  const scoreColor = s => s >= 85 ? '#4ade80' : s >= 60 ? '#fbbf24' : '#f87171'

  if (loading) return (
    <div style={{ paddingTop: '80px', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>Loading history...</p>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', padding: '80px 24px 60px' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>

        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-3)', letterSpacing: '0.1em', marginBottom: '6px' }}>HISTORY</p>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '36px', marginBottom: '32px' }}>Audit history</h1>

        {/* Controls */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2" strokeLinecap="round"
              style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }}>
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="text"
              placeholder="Search contracts…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              style={{
                width: '100%', height: '40px', paddingLeft: '38px', paddingRight: '14px',
                background: 'var(--bg-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: '13px', outline: 'none',
                boxSizing: 'border-box',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--green)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            {['all', 'clean', 'fixed', 'pending'].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: '0 16px', height: '40px', borderRadius: 'var(--radius)',
                border: '1px solid',
                borderColor: filter === f ? 'var(--green)' : 'var(--border)',
                background: filter === f ? 'var(--green-glow)' : 'var(--bg-2)',
                color: filter === f ? 'var(--green)' : 'var(--text-2)',
                fontSize: '13px', cursor: 'pointer', fontWeight: filter === f ? 500 : 400,
                textTransform: 'capitalize',
              }}>{f}</button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 90px 140px 90px 80px 32px',
            padding: '10px 20px', borderBottom: '1px solid var(--border)',
          }}>
            {['Contract', 'Score', 'Findings', 'Status', 'Date', ''].map(h => (
              <span key={h} style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-3)', letterSpacing: '0.06em' }}>{h.toUpperCase()}</span>
            ))}
          </div>

          {filtered.length === 0 ? (
            <p style={{ padding: '40px', textAlign: 'center', color: 'var(--text-3)', fontSize: '14px' }}>
              {analyses.length === 0 ? 'No audits yet. Upload a .sol file from the dashboard!' : 'No audits match your search.'}
            </p>
          ) : filtered.map((a, i) => (
            <Link key={a.id} href={`/result?id=${a.id}`} style={{
              display: 'grid', gridTemplateColumns: '1fr 90px 140px 90px 80px 32px',
              padding: '16px 20px', alignItems: 'center',
              borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none',
              textDecoration: 'none',
              transition: 'background var(--transition)',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <div>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text)', fontWeight: 500 }}>{a.filename}</p>
                <p style={{ fontSize: '11px', color: 'var(--text-3)', marginTop: '2px' }}>{new Date(a.created_at).toLocaleDateString()}</p>
              </div>
              <div style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: '36px', height: '36px', borderRadius: '50%',
                border: `1.5px solid ${scoreColor(a.result?.score ?? 0)}33`,
                background: `${scoreColor(a.result?.score ?? 0)}11`,
                fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 600,
                color: scoreColor(a.result?.score ?? 0),
              }}>{a.result?.score ?? '?'}</div>
              <div style={{ display: 'flex', gap: '8px', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                {a.result?.highs > 0 && <span style={{ color: '#f87171' }}>{a.result.highs}H</span>}
                {a.result?.meds > 0 && <span style={{ color: '#fbbf24' }}>{a.result.meds}M</span>}
                {a.result?.lows > 0 && <span style={{ color: '#4ade80' }}>{a.result.lows}L</span>}
                {!a.result && <span style={{ color: 'var(--text-3)' }}>Pending</span>}
                {a.result && !a.result.highs && !a.result.meds && !a.result.lows && <span style={{ color: 'var(--text-3)' }}>None</span>}
              </div>
              <span style={{
                display: 'inline-block', padding: '3px 10px', borderRadius: '20px',
                fontSize: '11px', fontWeight: 500,
                background: a.status === 'clean' ? 'rgba(74,222,128,0.1)' : a.status === 'pending' ? 'rgba(148,163,184,0.1)' : 'rgba(251,191,36,0.1)',
                color: a.status === 'clean' ? '#4ade80' : a.status === 'pending' ? '#94a3b8' : '#fbbf24',
                textTransform: 'capitalize',
              }}>{a.status}</span>
              <span style={{ fontSize: '12px', color: 'var(--text-3)' }}>{new Date(a.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })}</span>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </Link>
          ))}
        </div>

        <p style={{ marginTop: '16px', fontSize: '12px', color: 'var(--text-3)', textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
          {filtered.length} / {analyses.length} audits
        </p>
      </div>
    </div>
  )
}
