import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import client from '../api/client'
import useStore from '../store/useStore'

const GREEN = '#00B14F'
const BORDER = '#E0E0E0'
const MUTED = '#666666'

function VerdictBadge({ loan }) {
  const label = loan.verdict_label || (loan.llm_assessment ? 'Assessed' : 'Pending AI')
  const color = loan.verdict_color || '#9E9E9E'
  const bg = loan.llm_assessment?.verdict_bg || '#F5F5F5'
  return (
    <span
      style={{
        fontSize: 11,
        fontWeight: 700,
        padding: '4px 10px',
        borderRadius: 999,
        color,
        background: bg,
        display: 'inline-block',
        maxWidth: 200,
        lineHeight: 1.3,
      }}
    >
      {label}
    </span>
  )
}

function LoanTable({ loans, emptyMessage }) {
  if (!loans.length) {
    return <p style={{ fontSize: 14, color: MUTED, padding: '16px 0' }}>{emptyMessage}</p>
  }
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr style={{ textAlign: 'left', color: MUTED, borderBottom: `1px solid ${BORDER}` }}>
            <th style={{ padding: '12px 16px 12px 0' }}>Driver</th>
            <th style={{ padding: '12px 16px 12px 0' }}>Health score</th>
            <th style={{ padding: '12px 16px 12px 0' }}>Amount</th>
            <th style={{ padding: '12px 16px 12px 0' }}>Purpose</th>
            <th style={{ padding: '12px 16px 12px 0' }}>Verdict</th>
            <th style={{ padding: '12px 0' }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {loans.map((loan) => (
            <tr key={loan.loan_id} style={{ borderBottom: '1px solid #F0F0F0' }}>
              <td style={{ padding: '14px 16px 14px 0', fontWeight: 600 }}>
                {loan.driver_name}
                <span style={{ color: '#999', fontWeight: 400, marginLeft: 6 }}>{loan.driver_country}</span>
              </td>
              <td style={{ padding: '14px 16px 14px 0' }}>
                <span style={{ fontWeight: 700, color: loan.score_color || GREEN }}>{loan.health_score}</span>
                <span style={{ display: 'block', fontSize: 11, color: MUTED }}>{loan.score_label}</span>
              </td>
              <td style={{ padding: '14px 16px 14px 0', fontFamily: 'monospace' }}>
                {loan.currency} {loan.loan_amount?.toLocaleString()}
              </td>
              <td style={{ padding: '14px 16px 14px 0', color: MUTED, maxWidth: 180 }}>
                {loan.purpose_label || loan.purpose_code}
              </td>
              <td style={{ padding: '14px 16px 14px 0' }}>
                <VerdictBadge loan={loan} />
              </td>
              <td style={{ padding: '14px 0' }}>
                <Link
                  to={`/admin/loan/${loan.loan_id}`}
                  style={{ color: GREEN, fontWeight: 600, textDecoration: 'none' }}
                >
                  Review →
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  const adminLogout = useStore((s) => s.adminLogout)
  const [loans, setLoans] = useState([])
  const [stats, setStats] = useState(null)

  useEffect(() => {
    client.get('/admin/loans').then((r) => setLoans(r.data))
    client.get('/admin/stats').then((r) => setStats(r.data))
  }, [])

  const sectionA = loans.filter(
    (l) => !l.llm_assessment || l.verdict_type === 'NEEDS_HUMAN'
  )
  const sectionB = loans.filter(
    (l) => l.verdict_type === 'CLEAR_VERDICT' || l.verdict_type === 'PARTIAL_VERDICT'
  )

  const statCards = stats
    ? [
        ['Total', stats.total],
        ['Pending', stats.pending],
        ['Approved', stats.approved],
        ['Rejected', stats.rejected],
        ['Tokens used', stats.total_tokens?.toLocaleString?.() ?? stats.total_tokens ?? 0],
        ['AI cost', `$${stats.total_cost_usd ?? '0.0000'}`],
      ]
    : []

  return (
    <div style={{ minHeight: '100vh', background: '#F8F9FA', fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <header
        style={{
          background: '#fff',
          borderBottom: `1px solid ${BORDER}`,
          padding: '16px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>Credit Officer Portal</h1>
          <p style={{ fontSize: 14, color: MUTED, margin: '4px 0 0' }}>DriverWealth · Loan queue</p>
        </div>
        <button
          type="button"
          onClick={() => {
            adminLogout()
            navigate('/')
          }}
          style={{
            background: '#fff',
            border: `1px solid ${BORDER}`,
            borderRadius: 8,
            padding: '8px 16px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Logout
        </button>
      </header>

      {stats && (
        <div
          style={{
            maxWidth: 1152,
            margin: '0 auto',
            padding: '24px 32px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 16,
          }}
        >
          {statCards.map(([label, val]) => (
            <div
              key={label}
              style={{
                background: '#fff',
                border: `1px solid ${BORDER}`,
                borderRadius: 12,
                padding: 20,
                textAlign: 'center',
              }}
            >
              <p style={{ fontSize: 28, fontWeight: 700, color: GREEN, margin: 0 }}>{val}</p>
              <p style={{ fontSize: 12, color: MUTED, marginTop: 8 }}>{label}</p>
            </div>
          ))}
        </div>
      )}

      <main style={{ maxWidth: 1152, margin: '0 auto', padding: '0 32px 48px' }}>
        <section style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>
            Section A — Human review required
          </h2>
          <p style={{ fontSize: 13, color: MUTED, marginBottom: 16 }}>
            NEEDS_HUMAN verdict or no LLM assessment yet
          </p>
          <div
            style={{
              background: '#fff',
              border: `1px solid ${BORDER}`,
              borderRadius: 12,
              padding: '8px 20px 20px',
            }}
          >
            <LoanTable
              loans={sectionA}
              emptyMessage="No applications in this queue."
            />
          </div>
        </section>

        <section>
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>
            Section B — AI verdict ready
          </h2>
          <p style={{ fontSize: 13, color: MUTED, marginBottom: 16 }}>
            CLEAR_VERDICT or PARTIAL_VERDICT — review AI reasoning before deciding
          </p>
          <div
            style={{
              background: '#fff',
              border: `1px solid ${BORDER}`,
              borderRadius: 12,
              padding: '8px 20px 20px',
            }}
          >
            <LoanTable
              loans={sectionB}
              emptyMessage="No applications with AI verdict yet."
            />
          </div>
        </section>
      </main>
    </div>
  )
}
