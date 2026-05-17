import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useStore from '../store/useStore'

const GREEN = '#00B14F'
const FONT = "'DM Sans', sans-serif"

export default function AdminLogin() {
  const navigate = useNavigate()
  const adminLogin = useStore((s) => s.adminLogin)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const ok = await adminLogin(password)
      if (ok) navigate('/admin')
      else setError('Invalid password')
    } catch {
      setError('Invalid password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#FFFFFF',
        fontFamily: FONT,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 400,
          background: '#FFFFFF',
          border: '1px solid #E8E8E8',
          borderRadius: 12,
          padding: 28,
          boxSizing: 'border-box',
        }}
      >
        <Link to="/" style={{ fontSize: 13, color: '#666666', textDecoration: 'none' }}>
          ← Home
        </Link>
        <h1 style={{ margin: '16px 0 8px', fontSize: 22, fontWeight: 700 }}>Credit Officer Portal</h1>
        <p style={{ margin: '0 0 24px', fontSize: 14, color: '#666666' }}>DriverWealth · GXS Bank</p>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Officer password"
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
        <p style={{ marginTop: 16, fontSize: 12, color: '#999999', textAlign: 'center' }}>Demo: admin123</p>
      </div>
    </div>
  )
}
