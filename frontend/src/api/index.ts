import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — attach token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response interceptor — auto-refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      try {
        const { data } = await axios.post('/api/auth/refresh', {}, { withCredentials: true })
        useAuthStore.getState().updateToken(data.data.accessToken)
        original.headers.Authorization = `Bearer ${data.data.accessToken}`
        return api(original)
      } catch {
        useAuthStore.getState().clearAuth()
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api

// ---- Auth API ----
export const authApi = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  register: (data: any) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
}

// ---- Student API ----
export const studentApi = {
  getProfile: () => api.get('/students/profile'),
  updateProfile: (data: any) => api.put('/students/profile', data),
  uploadResume: (file: File) => {
    const form = new FormData(); form.append('resume', file)
    return api.post('/students/resume', form, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  getATSScore: (jd?: string) => api.get(`/students/ats-score${jd ? `?jd=${encodeURIComponent(jd)}` : ''}`),
  getAll: (params?: any) => api.get('/students', { params }),
}

// ---- Companies API ----
export const companyApi = {
  getAll: (params?: any) => api.get('/companies', { params }),
  getById: (id: string) => api.get(`/companies/${id}`),
  create: (data: any) => api.post('/companies', data),
  update: (id: string, data: any) => api.put(`/companies/${id}`, data),
  delete: (id: string) => api.delete(`/companies/${id}`),
  getEligible: (id: string) => api.get(`/companies/${id}/eligible-students`),
}

// ---- Applications API ----
export const applicationApi = {
  apply: (driveId: string) => api.post('/applications', { driveId }),
  getMyApplications: () => api.get('/applications/my'),
  updateStatus: (id: string, status: string, data?: any) => api.put(`/applications/${id}/status`, { status, ...data }),
  withdraw: (id: string) => api.delete(`/applications/${id}`),
}

// ---- Analytics API ----
export const analyticsApi = {
  getOverview: () => api.get('/analytics/overview'),
  getBranchWise: () => api.get('/analytics/branch-wise'),
  getCompanyWise: () => api.get('/analytics/company-wise'),
  getPackageDistribution: () => api.get('/analytics/package-distribution'),
  getApplicationStatus: () => api.get('/analytics/application-status'),
}

// ---- DSA API ----
export const dsaApi = {
  getProblems: (params?: any) => api.get('/dsa/problems', { params }),
  getMyProgress: () => api.get('/dsa/my-progress'),
  updateProgress: (problemId: string, status: string) => api.post('/dsa/progress', { problemId, status }),
}

// ---- Notifications API ----
export const notificationApi = {
  getMy: () => api.get('/notifications/my'),
  markRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/mark-all-read'),
}

// ---- Drives API ----
export const driveApi = {
  getAll: () => api.get('/drives'),
  getById: (id: string) => api.get(`/drives/${id}`),
  create: (data: any) => api.post('/drives', data),
  update: (id: string, data: any) => api.put(`/drives/${id}`, data),
}
