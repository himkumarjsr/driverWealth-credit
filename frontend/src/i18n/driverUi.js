export const ONBOARD_UI = {
  en: {
    agentTitle: 'DriverWealth Agent',
    online: 'online',
    placeholder: 'Type your answer...',
    fallbackStart: 'Hi! How much do you earn monthly from Grab?',
    fallbackReply: 'Thanks! What are your monthly expenses?',
    langSwitched: 'Language updated — continuing in English.',
  },
  id: {
    agentTitle: 'Agen DriverWealth',
    online: 'daring',
    placeholder: 'Ketik jawaban Anda...',
    fallbackStart: 'Halo! Berapa penghasilan bulanan Anda dari Grab?',
    fallbackReply: 'Baik! Berapa pengeluaran bulanan Anda?',
    langSwitched: 'Bahasa diubah — melanjutkan dalam Bahasa Indonesia.',
  },
  ms: {
    agentTitle: 'Ejen DriverWealth',
    online: 'dalam talian',
    placeholder: 'Taip jawapan anda...',
    fallbackStart: 'Hai! Berapa pendapatan bulanan anda dari Grab?',
    fallbackReply: 'Baik! Berapa perbelanjaan bulanan anda?',
    langSwitched: 'Bahasa ditukar — meneruskan dalam Bahasa Melayu.',
  },
  zh: {
    agentTitle: 'DriverWealth 助手',
    online: '在线',
    placeholder: '输入您的回答...',
    fallbackStart: '你好！您每月从 Grab 赚多少钱？',
    fallbackReply: '好的！您每月的生活开支是多少？',
    langSwitched: '语言已切换 — 继续使用中文。',
  },
}

export const LOAN_UI = {
  en: {
    purposePlaceholder:
      'Explain why you need this loan and how you plan to repay it...',
    minCharsError: 'Please write at least 50 characters about your loan purpose.',
  },
  id: {
    purposePlaceholder:
      'Jelaskan mengapa Anda butuh pinjaman ini dan bagaimana Anda akan membayarnya...',
    minCharsError: 'Tulis minimal 50 karakter tentang tujuan pinjaman Anda.',
  },
  ms: {
    purposePlaceholder:
      'Terangkan mengapa anda memerlukan pinjaman ini dan cara anda akan membayar balik...',
    minCharsError: 'Sila tulis sekurang-kurangnya 50 aksara tentang tujuan pinjaman.',
  },
  zh: {
    purposePlaceholder: '说明您为何需要这笔贷款以及您计划如何还款...',
    minCharsError: '请至少写 50 个字符说明贷款用途。',
  },
}

export function ui(lang, key) {
  return ONBOARD_UI[lang]?.[key] || ONBOARD_UI.en[key]
}

export function loanUi(lang, key) {
  return LOAN_UI[lang]?.[key] || LOAN_UI.en[key]
}
