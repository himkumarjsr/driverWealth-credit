import useStore from '../store/useStore'

const GREEN = '#00B14F'

export const LANGUAGES = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'id', label: 'ID', name: 'Bahasa Indonesia' },
  { code: 'ms', label: 'MS', name: 'Bahasa Melayu' },
  { code: 'zh', label: '中文', name: '中文' },
]

export default function LanguageToggle({ compact = false, onChange }) {
  const lang = useStore((s) => s.lang)
  const setLang = useStore((s) => s.setLang)

  function select(code) {
    if (code === lang) return
    setLang(code)
    onChange?.(code)
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: compact ? 'row' : 'column',
        alignItems: compact ? 'center' : 'stretch',
        gap: compact ? 8 : 6,
      }}
    >
      {!compact && (
        <span style={{ fontSize: 10, fontWeight: 600, color: '#666', textTransform: 'uppercase' }}>
          Language / Bahasa
        </span>
      )}
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        {LANGUAGES.map((l) => {
          const active = lang === l.code
          return (
            <button
              key={l.code}
              type="button"
              title={l.name}
              onClick={() => select(l.code)}
              style={{
                padding: compact ? '5px 10px' : '6px 12px',
                fontSize: 11,
                fontWeight: 700,
                borderRadius: 20,
                border: `1px solid ${active ? GREEN : '#E0E0E0'}`,
                background: active ? '#E8F5EE' : '#fff',
                color: active ? GREEN : '#666',
                cursor: 'pointer',
                fontFamily: "'DM Sans', sans-serif",
              }}
            >
              {l.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
