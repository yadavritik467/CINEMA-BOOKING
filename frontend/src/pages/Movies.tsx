import { Film, ImageOff, Plus } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'react-toastify'
import { createMovie, listMovies } from '../api/movies'
import { listScreens, type Movie, type Screen } from '../api/screens'

const emptyForm = {
  screenId: '',
  title: '',
  description: '',
  image: '',
  duration: '',
  showTime: '',
}

const Movies = () => {
  const [movies, setMovies] = useState<Movie[]>([])
  const [screens, setScreens] = useState<Screen[]>([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true

    Promise.all([listMovies(), listScreens()])
      .then(([movieRows, screenRows]) => {
        if (!active) return
        setMovies(movieRows)
        setScreens(screenRows)
        setForm((current) => ({
          ...current,
          screenId: screenRows[0] ? String(screenRows[0].id) : '',
        }))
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

  const update = (key: keyof typeof emptyForm, value: string) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (saving) return

    const screenId = Number(form.screenId)
    const duration = Number(form.duration)

    if (!Number.isInteger(screenId) || screenId <= 0) {
      toast.error('Please select a screen')
      return
    }
    if (!form.title.trim()) {
      toast.error('Movie title is required')
      return
    }
    if (!Number.isFinite(duration) || duration <= 0) {
      toast.error('Duration must be a positive number')
      return
    }
    if (!form.showTime.trim()) {
      toast.error('Show time is required')
      return
    }

    setSaving(true)
    try {
      const movie = await createMovie({
        screenId,
        title: form.title.trim(),
        description: form.description.trim(),
        image: form.image.trim(),
        duration,
        showTime: form.showTime.trim(),
      })
      setMovies((current) => [movie, ...current])
      setForm((current) => ({
        ...emptyForm,
        screenId: current.screenId,
      }))
      toast.success('Movie added')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not add movie')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h1 className="flex items-center gap-2 text-xl font-semibold text-slate-800">
          <Film className="h-5 w-5 text-[#3167F2]" />
          Movies
        </h1>
        <p className="text-xs text-slate-500">
          Add a movie to any screen — title, description, image, duration and show
          time.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <form
          onSubmit={handleSubmit}
          className="h-fit rounded-xl border border-slate-200 bg-white p-5"
        >
          <p className="mb-4 text-sm font-semibold text-slate-700">Add movie</p>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Screen
              </label>
              <select
                value={form.screenId}
                onChange={(event) => update('screenId', event.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#3167F2] focus:outline-none"
              >
                <option value="">Select screen</option>
                {screens.map((screen) => (
                  <option key={screen.id} value={screen.id}>
                    Screen {screen.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Title
              </label>
              <input
                value={form.title}
                onChange={(event) => update('title', event.target.value)}
                placeholder="Movie title"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#3167F2] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
                rows={3}
                placeholder="Short description"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#3167F2] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">
                Image URL
              </label>
              <input
                value={form.image}
                onChange={(event) => update('image', event.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#3167F2] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Duration (min)
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.duration}
                  onChange={(event) => update('duration', event.target.value)}
                  placeholder="120"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#3167F2] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Show time
                </label>
                <input
                  value={form.showTime}
                  onChange={(event) => update('showTime', event.target.value)}
                  placeholder="6:30 PM"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#3167F2] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#3167F2] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#2454d8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {saving ? 'Adding...' : 'Add movie'}
          </button>
        </form>

        <div>
          {loading ? (
            <p className="text-sm text-slate-500">Loading movies...</p>
          ) : movies.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No movies yet. Add your first movie.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {movies.map((movie) => (
                <div
                  key={movie.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <div className="flex h-40 items-center justify-center bg-slate-100">
                    {movie.image ? (
                      <img
                        src={movie.image}
                        alt={movie.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageOff className="h-8 w-8 text-slate-300" />
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-sm font-semibold text-slate-800">
                        {movie.title}
                      </h2>
                      <span className="shrink-0 rounded-full bg-[#3167F2]/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#3167F2]">
                        Screen {movie.screen?.name ?? '—'}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                      {movie.description || 'No description'}
                    </p>
                    <p className="mt-2 text-[11px] text-slate-400">
                      {movie.duration} min · {movie.showTime}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Movies
