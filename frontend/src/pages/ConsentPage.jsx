import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import LanguageToggle from '../components/LanguageToggle'
import useStore from '../store/useStore'

const COPY = {
  en: {
    title: 'Data consent',
    collectTitle: 'What we collect',
    collect: [
      'Grab earnings and trip activity',
      'Vehicle loan and insurance details',
      'Savings, expenses, and repayment behaviour',
      'Your onboarding answers and loan purpose statements',
    ],
    whyTitle: 'Why we need it',
    why: 'To build your financial health score and assess loan applications fairly — including context banks usually miss.',
    checkbox: 'I agree to DriverWealth using my financial and platform data for credit intelligence.',
    agree: 'I agree',
    notNow: 'Not now',
    loading: 'Saving...',
    saveError: 'Could not save consent. Please try again.',
  },
  id: {
    title: 'Persetujuan data',
    collectTitle: 'Data yang kami kumpulkan',
    collect: [
      'Pendapatan dan aktivitas trip Grab',
      'Detail pinjaman kendaraan dan asuransi',
      'Tabungan, pengeluaran, dan perilaku pembayaran',
      'Jawaban onboarding dan pernyataan tujuan pinjaman',
    ],
    whyTitle: 'Mengapa kami membutuhkannya',
    why: 'Untuk membangun skor kesehatan finansial dan menilai pinjaman secara adil — termasuk konteks yang biasanya terlewat bank.',
    checkbox: 'Saya setuju DriverWealth menggunakan data finansial dan platform saya untuk intelijen kredit.',
    agree: 'Saya setuju',
    notNow: 'Nanti saja',
    loading: 'Menyimpan...',
    saveError: 'Gagal menyimpan persetujuan. Coba lagi.',
  },
  ms: {
    title: 'Persetujuan data',
    collectTitle: 'Apa yang kami kumpul',
    collect: [
      'Pendapatan dan aktiviti trip Grab',
      'Butiran pinjaman kenderaan dan insurans',
      'Simpanan, perbelanjaan, dan tingkah laku bayaran balik',
      'Jawapan onboarding dan kenyataan tujuan pinjaman',
    ],
    whyTitle: 'Mengapa kami perlukannya',
    why: 'Untuk membina skor kesihatan kewangan dan menilai permohonan pinjaman secara adil — termasuk konteks yang bank biasanya terlepas.',
    checkbox: 'Saya bersetuju DriverWealth menggunakan data kewangan dan platform saya untuk kecerdasan kredit.',
    agree: 'Saya bersetuju',
    notNow: 'Bukan sekarang',
    loading: 'Menyimpan...',
    saveError: 'Tidak dapat menyimpan persetujuan. Sila cuba lagi.',
  },
  zh: {
    title: '数据同意',
    collectTitle: '我们收集的内容',
    collect: [
      'Grab 收入与行程活动',
      '车辆贷款与保险信息',
      '储蓄、支出与还款行为',
      '您的入职回答与贷款用途说明',
    ],
    whyTitle: '为何需要',
    why: '用于建立您的财务健康评分，并公平评估贷款申请——包括银行通常忽略的背景信息。',
    checkbox: '我同意 DriverWealth 将我的财务与平台数据用于信用智能分析。',
    agree: '我同意',
    notNow: '暂不',
    loading: '保存中...',
    saveError: '无法保存同意，请重试。',
  },
}

const page = {
  minHeight: '100vh',
  background: '#FFFFFF',
  fontFamily: "'DM Sans', sans-serif",
  color: '#111111',
  maxWidth: 430,
  margin: '0 auto',
}

export default function ConsentPage() {
  const navigate = useNavigate()
  const lang = useStore((s) => s.lang)
  const giveConsent = useStore((s) => s.giveConsent)
  const logout = useStore((s) => s.logout)
  const formCompleted = useStore((s) => s.formCompleted)

  const t = COPY[lang] || COPY.en
  const [checked, setChecked] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleAgree() {
    if (!checked) return
    setLoading(true)
    setError('')
    try {
      await giveConsent()
      navigate(formCompleted ? '/dashboard' : '/onboard')
    } catch {
      setError(t.saveError)
    } finally {
      setLoading(false)
    }
  }

  function handleNotNow() {
    logout()
    navigate('/login')
  }

  return (
    <div style={page}>
      <header style={{ padding: '16px 20px', borderBottom: '1px solid #E8E8E8' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div>
            <p style={{ margin: 0, fontSize: 11, color: '#00B14F', fontWeight: 600, letterSpacing: '0.04em' }}>
              DRIVERWEALTH
            </p>
            <h1 style={{ margin: '8px 0 0', fontSize: 22, fontWeight: 700 }}>{t.title}</h1>
          </div>
          <LanguageToggle compact />
        </div>
      </header>

      <main style={{ padding: '20px' }}>
        <section style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 14, fontWeight: 700, margin: '0 0 10px', color: '#00B14F' }}>
            {t.collectTitle}
          </h2>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, lineHeight: 1.6, color: '#444444' }}>
            {t.collect.map((item) => (
              <li key={item} style={{ marginBottom: 6 }}>
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section style={{ marginBottom: 28 }}>
          <h2 style={{ fontSize: 14, fontWeight: 700, margin: '0 0 10px', color: '#00B14F' }}>
            {t.whyTitle}
          </h2>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: '#444444' }}>{t.why}</p>
        </section>

        <label
          style={{
            display: 'flex',
            gap: 12,
            alignItems: 'flex-start',
            padding: 16,
            border: `1px solid ${checked ? '#00B14F' : '#E0E0E0'}`,
            borderRadius: 12,
            background: checked ? '#F0FFF6' : '#FFFFFF',
            cursor: 'pointer',
            marginBottom: 20,
          }}
        >
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            style={{ marginTop: 3, accentColor: '#00B14F', width: 18, height: 18 }}
          />
          <span style={{ fontSize: 13, lineHeight: 1.5 }}>{t.checkbox}</span>
        </label>

        {error && (
          <p style={{ color: '#D32F2F', fontSize: 13, marginBottom: 12 }}>{error}</p>
        )}

        <button
          type="button"
          onClick={handleAgree}
          disabled={!checked || loading}
          style={{
            width: '100%',
            padding: '14px 16px',
            background: checked && !loading ? '#00B14F' : '#BDBDBD',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 10,
            fontSize: 15,
            fontWeight: 600,
            fontFamily: "'DM Sans', sans-serif",
            cursor: checked && !loading ? 'pointer' : 'not-allowed',
          }}
        >
          {loading ? t.loading : t.agree}
        </button>

        <button
          type="button"
          onClick={handleNotNow}
          style={{
            display: 'block',
            width: '100%',
            marginTop: 16,
            padding: 12,
            background: 'transparent',
            border: 'none',
            color: '#666666',
            fontSize: 14,
            fontFamily: "'DM Sans', sans-serif",
            cursor: 'pointer',
            textDecoration: 'underline',
          }}
        >
          {t.notNow}
        </button>
      </main>
    </div>
  )
}
