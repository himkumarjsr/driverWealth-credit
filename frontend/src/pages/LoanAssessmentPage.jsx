import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import client from '../api/client'

const GREEN = '#00B14F'
const BORDER = '#E0E0E0'
const MUTED = '#666666'
const TEXT = '#111111'

const LOADING_MESSAGES = [
  'Agent is investigating…',
  'Calling financial profile tool…',
  'Checking GrabPay transactions…',
  'Building verdict…',
]

const card = {
  background: '#fff',
  border: `1px solid ${BORDER}`,
  borderRadius: 12,
  padding: 20,
  marginBottom: 16,
}

function SignalColumn({ title, positive, negative, accent }) {
  return (
    <div style={{ flex: 1, minWidth: 200 }}>
      <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: accent || MUTED, marginBottom: 12 }}>
        {title}
      </p>
      <p style={{ fontSize: 11, fontWeight: 600, color: GREEN, marginBottom: 6 }}>Positive</p>
      <ul style={{ fontSize: 13, color: '#444', paddingLeft: 0, listStyle: 'none', marginBottom: 12 }}>
        {(positive || []).map((s, i) => (
          <li key={i} style={{ marginBottom: 4 }}>
            ✓ {s}
          </li>
        ))}
      </ul>
      <p style={{ fontSize: 11, fontWeight: 600, color: '#B71C1C', marginBottom: 6 }}>Negative</p>
      <ul style={{ fontSize: 13, color: '#444', paddingLeft: 0, listStyle: 'none' }}>
        {(negative || []).map((s, i) => (
          <li key={i} style={{ marginBottom: 4 }}>
            ✗ {s}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function LoanAssessmentPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadMsg, setLoadMsg] = useState(0)
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let i = 0
    const timer = setInterval(() => {
      i = (i + 1) % LOADING_MESSAGES.length
      setLoadMsg(i)
    }, 1800)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    client
      .get(`/admin/loans/${id}`)
      .then((r) => setData(r.data))
      .finally(() => setLoading(false))
  }, [id])

  async function decide(decision) {
    setSubmitting(true)
    try {
      await client.post(`/admin/loans/${id}/decide`, { decision, notes })
      navigate('/admin')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F8F9FA',
          fontFamily: "'DM Sans', system-ui, sans-serif",
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            border: `3px solid ${BORDER}`,
            borderTopColor: GREEN,
            animation: 'spin 1s linear infinite',
            marginBottom: 24,
          }}
        />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <p
          style={{
            fontSize: 15,
            color: MUTED,
            animation: 'pulse 1.5s ease-in-out infinite',
          }}
        >
          {LOADING_MESSAGES[loadMsg]}
        </p>
        <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.45} }`}</style>
      </div>
    )
  }

  if (!data) {
    return (
      <div style={{ padding: 32, fontFamily: "'DM Sans', system-ui, sans-serif" }}>
        <p>Application not found.</p>
        <Link to="/admin" style={{ color: GREEN }}>
          ← Queue
        </Link>
      </div>
    )
  }

  const { loan, driver, health_score: hs } = data
  const assessment = loan.llm_assessment || {}
  const s = driver.structured || {}
  const u = driver.unstructured || {}
  const tx = assessment.transaction_analysis || {}
  const cy = driver.currency || loan.currency || ''

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#F8F9FA',
        fontFamily: "'DM Sans', system-ui, sans-serif",
        paddingBottom: 88,
      }}
    >
      <header style={{ background: '#fff', borderBottom: `1px solid ${BORDER}`, padding: '16px 32px' }}>
        <Link to="/admin" style={{ fontSize: 14, color: MUTED, textDecoration: 'none' }}>
          ← Loan queue
        </Link>
        <h1 style={{ fontSize: 20, fontWeight: 700, margin: '8px 0 0' }}>
          Loan assessment · {driver.name}
        </h1>
      </header>

      <div
        style={{
          maxWidth: 1280,
          margin: '0 auto',
          padding: '24px 32px',
          display: 'grid',
          gridTemplateColumns: 'minmax(280px, 1fr) minmax(360px, 1.4fr)',
          gap: 24,
          alignItems: 'start',
        }}
      >
        {/* Left column */}
        <div>
          <div style={{ ...card, display: 'flex', alignItems: 'center', gap: 16 }}>
            <span
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: GREEN,
                color: '#fff',
                fontWeight: 700,
                fontSize: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {driver.avatar}
            </span>
            <div>
              <p style={{ fontWeight: 700, fontSize: 18, margin: 0 }}>{driver.name}</p>
              <p style={{ fontSize: 14, color: MUTED, margin: '4px 0 0' }}>
                {driver.city} · {driver.country} · ⭐ {driver.rating} · {driver.total_trips?.toLocaleString()} trips
              </p>
            </div>
          </div>

          <div style={card}>
            <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: MUTED, marginBottom: 12 }}>
              Health score breakdown
            </p>
            <p style={{ fontSize: 36, fontWeight: 700, color: hs?.color || GREEN, margin: '0 0 4px' }}>
              {hs?.score ?? '—'}
              <span style={{ fontSize: 14, fontWeight: 600, color: MUTED, marginLeft: 8 }}>{hs?.label}</span>
            </p>
            {(hs?.breakdown || []).map((row) => (
              <div
                key={row.factor}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 12,
                  padding: '8px 0',
                  borderBottom: '1px solid #F0F0F0',
                }}
              >
                <span style={{ color: MUTED }}>{row.factor}</span>
                <span style={{ fontWeight: 600 }}>
                  {row.score}/{row.max}
                </span>
              </div>
            ))}
          </div>

          <div style={card}>
            <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: MUTED, marginBottom: 8 }}>
              Loan details
            </p>
            <p style={{ fontWeight: 700, fontSize: 20, margin: 0 }}>
              {cy} {loan.loan_amount?.toLocaleString()}
            </p>
            <p style={{ fontSize: 14, color: MUTED, marginTop: 8 }}>
              {loan.tenure_months} months · {loan.purpose_label || loan.purpose_code}
            </p>
            <p style={{ fontSize: 12, color: MUTED, marginTop: 8 }}>Status: {loan.status}</p>
          </div>

          <div style={{ ...card, background: '#E8F5EE', border: `1px solid ${GREEN}` }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: GREEN, marginBottom: 8 }}>Driver statement</p>
            <p style={{ fontSize: 14, color: '#444', fontStyle: 'italic', lineHeight: 1.6, margin: 0 }}>
              &ldquo;{u.loan_purpose_statement || '—'}&rdquo;
            </p>
          </div>
        </div>

        {/* Right column */}
        <div>
          {(assessment.tool_log || []).length > 0 && (
            <div style={{ ...card, marginBottom: 16 }}>
              <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 16 }}>Agent investigation timeline</p>
              {(assessment.tool_log || []).map((step, i) => (
                <div
                  key={i}
                  style={{
                    border: `1px solid ${step.output?.gambling_detected ? '#D32F2F' : BORDER}`,
                    borderRadius: 10,
                    padding: 14,
                    marginBottom: 10,
                    background: step.output?.gambling_detected ? '#FFEBEE' : '#FAFAFA',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 700 }}>
                      {step.tool_icon} Round {step.round} · {step.tool_label}
                    </span>
                    <span style={{ fontSize: 11, color: MUTED, fontFamily: 'monospace' }}>
                      {step.duration_ms != null ? `${step.duration_ms}ms` : ''}
                    </span>
                  </div>
                  <p style={{ fontSize: 13, color: '#444', margin: '8px 0 0' }}>{step.finding}</p>
                  {(step.output?.gambling_transactions || []).length > 0 && (
                    <ul style={{ fontSize: 12, color: '#B71C1C', marginTop: 8, paddingLeft: 18 }}>
                      {step.output.gambling_transactions.map((t, j) => (
                        <li key={j}>{t}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
              {((assessment.tools_skipped || assessment.tools_not_called) || []).length > 0 && (
                <p style={{ fontSize: 12, color: MUTED }}>
                  Skipped (not needed): {(assessment.tools_skipped || assessment.tools_not_called || []).join(', ')}
                </p>
              )}
              <p style={{ fontSize: 11, color: MUTED, marginTop: 12, fontFamily: 'monospace' }}>
                in {assessment.tokens_in ?? '—'} · out {assessment.tokens_out ?? '—'} · ${assessment.cost_usd ?? 0} ·{' '}
                {assessment.duration_ms ?? '—'}ms
              </p>
            </div>
          )}

          <div
            style={{
              borderRadius: 12,
              border: `2px solid ${assessment.verdict_color || BORDER}`,
              background: assessment.verdict_bg || '#fff',
              padding: 24,
              marginBottom: 16,
            }}
          >
            <p style={{ fontSize: 18, fontWeight: 700, margin: 0, color: assessment.verdict_color || TEXT }}>
              {assessment.verdict_label || 'Assessment pending'}
            </p>
            {assessment.verdict_explanation && (
              <p style={{ fontSize: 14, color: '#444', marginTop: 12, lineHeight: 1.5 }}>
                {assessment.verdict_explanation}
              </p>
            )}
            <p style={{ fontSize: 13, color: MUTED, marginTop: 12 }}>
              Recommendation: <strong>{assessment.recommendation}</strong> · Confidence:{' '}
              {assessment.confidence} · Risk: {assessment.risk_rating}
            </p>
            {assessment.for_officer && (
              <p style={{ fontSize: 14, fontWeight: 600, marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(0,0,0,0.08)' }}>
                Officer focus: {assessment.for_officer}
              </p>
            )}
            <p style={{ fontSize: 11, color: MUTED, marginTop: 8, fontFamily: 'monospace' }}>
              {assessment.model_used || assessment.provider || 'model pending'}
            </p>
          </div>

          {(assessment.key_findings || []).length > 0 && (
            <div style={card}>
              <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: MUTED, marginBottom: 12 }}>
                Key findings
              </p>
              <ol style={{ fontSize: 14, color: '#444', paddingLeft: 20, margin: 0, lineHeight: 1.6 }}>
                {assessment.key_findings.map((f, i) => (
                  <li key={i} style={{ marginBottom: 8 }}>
                    {f}
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div style={card}>
            <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 16 }}>Structured vs unstructured comparison</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              <SignalColumn
                title="Structured signals"
                positive={assessment.structured_signals?.positive}
                negative={assessment.structured_signals?.negative}
              />
              <SignalColumn
                title="Unstructured signals"
                positive={assessment.unstructured_signals?.positive}
                negative={assessment.unstructured_signals?.negative}
                accent={GREEN}
              />
            </div>
            {assessment.unstructured_signals?.key_insight && (
              <p
                style={{
                  fontSize: 13,
                  background: '#E8F5EE',
                  padding: 12,
                  borderRadius: 8,
                  color: GREEN,
                  fontWeight: 600,
                  marginTop: 12,
                  marginBottom: 0,
                }}
              >
                Key insight: {assessment.unstructured_signals.key_insight}
              </p>
            )}
          </div>

          <div style={card}>
            <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: MUTED, marginBottom: 12 }}>
              Transaction analysis
            </p>
            {tx.gambling_detected && (
              <div
                style={{
                  background: '#FFEBEE',
                  border: '1px solid #D32F2F',
                  borderRadius: 8,
                  padding: 12,
                  marginBottom: 12,
                  fontSize: 13,
                  color: '#B71C1C',
                  fontWeight: 600,
                }}
              >
                ⚠️ Gambling detected
                {(tx.gambling_transactions || []).length > 0 && (
                  <ul style={{ fontWeight: 400, marginTop: 8, paddingLeft: 18 }}>
                    {tx.gambling_transactions.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
            <p style={{ fontSize: 13, color: '#444', marginBottom: 8 }}>
              <strong>Spending pattern:</strong> {tx.spending_pattern || '—'}
            </p>
            {(tx.stress_signals || []).length > 0 && (
              <ul style={{ fontSize: 13, color: '#444', paddingLeft: 18 }}>
                {tx.stress_signals.map((sig, i) => (
                  <li key={i}>{sig}</li>
                ))}
              </ul>
            )}
          </div>

          <div style={card}>
            <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: MUTED, marginBottom: 12 }}>
              Patterns detected
            </p>
            <ol style={{ fontSize: 14, color: '#444', paddingLeft: 20, margin: 0, lineHeight: 1.6 }}>
              {(assessment.patterns_detected || []).map((p, i) => (
                <li key={i} style={{ marginBottom: 8 }}>
                  {p}
                </li>
              ))}
            </ol>
          </div>

          <div style={card}>
            <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: MUTED, marginBottom: 12 }}>
              LLM reasoning
            </p>
            <p style={{ fontSize: 14, color: '#444', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap' }}>
              {assessment.reasoning || '—'}
            </p>
          </div>

          {(assessment.what_traditional_scoring_missed || assessment.what_bank_missed) && (
            <div style={{ ...card, background: '#E8F5EE', border: `1px solid ${GREEN}` }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: GREEN, marginBottom: 8 }}>
                What traditional scoring missed
              </p>
              <p style={{ fontSize: 14, color: '#444', margin: 0, lineHeight: 1.6 }}>
                {assessment.what_traditional_scoring_missed || assessment.what_bank_missed}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Sticky bottom bar */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: '#fff',
          borderTop: `1px solid ${BORDER}`,
          padding: '12px 32px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 12,
          zIndex: 50,
          boxShadow: '0 -4px 20px rgba(0,0,0,0.06)',
        }}
      >
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Officer notes for the record…"
          style={{
            flex: '1 1 200px',
            minHeight: 40,
            border: `1px solid ${BORDER}`,
            borderRadius: 8,
            padding: '8px 12px',
            fontSize: 14,
            resize: 'vertical',
          }}
        />
        <button
          type="button"
          disabled={submitting}
          onClick={() => decide('approved')}
          style={{
            background: GREEN,
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            padding: '10px 20px',
            fontWeight: 600,
            cursor: submitting ? 'not-allowed' : 'pointer',
            opacity: submitting ? 0.6 : 1,
          }}
        >
          Approve
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={() => decide('rejected')}
          style={{
            background: '#fff',
            color: '#B71C1C',
            border: '1px solid #D32F2F',
            borderRadius: 8,
            padding: '10px 20px',
            fontWeight: 600,
            cursor: submitting ? 'not-allowed' : 'pointer',
            opacity: submitting ? 0.6 : 1,
          }}
        >
          Reject
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={() => decide('more_info')}
          style={{
            background: '#fff',
            color: TEXT,
            border: `1px solid ${BORDER}`,
            borderRadius: 8,
            padding: '10px 20px',
            fontWeight: 600,
            cursor: submitting ? 'not-allowed' : 'pointer',
            opacity: submitting ? 0.6 : 1,
          }}
        >
          More Info
        </button>
      </div>
    </div>
  )
}
