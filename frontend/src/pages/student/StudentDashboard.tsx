import { useQuery } from '@tanstack/react-query'
import { analyticsApi, applicationApi } from '../../api'
import { useAuthStore } from '../../store/authStore'

const StatCard = ({ label, value, icon, color }: any) => (
  <div className={`glass p-6 rounded-2xl border-l-4 ${color} animate-fade-in`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-slate-400 text-sm">{label}</p>
        <p className="text-3xl font-bold text-white mt-1">{value ?? '—'}</p>
      </div>
      <span className="text-4xl opacity-70">{icon}</span>
    </div>
  </div>
)

export default function StudentDashboard() {
  const { user } = useAuthStore()
  const { data: apps } = useQuery({ queryKey: ['my-applications'], queryFn: () => applicationApi.getMyApplications() })
  const applications = apps?.data?.data || []

  const statusCount = (status: string) => applications.filter((a: any) => a.status === status).length

  const upcoming = applications
    .flatMap((a: any) => a.schedules || [])
    .filter((s: any) => s.status === 'UPCOMING')
    .sort((a: any, b: any) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
    .slice(0, 3)

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          Welcome back! 👋
        </h1>
        <p className="text-slate-400 mt-1">Here's your placement overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Applied" value={applications.length} icon="📋" color="border-blue-500" />
        <StatCard label="Interviews" value={statusCount('INTERVIEW_SCHEDULED')} icon="🎤" color="border-purple-500" />
        <StatCard label="Offers" value={statusCount('SELECTED')} icon="🎉" color="border-green-500" />
        <StatCard label="Rejections" value={statusCount('REJECTED')} icon="❌" color="border-red-500" />
      </div>

      {/* Recent Applications */}
      <div className="glass rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">📋 Recent Applications</h2>
        {applications.length === 0 ? (
          <div className="text-center py-10 text-slate-500">
            <p className="text-5xl mb-3">🏢</p>
            <p>No applications yet. Browse companies to get started!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {applications.slice(0, 5).map((app: any) => (
              <div key={app.id} className="flex items-center justify-between p-4 bg-surface-900/50 rounded-xl hover:bg-surface-900 transition-colors">
                <div>
                  <p className="font-medium text-white">{app.drive?.company?.name}</p>
                  <p className="text-sm text-slate-400">{app.drive?.title} • Applied {new Date(app.appliedAt).toLocaleDateString()}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium badge-${app.status.toLowerCase()}`}>
                  {app.status.replace(/_/g, ' ')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upcoming Schedules */}
      <div className="glass rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">📅 Upcoming Schedules</h2>
        {upcoming.length === 0 ? (
          <p className="text-slate-500 text-center py-6">No upcoming interviews or OAs</p>
        ) : (
          <div className="space-y-3">
            {upcoming.map((s: any) => (
              <div key={s.id} className="flex items-center gap-4 p-4 bg-surface-900/50 rounded-xl border border-primary-500/20">
                <div className="w-12 h-12 bg-primary-500/20 rounded-xl flex items-center justify-center text-xl">📆</div>
                <div>
                  <p className="font-medium text-white">{s.roundName}</p>
                  <p className="text-sm text-slate-400">{new Date(s.scheduledAt).toLocaleString()} • {s.mode}</p>
                  {s.meetingLink && <a href={s.meetingLink} target="_blank" className="text-xs text-primary-400 hover:underline">Join Meeting →</a>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
