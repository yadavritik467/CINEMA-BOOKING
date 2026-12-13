import type { Request, Response } from 'express'
import { asyncHandler } from '../errors/asyncHandler.js'
import { sendResponse } from '../utils/sendResponse.js'
import type { AuthUser } from '../middleware/auth.js'
import { getProfile, login } from '../services/auth.service.js'
import { IS_PROD } from '../config/environment.js'

const cookieOptions = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: IS_PROD ? ('none' as const) : ('lax' as const),
  maxAge: 1000 * 60 * 60 * 24,
}

export const loginHandler = asyncHandler(async (req: Request, res: Response) => {
  const { token, user } = await login(req.body)

  res.cookie('token', token, cookieOptions)

  return sendResponse(res, 'Logged in', 200, { user })
})

export const profileHandler = asyncHandler(
  async (_req: Request, res: Response) => {
    const user = res.locals.user as AuthUser
    const profile = await getProfile(user.id)
    return sendResponse(res, 'Profile fetched', 200, { user: profile })
  }
)
