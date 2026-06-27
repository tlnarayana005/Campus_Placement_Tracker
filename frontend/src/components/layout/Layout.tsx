import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { authApi } from '../../api'
import toast from 'react-hot-toast'

const studentNav = [
  { to: '/student', label: '🏠 Dashboard', end: true },
  { to: '/student/companies', label: '🏢 Companies' },
  { to: '/student/applications', label: '📋 My Applications' },
  { to: '/student/profile', label: '👤 Profile' },
  { to: '/student/dsa', label: '🧠 DSA Tracker' },
]
const coordinatorNav = [
  { to: '/coordinator', label: '📊 Dashboard', end: true },
  { to: '/coordinator/companies', label: '🏢 Companies' },
  { to: '/coordinator/students', label: '👥 Students' },
]
const adminNav = [
  { to: '/admin', label: '📊 Analytics', end: true },
]

export default function Layout() {
  const { user, clearAuth } = useAuthStore()
  const navigate = useNavigate()

  const nav = user?.role === 'STUDENT' ? studentNav : user?.role === 'COORDINATOR' ? coordinatorNav : adminNav

  const handleLogout = async () => {
    try { await authApi.logout() } catch {}
    clearAuth()
    toast.success('Logged out')
    navigate('/login')
  }

  return (
    <div className="flex h-screen gradient-bg overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 glass m-3 rounded-2xl flex flex-col p-4 shrink-0">
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="w-10 h-10 bg-primary-500/20 rounded-xl flex items-center justify-center text-xl">🎓</div>
          <div>
            <p className="font-bold text-white text-sm">Campus Tracker</p>
            <p className="text-xs text-slate-500 capitalize">{user?.role?.toLowerCase()}</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {nav.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-700/50 pt-4 mt-4">
          <div className="px-3 mb-3">
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all duration-200"
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto p-3">
        <Outlet />
      </main>
    </div>
  )
}
