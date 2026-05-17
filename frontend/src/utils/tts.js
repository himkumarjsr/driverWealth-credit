export function speak(text, lang = 'en') {
  if (!text || typeof window === 'undefined' || !window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  const map = { id: 'id-ID', ms: 'ms-MY', zh: 'zh-CN', en: 'en-US' }
  u.lang = map[lang] || 'en-US'
  u.rate = 0.95
  window.speechSynthesis.speak(u)
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel()
  }
}
