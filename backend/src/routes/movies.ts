import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import {
  createMovieHandler,
  getMoviesHandler,
} from '../controllers/movie.controller.js'

const router = Router()

router.use(requireAuth)

router.get('/', getMoviesHandler)
router.post('/', createMovieHandler)

export default router
