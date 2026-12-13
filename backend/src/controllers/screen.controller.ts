import type { Request, Response } from 'express'
import { Op } from 'sequelize'
import { sequelize } from '../db/sequelize.js'
import {
  Booking,
  Movie,
  Screen,
  SCREEN_NAMES,
  SEAT_PRICES,
  SEATS_PER_ROW,
  Seat,
  type ScreenName,
} from '../models/index.js'
import { asyncHandler } from '../errors/asyncHandler.js'
import { HttpError } from '../errors/httpError.js'
import { sendResponse } from '../utils/sendResponse.js'

const serializeScreen = (screen: Screen, bookedSeatIds: number[] = []) => ({
  id: screen.id,
  name: screen.name,
  bookedSeatIds,
  seats: (screen.seats ?? []).map(({ id, row, number, price }) => ({
    id,
    row,
    number,
    price,
  })),
  movies: (screen.movies ?? []).map(
    ({ id, title, description, image, duration, showTime, screenId }) => ({
      id,
      title,
      description,
      image,
      duration,
      showTime,
      screenId,
    })
  ),
})

export const getScreensHandler = asyncHandler(
  async (_req: Request, res: Response) => {
    const screens = await Screen.findAll({
      order: [['name', 'ASC']],
      include: [
        {
          model: Seat,
          as: 'seats',
          separate: true,
          order: [
            ['row', 'ASC'],
            ['number', 'ASC'],
          ],
        },
        {
          model: Movie,
          as: 'movies',
          separate: true,
          order: [['id', 'ASC']],
        },
      ],
    })

    const movieIds = screens.flatMap((screen) =>
      (screen.movies ?? []).map((movie) => movie.id)
    )

    const bookings = movieIds.length
      ? await Booking.findAll({
          where: { movieId: { [Op.in]: movieIds } },
          attributes: ['movieId', 'seatId'],
        })
      : []

    const bookedByMovie = new Map<number, number[]>()
    for (const booking of bookings) {
      const list = bookedByMovie.get(booking.movieId) ?? []
      list.push(booking.seatId)
      bookedByMovie.set(booking.movieId, list)
    }

    return sendResponse(res, 'Screens fetched', 200, {
      screens: screens.map((screen) => {
        const bookedSeatIds = new Set<number>()
        for (const movie of screen.movies ?? []) {
          for (const seatId of bookedByMovie.get(movie.id) ?? []) {
            bookedSeatIds.add(seatId)
          }
        }
        return serializeScreen(screen, [...bookedSeatIds])
      }),
    })
  }
)

export const createScreenHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const name = String(req.body?.name ?? '')
      .trim()
      .toUpperCase()

    if (!(SCREEN_NAMES as readonly string[]).includes(name)) {
      throw new HttpError(400, 'Screen name must be one of A, B, C, D')
    }

    const screenName = name as ScreenName

    const screenCount = await Screen.count()
    if (screenCount >= SCREEN_NAMES.length) {
      throw new HttpError(400, 'Maximum 4 screens are allowed')
    }

    const existing = await Screen.findOne({ where: { name: screenName } })
    if (existing) {
      throw new HttpError(409, `Screen ${screenName} already exists`)
    }

    const result = await sequelize.transaction(async (transaction) => {
      const screen = await Screen.create({ name: screenName }, { transaction })

      const seatRows = SCREEN_NAMES.flatMap((row) =>
        Array.from({ length: SEATS_PER_ROW }, (_value, index) => ({
          screenId: screen.id,
          row,
          number: index + 1,
          price: SEAT_PRICES[row],
        }))
      )

      const seats = await Seat.bulkCreate(seatRows, { transaction })
      return { screen, seats }
    })

    return sendResponse(res, 'Screen created', 201, {
      screen: {
        id: result.screen.id,
        name: result.screen.name,
        seats: result.seats.map(({ id, row, number, price }) => ({
          id,
          row,
          number,
          price,
        })),
        movies: [],
        bookedSeatIds: [],
      },
    })
  }
)
