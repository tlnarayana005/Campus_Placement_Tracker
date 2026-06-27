import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import StudentDashboard from './pages/student/StudentDashboard'
import StudentProfile from './pages/student/StudentProfile'
import CompaniesPage from './pages/student/CompaniesPage'
import MyApplications from './pages/student/MyApplications'
import DSATracker from './pages/student/DSATracker'
import CoordinatorDashboard from './pages/coordinator/CoordinatorDashboard'
import ManageCompanies from './pages/coordinator/ManageCompanies'
import ManageStudents from './pages/coordinator/ManageStudents'
import AdminDashboard from './pages/admin/AdminDashboard'
import Layout from './components/layout/Layout'

const ProtectedRoute = ({ children, roles }: { children: React.ReactNode; roles?: string[] }) => {
  const { user, isAuthenticated } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/" replace />
  return <>{children}</>
}

const RoleRedirect = () => {
  const { user } = useAuthStore()
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'ADMIN') return <Navigate to="/admin" replace />
  if (user.role === 'COORDINATOR') return <Navigate to="/coordinator" replace />
  return <Navigate to="/student" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<RoleRedirect />} />

        {/* Student Routes */}
        <Route path="/student" element={<ProtectedRoute roles={['STUDENT']}><Layout /></ProtectedRoute>}>
          <Route index element={<StudentDashboard />} />
          <Route path="profile" element={<StudentProfile />} />
          <Route path="companies" element={<CompaniesPage />} />
          <Route path="applications" element={<MyApplications />} />
          <Route path="dsa" element={<DSATracker />} />
        </Route>

        {/* Coordinator Routes */}
        <Route path="/coordinator" element={<ProtectedRoute roles={['COORDINATOR', 'ADMIN']}><Layout /></ProtectedRoute>}>
          <Route index element={<CoordinatorDashboard />} />
          <Route path="companies" element={<ManageCompanies />} />
          <Route path="students" element={<ManageStudents />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><Layout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
