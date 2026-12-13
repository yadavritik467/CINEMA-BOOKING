import type { Request, Response } from 'express'
import { Booking, Movie, Screen, Seat } from '../models/index.js'
import { asyncHandler } from '../errors/asyncHandler.js'
import { HttpError } from '../errors/httpError.js'
import { sendResponse } from '../utils/sendResponse.js'

const serializeMovie = (movie: Movie) => ({
  id: movie.id,
  screenId: movie.screenId,
  screen: movie.screen
    ? { id: movie.screen.id, name: movie.screen.name }
    : null,
  title: movie.title,
  description: movie.description,
  image: movie.image,
  duration: movie.duration,
  showTime: movie.showTime,
})

export const getMoviesHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const screenId =
      typeof req.query.screenId === 'string' && req.query.screenId
        ? Number(req.query.screenId)
        : null

    if (screenId !== null && (!Number.isInteger(screenId) || screenId <= 0)) {
      throw new HttpError(400, 'Invalid screen id')
    }

    const movies = await Movie.findAll({
      where: screenId !== null ? { screenId } : {},
      order: [['id', 'DESC']],
      include: [{ model: Screen, as: 'screen', required: false }],
    })

    return sendResponse(res, 'Movies fetched', 200, {
      movies: movies.map(serializeMovie),
    })
  }
)

export const getMovieDetailHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const movieId = Number(req.params.movieId)

    if (!Number.isInteger(movieId) || movieId <= 0) {
      throw new HttpError(400, 'Invalid movie id')
    }

    const movie = await Movie.findByPk(movieId, {
      include: [{ model: Screen, as: 'screen', required: false }],
    })

    if (!movie) {
      throw new HttpError(404, 'Movie not found')
    }

    const seats = await Seat.findAll({
      where: { screenId: movie.screenId },
      order: [
        ['row', 'ASC'],
        ['number', 'ASC'],
      ],
    })

    const bookings = await Booking.findAll({
      where: { movieId },
      attributes: ['seatId'],
    })

    return sendResponse(res, 'Movie fetched', 200, {
      movie: serializeMovie(movie),
      seats: seats.map(({ id, row, number, price }) => ({
        id,
        row,
        number,
        price,
      })),
      bookedSeatIds: bookings.map((booking) => booking.seatId),
    })
  }
)

export const createMovieHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const screenId = Number(req.body?.screenId)
    const title = String(req.body?.title ?? '').trim()
    const description = String(req.body?.description ?? '').trim()
    const image = String(req.body?.image ?? '').trim()
    const duration = Number(req.body?.duration)
    const showTime = String(req.body?.showTime ?? '').trim()

    if (!Number.isInteger(screenId) || screenId <= 0) {
      throw new HttpError(400, 'A valid screen is required')
    }

    if (!title) {
      throw new HttpError(400, 'Movie title is required')
    }

    if (!Number.isFinite(duration) || duration <= 0) {
      throw new HttpError(400, 'Duration must be a positive number of minutes')
    }

    if (!showTime) {
      throw new HttpError(400, 'Show time is required')
    }

    const screen = await Screen.findByPk(screenId)
    if (!screen) {
      throw new HttpError(404, 'Screen not found')
    }

    const movie = await Movie.create({
      screenId,
      title,
      description,
      image,
      duration,
      showTime,
    })

    return sendResponse(res, 'Movie added', 201, {
      movie: {
        ...serializeMovie(movie),
        screen: { id: screen.id, name: screen.name },
      },
    })
  }
)
