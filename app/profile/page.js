'use client'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

const AVATAR_PRESETS = [
  'https://api.dicebear.com/7.x/initials/svg?seed=A&backgroundColor=4ade80&textColor=030a04',
  'https://api.dicebear.com/7.x/initials/svg?seed=B&backgroundColor=22d3ee&textColor=030a04',
  'https://api.dicebear.com/7.x/initials/svg?seed=C&backgroundColor=a78bfa&textColor=030a04',
  'https://api.dicebear.com/7.x/initials/svg?seed=D&backgroundColor=fb923c&textColor=030a04',
  'https://api.dicebear.com/7.x/initials/svg?seed=E&backgroundColor=f472b6&textColor=030a04',
  'https://api.dicebear.com/7.x/initials/svg?seed=F&backgroundColor=facc15&textColor=030a04',
]

function Avatar({ src, name, size = 80 }) {
  const initials = name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?'
  if (src) return (
    <img src={src} alt="avatar" width={size} height={size}
      style={{ borderRadius: '50%', objectFit: 'cover', width: size, height: size }} />
  )
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: 'var(--green-glow)', border: '2px solid var(--green)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: 'var(--font-display)', fontSize: size * 0.3, color: 'var(--green)',
    }}>{initials}</div>
  )
}

export default function ProfilePage() {
  const [user, setUser] = useState(null)
  const [form, setForm] = useState({ name: '', username: '', avatar: '', presetAvatar: null })
  const [avatarFile, setAvatarFile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState({ text: '', type: '' })
  const [showAvatarPicker, setShowAvatarPicker] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  const fileRef = useRef()
  const router = useRouter()

  useEffect(() => {
    fetch('/api/user').then(r => r.json()).then(u => {
      if (!u) { router.push('/'); return }
      fetch('/api/profile').then(r => r.json()).then(data => {
        setUser(data)
        setForm({ name: data.name || '', username: data.username || '', avatar: data.avatar || '', presetAvatar: null })
        setLoading(false)
      })
    })
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setMsg({ text: '', type: '' })
    try {
      const fd = new FormData()
      fd.append('name', form.name)
      fd.append('username', form.username)

      if (avatarFile) {
        fd.append('avatar', avatarFile)
      } else if (form.presetAvatar) {
        fd.append('preset_avatar', form.presetAvatar)
      } else if (!form.avatar) {
        fd.append('remove_avatar', 'true')
      }

      const res = await fetch('/api/profile', { method: 'PUT', body: fd })
      const data = await res.json()

      if (!res.ok) {
        setMsg({ text: data.error || 'Update failed', type: 'error' })
      } else {
        setUser(data.user)
        setForm(f => ({ ...f, avatar: data.user.avatar || '', presetAvatar: null }))
        setAvatarFile(null)
        setMsg({ text: 'Profile updated successfully!', type: 'success' })
        router.refresh()
      }
    } catch (err) {
      setMsg({ text: 'Network error. Try again.', type: 'error' })
    }
    setSaving(false)
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      setMsg({ text: 'Image too large (max 2MB)', type: 'error' })
      return
    }
    setAvatarFile(file)
    const reader = new FileReader()
    reader.onload = () => {
      setForm(f => ({ ...f, avatar: reader.result, presetAvatar: null }))
      setShowAvatarPicker(false)
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveAvatar = () => {
    setForm(f => ({ ...f, avatar: '', presetAvatar: null }))
    setAvatarFile(null)
    setShowAvatarPicker(false)
  }

  if (loading) return (
    <div style={{ paddingTop: '80px', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: 'var(--text-3)', fontFamily: 'var(--font-mono)' }}>Loading profile...</p>
    </div>
  )

  const tabs = [
    { id: 'profile', label: 'Profile' },
    { id: 'account', label: 'Account' },
  ]

  return (
    <div style={{ minHeight: '100vh', padding: '80px 24px 60px' }}>
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-3)', letterSpacing: '0.1em', marginBottom: '6px' }}>SETTINGS</p>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '32px' }}>Profile</h1>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', marginBottom: '32px', borderBottom: '1px solid var(--border)' }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
              padding: '10px 18px', background: 'transparent', border: 'none',
              borderBottom: activeTab === t.id ? '2px solid var(--green)' : '2px solid transparent',
              color: activeTab === t.id ? 'var(--green)' : 'var(--text-3)',
              fontSize: '14px', fontWeight: activeTab === t.id ? 600 : 400,
              cursor: 'pointer', marginBottom: '-1px', transition: 'all 0.2s',
            }}>{t.label}</button>
          ))}
        </div>

        {activeTab === 'profile' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

            {/* Avatar section */}
            <div style={{
              background: 'var(--bg-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '28px',
            }}>
              <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '20px' }}>Profile photo</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>

                {/* Current avatar preview */}
                <div style={{ border: '3px solid var(--green)', borderRadius: '50%', padding: '3px' }}>
                  <Avatar src={form.avatar} name={form.name} size={80} />
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <button onClick={() => setShowAvatarPicker(!showAvatarPicker)} style={{
                    padding: '9px 18px', borderRadius: 'var(--radius)',
                    background: 'var(--green)', color: '#030a04',
                    border: 'none', fontWeight: 600, fontSize: '13px', cursor: 'pointer',
                  }}>
                    Change photo
                  </button>
                  {form.avatar && (
                    <button onClick={handleRemoveAvatar} style={{
                      padding: '9px 18px', borderRadius: 'var(--radius)',
                      background: 'transparent', color: 'var(--text-3)',
                      border: '1px solid var(--border)', fontSize: '13px', cursor: 'pointer',
                    }}>
                      Remove photo
                    </button>
                  )}
                </div>
              </div>

              {/* Avatar picker */}
              {showAvatarPicker && (
                <div style={{
                  marginTop: '20px', padding: '20px',
                  background: 'var(--surface)', borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)',
                }}>
                  <p style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '14px', fontFamily: 'var(--font-mono)' }}>
                    CHOOSE AN AVATAR
                  </p>

                  {/* Upload from computer */}
                  <button onClick={() => fileRef.current.click()} style={{
                    width: '100%', padding: '10px', marginBottom: '14px',
                    background: 'var(--bg-2)', border: '1px dashed var(--border-2)',
                    borderRadius: 'var(--radius)', color: 'var(--text-2)',
                    fontSize: '13px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
                    </svg>
                    Upload from computer
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileUpload} />

                  {/* Preset avatars */}
                  <p style={{ fontSize: '12px', color: 'var(--text-3)', marginBottom: '10px', fontFamily: 'var(--font-mono)' }}>
                    OR PICK A PRESET
                  </p>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {AVATAR_PRESETS.map((url, i) => (
                      <button key={i} onClick={() => {
                        setForm(f => ({ ...f, avatar: url, presetAvatar: url }))
                        setAvatarFile(null)
                        setShowAvatarPicker(false)
                      }} style={{
                        width: '48px', height: '48px', borderRadius: '50%',
                        border: form.avatar === url ? '3px solid var(--green)' : '2px solid var(--border)',
                        padding: 0, cursor: 'pointer', overflow: 'hidden', background: 'none',
                      }}>
                        <img src={url} width={48} height={48} style={{ borderRadius: '50%' }} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Personal info */}
            <div style={{
              background: 'var(--bg-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '28px',
              display: 'flex', flexDirection: 'column', gap: '20px',
            }}>
              <h2 style={{ fontSize: '15px', fontWeight: 600 }}>Personal information</h2>

              {/* Full name */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-2)', marginBottom: '8px', fontWeight: 500 }}>
                  Full name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Your full name"
                  style={{
                    width: '100%', height: '42px', padding: '0 14px',
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', color: 'var(--text)',
                    fontSize: '14px', outline: 'none', boxSizing: 'border-box',
                  }}
                  onFocus={e => e.target.style.borderColor = 'var(--green)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              </div>

              {/* Username */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-2)', marginBottom: '8px', fontWeight: 500 }}>
                  Username
                </label>
                <div style={{ position: 'relative' }}>
                  <span style={{
                    position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
                    color: 'var(--text-3)', fontSize: '14px',
                  }}>@</span>
                  <input
                    type="text"
                    value={form.username}
                    onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                    placeholder="your_username"
                    style={{
                      width: '100%', height: '42px', padding: '0 14px 0 28px',
                      background: 'var(--surface)', border: '1px solid var(--border)',
                      borderRadius: 'var(--radius)', color: 'var(--text)',
                      fontSize: '14px', outline: 'none', boxSizing: 'border-box',
                    }}
                    onFocus={e => e.target.style.borderColor = 'var(--green)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'}
                  />
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-3)', marginTop: '6px' }}>
                  3-20 characters, letters, numbers and underscores only
                </p>
              </div>

              {/* Email read only */}
              <div>
                <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-2)', marginBottom: '8px', fontWeight: 500 }}>
                  Email <span style={{ color: 'var(--text-3)', fontWeight: 400 }}>(cannot be changed)</span>
                </label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  style={{
                    width: '100%', height: '42px', padding: '0 14px',
                    background: 'var(--bg-2)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius)', color: 'var(--text-3)',
                    fontSize: '14px', outline: 'none', boxSizing: 'border-box',
                    cursor: 'not-allowed',
                  }}
                />
              </div>

              {/* Message */}
              {msg.text && (
                <div style={{
                  padding: '12px 16px', borderRadius: 'var(--radius)',
                  background: msg.type === 'success' ? 'rgba(74,222,128,0.1)' : 'rgba(248,113,113,0.1)',
                  border: `1px solid ${msg.type === 'success' ? 'rgba(74,222,128,0.3)' : 'rgba(248,113,113,0.3)'}`,
                  color: msg.type === 'success' ? '#4ade80' : '#f87171',
                  fontSize: '13px',
                }}>
                  {msg.type === 'success' ? '✅' : '❌'} {msg.text}
                </div>
              )}

              {/* Save button */}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={handleSave} disabled={saving} style={{
                  padding: '10px 28px', borderRadius: 'var(--radius)',
                  background: saving ? 'var(--surface)' : 'var(--green)',
                  color: saving ? 'var(--text-3)' : '#030a04',
                  border: 'none', fontWeight: 600, fontSize: '14px',
                  cursor: saving ? 'not-allowed' : 'pointer',
                  transition: 'all 0.2s',
                }}>
                  {saving ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'account' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

            {/* Account info */}
            <div style={{
              background: 'var(--bg-2)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)', padding: '28px',
            }}>
              <h2 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '20px' }}>Account information</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {[
                  { label: 'Email', value: user?.email },
                  { label: 'Member since', value: user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—' },
                  { label: 'Login method', value: 'Google OAuth' },
                ].map(item => (
                  <div key={item.label} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '12px 0', borderBottom: '1px solid var(--border)',
                  }}>
                    <span style={{ fontSize: '13px', color: 'var(--text-3)' }}>{item.label}</span>
                    <span style={{ fontSize: '13px', color: 'var(--text)', fontFamily: item.label === 'Email' ? 'var(--font-mono)' : 'inherit' }}>
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Danger zone */}
            <div style={{
              background: 'rgba(248,113,113,0.05)', border: '1px solid rgba(248,113,113,0.2)',
              borderRadius: 'var(--radius-lg)', padding: '28px',
            }}>
              <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#f87171', marginBottom: '8px' }}>Danger zone</h2>
              <p style={{ fontSize: '13px', color: 'var(--text-3)', marginBottom: '16px' }}>
                Sign out from all devices or delete your account permanently.
              </p>
              <a href="/api/auth/logout" style={{
                display: 'inline-block', padding: '9px 18px', borderRadius: 'var(--radius)',
                background: 'transparent', color: 'var(--text-2)',
                border: '1px solid var(--border)', fontSize: '13px',
                textDecoration: 'none',
              }}>
                Sign out
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}