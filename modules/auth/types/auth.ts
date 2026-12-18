import type { BackendUserRole, User } from '@/lib/types/user'

export interface RegisterRequest {
  name: string
  email: string
  phone: string
  country?: string | null
  password: string
  emailVerificationToken?: string
  roles: BackendUserRole[]
  investment: boolean
  tenant: boolean
  aboutUser?: Record<string, unknown>
  referralCode?: string
}

export interface RegisterResponse {
  success: boolean
  message: string
  user?: User
  error?: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  success: boolean
  message: string
  accessToken?: string
  refreshToken?: string
  user?: User
  error?: string
}
