import axios from 'axios'
import { apiClient } from './client'
import type { OAuthCallbackResponse, OtpVerifyResponse } from '@/types'

export async function handleOAuthCallback(
  provider: string,
  code: string,
  state: string
): Promise<OAuthCallbackResponse> {
  const res = await axios.get<OAuthCallbackResponse>(
    `/api/auth/oauth/callback/${provider}`,
    { params: { code, state }, withCredentials: true }
  )
  return res.data
}

export async function sendOtp(userId: string, mobile: string): Promise<void> {
  await apiClient.post('/auth/otp/send', { userId, mobile })
}

export async function verifyOtp(
  userId: string,
  otp: string
): Promise<OtpVerifyResponse> {
  const res = await apiClient.post<OtpVerifyResponse>('/auth/otp/verify', {
    userId,
    otp,
  })
  return res.data
}

export async function logout(): Promise<void> {
  await apiClient.post('/auth/logout')
}
