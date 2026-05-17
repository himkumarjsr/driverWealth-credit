import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import client from '../api/client'
import LanguageToggle from '../components/LanguageToggle'
import { ui } from '../i18n/driverUi'
import useStore from '../store/useStore'

const GREEN = '#00B14F'
const FONT = "'DM Sans', sans-serif"

function Bubble({ role, text, typing }) {
  const isAgent = role === 'agent'
  return (
    <div style={{ display: 'flex', justifyContent: isAgent ? 'flex-start' : 'flex-end', marginBottom: 12 }}>
      {isAgent && (
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            background: GREEN,
            color: '#FFFFFF',
            fontSize: 10,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 8,
            marginTop: 4,
            flexShrink: 0,
          }}
        >
          AI
        </div>
      )}
      <div
        style={{
          maxWidth: '85%',
          borderRadius: 16,
          padding: '10px 14px',
          fontSize: 14,
          lineHeight: 1.45,
          background: isAgent ? '#FFFFFF' : GREEN,
          color: isAgent ? '#111111' : '#FFFFFF',
          border: isAgent ? '1px solid #E8E8E8' : 'none',
        }}
      >
        {typing ? <span style={{ color: '#999999' }}>...</span> : text}
      </div>
    </div>
  )
}

export default function OnboardingPage() {
  const navigate = useNavigate()
  const driverId = useStore((s) => s.driverId)
  const name = useStore((s) => s.name)
  const lang = useStore((s) => s.lang)
  const setFormCompleted = useStore((s) => s.setFormCompleted)

  const [messages, setMessages] = useState([])
  const [history, setHistory] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (!driverId) {
      navigate('/login')
      return
    }
    async function start() {
      setLoading(true)
      try {
        const res = await client.post('/onboarding/start', {
          driver_id: driverId,
          name,
          lang,
        })
        const msg = res.data.message
        setMessages([{ role: 'agent', text: msg }])
        setHistory([{ role: 'assistant', content: msg }])
      } catch {
        setMessages([{ role: 'agent', text: ui(lang, 'fallbackStart') }])
      }
      setLoading(false)
    }
    start()
  }, [driverId, name, lang, navigate])

  async function sendMessage() {
    if (!input.trim() || loading) return
    const userText = input.trim()
    setInput('')
    const newMessages = [...messages, { role: 'user', text: userText }]
    setMessages([...newMessages, { role: 'agent', text: '', typing: true }])
    const newHistory = [...history, { role: 'user', content: userText }]
    setLoading(true)
    try {
      const res = await client.post('/onboarding/message', {
        driver_id: driverId,
        message: userText,
        history: newHistory,
        lang,
      })
      const { reply, complete, finance_data, progress: prog } = res.data
      setProgress(prog ?? 0)
      setMessages([...newMessages, { role: 'agent', text: reply }])
      setHistory([...newHistory, { role: 'assistant', content: reply }])
      if (complete && finance_data) {
        await client.post(`/driver/${driverId}/form`, { data: finance_data })
        setFormCompleted()
        setTimeout(() => navigate('/dashboard'), 1500)
      }
    } catch {
      setMessages([
        ...newMessages,
        { role: 'agent', text: ui(lang, 'fallbackReply') },
      ])
    }
    setLoading(false)
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#FFFFFF',
        fontFamily: FONT,
        maxWidth: 430,
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <header
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid #E8E8E8',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: '#FFFFFF',
        }}
      >
        <div>
          <p style={{ margin: 0, fontWeight: 700, fontSize: 14 }}>{ui(lang, 'agentTitle')}</p>
          <p style={{ margin: '2px 0 0', fontSize: 10, color: GREEN }}>● {ui(lang, 'online')}</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
          <LanguageToggle compact />
          <div style={{ textAlign: 'right' }}>
          <p style={{ margin: 0, fontSize: 10, color: '#666666' }}>{progress}/10</p>
          <div style={{ width: 80, height: 4, background: '#E8E8E8', borderRadius: 4, marginTop: 4 }}>
            <div
              style={{
                height: 4,
                background: GREEN,
                borderRadius: 4,
                width: `${Math.min(progress, 10) * 10}%`,
                transition: 'width 0.3s',
              }}
            />
          </div>
          </div>
        </div>
      </header>

      <div style={{ flex: 1, overflowY: 'auto', padding: 16, background: '#FAFAFA' }}>
        {messages.map((m, i) => (
          <Bubble key={i} role={m.role} text={m.text} typing={m.typing} />
        ))}
        <div ref={bottomRef} />
      </div>

      <div
        style={{
          padding: 16,
          borderTop: '1px solid #E8E8E8',
          display: 'flex',
          gap: 8,
          background: '#FFFFFF',
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          disabled={loading}
          placeholder={ui(lang, 'placeholder')}
          style={{
            flex: 1,
            border: '1px solid #E0E0E0',
            borderRadius: 12,
            padding: '10px 12px',
            fontSize: 14,
            fontFamily: FONT,
          }}
        />
        <button
          type="button"
          onClick={sendMessage}
          disabled={loading || !input.trim()}
          style={{
            width: 44,
            height: 44,
            background: loading || !input.trim() ? '#BDBDBD' : GREEN,
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 12,
            fontSize: 18,
            cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
          }}
        >
          →
        </button>
      </div>
    </div>
  )
}
