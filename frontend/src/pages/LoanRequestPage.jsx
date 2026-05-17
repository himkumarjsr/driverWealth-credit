import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import client from '../api/client'
import LanguageToggle from '../components/LanguageToggle'
import { loanUi } from '../i18n/driverUi'
import useStore from '../store/useStore'

const GREEN = '#00B14F'
const FONT = "'DM Sans', sans-serif"

const PURPOSES = [
  { code: 'insurance_vehicle_repair', label: 'Renew my vehicle insurance' },
  { code: 'vehicle_repair', label: 'Fix or service my vehicle' },
  { code: 'medical_emergency', label: 'Medical emergency' },
  { code: 'vehicle_upgrade', label: 'Upgrade my vehicle' },
  { code: 'education', label: 'School fees' },
  { code: 'other', label: 'Other' },
]

const card = {
  background: '#FFFFFF',
  border: '1px solid #E8E8E8',
  borderRadius: 12,
  padding: 16,
}

export default function LoanRequestPage() {
  const navigate = useNavigate()
  const driverId = useStore((s) => s.driverId)
  const currency = useStore((s) => s.currency)
  const lang = useStore((s) => s.lang)
  const fetchLoans = useStore((s) => s.fetchLoans)

  const presets =
    currency === 'IDR'
      ? [
          { v: 2000000, l: '2 juta' },
          { v: 5000000, l: '5 juta' },
          { v: 10000000, l: '10 juta' },
        ]
      : [
          { v: 1000, l: '1,000' },
          { v: 3000, l: '3,000' },
          { v: 5000, l: '5,000' },
          { v: 10000, l: '10,000' },
        ]

  const [step, setStep] = useState(1)
  const [amount, setAmount] = useState(presets[1]?.v || 5000)
  const [purpose, setPurpose] = useState(PURPOSES[0].code)
  const [tenure, setTenure] = useState(24)
  const [statement, setStatement] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const purposeLabel = PURPOSES.find((p) => p.code === purpose)?.label || purpose
  const emi = amount / Math.max(tenure, 1)

  const placeholder = loanUi(lang, 'purposePlaceholder')

  async function submit() {
    if (statement.trim().length < 50) {
      setError(loanUi(lang, 'minCharsError'))
      return
    }
    setLoading(true)
    setError('')
    try {
      await client.post('/loans/apply', {
        driver_id: driverId,
        loan_amount: amount,
        currency,
        purpose_code: purpose,
        purpose_label: purposeLabel,
        tenure_months: tenure,
        purpose_statement: statement.trim(),
      })
      await fetchLoans()
      navigate('/loan/status')
    } catch (e) {
      setError(e.response?.data?.detail || 'Could not submit application')
    } finally {
      setLoading(false)
    }
  }

  const steps = ['Amount', 'Purpose', 'Tenure', 'Your story']

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#FFFFFF',
        fontFamily: FONT,
        maxWidth: 430,
        margin: '0 auto',
        color: '#111111',
      }}
    >
      <header style={{ padding: '12px 16px', borderBottom: '1px solid #E8E8E8' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <Link to="/dashboard" style={{ fontSize: 13, color: '#666666', textDecoration: 'none' }}>
            ← Back
          </Link>
          <LanguageToggle compact />
        </div>
        <h1 style={{ margin: '8px 0 0', fontSize: 18, fontWeight: 700 }}>Apply for loan</h1>
        <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
          {steps.map((label, i) => (
            <div
              key={label}
              style={{
                flex: 1,
                textAlign: 'center',
                fontSize: 10,
                fontWeight: step === i + 1 ? 700 : 500,
                color: step >= i + 1 ? GREEN : '#BBBBBB',
              }}
            >
              <div
                style={{
                  height: 3,
                  background: step >= i + 1 ? GREEN : '#E8E8E8',
                  borderRadius: 2,
                  marginBottom: 4,
                }}
              />
              {label}
            </div>
          ))}
        </div>
      </header>

      <main style={{ padding: 16 }}>
        {step === 1 && (
          <section style={card}>
            <p style={{ margin: '0 0 12px', fontSize: 11, fontWeight: 700, color: '#666666', textTransform: 'uppercase' }}>
              Step 1 — Amount
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {presets.map((p) => (
                <button
                  key={p.v}
                  type="button"
                  onClick={() => setAmount(p.v)}
                  style={{
                    fontSize: 13,
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: `1px solid ${amount === p.v ? GREEN : '#E0E0E0'}`,
                    background: amount === p.v ? '#F0FFF6' : '#FFFFFF',
                    color: amount === p.v ? GREEN : '#333333',
                    fontFamily: FONT,
                    cursor: 'pointer',
                  }}
                >
                  {currency} {p.l}
                </button>
              ))}
            </div>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                marginTop: 12,
                border: '1px solid #E0E0E0',
                borderRadius: 8,
                padding: '10px 12px',
                fontSize: 14,
                fontFamily: FONT,
              }}
            />
          </section>
        )}

        {step === 2 && (
          <section style={{ ...card, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: '#666666', textTransform: 'uppercase' }}>
              Step 2 — Purpose
            </p>
            {PURPOSES.map((p) => (
              <label
                key={p.code}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontSize: 14,
                  cursor: 'pointer',
                  padding: 8,
                  borderRadius: 8,
                  border: purpose === p.code ? `1px solid ${GREEN}` : '1px solid transparent',
                  background: purpose === p.code ? '#F0FFF6' : 'transparent',
                }}
              >
                <input
                  type="radio"
                  name="purpose"
                  checked={purpose === p.code}
                  onChange={() => setPurpose(p.code)}
                  style={{ accentColor: GREEN }}
                />
                {p.label}
              </label>
            ))}
          </section>
        )}

        {step === 3 && (
          <section style={card}>
            <p style={{ margin: '0 0 12px', fontSize: 11, fontWeight: 700, color: '#666666', textTransform: 'uppercase' }}>
              Step 3 — Tenure: {tenure} months
            </p>
            <input
              type="range"
              min={6}
              max={36}
              step={6}
              value={tenure}
              onChange={(e) => setTenure(Number(e.target.value))}
              style={{ width: '100%', accentColor: GREEN }}
            />
            <p style={{ margin: '12px 0 0', fontSize: 14, color: '#444444' }}>
              Est. payment: {currency}{' '}
              {emi.toLocaleString(undefined, { maximumFractionDigits: 0 })}/mo
            </p>
          </section>
        )}

        {step === 4 && (
          <section style={card}>
            <p style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 600 }}>Step 4 — Tell us more</p>
            <p style={{ margin: '0 0 12px', fontSize: 12, color: '#666666', lineHeight: 1.5 }}>
              In your own words — the more you share, the better our AI can assess your application.
            </p>
            <textarea
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              placeholder={placeholder}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                minHeight: 120,
                border: '1px solid #E0E0E0',
                borderRadius: 8,
                padding: 12,
                fontSize: 14,
                fontFamily: FONT,
                resize: 'vertical',
              }}
            />
            <p style={{ margin: '6px 0 0', fontSize: 10, color: '#999999' }}>{statement.length}/50 min</p>
          </section>
        )}

        {error && <p style={{ color: '#D32F2F', fontSize: 13 }}>{error}</p>}

        <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              style={{
                flex: 1,
                padding: 14,
                border: `1px solid ${GREEN}`,
                background: '#FFFFFF',
                color: GREEN,
                borderRadius: 10,
                fontWeight: 600,
                fontFamily: FONT,
                cursor: 'pointer',
              }}
            >
              Back
            </button>
          )}
          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              style={{
                flex: 2,
                padding: 14,
                border: 'none',
                background: GREEN,
                color: '#FFFFFF',
                borderRadius: 10,
                fontWeight: 600,
                fontFamily: FONT,
                cursor: 'pointer',
              }}
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              disabled={loading}
              style={{
                flex: 2,
                padding: 14,
                border: 'none',
                background: loading ? '#BDBDBD' : GREEN,
                color: '#FFFFFF',
                borderRadius: 10,
                fontWeight: 600,
                fontFamily: FONT,
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'Submitting...' : 'Submit application'}
            </button>
          )}
        </div>
      </main>
    </div>
  )
}
