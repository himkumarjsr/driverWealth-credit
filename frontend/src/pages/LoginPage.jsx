import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useStore from '../store/useStore'

const GREEN = '#00B14F'
const FONT = "'DM Sans', sans-serif"

const CHAT_DEMO = {
  id: 'ID003',
  pw: 'CHAT2025',
  name: 'Rizki',
  hint: 'New — consent + AI onboarding chat',
}

const DEMOS = [
  { id: 'ID001', pw: 'B1234XYZ', name: 'Budi' },
  { id: 'SG002', pw: 'SKB5678Y', name: 'Priya' },
  { id: 'SG001', pw: 'SFG1234X', name: 'Ahmad' },
  { id: 'SG003', pw: 'SJK9012Z', name: 'Mei Lin' },
  { id: 'SG004', pw: 'SLA3456W', name: 'Nurul' },
]

const shell = {
  minHeight: '100vh',
  background: '#FFFFFF',
  fontFamily: FONT,
  color: '#111111',
  maxWidth: 430,
  margin: '0 auto',
  display: 'flex',
  flexDirection: 'column',
}

export default function LoginPage() {
  const navigate = useNavigate()
  const login = useStore((s) => s.login)
  const [driverId, setDriverId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const path = await login(driverId.trim(), password)
      navigate(path)
    } catch {
      setError('Invalid driver ID or password')
    } finally {
      setLoading(false)
    }
  }

  function fillDemo(d) {
    setDriverId(d.id)
    setPassword(d.pw)
  }

  return (
    <div style={shell}>
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid #E8E8E8',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Link to="/" style={{ fontSize: 13, color: '#666666', textDecoration: 'none' }}>
          ← Back
        </Link>
        <Link to="/admin/login" style={{ fontSize: 13, color: GREEN, fontWeight: 600, textDecoration: 'none' }}>
          Credit Officer →
        </Link>
      </div>

      <div style={{ flex: 1, padding: '24px 20px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            background: '#F0FFF6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 28,
            marginBottom: 12,
          }}
        >
          🔔
        </div>
        <p style={{ fontSize: 13, color: '#666666', textAlign: 'center', lineHeight: 1.5, margin: '0 0 20px', maxWidth: 320 }}>
          Optional bell invite in the Grab app — drivers join when they are ready. No forced onboarding.
        </p>

        <button
          type="button"
          onClick={() => fillDemo(CHAT_DEMO)}
          style={{
            width: '100%',
            maxWidth: 340,
            marginBottom: 16,
            padding: '14px 16px',
            borderRadius: 12,
            border: `2px solid ${driverId === CHAT_DEMO.id ? GREEN : GREEN}`,
            background: driverId === CHAT_DEMO.id ? '#E8F5EE' : '#F0FFF6',
            textAlign: 'left',
            cursor: 'pointer',
            fontFamily: FONT,
          }}
        >
          <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: GREEN, textTransform: 'uppercase' }}>
            Test onboarding chat
          </p>
          <p style={{ margin: '6px 0 0', fontSize: 15, fontWeight: 700, color: '#111' }}>
            {CHAT_DEMO.name} · {CHAT_DEMO.id} / {CHAT_DEMO.pw}
          </p>
          <p style={{ margin: '4px 0 0', fontSize: 12, color: '#666' }}>{CHAT_DEMO.hint}</p>
        </button>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 24 }}>
          {DEMOS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => fillDemo(d)}
              style={{
                fontSize: 12,
                padding: '8px 12px',
                borderRadius: 20,
                border: `1px solid ${driverId === d.id ? GREEN : '#E0E0E0'}`,
                background: driverId === d.id ? '#F0FFF6' : '#FFFFFF',
                color: '#333333',
                fontFamily: FONT,
                cursor: 'pointer',
              }}
            >
              <span style={{ color: GREEN, fontWeight: 700 }}>{d.id}</span> {d.name}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          style={{
            width: '100%',
            background: '#FFFFFF',
            border: '1px solid #E8E8E8',
            borderRadius: 12,
            padding: 20,
            boxSizing: 'border-box',
          }}
        >
          <h1 style={{ margin: '0 0 16px', fontSize: 20, fontWeight: 700, textAlign: 'center' }}>Driver login</h1>
          <input
            style={{
              width: '100%',
              boxSizing: 'border-box',
              border: '1px solid #E0E0E0',
              borderRadius: 8,
              padding: '12px 14px',
              fontSize: 14,
              marginBottom: 12,
              fontFamily: FONT,
            }}
            placeholder="Driver ID"
            value={driverId}
            onChange={(e) => setDriverId(e.target.value)}
          />
          <input
            type="password"
            style={{
              width: '100%',
              boxSizing: 'border-box',
              border: '1px solid #E0E0E0',
              borderRadius: 8,
              padding: '12px 14px',
              fontSize: 14,
              marginBottom: 12,
              fontFamily: FONT,
            }}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p style={{ color: '#D32F2F', fontSize: 13, margin: '0 0 12px' }}>{error}</p>}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: 14,
              background: loading ? '#BDBDBD' : GREEN,
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 10,
              fontSize: 15,
              fontWeight: 600,
              fontFamily: FONT,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}
