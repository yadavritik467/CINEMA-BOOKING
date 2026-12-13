import api from '../interceptor/interceptor'

export interface BookingResult {
  bookedSeatIds: number[]
  count: number
  totalAmount: number
}

export const bookSeats = async (
  movieId: number,
  seatIds: number[]
): Promise<BookingResult> => {
  const { data } = await api.post<BookingResult>('/bookings', {
    movieId,
    seatIds,
  })
  return data
}
