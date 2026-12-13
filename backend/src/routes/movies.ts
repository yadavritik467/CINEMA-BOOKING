import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import {
  createMovieHandler,
  getMovieDetailHandler,
  getMoviesHandler,
} from '../controllers/movie.controller.js'

const router = Router()

router.get('/', getMoviesHandler)
router.get('/:movieId', getMovieDetailHandler)
router.post('/', requireAuth, createMovieHandler)

export default router
