import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { companyApi, applicationApi } from '../../api'
import toast from 'react-hot-toast'
import { studentApi } from '../../api'

export default function CompaniesPage() {
  const [search, setSearch] = useState('')
  const [sector, setSector] = useState('')
  const [status, setStatus] = useState('')
  const [applying, setApplying] = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['companies', search, sector, status],
    queryFn: () => companyApi.getAll({ search, sector, status }),
  })
  const { data: profileData } = useQuery({ queryKey: ['profile'], queryFn: () => studentApi.getProfile() })
  const profile = profileData?.data?.data

  const companies = data?.data?.data || []

  const checkEligibility = (company: any) => {
    if (!profile) return { eligible: false, reason: 'Complete your profile first' }
    if (company.cgpaCutoff && Number(profile.cgpa) < Number(company.cgpaCutoff))
      return { eligible: false, reason: `CGPA ${profile.cgpa} < ${company.cgpaCutoff} required` }
    if (!company.backlogAllowed && profile.backlogs > 0)
      return { eligible: false, reason: 'Active backlogs not allowed' }
    if (company.allowedBranches?.length > 0 && !company.allowedBranches.includes(profile.branch))
      return { eligible: false, reason: `${profile.branch} not in allowed branches` }
    return { eligible: true, reason: 'You are eligible!' }
  }

  const handleApply = async (driveId: string) => {
    if (!driveId) return toast.error('No active drive found')
    setApplying(driveId)
    try {
      await applicationApi.apply(driveId)
      toast.success('Application submitted!')
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to apply')
    } finally { setApplying(null) }
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">🏢 Companies</h1>
        <p className="text-slate-400 mt-1">Browse and apply to placement drives</p>
      </div>

      {/* Filters */}
      <div className="glass rounded-2xl p-4 flex flex-wrap gap-3">
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍 Search company..."
          className="flex-1 min-w-40 bg-surface-900 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-primary-500"
        />
        <select value={status} onChange={e => setStatus(e.target.value)}
          className="bg-surface-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500">
          <option value="">All Status</option>
          <option value="UPCOMING">Upcoming</option>
          <option value="ONGOING">Ongoing</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </div>

      {/* Company cards */}
      {isLoading ? (
        <div className="text-center py-16 text-slate-400">Loading companies...</div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {companies.map((company: any) => {
            const { eligible, reason } = checkEligibility(company)
            const activeDrive = company.drives?.find((d: any) => d.status === 'ACTIVE')
            return (
              <div key={company.id} className="glass rounded-2xl p-5 hover:border-primary-500/40 transition-all duration-200 hover:-translate-y-1 animate-fade-in">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-white text-lg">{company.name}</h3>
                    <p className="text-slate-400 text-sm">{company.sector} • {company.jobRole}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    company.status === 'ONGOING' ? 'bg-green-500/20 text-green-300' :
                    company.status === 'UPCOMING' ? 'bg-blue-500/20 text-blue-300' :
                    'bg-slate-500/20 text-slate-400'}`}>
                    {company.status}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-slate-500">💰</span>
                    <span className="text-slate-300">{company.packageMin}–{company.packageMax} LPA</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-slate-500">📊</span>
                    <span className="text-slate-300">CGPA ≥ {company.cgpaCutoff || 'No cutoff'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-slate-500">🚫</span>
                    <span className="text-slate-300">{company.backlogAllowed ? 'Backlogs allowed' : 'No backlogs'}</span>
                  </div>
                </div>

                {/* Eligibility badge */}
                <div className={`text-xs px-3 py-1.5 rounded-lg mb-3 ${eligible ? 'bg-green-500/15 text-green-300' : 'bg-red-500/15 text-red-300'}`}>
                  {eligible ? '✅' : '❌'} {reason}
                </div>

                <button
                  onClick={() => activeDrive && handleApply(activeDrive.id)}
                  disabled={!eligible || !activeDrive || applying === activeDrive?.id}
                  className="w-full py-2 rounded-xl text-sm font-medium transition-all bg-primary-500/20 text-primary-300 border border-primary-500/30 hover:bg-primary-500/30 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {applying === activeDrive?.id ? 'Applying...' : activeDrive ? 'Apply Now' : 'No Active Drive'}
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
