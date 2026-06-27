import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { dsaApi } from '../../api'
import toast from 'react-hot-toast'

const DIFFICULTY_COLOR: Record<string, string> = {
  EASY: 'text-green-400 bg-green-500/10',
  MEDIUM: 'text-yellow-400 bg-yellow-500/10',
  HARD: 'text-red-400 bg-red-500/10',
}

const STATUS_OPTIONS = ['NOT_STARTED', 'ATTEMPTED', 'SOLVED', 'NEEDS_REVISION']

export default function DSATracker() {
  const qc = useQueryClient()
  const { data: problemsData } = useQuery({ queryKey: ['dsa-problems'], queryFn: () => dsaApi.getProblems() })
  const { data: progressData } = useQuery({ queryKey: ['dsa-progress'], queryFn: () => dsaApi.getMyProgress() })

  const problems = problemsData?.data?.data || []
  const progressMap: Record<string, string> = {}
  ;(progressData?.data?.data || []).forEach((p: any) => { progressMap[p.problemId] = p.status })

  const mutation = useMutation({
    mutationFn: ({ problemId, status }: { problemId: string; status: string }) => dsaApi.updateProgress(problemId, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['dsa-progress'] }); toast.success('Progress updated!') },
  })

  const solved = Object.values(progressMap).filter(s => s === 'SOLVED').length
  const total = problems.length

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">🧠 DSA Tracker</h1>
        <p className="text-slate-400 mt-1">Track your problem-solving progress</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass rounded-2xl p-5 text-center">
          <p className="text-3xl font-bold gradient-text">{solved}</p>
          <p className="text-slate-400 text-sm mt-1">Solved</p>
        </div>
        <div className="glass rounded-2xl p-5 text-center">
          <p className="text-3xl font-bold text-yellow-400">{Object.values(progressMap).filter(s => s === 'ATTEMPTED').length}</p>
          <p className="text-slate-400 text-sm mt-1">Attempted</p>
        </div>
        <div className="glass rounded-2xl p-5 text-center">
          <p className="text-3xl font-bold text-slate-400">{total - solved}</p>
          <p className="text-slate-400 text-sm mt-1">Remaining</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="glass rounded-2xl p-4">
        <div className="flex justify-between text-sm text-slate-400 mb-2">
          <span>Overall Progress</span><span>{total > 0 ? Math.round((solved/total)*100) : 0}%</span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-3">
          <div className="bg-gradient-to-r from-primary-500 to-accent-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${total > 0 ? (solved/total)*100 : 0}%` }} />
        </div>
      </div>

      {/* Problems list */}
      <div className="glass rounded-2xl p-6">
        <h2 className="font-semibold text-white mb-4">Problem Bank</h2>
        <div className="space-y-3">
          {problems.map((p: any) => (
            <div key={p.id} className="flex items-center justify-between p-3 bg-surface-900/50 rounded-xl hover:bg-surface-900 transition-colors group">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${DIFFICULTY_COLOR[p.difficulty]}`}>{p.difficulty}</span>
                <div className="min-w-0">
                  <a href={p.url} target="_blank" className="text-white text-sm font-medium hover:text-primary-300 transition-colors truncate block">{p.title}</a>
                  <p className="text-xs text-slate-500">{p.topic} • {p.platform}</p>
                </div>
              </div>
              <select
                value={progressMap[p.id] || 'NOT_STARTED'}
                onChange={e => mutation.mutate({ problemId: p.id, status: e.target.value })}
                className="ml-3 bg-surface-900 border border-slate-700 text-xs text-white rounded-lg px-2 py-1 focus:outline-none focus:border-primary-500 shrink-0"
              >
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
