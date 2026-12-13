import { Clock, Film, ImageOff, Ticket } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { listMovies } from '../api/movies'
import type { Movie } from '../api/screens'
import { useAuth } from '../context/Auth'

const ClientMovies = () => {
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const { logout } = useAuth()

  useEffect(() => {
    let active = true

    listMovies()
      .then((rows) => {
        if (active) setMovies(rows)
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof Error ? error.message : 'Could not load movies'
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#3167F2] text-white">
              <Film className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold">Cinema Booking</p>
              <p className="text-[11px] text-slate-400">Now showing</p>
            </div>
          </div>
          <button
            onClick={() => logout()}
            className="rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/5"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="text-2xl font-semibold">Movies</h1>
        <p className="mt-1 text-sm text-slate-400">
          Pick a movie to choose your seats.
        </p>

        {loading ? (
          <p className="mt-8 text-sm text-slate-400">Loading movies...</p>
        ) : movies.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-white/15 p-10 text-center text-sm text-slate-400">
            No movies are showing right now.
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie) => (
              <button
                key={movie.id}
                onClick={() => navigate(`/client/movies/${movie.id}`)}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-white/5 text-left transition hover:border-[#3167F2]/60 hover:bg-white/[0.07]"
              >
                <div className="flex h-48 items-center justify-center bg-slate-900">
                  {movie.image ? (
                    <img
                      src={movie.image}
                      alt={movie.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageOff className="h-8 w-8 text-slate-700" />
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-semibold text-white">
                      {movie.title}
                    </h2>
                    <span className="shrink-0 rounded-full bg-[#3167F2]/20 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#7aa0ff]">
                      Screen {movie.screen?.name ?? '—'}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                    {movie.description || 'No description'}
                  </p>
                  <div className="mt-3 flex items-center gap-4 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {movie.duration} min
                    </span>
                    <span className="flex items-center gap-1">
                      <Ticket className="h-3.5 w-3.5" />
                      {movie.showTime}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default ClientMovies
