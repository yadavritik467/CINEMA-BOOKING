import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import {
  createScreenHandler,
  getScreensHandler,
} from '../controllers/screen.controller.js'

const router = Router()

router.get('/', getScreensHandler)
router.post('/', requireAuth, createScreenHandler)

export default router
