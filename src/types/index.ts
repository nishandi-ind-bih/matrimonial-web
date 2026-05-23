export interface TokenPair {
  accessToken: string
}

export interface OAuthCallbackResponse {
  userId: string
  mobileRegistered: boolean
  accountStatus: string
}

export interface OtpVerifyResponse {
  accessToken: string
}

export interface ProfileCondition {
  id: string
  conditionType: string
  verified: boolean
  selfDeclaredAt: string
}

export interface ProfileResponse {
  id: string
  userId: string
  displayName: string
  dateOfBirth: string
  age: number
  gender: string
  religion: string | null
  caste: string | null
  city: string
  state: string
  country: string | null
  latitude: number | null
  longitude: number | null
  bio: string | null
  profileComplete: boolean
  verified: boolean
  privateDataVisible: boolean
  photoUrl: string | null
  conditions: ProfileCondition[]
  createdAt: string
  updatedAt: string
}

export interface ProfileRequest {
  displayName: string
  dateOfBirth: string
  gender: string
  religion?: string
  caste?: string
  city: string
  state: string
  country?: string
  latitude?: number
  longitude?: number
  bio?: string
  conditions?: { conditionType: string; detail?: string }[]
}

export interface PhotoUploadResponse {
  presignedUrl: string
  objectKey: string
}

export interface SearchProfile {
  profileId: string
  displayName: string
  age: number
  gender: string
  religion: string | null
  caste: string | null
  city: string
  state: string
  bio: string | null
  verified: boolean
  conditionTypes: string[]
  distanceKm: number | null
}

export interface SearchResponse {
  profiles: SearchProfile[]
  nextCursor: string | null
  hasMore: boolean
}

export interface SearchFilters {
  minAge?: number
  maxAge?: number
  gender?: string
  religion?: string
  caste?: string
  state?: string
  city?: string
  conditionType?: string
  latitude?: number
  longitude?: number
  radiusKm?: number
  size?: number
}

export interface PiiData {
  email: string
  mobile: string
  photoUrl: string | null
}

export interface MatchmakingRequestResponse {
  id: string
  senderId: string
  receiverId: string
  status: string
  snapshotData: Record<string, unknown>
  piiData: PiiData | null
  expiresAt: string
  createdAt: string
}

export interface ConnectionResponse {
  id: string
  otherUserId: string
  displayName: string | null
  photoUrl: string | null
  status: string
  createdAt: string
}

export interface ApiError {
  status: number
  title: string
  detail: string
}
