'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [user, setUser] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    fetch('/api/user').then(r => r.json()).then(data => setUser(data)).catch(() => setUser(null))
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])

  // Close menu on outside click
  useEffect(() => {
    const handler = () => setMenuOpen(false)
    if (menuOpen) document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [menuOpen])

  const isActive = (href) => pathname === href

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      height: '60px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 32px',
      background: scrolled ? 'rgba(8,12,10,0.92)' : 'transparent',
      backdropFilter: scrolled ? 'blur(20px)' : 'none',
      borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
      transition: 'all 0.3s ease',
    }}>
      {/* Logo */}
      <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
        <div style={{
          width: '28px', height: '28px',
          background: 'var(--green-glow)',
          border: '1px solid var(--green)',
          borderRadius: '6px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '18px', color: 'var(--text)' }}>
          ContractShield
        </span>
      </Link>

      {/* Links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {[
          { href: '/dashboard', label: 'Dashboard' },
          { href: '/history', label: 'History' },
        ].map(({ href, label }) => (
          <Link key={href} href={href} style={{
            padding: '6px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 500,
            color: isActive(href) ? 'var(--green)' : 'var(--text-2)',
            background: isActive(href) ? 'var(--green-glow)' : 'transparent',
            transition: 'all var(--transition)', textDecoration: 'none',
          }}
          onMouseEnter={e => { if (!isActive(href)) e.target.style.color = 'var(--text)' }}
          onMouseLeave={e => { if (!isActive(href)) e.target.style.color = 'var(--text-2)' }}
          >{label}</Link>
        ))}
      </div>

      {/* Auth */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {user ? (
          <div style={{ position: 'relative' }}>
            {/* Avatar button */}
            <button
              onClick={e => { e.stopPropagation(); setMenuOpen(o => !o) }}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: '24px', padding: '4px 12px 4px 4px',
                cursor: 'pointer', transition: 'border-color 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--green)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
            >
              <div style={{
                width: '28px', height: '28px', borderRadius: '50%',
                overflow: 'hidden', flexShrink: 0,
                background: 'var(--green-glow)', border: '1px solid var(--green)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '11px', fontWeight: 600, color: 'var(--green)',
              }}>
                {user.avatar
                  ? <img src={user.avatar} alt="" width={28} height={28} style={{ borderRadius: '50%', objectFit: 'cover' }}/>
                  : user.name?.[0]?.toUpperCase()}
              </div>
              <span style={{ fontSize: '13px', color: 'var(--text-2)', maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.name?.split(' ')[0]}
              </span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" strokeWidth="2" strokeLinecap="round">
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </button>

            {/* Dropdown menu */}
            {menuOpen && (
              <div onClick={e => e.stopPropagation()} style={{
                position: 'absolute', top: '44px', right: 0,
                background: 'var(--bg-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)', padding: '8px',
                minWidth: '200px', boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                zIndex: 200,
              }}>
                {/* User info */}
                <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)', marginBottom: '6px' }}>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)', marginBottom: '2px' }}>{user.name}</p>
                  <p style={{ fontSize: '11px', color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>{user.email}</p>
                </div>

                {/* Menu items */}
                {[
                  { href: '/profile', label: 'Edit profile', icon: 'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z' },
                  { href: '/dashboard', label: 'Dashboard', icon: 'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z' },
                  { href: '/history', label: 'History', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
                ].map(item => (
                  <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '9px 12px', borderRadius: 'var(--radius)',
                    color: 'var(--text-2)', fontSize: '13px', textDecoration: 'none',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface)'; e.currentTarget.style.color = 'var(--text)' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-2)' }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d={item.icon}/>
                    </svg>
                    {item.label}
                  </Link>
                ))}

                <div style={{ borderTop: '1px solid var(--border)', marginTop: '6px', paddingTop: '6px' }}>
                  <a href="/api/auth/logout" style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '9px 12px', borderRadius: 'var(--radius)',
                    color: '#f87171', fontSize: '13px', textDecoration: 'none',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(248,113,113,0.08)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
                    </svg>
                    Sign out
                  </a>
                </div>
              </div>
            )}
          </div>
        ) : (
          <Link href="/api/auth/google" style={{
            padding: '8px 18px', borderRadius: '8px', fontSize: '13px', fontWeight: 500,
            background: 'var(--green)', color: '#030a04',
            display: 'flex', alignItems: 'center', gap: '8px',
            transition: 'opacity var(--transition)', textDecoration: 'none',
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#030a04"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#030a04"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#030a04"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#030a04"/>
            </svg>
            Sign in with Google
          </Link>
        )}
      </div>
    </nav>
  )
}
