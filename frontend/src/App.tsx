import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import './index.css'
import { ProtectedRoute, PublicOnlyRoute } from './components/RouteGuard'
import ErrorBoundary from './components/ErrorBoundary'
import AppLayout from './layouts/AppLayout'
import Loader from './ui/Loader'

const Login = lazy(() => import('./pages/Login'))
const Screens = lazy(() => import('./pages/Screens'))
const Movies = lazy(() => import('./pages/Movies'))
const Home = lazy(() => import('./pages/Home'))
const ClientMovies = lazy(() => import('./pages/ClientMovies'))
const ClientSeats = lazy(() => import('./pages/ClientSeats'))

const PageLoader = () => (
  <div className="flex h-screen items-center justify-center bg-slate-50">
    <Loader className="text-3xl text-[#3167F2]" />
  </div>
)

const App = () => {
  return (
    <ErrorBoundary>
      <ToastContainer position="top-right" />
      <Suspense fallback={<PageLoader />}>
        <Routes>

          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<Login />} />
          </Route>

          <Route element={<ProtectedRoute />}>
          <Route path="/client" element={<ClientMovies />} />
          <Route path="/client/movies/:movieId" element={<ClientSeats />} />
            <Route element={<AppLayout />}>
              <Route path="/screens" element={<Screens />} />
              <Route path="/movies" element={<Movies />} />
              <Route path="/profile" element={<Home />} />
              <Route path="/" element={<Navigate to="/screens" replace />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/screens" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}

export default App
