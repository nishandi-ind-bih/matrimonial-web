import { create } from 'zustand'

interface AuthState {
  accessToken: string | null
  userId: string | null
  accountStatus: string | null
  // pending OTP verification — userId stored before token issued
  pendingUserId: string | null
  pendingMobileRegistered: boolean

  setTokens: (accessToken: string, userId: string) => void
  setPendingOAuth: (userId: string, mobileRegistered: boolean, accountStatus: string) => void
  setAccountStatus: (status: string) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  userId: null,
  accountStatus: null,
  pendingUserId: null,
  pendingMobileRegistered: false,

  setTokens: (accessToken, userId) =>
    set({ accessToken, userId, pendingUserId: null }),

  setPendingOAuth: (userId, mobileRegistered, accountStatus) =>
    set({ pendingUserId: userId, pendingMobileRegistered: mobileRegistered, accountStatus }),

  setAccountStatus: (status) => set({ accountStatus: status }),

  clearAuth: () =>
    set({
      accessToken: null,
      userId: null,
      accountStatus: null,
      pendingUserId: null,
      pendingMobileRegistered: false,
    }),
}))
