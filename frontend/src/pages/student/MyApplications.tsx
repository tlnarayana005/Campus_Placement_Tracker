import { useQuery } from '@tanstack/react-query'
import { applicationApi } from '../../api'

const STATUS_CONFIG: Record<string, { label: string; emoji: string; classes: string }> = {
  APPLIED:              { label: 'Applied',        emoji: '📋', classes: 'badge-applied' },
  OA_PENDING:          { label: 'OA Pending',      emoji: '⏳', classes: 'badge-oa_pending' },
  OA_CLEARED:          { label: 'OA Cleared',      emoji: '✅', classes: 'badge-oa_cleared' },
  INTERVIEW_SCHEDULED: { label: 'Interview',       emoji: '🎤', classes: 'badge-interview_scheduled' },
  SELECTED:            { label: 'Selected 🎉',     emoji: '🎉', classes: 'badge-selected' },
  REJECTED:            { label: 'Rejected',        emoji: '❌', classes: 'badge-rejected' },
  WITHDRAWN:           { label: 'Withdrawn',       emoji: '↩️', classes: 'badge-withdrawn' },
}

const PIPELINE = ['APPLIED','OA_PENDING','OA_CLEARED','INTERVIEW_SCHEDULED','SELECTED']

export default function MyApplications() {
  const { data, isLoading } = useQuery({ queryKey: ['my-applications'], queryFn: () => applicationApi.getMyApplications() })
  const applications = data?.data?.data || []

  if (isLoading) return <div className="text-center py-20 text-slate-400">Loading...</div>

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">📋 My Applications</h1>
        <p className="text-slate-400 mt-1">Track your application journey</p>
      </div>

      {applications.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center">
          <p className="text-5xl mb-4">📭</p>
          <p className="text-xl font-semibold text-white mb-2">No applications yet</p>
          <p className="text-slate-400">Browse companies to apply to placement drives</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app: any) => {
            const config = STATUS_CONFIG[app.status] || STATUS_CONFIG['APPLIED']
            const currentStep = PIPELINE.indexOf(app.status)
            return (
              <div key={app.id} className="glass rounded-2xl p-6 hover:-translate-y-0.5 transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-white text-lg">{app.drive?.company?.name}</h3>
                    <p className="text-slate-400 text-sm">{app.drive?.title} • {app.drive?.company?.jobRole}</p>
                    <p className="text-xs text-slate-500 mt-1">Applied {new Date(app.appliedAt).toLocaleDateString()}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${config.classes}`}>
                    {config.emoji} {config.label}
                  </span>
                </div>

                {/* Progress pipeline */}
                <div className="flex items-center gap-1 mb-4 overflow-x-auto pb-1">
                  {PIPELINE.map((step, i) => {
                    const isPast = i < currentStep
                    const isCurrent = i === currentStep
                    const isRejected = app.status === 'REJECTED'
                    return (
                      <div key={step} className="flex items-center gap-1 flex-shrink-0">
                        <div className={`w-3 h-3 rounded-full transition-all ${
                          isRejected && i === currentStep ? 'bg-red-500' :
                          isCurrent ? 'bg-primary-500 ring-2 ring-primary-500/30' :
                          isPast ? 'bg-accent-500' : 'bg-slate-700'}`} />
                        <span className={`text-xs hidden sm:block ${isCurrent ? 'text-primary-300' : isPast ? 'text-accent-400' : 'text-slate-600'}`}>
                          {step.replace(/_/g, ' ')}
                        </span>
                        {i < PIPELINE.length - 1 && <div className={`h-px w-6 ${isPast ? 'bg-accent-500' : 'bg-slate-700'}`} />}
                      </div>
                    )
                  })}
                </div>

                {/* Schedules */}
                {app.schedules?.length > 0 && (
                  <div className="border-t border-slate-700/50 pt-3 mt-2 space-y-2">
                    <p className="text-xs text-slate-500 font-medium">SCHEDULED ROUNDS</p>
                    {app.schedules.map((s: any) => (
                      <div key={s.id} className="flex items-center justify-between text-sm">
                        <span className="text-slate-300">{s.roundName}</span>
                        <span className="text-slate-400 text-xs">{new Date(s.scheduledAt).toLocaleString()}</span>
                        <span className={`px-2 py-0.5 rounded text-xs ${s.result === 'CLEARED' ? 'text-green-300' : s.result === 'NOT_CLEARED' ? 'text-red-300' : 'text-yellow-300'}`}>
                          {s.result}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
