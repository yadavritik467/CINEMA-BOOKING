import { ArrowLeft, Check, Clock, Film, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { bookSeats } from '../api/bookings'
import { getMovieDetail, type MovieDetail, type MovieSeat } from '../api/movies'
import type { ScreenName } from '../api/screens'

const rows: ScreenName[] = ['A', 'B', 'C', 'D']

const ClientSeats = () => {
  const { movieId } = useParams<{ movieId: string }>()
  const [detail, setDetail] = useState<MovieDetail | null>(null)
  const [selected, setSelected] = useState<number[]>([])
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(false)

  useEffect(() => {
    const id = Number(movieId)
    if (!Number.isInteger(id) || id <= 0) {
      setLoading(false)
      return
    }

    let active = true
    getMovieDetail(id)
      .then((data) => {
        if (active) setDetail(data)
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof Error ? error.message : 'Could not load movie'
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [movieId])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-sm text-slate-400">
        Loading seats...
      </div>
    )
  }

  if (!detail) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-950 text-slate-300">
        <p className="text-sm">Movie not found.</p>
        <Link to="/client" className="text-xs text-[#7aa0ff] hover:underline">
          Back to movies
        </Link>
      </div>
    )
  }

  const { movie, seats, bookedSeatIds } = detail
  const booked = new Set(bookedSeatIds)
  const selectedSeats = seats.filter((seat) => selected.includes(seat.id))
  const totalAmount = selectedSeats.reduce((sum, seat) => sum + seat.price, 0)

  const seatsForRow = (row: ScreenName): MovieSeat[] =>
    seats
      .filter((seat) => seat.row === row)
      .sort((a, b) => a.number - b.number)

  const toggleSeat = (seat: MovieSeat) => {
    if (booked.has(seat.id)) return

    setSelected((current) =>
      current.includes(seat.id)
        ? current.filter((id) => id !== seat.id)
        : [...current, seat.id]
    )
  }

  const handleBook = async () => {
    if (selected.length === 0 || booking) return

    setBooking(true)
    try {
      const result = await bookSeats(movie.id, selected)
      setDetail((current) =>
        current
          ? {
              ...current,
              bookedSeatIds: [
                ...current.bookedSeatIds,
                ...result.bookedSeatIds,
              ],
            }
          : current
      )
      setSelected([])
      toast.success(
        `Booked ${result.count} seat(s) for ₹${result.totalAmount}`
      )
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Booking failed')
    } finally {
      setBooking(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4">
          <Link
            to="/client"
            className="flex items-center gap-2 text-sm text-slate-300 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Movies
          </Link>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Film className="h-4 w-4 text-[#7aa0ff]" />
            {movie.title}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">{movie.title}</h1>
            <p className="mt-1 text-sm text-slate-400">
              Screen {movie.screen?.name ?? '—'} · {movie.showTime} ·{' '}
              {movie.duration} min
            </p>
          </div>
          <span className="flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300">
            <Clock className="h-3.5 w-3.5" />
            {movie.duration} min
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.03] p-4 md:p-6">
            <div className="mx-auto mb-8 max-w-2xl">
              <div className="h-2 rounded-full bg-gradient-to-r from-transparent via-[#3167F2] to-transparent" />
              <p className="mt-2 text-center text-[10px] uppercase tracking-[0.3em] text-slate-500">
                Screen this way
              </p>
            </div>

            <div className="mx-auto min-w-[420px] max-w-2xl space-y-3">
              {rows.map((row) => {
                const rowSeats = seatsForRow(row)
                const price = rowSeats[0]?.price ?? 0
                return (
                  <div key={row} className="flex items-center gap-3">
                    <div className="w-16 shrink-0 text-right">
                      <p className="text-xs font-semibold text-slate-300">
                        Row {row}
                      </p>
                      <p className="text-[10px] text-slate-500">₹{price}</p>
                    </div>

                    <div className="flex flex-1 justify-center gap-1.5">
                      {(rowSeats.length
                        ? rowSeats
                        : Array.from({ length: 10 }, (_value, index) => ({
                            id: -(index + 1),
                            row,
                            number: index + 1,
                            price,
                          }))
                      ).map((seat) => {
                        const isBooked = booked.has(seat.id)
                        const isSelected = selected.includes(seat.id)

                        return (
                          <button
                            key={`${row}-${seat.number}`}
                            onClick={() => toggleSeat(seat)}
                            disabled={isBooked}
                            title={
                              isBooked
                                ? `Seat ${row}${seat.number} booked`
                                : `Seat ${row}${seat.number} · ₹${seat.price}`
                            }
                            className={`flex h-9 w-9 items-center justify-center rounded-t-lg border text-[10px] font-semibold transition md:h-10 md:w-10 ${
                              isBooked
                                ? 'cursor-not-allowed border-slate-700 bg-slate-800 text-slate-600'
                                : isSelected
                                  ? 'border-[#3167F2] bg-[#3167F2] text-white'
                                  : 'border-slate-600 bg-slate-900 text-slate-400 hover:border-[#7aa0ff] hover:text-white'
                            }`}
                          >
                            {isBooked ? (
                              <X className="h-3.5 w-3.5" />
                            ) : isSelected ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              seat.number
                            )}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded border border-slate-600 bg-slate-900" />
                Available
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-[#3167F2]" />
                Selected
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-slate-800" />
                Booked
              </span>
            </div>
          </div>

          <aside className="h-fit rounded-2xl border border-white/10 bg-white/[0.03] p-5 lg:sticky lg:top-6">
            <p className="text-sm font-semibold text-white">Your selection</p>

            {selectedSeats.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">
                Select seats from the map to see the total.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {selectedSeats.map((seat) => (
                  <li
                    key={seat.id}
                    className="flex items-center justify-between text-xs text-slate-300"
                  >
                    <span>
                      Seat {seat.row}
                      {seat.number}
                    </span>
                    <span>₹{seat.price}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-sm">
              <div className="flex items-center justify-between text-slate-400">
                <span>Seats selected</span>
                <span className="font-semibold text-white">
                  {selectedSeats.length}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Total amount</span>
                <span className="text-lg font-semibold text-[#7aa0ff]">
                  ₹{totalAmount}
                </span>
              </div>
            </div>

            <button
              onClick={handleBook}
              disabled={selectedSeats.length === 0 || booking}
              className="mt-5 w-full rounded-xl bg-[#3167F2] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#2454d8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {booking
                ? 'Booking...'
                : `Book ${selectedSeats.length || ''} seat${
                    selectedSeats.length === 1 ? '' : 's'
                  }`}
            </button>
          </aside>
        </div>
      </main>
    </div>
  )
}

export default ClientSeats
