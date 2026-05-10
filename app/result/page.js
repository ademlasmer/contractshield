'use client'
import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'

const SEV_COLOR = {
  High: '#f87171',
  Medium: '#fbbf24',
  Low: '#4ade80',
  Info: '#60a5fa',
}

function exportJSON(analysis) {
  const blob = new Blob([JSON.stringify(analysis, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `audit_${analysis.filename}_${new Date().toISOString().slice(0,10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

function exportTXT(analysis) {
  const r = analysis.result || {}
  const findings = r.findings || []
  const lines = [
    '═══════════════════════════════════════',
    '   CONTRACTSHIELD — AUDIT REPORT',
    '═══════════════════════════════════════',
    `Contract  : ${analysis.filename}`,
    `Date      : ${new Date(analysis.created_at).toLocaleString()}`,
    `Status    : ${analysis.status}`,
    `Score     : ${r.score ?? '—'}/100`,
    '',
    '───────────────────────────────────────',
    'FINDINGS',
    '───────────────────────────────────────',
    ...(findings.length === 0
      ? ['✅ No vulnerabilities found']
      : findings.map(f => [
          `[${f.severity}] ${f.title} (${f.id})`,
          `Location    : ${f.location || '—'}`,
          `Description : ${f.description}`,
          `Fix         : ${f.recommendation || '—'}`,
          '',
        ].join('\n'))
    ),
    '',
    '───────────────────────────────────────',
    'SLITHER OUTPUT (Original)',
    '───────────────────────────────────────',
    r.slitherOriginal || '—',
    '',
    '───────────────────────────────────────',
    'FIXED CODE',
    '───────────────────────────────────────',
    r.fixedCode || r.fixed_code || 'N/A',
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `audit_${analysis.filename}_${new Date().toISOString().slice(0,10)}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

function ResultContent() {
  const [tab, setTab] = useState('findings')
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const searchParams = useSearchParams()
  const router = useRouter()
  const id = searchParams.get('id')

  const loadAnalysis = () => {
    fetch(`/api/analyses/${id}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) { setError(data.error); setLoading(false); return }
        setAnalysis(data)
        setLoading(false)
      })
      .catch(() => { setError('Failed to load analysis'); setLoading(false) })
  }

  useEffect(() => {
    if (!id) { router.push('/dashboard'); return }
    fetch('/api/user').then(r => r.json()).then(u => {
      if (!u) { router.push('/'); return }
      loadAnalysis()
    })
  }, [id])

  // Auto-refresh every 5s if still pending
  useEffect(() => {
    if (!analysis || analysis.result) return
    const timer = setInterval(loadAnalysis, 5000)
    return () => clearInterval(timer)
  }, [analysis])

  if (loading) return (
    <div style={{ paddingTop: '80px', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border)', borderTop: '3px solid var(--green)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }}/>
        <p style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>Loading...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    </div>
  )

  if (error) return (
    <div style={{ paddingTop: '80px', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#f87171' }}>❌ {error}</p>
    </div>
  )

  // Pending state — auto refresh
  if (!analysis?.result) return (
    <div style={{ paddingTop: '80px', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', maxWidth: '400px' }}>
        <div style={{ width: '60px', height: '60px', border: '4px solid var(--border)', borderTop: '4px solid var(--green)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 24px' }}/>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', marginBottom: '12px' }}>Audit in progress</h2>
        <p style={{ color: 'var(--text-3)', fontSize: '14px', marginBottom: '8px' }}>
          Analyzing <strong style={{ color: 'var(--text)' }}>{analysis?.filename}</strong>
        </p>
        <p style={{ color: 'var(--text-3)', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>Auto-refreshing every 5 seconds...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    </div>
  )

  const result = analysis.result
  const findings = result.findings || []
  const score = result.score || 0
  const fixedScore = result.fixedScore || result.score_after || 0
  const originalCode = result.originalCode || result.original_code || ''
  const fixedCode = result.fixedCode || result.fixed_code || ''
  const criticalCount = result.highs ?? findings.filter(f => f.severity === 'High').length

  return (
    <div style={{ minHeight: '100vh', padding: '80px 24px 60px' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-3)', letterSpacing: '0.1em', marginBottom: '6px' }}>AUDIT REPORT</p>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', marginBottom: '4px' }}>{analysis.filename}</h1>
            <p style={{ fontSize: '13px', color: 'var(--text-3)' }}>Analyzed {new Date(analysis.created_at).toLocaleString()}</p>
          </div>

          {/* Export buttons */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{
              padding: '6px 16px', borderRadius: '20px', fontSize: '12px', fontWeight: 600,
              background: analysis.status === 'clean' ? 'rgba(74,222,128,0.1)' : 'rgba(251,191,36,0.1)',
              color: analysis.status === 'clean' ? '#4ade80' : '#fbbf24',
              textTransform: 'capitalize',
            }}>{analysis.status}</span>

            <button onClick={() => exportTXT(analysis)} style={{
              padding: '8px 16px', borderRadius: 'var(--radius)',
              background: 'transparent', border: '1px solid var(--border)',
              color: 'var(--text-2)', fontSize: '13px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '6px',
            }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
              </svg>
              Export TXT
            </button>

            <button onClick={() => exportJSON(analysis)} style={{
              padding: '8px 16px', borderRadius: 'var(--radius)',
              background: 'var(--green)', color: '#030a04',
              border: 'none', fontWeight: 600, fontSize: '13px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '6px',
            }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
              </svg>
              Export JSON
            </button>
          </div>
        </div>

        {/* Score cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '14px', marginBottom: '32px' }}>
          {[
            { label: 'Security score (before)', value: score, unit: '/100', color: score >= 85 ? '#4ade80' : score >= 60 ? '#fbbf24' : '#f87171' },
            { label: 'Security score (after fix)', value: fixedScore || '—', unit: fixedScore ? '/100' : '', color: '#4ade80' },
            { label: 'Critical issues', value: criticalCount, color: '#f87171' },
            { label: 'Total findings', value: result.total ?? findings.length, color: 'var(--text)' },
          ].map(s => (
            <div key={s.label} style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px' }}>
              <p style={{ fontSize: '11px', color: 'var(--text-3)', fontFamily: 'var(--font-mono)', marginBottom: '8px' }}>{s.label.toUpperCase()}</p>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '32px', color: s.color }}>
                {s.value}<span style={{ fontSize: '14px', color: 'var(--text-3)' }}>{s.unit}</span>
              </p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '20px', background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '4px', width: 'fit-content' }}>
          {[
            { id: 'findings', label: `Findings (${findings.length})` },
            { id: 'original', label: 'Original code' },
            { id: 'fixed', label: 'Fixed code' },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding: '7px 16px', borderRadius: '6px', fontSize: '13px',
              background: tab === t.id ? 'var(--surface)' : 'transparent',
              border: tab === t.id ? '1px solid var(--border-2)' : '1px solid transparent',
              color: tab === t.id ? 'var(--text)' : 'var(--text-2)',
              cursor: 'pointer', fontWeight: tab === t.id ? 500 : 400,
            }}>{t.label}</button>
          ))}
        </div>

        {/* Findings */}
        {tab === 'findings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {findings.length === 0 ? (
              <div style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '40px', textAlign: 'center' }}>
                <p style={{ fontSize: '32px', marginBottom: '12px' }}>✅</p>
                <p style={{ fontSize: '15px', fontWeight: 600, marginBottom: '6px' }}>No vulnerabilities found</p>
                <p style={{ fontSize: '13px', color: 'var(--text-3)' }}>Your contract passed the security audit.</p>
              </div>
            ) : findings.map((f, i) => (
              <div key={i} style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderLeft: `3px solid ${SEV_COLOR[f.severity] || '#94a3b8'}`, borderRadius: 'var(--radius-lg)', padding: '22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 600, marginRight: '10px', background: `${SEV_COLOR[f.severity] || '#94a3b8'}18`, color: SEV_COLOR[f.severity] || '#94a3b8' }}>{f.severity}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-3)' }}>{f.id}</span>
                  </div>
                  {f.location && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-3)' }}>{f.location}</span>}
                </div>
                <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '8px' }}>{f.title}</h3>
                <p style={{ fontSize: '13px', color: 'var(--text-2)', lineHeight: 1.6, marginBottom: '12px' }}>{f.description}</p>
                {f.recommendation && (
                  <div style={{ background: 'var(--bg-1)', borderRadius: 'var(--radius)', padding: '12px 14px' }}>
                    <p style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--green)', marginBottom: '4px' }}>RECOMMENDATION</p>
                    <p style={{ fontSize: '13px', color: 'var(--text-2)' }}>{f.recommendation}</p>
                  </div>
                )}
              </div>
            ))}

            {/* Show slither raw output if no structured findings */}
            {findings.length === 0 && result.slitherOriginal && (
              <div style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '22px' }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-3)', marginBottom: '12px' }}>SLITHER OUTPUT</p>
                <pre style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-2)', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{result.slitherOriginal}</pre>
              </div>
            )}
          </div>
        )}

        {/* Code tabs */}
        {(tab === 'original' || tab === 'fixed') && (
          <div style={{ background: '#050a07', border: `1px solid ${tab === 'fixed' ? 'var(--border-2)' : 'var(--border)'}`, borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 18px', borderBottom: '1px solid var(--border)', background: 'var(--bg-1)' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-3)' }}>
                {tab === 'original' ? analysis.filename : `fixed_${analysis.filename}`}
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={() => navigator.clipboard.writeText(tab === 'original' ? originalCode : fixedCode)}
                  style={{ padding: '4px 12px', borderRadius: '6px', fontSize: '11px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-3)', cursor: 'pointer' }}>
                  Copy
                </button>
                <button onClick={() => {
                  const code = tab === 'original' ? originalCode : fixedCode
                  const blob = new Blob([code], { type: 'text/plain' })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement('a')
                  a.href = url
                  a.download = tab === 'original' ? analysis.filename : `fixed_${analysis.filename}`
                  a.click()
                  URL.revokeObjectURL(url)
                }} style={{ padding: '4px 12px', borderRadius: '6px', fontSize: '11px', background: 'var(--green)', border: 'none', color: '#030a04', cursor: 'pointer', fontWeight: 600 }}>
                  Download .sol
                </button>
              </div>
            </div>
            {(tab === 'original' ? originalCode : fixedCode) ? (
              <pre style={{ padding: '20px', margin: 0, fontFamily: 'var(--font-mono)', fontSize: '12px', lineHeight: 1.7, color: tab === 'fixed' ? '#b3f0c6' : '#c9d1d9', overflowX: 'auto', whiteSpace: 'pre' }}>
                {tab === 'original' ? originalCode : fixedCode}
              </pre>
            ) : (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-3)', fontSize: '13px' }}>
                {tab === 'original' ? 'Original code not available' : 'Fixed code not available yet'}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default function Result() {
  return (
    <Suspense fallback={
      <div style={{ paddingTop: '80px', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>Loading...</p>
      </div>
    }>
      <ResultContent />
    </Suspense>
  )
}