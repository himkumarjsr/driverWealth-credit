import { useEffect } from 'react'
import { Link } from 'react-router-dom'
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

const STATUS_CARDS = {
  pending: {
    title: 'Under review',
    body: 'Our AI is analysing your full financial profile. Decision within 24 hours.',
    border: '#FFB74D',
    bg: '#FFF8E1',
    titleColor: '#E65100',
  },
  approved: {
    title: 'Approved',
    body: 'Your loan has been approved. GXS will contact you with terms.',
    border: GREEN,
    bg: '#F0FFF6',
    titleColor: GREEN,
  },
  rejected: {
    title: 'Not approved',
    body: 'Build savings and reduce debt, then reapply in 90 days.',
    border: '#EF9A9A',
    bg: '#FFEBEE',
    titleColor: '#B71C1C',
  },
  more_info: {
    title: 'More information needed',
    body: 'Please contact support with updated documents.',
    border: '#90CAF9',
    bg: '#E3F2FD',
    titleColor: '#0D47A1',
  },
}

export default function LoanStatusPage() {
  const loans = useStore((s) => s.loans)
  const fetchLoans = useStore((s) => s.fetchLoans)

  useEffect(() => {
    fetchLoans()
  }, [fetchLoans])

  const loan = loans?.[0]

  if (!loan) {
    return (
      <div
        style={{
          minHeight: '100vh',
          maxWidth: 430,
          margin: '0 auto',
          padding: 16,
          fontFamily: FONT,
          background: '#FFFFFF',
        }}
      >
        <Link to="/dashboard" style={{ fontSize: 13, color: '#666666', textDecoration: 'none' }}>
          ← Dashboard
        </Link>
        <p style={{ marginTop: 32, textAlign: 'center', color: '#666666' }}>No loan applications yet.</p>
        <Link
          to="/loan/apply"
          style={{
            display: 'block',
            textAlign: 'center',
            marginTop: 16,
            padding: 14,
            background: GREEN,
            color: '#FFFFFF',
            borderRadius: 10,
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          Apply now
        </Link>
      </div>
    )
  }

  const status = loan.status
  const meta = STATUS_CARDS[status] || STATUS_CARDS.pending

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
        <Link to="/dashboard" style={{ fontSize: 13, color: '#666666', textDecoration: 'none' }}>
          ← Dashboard
        </Link>
        <h1 style={{ margin: '8px 0 0', fontSize: 18, fontWeight: 700 }}>Loan status</h1>
      </header>

      <main style={{ padding: 16 }}>
        <div style={card}>
          <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: '#666666', textTransform: 'uppercase' }}>
            Application
          </p>
          <p style={{ margin: '8px 0 0', fontSize: 24, fontWeight: 700 }}>
            {loan.currency} {loan.loan_amount?.toLocaleString()}
          </p>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#666666' }}>
            {loan.tenure_months} months · {loan.purpose_label || loan.purpose_code}
          </p>
        </div>

        <div
          style={{
            ...card,
            borderColor: meta.border,
            background: meta.bg,
          }}
        >
          <p style={{ margin: 0, fontWeight: 700, color: meta.titleColor }}>{meta.title}</p>
          <p style={{ margin: '8px 0 0', fontSize: 13, color: '#444444', lineHeight: 1.5 }}>
            {loan.officer_notes || meta.body}
          </p>
        </div>
      </main>
    </div>
  )
}
