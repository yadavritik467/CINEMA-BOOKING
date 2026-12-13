import { MonitorPlay, Plus } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'react-toastify'
import {
  createScreen,
  listScreens,
  SCREEN_NAMES,
  type Screen,
  type ScreenName,
} from '../api/screens'

const rows: ScreenName[] = ['A', 'B', 'C', 'D']

const Screens = () => {
  const [screens, setScreens] = useState<Screen[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState<ScreenName | ''>('')

  const loadScreens = async () => {
    try {
      const data = await listScreens()
      setScreens(data)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not load screens')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadScreens()
  }, [])

  useEffect(() => {
    const available = SCREEN_NAMES.find(
      (item) => !screens.some((screen) => screen.name === item)
    )
    setName(available ?? '')
  }, [screens])

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name || creating) return

    setCreating(true)
    try {
      const screen = await createScreen(name)
      setScreens((current) => [...current, screen].sort((a, b) =>
        a.name.localeCompare(b.name)
      ))
      toast.success(`Screen ${screen.name} created`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not create screen')
    } finally {
      setCreating(false)
    }
  }

  const seatsForRow = (screen: Screen, row: ScreenName) =>
    screen.seats
      .filter((seat) => seat.row === row)
      .sort((a, b) => a.number - b.number)

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-semibold text-slate-800">
            <MonitorPlay className="h-5 w-5 text-[#3167F2]" />
            Screens
          </h1>
          <p className="text-xs text-slate-500">
            Max 4 screens (A, B, C, D). Each screen has 4 rows x 10 seats.
          </p>
          <span className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-slate-500">
            <span className="h-3 w-3 rounded border border-red-200 bg-red-100" />
            Booked seats
          </span>
        </div>

        {screens.length < SCREEN_NAMES.length ? (
          <form onSubmit={handleCreate} className="flex items-center gap-2">
            <select
              value={name}
              onChange={(event) => setName(event.target.value as ScreenName)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#3167F2] focus:outline-none"
            >
              <option value="">Select screen</option>
              {SCREEN_NAMES.map((item) => (
                <option
                  key={item}
                  value={item}
                  disabled={screens.some((screen) => screen.name === item)}
                >
                  Screen {item}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={!name || creating}
              className="flex items-center gap-2 rounded-lg bg-[#3167F2] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#2454d8] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {creating ? 'Creating...' : 'Create screen'}
            </button>
          </form>
        ) : (
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
            All 4 screens created
          </span>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading screens...</p>
      ) : screens.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No screens yet. Create Screen A to get started.
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {screens.map((screen) => {
            const bookedSeatIds = new Set(screen.bookedSeatIds ?? [])
            return (
            <div
              key={screen.id}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-800">
                  Screen {screen.name}
                </h2>
                <span className="text-xs text-slate-500">
                  {screen.movies.length} movie
                  {screen.movies.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {rows.map((row) => {
                  const seats = seatsForRow(screen, row)
                  const price = seats[0]?.price ?? 0
                  return (
                    <div key={row}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-600">
                          Row {row}
                        </span>
                        <span className="text-slate-400">₹{price} / seat</span>
                      </div>
                      <div className="grid grid-cols-10 gap-1">
                        {(seats.length ? seats : Array.from({ length: 10 })).map(
                          (seat, index) => {
                            const label =
                              'number' in (seat as object)
                                ? (seat as { number: number }).number
                                : index + 1
                            const seatId =
                              'id' in (seat as object)
                                ? (seat as { id: number }).id
                                : -1
                            const isBooked = bookedSeatIds.has(seatId)
                            return (
                              <div
                                key={index}
                                className={`flex h-7 items-center justify-center rounded border text-[10px] ${
                                  isBooked
                                    ? 'border-red-200 bg-red-100 text-red-600'
                                    : 'border-slate-200 bg-slate-50 text-slate-500'
                                }`}
                                title={`Seat ${row}${label}${
                                  isBooked ? ' · Booked' : ''
                                }`}
                              >
                                {label}
                              </div>
                            )
                          }
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                {screen.movies.length ? (
                  <ul className="space-y-1">
                    {screen.movies.map((movie) => (
                      <li
                        key={movie.id}
                        className="flex items-center justify-between gap-2 text-xs text-slate-600"
                      >
                        <span className="truncate font-medium">
                          {movie.title}
                        </span>
                        <span className="shrink-0 text-slate-400">
                          {movie.showTime}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400">
                    No movies added to this screen yet.
                  </p>
                )}
              </div>
            </div>
          )
        })}
        </div>
      )}
    </div>
  )
}

export default Screens
