import { Link } from 'react-router-dom'

const GREEN = '#00B14F'
const GREEN_BG = '#E8F5EE'
const RED = '#D32F2F'
const TEXT = '#111111'
const MUTED = '#666666'
const BORDER = '#E0E0E0'
const BG = '#F8F9FA'

const linkBtn = (primary) => ({
  display: 'inline-block',
  padding: '12px 24px',
  borderRadius: 8,
  fontWeight: 600,
  fontSize: 14,
  textDecoration: 'none',
  background: primary ? GREEN : '#fff',
  color: primary ? '#fff' : TEXT,
  border: primary ? 'none' : `1px solid ${BORDER}`,
})

// Matches App.jsx routes + backend routers (consent → onboard → loan → admin assess)
const STEPS = [
  {
    n: 1,
    title: 'Consent',
    desc: 'Driver explicitly agrees before any data is used (POST /api/driver/{id}/consent)',
  },
  {
    n: 2,
    title: 'Onboarding chat',
    desc: 'qwen3-32b collects structured finance fields; saved via POST /api/driver/{id}/form',
  },
  {
    n: 3,
    title: 'Loan application',
    desc: 'Amount, purpose, tenure + 50+ char essay → unstructured loan_purpose_statement',
  },
  {
    n: 4,
    title: 'LLM credit assessment',
    desc: 'Officer opens loan → credit_orchestrator + qwen3-235b → JSON brief + verdict',
  },
]

const ARCH_FLOW = [
  {
    title: 'Driver app (React)',
    items: ['/login → /consent → /onboard', '/dashboard → /loan/apply'],
    api: 'Vite · port 5173',
  },
  {
    title: 'API (FastAPI)',
    items: ['auth · driver · onboarding', 'loans · admin'],
    api: 'uvicorn :8000',
  },
  {
    title: 'Python layer',
    items: ['scorer.py → health_score', 'drivers.py + loan_store (demo)'],
    api: 'Structured numbers',
  },
  {
    title: 'LLM orchestrator',
    items: ['credit_orchestrator.build_prompt()', 'ChatBedrockConverse (Bedrock)'],
    api: 'qwen3-235b · Groq fallback',
  },
  {
    title: 'Officer portal',
    items: ['Queue: NEEDS_HUMAN vs CLEAR', 'Approve / Reject / More info'],
    api: 'GET /admin/loans/{id}',
  },
]

const DEMO_SCENARIOS = [
  {
    name: 'Budi Santoso',
    tag: 'Critical but disciplined',
    id: 'ID001',
    password: 'B1234XYZ',
    outcome: 'APPROVE / CONDITIONAL — health score ~37, LLM reads discipline & platform signals',
    color: '#F57C00',
  },
  {
    name: 'Priya Nair',
    tag: 'Stable, cleanest profile',
    id: 'SG002',
    password: 'SKB5678Y',
    outcome: 'APPROVE — zero debt, strong savings, 100% alert response',
    color: GREEN,
  },
  {
    name: 'Ahmad Razif',
    tag: 'Suspicious pattern',
    id: 'SG001',
    password: 'SFG1234X',
    outcome: 'REJECT — gambling in transactions, banks would miss this',
    color: RED,
  },
]

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: BG, color: TEXT, fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          background: '#fff',
          borderBottom: `1px solid ${BORDER}`,
        }}
      >
        <div
          style={{
            maxWidth: 1152,
            margin: '0 auto',
            padding: '0 24px',
            height: 56,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700 }}>
            <span
              style={{
                width: 32,
                height: 32,
                background: GREEN,
                borderRadius: 8,
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
              }}
            >
              DW
            </span>
            DriverWealth Credit
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to="/login" style={linkBtn(false)}>
              Driver Login
            </Link>
            <Link to="/admin/login" style={linkBtn(true)}>
              Credit Officer Portal
            </Link>
          </div>
        </div>
      </header>

      <section style={{ maxWidth: 896, margin: '0 auto', padding: '64px 24px', textAlign: 'center' }}>
        <p
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: GREEN,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            marginBottom: 16,
          }}
        >
          GrabHack 2.0 · Fintech · New Generative Service
        </p>
        <h1 style={{ fontSize: 'clamp(28px, 5vw, 48px)', fontWeight: 700, lineHeight: 1.15, marginBottom: 24 }}>
          The world&apos;s first AI credit officer for gig workers
        </h1>
        <p style={{ fontSize: 18, color: '#444', maxWidth: 640, margin: '0 auto 32px', lineHeight: 1.6 }}>
          5.5 million Grab drivers are invisible to every bank. Not because they are poor — because no bank
          can read their financial character. DriverWealth changes that with structured + unstructured
          intelligence.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
          <Link to="/login" style={linkBtn(true)}>
            See the demo
          </Link>
          <Link to="/admin/login" style={linkBtn(false)}>
            Credit Officer Portal
          </Link>
        </div>
      </section>

      <section
        style={{
          maxWidth: 960,
          margin: '0 auto',
          padding: '0 24px 48px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 16,
        }}
      >
        {[
          ['No credit bureau file', 'Gig workers have zero traditional credit history — banks auto-reject.'],
          ['Thin structured data', 'Income and EMI alone cannot capture discipline, intent, or trajectory.'],
          ['60% rejection rate', 'Drivers who can repay are turned away because scoring is blind to behaviour.'],
        ].map(([title, desc]) => (
          <div
            key={title}
            style={{
              background: '#fff',
              border: `2px solid ${RED}`,
              borderRadius: 12,
              padding: 24,
            }}
          >
            <p style={{ fontWeight: 700, color: RED, marginBottom: 8 }}>{title}</p>
            <p style={{ fontSize: 14, color: MUTED, lineHeight: 1.5 }}>{desc}</p>
          </div>
        ))}
      </section>

      <section style={{ maxWidth: 1152, margin: '0 auto', padding: '0 24px 64px' }}>
        <h2 style={{ fontSize: 28, fontWeight: 700, textAlign: 'center', marginBottom: 32 }}>
          Structured vs unstructured data
        </h2>
        <p style={{ textAlign: 'center', color: '#444', maxWidth: 560, margin: '0 auto 32px', fontSize: 15 }}>
          Example: <strong>Budi Santoso</strong> (Jakarta) — traditional scoring sees risk; the LLM reads the
          human story behind the numbers.
        </p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 24,
          }}
        >
          <div
            style={{
              background: '#1a1a1a',
              color: '#e6edf3',
              borderRadius: 12,
              border: '1px solid #30363d',
              padding: 24,
            }}
          >
            <p style={{ fontSize: 12, fontWeight: 700, color: '#8b949e', textTransform: 'uppercase', marginBottom: 16 }}>
              Structured — what traditional banks use
            </p>
            <pre
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
                lineHeight: 1.7,
                color: '#7ee787',
                margin: 0,
              }}
            >
{`monthly_income:     IDR 7,200,000
vehicle_loan_emi:   IDR 1,850,000
savings_current:    IDR 850,000
health_score:       37`}
            </pre>
            <p style={{ fontSize: 14, color: '#8b949e', marginTop: 16 }}>
              Python calculates this. ML can score this. A bank sees: no credit history →{' '}
              <strong style={{ color: '#f85149' }}>REJECTED</strong>
            </p>
          </div>
          <div
            style={{
              background: GREEN_BG,
              borderRadius: 12,
              border: `2px solid ${GREEN}`,
              padding: 24,
            }}
          >
            <p style={{ fontSize: 12, fontWeight: 700, color: GREEN, textTransform: 'uppercase', marginBottom: 16 }}>
              Unstructured — what only LLM can reason about
            </p>
            <ul style={{ fontSize: 14, color: '#444', lineHeight: 1.8, paddingLeft: 0, listStyle: 'none' }}>
              <li>• Renewed insurance on time for 2 cycles despite low savings</li>
              <li>• Reduced KTA balance by 8% through extra repayments</li>
              <li>• 3-day gap explained by vehicle service — internally consistent</li>
              <li>• 2,103 trips, 4.72 rating, zero suspensions in 28 months</li>
            </ul>
            <p style={{ fontSize: 14, color: GREEN, marginTop: 16, fontWeight: 600 }}>
              LLM reads the human story. A bank should see: disciplined, reliable, bankable.
            </p>
          </div>
        </div>
      </section>

      <section style={{ background: '#fff', borderTop: `1px solid ${BORDER}`, borderBottom: `1px solid ${BORDER}`, padding: '48px 24px' }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, textAlign: 'center', marginBottom: 32 }}>
          Business impact
        </h2>
        <div
          style={{
            maxWidth: 1152,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: 20,
          }}
        >
          {[
            ['1.4B', 'adults globally unbanked / underbanked'],
            ['5.5M', 'Grab drivers with no bureau history'],
            ['60%', 'loan applicants rejected by traditional banks'],
            ['2 models', '32b chat onboarding · 235b assessment'],
            ['4 signals', 'structured + chat + platform + transactions'],
            ['~30–60s', 'Bedrock assessment per loan (live demo)'],
          ].map(([val, label]) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 28, fontWeight: 700, color: GREEN }}>{val}</p>
              <p style={{ fontSize: 13, color: MUTED, marginTop: 8 }}>{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 960, margin: '0 auto', padding: '64px 24px' }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, textAlign: 'center', marginBottom: 8 }}>How it works</h2>
        <p style={{ textAlign: 'center', color: MUTED, fontSize: 14, maxWidth: 640, margin: '0 auto 32px' }}>
          Matches the live demo in code. Demo drivers include pre-seeded platform & transaction
          data; new drivers add structured fields via chat and a loan-purpose essay at apply.
        </p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 16,
          }}
        >
          {STEPS.map((s) => (
            <div
              key={s.n}
              style={{
                background: '#fff',
                border: `1px solid ${BORDER}`,
                borderRadius: 12,
                padding: 24,
                textAlign: 'center',
              }}
            >
              <span
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: GREEN,
                  color: '#fff',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 12,
                }}
              >
                {s.n}
              </span>
              <p style={{ fontWeight: 600, fontSize: 14 }}>{s.title}</p>
              <p style={{ fontSize: 12, color: MUTED, marginTop: 8 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ maxWidth: 1152, margin: '0 auto', padding: '0 24px 64px' }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, textAlign: 'center', marginBottom: 8 }}>
          System architecture
        </h2>
        <p style={{ textAlign: 'center', color: MUTED, fontSize: 14, maxWidth: 720, margin: '0 auto 24px' }}>
          Assessment runs when the officer opens a loan (
          <code style={{ fontFamily: 'monospace', fontSize: 12 }}>GET /api/admin/loans/LOAN001</code>
          ), not when the driver submits the application.
        </p>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'stretch',
            justifyContent: 'center',
            gap: 8,
            marginBottom: 24,
          }}
        >
          {ARCH_FLOW.map((box, i, arr) => (
            <div key={box.title} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div
                style={{
                  background: '#fff',
                  border: `2px solid ${i === 3 ? GREEN : BORDER}`,
                  borderRadius: 12,
                  padding: 16,
                  minWidth: 150,
                  maxWidth: 190,
                }}
              >
                <p style={{ fontWeight: 700, color: i === 3 ? GREEN : TEXT, marginBottom: 8, fontSize: 13 }}>
                  {box.title}
                </p>
                {box.items.map((item) => (
                  <p key={item} style={{ fontSize: 11, color: MUTED, margin: '4px 0' }}>
                    {item}
                  </p>
                ))}
                <p style={{ fontSize: 10, color: GREEN, marginTop: 8, fontFamily: 'monospace' }}>
                  {box.api}
                </p>
              </div>
              {i < arr.length - 1 && (
                <span style={{ color: GREEN, fontSize: 20, fontWeight: 700 }}>→</span>
              )}
            </div>
          ))}
        </div>
        <div
          style={{
            background: '#fff',
            border: `1px solid ${BORDER}`,
            borderRadius: 12,
            padding: 20,
            maxWidth: 800,
            margin: '0 auto',
            fontSize: 13,
            color: '#444',
            lineHeight: 1.7,
          }}
        >
          <p style={{ fontWeight: 700, marginBottom: 8, color: TEXT }}>What the LLM actually receives</p>
          <p>
            <strong>System prompt</strong> + <strong>user prompt</strong> from{' '}
            <code style={{ fontFamily: 'monospace' }}>credit_orchestrator._build_prompt()</code>
            : structured fields, onboarding quotes, behaviour_patterns, platform_signals,
            transaction_descriptions, loan purpose essay, fraud flags → JSON with recommendation,
            transaction_analysis (e.g. gambling), and verdict_type for the officer queue.
          </p>
        </div>
      </section>

      <section style={{ maxWidth: 1152, margin: '0 auto', padding: '0 24px 64px' }}>
        <h2 style={{ fontSize: 24, fontWeight: 700, textAlign: 'center', marginBottom: 8 }}>Try the demo</h2>
        <p style={{ textAlign: 'center', color: MUTED, fontSize: 14, marginBottom: 32 }}>
          LOAN001–LOAN004 are pre-seeded in the officer queue. Open{' '}
          <Link to="/admin/login" style={{ color: GREEN, fontWeight: 600 }}>
            admin portal
          </Link>{' '}
          (admin123) — assessment runs on first open of each loan.
        </p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 20,
          }}
        >
          {DEMO_SCENARIOS.map((d) => (
            <div
              key={d.id}
              style={{
                background: '#fff',
                border: `1px solid ${BORDER}`,
                borderRadius: 12,
                padding: 24,
                borderTop: `4px solid ${d.color}`,
              }}
            >
              <p style={{ fontSize: 11, fontWeight: 700, color: d.color, textTransform: 'uppercase' }}>
                {d.tag}
              </p>
              <p style={{ fontSize: 18, fontWeight: 700, margin: '8px 0' }}>{d.name}</p>
              <p style={{ fontSize: 13, color: MUTED, marginBottom: 16, lineHeight: 1.5 }}>{d.outcome}</p>
              <div
                style={{
                  background: BG,
                  borderRadius: 8,
                  padding: 12,
                  fontFamily: 'monospace',
                  fontSize: 12,
                }}
              >
                <p>
                  ID: <strong>{d.id}</strong>
                </p>
                <p>
                  Password: <strong>{d.password}</strong>
                </p>
              </div>
              <Link
                to="/login"
                style={{ ...linkBtn(true), marginTop: 16, fontSize: 13, padding: '10px 16px' }}
              >
                Login as driver
              </Link>
            </div>
          ))}
        </div>
        <p style={{ textAlign: 'center', marginTop: 24, fontSize: 13, color: MUTED }}>
          Credit officer: password <strong style={{ color: TEXT }}>admin123</strong> at{' '}
          <Link to="/admin/login" style={{ color: GREEN, fontWeight: 600 }}>
            officer portal
          </Link>
        </p>
      </section>

      <footer
        style={{
          borderTop: `1px solid ${BORDER}`,
          background: '#fff',
          padding: '32px 24px',
          textAlign: 'center',
          fontSize: 14,
          color: MUTED,
        }}
      >
        <p style={{ marginBottom: 12 }}>DriverWealth Credit · GXS Bank digital lending for Grab drivers</p>
        <Link to="/login" style={{ color: GREEN, fontWeight: 600, marginRight: 16, textDecoration: 'none' }}>
          Driver demo
        </Link>
        <Link to="/admin/login" style={{ color: GREEN, fontWeight: 600, textDecoration: 'none' }}>
          Credit officer portal
        </Link>
      </footer>
    </div>
  )
}
