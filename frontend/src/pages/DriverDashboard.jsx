import { useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useStore from '../store/useStore'

const GREEN = '#00B14F'
const FONT = "'DM Sans', sans-serif"

const card = {
  background: '#FFFFFF',
  border: '1px solid #E8E8E8',
  borderRadius: 12,
  padding: 16,
  marginBottom: 12,
}

function daysUntil(expiry) {
  if (!expiry) return null
  const end = new Date(expiry)
  const now = new Date()
  return Math.ceil((end - now) / (1000 * 60 * 60 * 24))
}

export default function DriverDashboard() {
  const navigate = useNavigate()
  const logout = useStore((s) => s.logout)
  const name = useStore((s) => s.name)
  const avatar = useStore((s) => s.avatar)
  const currency = useStore((s) => s.currency)
  const profile = useStore((s) => s.profile)
  const loans = useStore((s) => s.loans)
  const fetchProfile = useStore((s) => s.fetchProfile)
  const fetchLoans = useStore((s) => s.fetchLoans)

  useEffect(() => {
    fetchProfile()
    fetchLoans()
  }, [fetchProfile, fetchLoans])

  const sc = profile?.structured || {}
  const income = sc.monthly_income || 0
  const vehicleEmi = sc.vehicle_loan_emi || 0
  const otherEmi = sc.other_loan_emi || 0
  const expenses = sc.monthly_expenses || 0
  const surplus = profile?.surplus ?? income - vehicleEmi - otherEmi - expenses

  const insuranceDays = useMemo(
    () => daysUntil(sc.insurance_expiry),
    [sc.insurance_expiry]
  )

  const latestLoan = loans?.[0]
  const score = profile?.health_score ?? 0
  const scoreColor = profile?.score_color || '#666666'
  const breakdown = profile?.score_breakdown || []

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
      <header
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid #E8E8E8',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: GREEN,
              color: '#FFFFFF',
              fontSize: 12,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {avatar}
          </span>
          <span style={{ fontWeight: 600, fontSize: 14 }}>{name}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            logout()
            navigate('/')
          }}
          style={{
            fontSize: 12,
            color: '#666666',
            border: '1px solid #E0E0E0',
            background: '#FFFFFF',
            borderRadius: 6,
            padding: '6px 10px',
            fontFamily: FONT,
            cursor: 'pointer',
          }}
        >
          Logout
        </button>
      </header>

      <main style={{ padding: 16 }}>
        <div style={{ ...card, display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 48, fontWeight: 700, color: scoreColor, lineHeight: 1 }}>
            {score}
          </span>
          <div>
            <p style={{ margin: 0, fontWeight: 700, color: scoreColor, fontSize: 16 }}>
              {profile?.score_label || '—'}
            </p>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: '#666666' }}>
              Health score · financial wellness
            </p>
          </div>
        </div>

        {breakdown.length > 0 && (
          <div style={card}>
            <p style={{ margin: '0 0 12px', fontSize: 11, fontWeight: 700, color: '#666666', textTransform: 'uppercase' }}>
              Score breakdown
            </p>
            {breakdown.map((b) => (
              <div key={b.factor} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                  <span style={{ fontWeight: 600 }}>{b.factor}</span>
                  <span style={{ color: GREEN, fontWeight: 600 }}>
                    {b.score}/{b.max}
                  </span>
                </div>
                <div style={{ height: 4, background: '#EEEEEE', borderRadius: 4 }}>
                  <div
                    style={{
                      height: 4,
                      background: GREEN,
                      borderRadius: 4,
                      width: `${b.max ? (b.score / b.max) * 100 : 0}%`,
                    }}
                  />
                </div>
                <p style={{ margin: '4px 0 0', fontSize: 11, color: '#888888' }}>{b.detail}</p>
              </div>
            ))}
          </div>
        )}

        <div style={card}>
          <p style={{ margin: '0 0 12px', fontSize: 11, fontWeight: 700, color: '#666666', textTransform: 'uppercase' }}>
            Money breakdown
          </p>
          {[
            { label: 'Monthly income', value: income, color: GREEN },
            { label: 'Vehicle loan EMI', value: -vehicleEmi, color: '#E65100' },
            { label: 'Other loan EMI', value: -otherEmi, color: '#E65100' },
            { label: 'Living expenses', value: -expenses, color: '#666666' },
          ].map((row) => (
            <div
              key={row.label}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13,
                padding: '6px 0',
                borderBottom: '1px solid #F0F0F0',
              }}
            >
              <span>{row.label}</span>
              <span style={{ fontWeight: 600, color: row.color }}>
                {row.value < 0 ? '−' : ''}
                {currency} {Math.abs(row.value).toLocaleString()}
              </span>
            </div>
          ))}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 15,
              fontWeight: 700,
              paddingTop: 10,
              marginTop: 4,
            }}
          >
            <span>Monthly surplus</span>
            <span style={{ color: '#0D47A1' }}>
              {currency} {Math.max(surplus, 0).toLocaleString()}
            </span>
          </div>
        </div>

        {insuranceDays !== null && insuranceDays <= 60 && (
          <div
            style={{
              ...card,
              borderColor: insuranceDays <= 14 ? '#D32F2F' : '#F57C00',
              background: insuranceDays <= 14 ? '#FFEBEE' : '#FFF3E0',
            }}
          >
            <p style={{ margin: 0, fontWeight: 700, color: insuranceDays <= 14 ? '#B71C1C' : '#E65100' }}>
              Insurance alert
            </p>
            <p style={{ margin: '8px 0 0', fontSize: 13, color: '#444444' }}>
              Vehicle insurance renews in {insuranceDays} day{insuranceDays === 1 ? '' : 's'}.
              {insuranceDays <= 14 ? ' Renew soon to protect your score.' : ' Plan renewal ahead of time.'}
            </p>
          </div>
        )}

        {latestLoan ? (
          <Link
            to="/loan/status"
            style={{
              ...card,
              display: 'block',
              textDecoration: 'none',
              color: 'inherit',
              borderColor: '#FFB74D',
              background: '#FFF8E1',
            }}
          >
            <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: '#E65100', textTransform: 'uppercase' }}>
              Loan application
            </p>
            <p style={{ margin: '8px 0 0', fontWeight: 600 }}>
              {latestLoan.currency} {latestLoan.loan_amount?.toLocaleString()} — {latestLoan.status}
            </p>
            <p style={{ margin: '8px 0 0', fontSize: 13, color: GREEN }}>View status →</p>
          </Link>
        ) : (
          <div style={{ ...card, border: `2px solid ${GREEN}`, background: '#F0FFF6' }}>
            <p style={{ margin: 0, fontWeight: 700, color: GREEN }}>Need a loan?</p>
            <p style={{ margin: '8px 0 16px', fontSize: 13, color: '#444444', lineHeight: 1.5 }}>
              Apply with your full financial profile. Our AI reads structured numbers and your story.
            </p>
            <Link
              to="/loan/apply"
              style={{
                display: 'inline-block',
                padding: '12px 20px',
                background: GREEN,
                color: '#FFFFFF',
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Apply for loan →
            </Link>
          </div>
        )}
      </main>
    </div>
  )
}
