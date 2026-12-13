import { RefreshCw, ShieldCheck, UserRound } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'react-toastify'
import { useAuth } from '../context/Auth'

const Home = () => {
  const { user, refreshProfile } = useAuth()
  const [refreshing, setRefreshing] = useState(false)

  if (!user) {
    return null
  }

  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await refreshProfile()
      toast.success('Profile refreshed')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not refresh')
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl p-4 md:p-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">My profile</h1>
          <p className="text-xs text-slate-500">
            Fetched from <code>GET /api/v1/profile</code>
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center gap-4 border-b border-slate-100 p-5">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#3167F2] text-lg font-semibold text-white">
            {initials || <UserRound className="h-6 w-6" />}
          </span>
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-slate-800">
              {user.name}
            </p>
            <p className="truncate text-sm text-slate-500">{user.email}</p>
          </div>
          <span className="ml-auto flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-600">
            <ShieldCheck className="h-3.5 w-3.5" />
            {user.role}
          </span>
        </div>

        <dl className="divide-y divide-slate-100">
          <div className="flex items-center justify-between gap-4 px-5 py-3">
            <dt className="text-sm text-slate-500">User ID</dt>
            <dd className="truncate text-sm font-medium text-slate-700">
              {user.id}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 px-5 py-3">
            <dt className="text-sm text-slate-500">Phone</dt>
            <dd className="text-sm font-medium text-slate-700">
              {user.phone || '—'}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 px-5 py-3">
            <dt className="text-sm text-slate-500">Role</dt>
            <dd className="text-sm font-medium capitalize text-slate-700">
              {user.role}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}

export default Home
