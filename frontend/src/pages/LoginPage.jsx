import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useStore from '../store/useStore'

const GREEN = '#00B14F'
const FONT = "'DM Sans', sans-serif"

const DEMOS = [
  { id: 'ID001', pw: 'B1234XYZ', flag: '🇮🇩', name: 'Budi', badge: 'CRISIS', score: 37, desc: 'Insurance 9 days · Agent: CONDITIONAL_APPROVE' },
  { id: 'SG002', pw: 'SKB5678Y', flag: '🇸🇬', name: 'Priya', badge: 'STABLE', score: 91, desc: 'Zero debt · Agent: APPROVE fast path' },
  { id: 'SG001', pw: 'SFG1234X', flag: '🇸🇬', name: 'Ahmad', badge: 'FRAUD', score: 35, desc: 'GrabPay gambling · Agent: REJECT' },
  { id: 'SG003', pw: 'SJK9012Z', flag: '🇸🇬', name: 'Mei Lin', badge: 'RECOVERING', score: 54, desc: 'Score improving · Mandarin' },
  { id: 'SG004', pw: 'SLA3456W', flag: '🇸🇬', name: 'Nurul', badge: 'NEW', score: null, desc: 'No data · consent + onboarding' },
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
  const [selected, setSelected] = useState(null)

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
    setSelected(d.id)
    setError('')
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

        <p style={{ fontSize: 12, fontWeight: 600, color: '#666', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10, width: '100%', maxWidth: 340 }}>
          Choose a demo scenario
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, width: '100%', maxWidth: 340, marginBottom: 12 }}>
          {DEMOS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => fillDemo(d)}
              style={{
                textAlign: 'left',
                padding: 12,
                borderRadius: 10,
                border: `2px solid ${selected === d.id ? GREEN : '#E0E0E0'}`,
                background: selected === d.id ? '#F0FFF4' : '#FFFFFF',
                cursor: 'pointer',
                fontFamily: FONT,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span style={{ fontSize: 18 }}>{d.flag}</span>
                {d.score != null && <span style={{ fontSize: 14, fontWeight: 700, color: GREEN }}>{d.score}</span>}
              </div>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700 }}>{d.name}</p>
              <span style={{ fontSize: 10, fontWeight: 700, color: '#666' }}>{d.badge}</span>
            </button>
          ))}
        </div>
        {selected && (
          <p style={{ fontSize: 12, color: '#666', marginBottom: 20, padding: '8px 12px', background: '#F8F9FA', borderRadius: 8, maxWidth: 340, width: '100%' }}>
            {DEMOS.find((d) => d.id === selected)?.desc}
          </p>
        )}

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
