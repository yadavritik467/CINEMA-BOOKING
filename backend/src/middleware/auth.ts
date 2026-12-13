import type { NextFunction, Request, Response } from 'express'
import { User, type UserRole } from '../models/index.js'
import { verify_token, type TokenPayload } from '../utils/security.js'
import { asyncHandler } from '../errors/asyncHandler.js'
import { HttpError } from '../errors/httpError.js'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
}

export const requireAuth = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.token as string | undefined

    if (!token) {
      throw new HttpError(401, 'Authentication required')
    }

    const payload = verify_token(token, next) as TokenPayload | undefined

    if (!payload) return

    const user = payload.userId
      ? await User.findByPk(payload.userId, {
          attributes: ['id', 'name', 'email', 'role', 'tokenVersion'],
        })
      : null

    if (!user) {
      throw new HttpError(401, 'User no longer exists')
    }

    if (payload.ver !== user.tokenVersion) {
      throw new HttpError(401, 'Session expired, please log in again')
    }

    const authenticatedUser: AuthUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    }

    res.locals.user = authenticatedUser
    next()
  }
)
