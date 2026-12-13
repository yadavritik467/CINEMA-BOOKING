import { Clapperboard, Film, LogOut, MonitorPlay } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/Auth'

const links = [
  { to: '/screens', label: 'Screens', icon: MonitorPlay },
  { to: '/movies', label: 'Movies', icon: Film },
]

const Sidebar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex h-full flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#3167F2] text-white">
          <Clapperboard className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-semibold text-slate-800">Cinema Booking</p>
          <p className="text-[11px] text-slate-500">Management</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? 'bg-[#3167F2] text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-100 p-3">
        <p className="truncate text-sm font-semibold text-slate-700">
          {user?.name}
        </p>
        <p className="truncate text-xs text-slate-500">{user?.email}</p>
        <button
          onClick={handleLogout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </div>
  )
}

export default Sidebar
