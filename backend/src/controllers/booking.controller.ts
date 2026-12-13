import type { Request, Response } from 'express'
import { Op, UniqueConstraintError } from 'sequelize'
import { sequelize } from '../db/sequelize.js'
import { Booking, Movie, Seat } from '../models/index.js'
import { asyncHandler } from '../errors/asyncHandler.js'
import { HttpError } from '../errors/httpError.js'
import { sendResponse } from '../utils/sendResponse.js'

export const createBookingHandler = asyncHandler(
  async (req: Request, res: Response) => {
    const movieId = Number(req.body?.movieId)
    const rawSeatIds = req.body?.seatIds

    if (!Number.isInteger(movieId) || movieId <= 0) {
      throw new HttpError(400, 'A valid movie is required')
    }

    if (!Array.isArray(rawSeatIds) || rawSeatIds.length === 0) {
      throw new HttpError(400, 'Select at least one seat')
    }

    const seatIds = [
      ...new Set(rawSeatIds.map((value) => Number(value))),
    ].filter((value) => Number.isInteger(value) && value > 0)

    if (seatIds.length === 0) {
      throw new HttpError(400, 'Select at least one valid seat')
    }

    const movie = await Movie.findByPk(movieId)
    if (!movie) {
      throw new HttpError(404, 'Movie not found')
    }

    const seats = await Seat.findAll({
      where: { id: { [Op.in]: seatIds }, screenId: movie.screenId },
    })

    if (seats.length !== seatIds.length) {
      throw new HttpError(400, 'Some seats do not belong to this screen')
    }

    const existing = await Booking.findAll({
      where: { movieId, seatId: { [Op.in]: seatIds } },
    })

    if (existing.length > 0) {
      throw new HttpError(
        409,
        'Some selected seats are already booked. Please pick other seats.'
      )
    }

    const totalAmount = seats.reduce((sum, seat) => sum + seat.price, 0)

    try {
      await sequelize.transaction(async (transaction) => {
        await Booking.bulkCreate(
          seats.map((seat) => ({
            movieId,
            seatId: seat.id,
            amount: seat.price,
          })),
          { transaction }
        )
      })
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        throw new HttpError(
          409,
          'Some selected seats are already booked. Please pick other seats.'
        )
      }
      throw error
    }

    return sendResponse(res, 'Seats booked', 201, {
      bookedSeatIds: seatIds,
      count: seatIds.length,
      totalAmount,
    })
  }
)
