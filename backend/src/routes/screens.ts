import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import {
  createScreenHandler,
  getScreensHandler,
} from '../controllers/screen.controller.js'

const router = Router()

router.use(requireAuth)

router.get('/', getScreensHandler)
router.post('/', createScreenHandler)

export default router
