import { useQuery } from '@tanstack/react-query'
import { studentApi } from '../../api'
import { useState } from 'react'

const BRANCHES = ['', 'CSE', 'ECE', 'EE', 'ME', 'CE', 'IT']

export default function ManageStudents() {
  const [branch, setBranch] = useState('')
  const [isPlaced, setIsPlaced] = useState('')
  const [search, setSearch] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['students', branch, isPlaced, search],
    queryFn: () => studentApi.getAll({ branch: branch || undefined, isPlaced: isPlaced === '' ? undefined : isPlaced === 'true', search: search || undefined }),
  })
  const students = data?.data?.data || []

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">👥 Manage Students</h1>
        <p className="text-slate-400 mt-1">View and manage all registered students</p>
      </div>

      <div className="glass rounded-2xl p-4 flex flex-wrap gap-3">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search by name..."
          className="flex-1 min-w-40 bg-surface-900 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-primary-500" />
        <select value={branch} onChange={e => setBranch(e.target.value)}
          className="bg-surface-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500">
          <option value="">All Branches</option>
          {BRANCHES.filter(Boolean).map(b => <option key={b}>{b}</option>)}
        </select>
        <select value={isPlaced} onChange={e => setIsPlaced(e.target.value)}
          className="bg-surface-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500">
          <option value="">All Students</option>
          <option value="true">✅ Placed</option>
          <option value="false">⏳ Unplaced</option>
        </select>
      </div>

      {isLoading ? (
        <div className="text-center py-16 text-slate-400">Loading students...</div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700/50">
                {['Name', 'Roll No', 'Branch', 'CGPA', 'Backlogs', 'Status'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-slate-500 font-medium uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map((s: any) => (
                <tr key={s.id} className="border-b border-slate-700/30 hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-white font-medium text-sm">{s.fullName}</p>
                    <p className="text-xs text-slate-500">{s.user?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-300 text-sm">{s.rollNumber}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 bg-primary-500/20 text-primary-300 rounded text-xs">{s.branch}</span></td>
                  <td className="px-4 py-3 text-white font-semibold text-sm">{Number(s.cgpa).toFixed(2)}</td>
                  <td className="px-4 py-3"><span className={`text-sm ${s.backlogs > 0 ? 'text-red-400' : 'text-green-400'}`}>{s.backlogs}</span></td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.isPlaced ? 'bg-green-500/20 text-green-300' : 'bg-slate-500/20 text-slate-400'}`}>
                      {s.isPlaced ? '✅ Placed' : '⏳ Seeking'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {students.length === 0 && (
            <div className="text-center py-12 text-slate-500">No students found</div>
          )}
        </div>
      )}
    </div>
  )
}
