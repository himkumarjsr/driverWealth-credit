import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import client from '../api/client'

const useStore = create(
  persist(
    (set, get) => ({
      isLoggedIn: false,
      driverId: null,
      name: null,
      avatar: null,
      lang: 'en',
      country: 'SG',
      currency: 'SGD',
      city: '',
      formCompleted: false,
      consentGiven: false,
      isAdmin: false,
      profile: null,
      loans: [],

      login: async (driverId, password) => {
        const res = await client.post('/auth/login', { driver_id: driverId, password })
        const d = res.data.driver
        set({
          isLoggedIn: true,
          driverId: d.driver_id,
          name: d.name,
          avatar: d.avatar,
          lang: d.lang,
          country: d.country,
          currency: d.currency,
          city: d.city || '',
          formCompleted: d.form_completed,
          consentGiven: d.consent_given,
        })
        if (!d.consent_given) return '/consent'
        if (!d.form_completed) return '/onboard'
        return '/dashboard'
      },

      logout: () =>
        set({
          isLoggedIn: false,
          driverId: null,
          name: null,
          avatar: null,
          formCompleted: false,
          consentGiven: false,
          profile: null,
          loans: [],
          lang: 'en',
          country: 'SG',
          currency: 'SGD',
        }),

      adminLogin: async (password) => {
        await client.post('/auth/admin', { password })
        set({ isAdmin: true })
        return true
      },

      adminLogout: () => set({ isAdmin: false }),

      giveConsent: async () => {
        const { driverId } = get()
        await client.post(`/driver/${driverId}/consent`)
        set({ consentGiven: true })
      },

      setFormCompleted: () => set({ formCompleted: true }),

      setLang: (lang) => set({ lang }),

      fetchProfile: async () => {
        const { driverId } = get()
        if (!driverId) return null
        const res = await client.get(`/driver/${driverId}`)
        set({ profile: res.data })
        return res.data
      },

      fetchLoans: async () => {
        const { driverId } = get()
        if (!driverId) return []
        const res = await client.get(`/loans/driver/${driverId}`)
        set({ loans: res.data })
        return res.data
      },
    }),
    {
      name: 'driverwealth-credit-v2',
      partialize: (s) => ({
        isLoggedIn: s.isLoggedIn,
        driverId: s.driverId,
        name: s.name,
        avatar: s.avatar,
        lang: s.lang,
        country: s.country,
        currency: s.currency,
        formCompleted: s.formCompleted,
        consentGiven: s.consentGiven,
        isAdmin: s.isAdmin,
      }),
    }
  )
)

export default useStore
