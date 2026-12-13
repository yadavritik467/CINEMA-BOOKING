import api from '../interceptor/interceptor'

export type UserRole = 'admin' | 'user'

export interface AuthUser {
  id: string
  name: string
  email: string
  phone: string | null
  role: UserRole
  createdAt?: string
}

export const loginRequest = async (
  email: string,
  password: string
): Promise<AuthUser> => {
  const { data } = await api.post<{ user: AuthUser }>('/login', {
    email,
    password,
  })
  return data.user
}

export const getProfile = async (): Promise<AuthUser> => {
  const { data } = await api.get<{ user: AuthUser }>('/profile')
  return data.user
}
