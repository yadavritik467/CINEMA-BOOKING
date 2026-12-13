import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/Auth'
import Loader from '../ui/Loader'

const GuardLoader = () => (
  <div className="flex h-screen items-center justify-center bg-slate-50">
    <Loader className="text-3xl text-[#3167F2]" />
  </div>
)

export const ProtectedRoute = () => {
  const { isAuthenticated, initializing } = useAuth()
  const location = useLocation()

  if (initializing) {
    return <GuardLoader />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

export const PublicOnlyRoute = () => {
  const { isAuthenticated, initializing, user } = useAuth()

  if (initializing) {
    return <GuardLoader />
  }

  if (isAuthenticated && user?.role === 'user') {
    return <Navigate to="/client" replace />
  }

  if (isAuthenticated && user?.role !== 'user') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
