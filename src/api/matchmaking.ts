import { apiClient } from './client'
import type {
  MatchmakingRequestResponse,
  ConnectionResponse,
} from '@/types'

export async function sendRequest(
  receiverId: string
): Promise<MatchmakingRequestResponse> {
  const res = await apiClient.post<MatchmakingRequestResponse>(
    '/matchmaking/request',
    { receiverId }
  )
  return res.data
}

export async function getInbox(
  page = 0,
  size = 20
): Promise<MatchmakingRequestResponse[]> {
  const res = await apiClient.get<MatchmakingRequestResponse[]>(
    '/matchmaking/inbox',
    { params: { page, size } }
  )
  return res.data
}

export async function getSent(
  page = 0,
  size = 20
): Promise<MatchmakingRequestResponse[]> {
  const res = await apiClient.get<MatchmakingRequestResponse[]>(
    '/matchmaking/sent',
    { params: { page, size } }
  )
  return res.data
}

export async function acceptRequest(
  requestId: string
): Promise<MatchmakingRequestResponse> {
  const res = await apiClient.patch<MatchmakingRequestResponse>(
    `/matchmaking/${requestId}/accept`
  )
  return res.data
}

export async function rejectRequest(
  requestId: string
): Promise<MatchmakingRequestResponse> {
  const res = await apiClient.patch<MatchmakingRequestResponse>(
    `/matchmaking/${requestId}/reject`
  )
  return res.data
}

export async function withdrawRequest(requestId: string): Promise<void> {
  await apiClient.delete(`/matchmaking/${requestId}`)
}

export async function getConnections(
  page = 0,
  size = 20
): Promise<ConnectionResponse[]> {
  const res = await apiClient.get<ConnectionResponse[]>(
    '/matchmaking/connections',
    { params: { page, size } }
  )
  return res.data
}
