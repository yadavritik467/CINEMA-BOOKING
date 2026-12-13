import { User, type UserRole } from '../models/index.js'
import { HttpError } from '../errors/httpError.js'
import { compare_password, generate_token } from '../utils/security.js'

export interface PublicUser {
  id: string
  name: string
  email: string
  phone: string | null
  role: UserRole
  createdAt?: Date
}

const publicUser = (user: User): PublicUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
})

export const login = async (input: {
  email?: string
  password?: string
}): Promise<{ token: string; user: PublicUser }> => {
  const { email, password } = input

  if (!email || !password) {
    throw new HttpError(400, 'Email and password are required')
  }

  const user = await User.findOne({ where: { email } })
  if (!user) {
    throw new HttpError(401, 'Invalid credentials')
  }

  const is_match = await compare_password(password, user.password)
  if (!is_match) {
    throw new HttpError(401, 'Invalid credentials')
  }

  return {
    token: generate_token(user.id, user.tokenVersion, user.role),
    user: publicUser(user),
  }
}

export const getProfile = async (userId: string): Promise<PublicUser> => {
  const user = await User.findByPk(userId, {
    attributes: ['id', 'name', 'email', 'phone', 'role', 'createdAt'],
  })

  if (!user) {
    throw new HttpError(401, 'User no longer exists')
  }

  return { ...publicUser(user), createdAt: user.createdAt }
}
