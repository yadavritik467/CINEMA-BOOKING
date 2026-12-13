import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import {
  loginHandler,
  profileHandler,
} from '../controllers/auth.controller.js'

const router = Router()

router.post('/login', loginHandler)
router.get('/profile', requireAuth, profileHandler)

export default router
