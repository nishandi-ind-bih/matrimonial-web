import { apiClient } from './client'
import type { ProfileResponse, ProfileRequest, PhotoUploadResponse } from '@/types'
import axios from 'axios'

export async function getMyProfile(): Promise<ProfileResponse> {
  const res = await apiClient.get<ProfileResponse>('/profile/me')
  return res.data
}

export async function updateMyProfile(data: ProfileRequest): Promise<ProfileResponse> {
  const res = await apiClient.put<ProfileResponse>('/profile/me', data)
  return res.data
}

export async function getPublicProfile(targetUserId: string): Promise<ProfileResponse> {
  const res = await apiClient.get<ProfileResponse>(`/profile/${targetUserId}`)
  return res.data
}

export async function requestPhotoUploadUrl(
  contentType: string
): Promise<PhotoUploadResponse> {
  const res = await apiClient.post<PhotoUploadResponse>('/profile/photo', null, {
    params: { contentType },
  })
  return res.data
}

export async function uploadPhotoToS3(
  presignedUrl: string,
  file: File
): Promise<void> {
  await axios.put(presignedUrl, file, {
    headers: { 'Content-Type': file.type },
  })
}

export async function confirmPhotoUpload(objectKey: string): Promise<void> {
  await apiClient.post('/profile/photo/confirm', { objectKey })
}

export async function updatePrivacy(privateDataVisible: boolean): Promise<void> {
  await apiClient.put('/profile/privacy', { privateDataVisible })
}
