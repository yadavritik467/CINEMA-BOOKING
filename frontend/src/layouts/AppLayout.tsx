import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'

const AppLayout = () => {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-slate-50 lg:grid-cols-[240px_1fr]">
      <aside className="lg:h-screen lg:overflow-hidden">
        <Sidebar />
      </aside>
      <main className="lg:h-screen lg:overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}

export default AppLayout
