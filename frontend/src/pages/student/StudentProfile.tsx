import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { studentApi } from '../../api'
import toast from 'react-hot-toast'

const BRANCHES = ['CSE', 'ECE', 'EE', 'ME', 'CE', 'IT', 'CH', 'BT']

export default function StudentProfile() {
  const qc = useQueryClient()
  const { data } = useQuery({ queryKey: ['profile'], queryFn: () => studentApi.getProfile() })
  const profile = data?.data?.data
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<any>(null)
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [atsResult, setAtsResult] = useState<any>(null)
  const [loadingAts, setLoadingAts] = useState(false)

  const updateMutation = useMutation({
    mutationFn: (d: any) => studentApi.updateProfile(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['profile'] }); toast.success('Profile updated!'); setEditing(false) },
    onError: () => toast.error('Failed to update'),
  })

  const startEdit = () => { setForm({ ...profile, skills: profile?.skills?.join(', ') || '' }); setEditing(true) }

  const handleSave = () => {
    updateMutation.mutate({ ...form, skills: form.skills.split(',').map((s: string) => s.trim()).filter(Boolean), cgpa: parseFloat(form.cgpa), backlogs: parseInt(form.backlogs) })
  }

  const uploadResume = async () => {
    if (!resumeFile) return
    try {
      await studentApi.uploadResume(resumeFile)
      toast.success('Resume uploaded!'); qc.invalidateQueries({ queryKey: ['profile'] })
    } catch { toast.error('Upload failed') }
  }

  const calcATS = async () => {
    setLoadingAts(true)
    try {
      const { data } = await studentApi.getATSScore()
      setAtsResult(data.data)
    } catch { toast.error('Failed to calculate ATS score') }
    finally { setLoadingAts(false) }
  }

  if (!profile && !editing) return (
    <div className="p-6">
      <div className="glass rounded-2xl p-8 text-center">
        <p className="text-4xl mb-3">👤</p>
        <p className="text-white font-semibold mb-4">Complete your profile to start applying!</p>
        <button onClick={() => { setForm({}); setEditing(true) }} className="bg-primary-500 text-white px-6 py-2 rounded-xl hover:bg-primary-600 transition-colors">
          Setup Profile
        </button>
      </div>
    </div>
  )

  const f = editing ? form : profile

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">👤 My Profile</h1>
          <p className="text-slate-400 mt-1">Manage your academic and personal details</p>
        </div>
        {!editing ? (
          <button onClick={startEdit} className="bg-primary-500/20 text-primary-300 border border-primary-500/30 px-4 py-2 rounded-xl hover:bg-primary-500/30 transition-all">✏️ Edit</button>
        ) : (
          <div className="flex gap-2">
            <button onClick={() => setEditing(false)} className="bg-slate-700 text-slate-300 px-4 py-2 rounded-xl hover:bg-slate-600 transition-all">Cancel</button>
            <button onClick={handleSave} disabled={updateMutation.isPending} className="bg-primary-500 text-white px-4 py-2 rounded-xl hover:bg-primary-600 transition-all disabled:opacity-50">
              {updateMutation.isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Basic Info */}
        <div className="glass rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white text-lg">📋 Basic Information</h2>
          {[
            { label: 'Full Name', key: 'fullName', type: 'text' },
            { label: 'Roll Number', key: 'rollNumber', type: 'text' },
            { label: 'Phone', key: 'phone', type: 'tel' },
          ].map(({ label, key, type }) => (
            <div key={key}>
              <label className="text-xs text-slate-500 mb-1 block">{label}</label>
              {editing ? (
                <input type={type} value={f?.[key] || ''} onChange={e => setForm((p: any) => ({ ...p, [key]: e.target.value }))}
                  className="w-full bg-surface-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary-500" />
              ) : <p className="text-white font-medium">{f?.[key] || '—'}</p>}
            </div>
          ))}
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Branch</label>
            {editing ? (
              <select value={f?.branch || ''} onChange={e => setForm((p: any) => ({ ...p, branch: e.target.value }))}
                className="w-full bg-surface-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary-500">
                {BRANCHES.map(b => <option key={b}>{b}</option>)}
              </select>
            ) : <p className="text-white font-medium">{f?.branch || '—'}</p>}
          </div>
        </div>

        {/* Academic Info */}
        <div className="glass rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white text-lg">🎓 Academic Details</h2>
          {[
            { label: 'CGPA', key: 'cgpa', type: 'number' },
            { label: 'Backlogs', key: 'backlogs', type: 'number' },
            { label: 'Batch Year', key: 'batchYear', type: 'number' },
          ].map(({ label, key, type }) => (
            <div key={key}>
              <label className="text-xs text-slate-500 mb-1 block">{label}</label>
              {editing ? (
                <input type={type} value={f?.[key] || ''} onChange={e => setForm((p: any) => ({ ...p, [key]: e.target.value }))}
                  step={key === 'cgpa' ? '0.01' : '1'} min="0" max={key === 'cgpa' ? '10' : undefined}
                  className="w-full bg-surface-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary-500" />
              ) : (
                <p className={`text-white font-medium text-xl ${key === 'cgpa' ? 'gradient-text' : ''}`}>
                  {key === 'cgpa' && f?.cgpa ? `${f.cgpa} / 10` : f?.[key] ?? '—'}
                </p>
              )}
            </div>
          ))}
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Skills (comma separated)</label>
            {editing ? (
              <input value={f?.skills || ''} onChange={e => setForm((p: any) => ({ ...p, skills: e.target.value }))}
                placeholder="React, Python, DSA..."
                className="w-full bg-surface-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary-500" />
            ) : (
              <div className="flex flex-wrap gap-2 mt-1">
                {(f?.skills || []).map((s: string) => (
                  <span key={s} className="px-2 py-0.5 bg-primary-500/20 text-primary-300 rounded-full text-xs">{s}</span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Resume & ATS */}
        <div className="glass rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white text-lg">📄 Resume & ATS Score</h2>
          {profile?.resumeUrl && (
            <div className="flex items-center gap-3 p-3 bg-surface-900/50 rounded-xl">
              <span className="text-2xl">📎</span>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm truncate">{profile.resumeFileName}</p>
                <a href={profile.resumeUrl} target="_blank" className="text-xs text-primary-400 hover:underline">View Resume</a>
              </div>
            </div>
          )}
          <div className="flex gap-2">
            <input type="file" accept=".pdf,.doc,.docx" onChange={e => setResumeFile(e.target.files?.[0] || null)}
              className="flex-1 text-sm text-slate-400 file:mr-3 file:bg-primary-500/20 file:text-primary-300 file:border-0 file:px-3 file:py-1 file:rounded-lg" />
            <button onClick={uploadResume} disabled={!resumeFile} className="bg-primary-500/20 text-primary-300 border border-primary-500/30 px-4 py-2 rounded-xl hover:bg-primary-500/30 disabled:opacity-40 text-sm whitespace-nowrap">Upload</button>
          </div>
          <button onClick={calcATS} disabled={loadingAts || !profile?.resumeUrl} className="w-full bg-gradient-to-r from-accent-600 to-accent-500 text-white py-2 rounded-xl hover:scale-[1.02] transition-all disabled:opacity-40 text-sm font-medium">
            {loadingAts ? '🔍 Analyzing...' : '🤖 Calculate ATS Score'}
          </button>
          {profile?.atsScore !== null && profile?.atsScore !== undefined && (
            <div className="text-center p-4 bg-surface-900/50 rounded-xl">
              <p className="text-4xl font-bold gradient-text">{profile.atsScore}</p>
              <p className="text-slate-400 text-sm">ATS Score / 100</p>
              <div className="w-full bg-slate-700 rounded-full h-2 mt-2">
                <div className="bg-gradient-to-r from-primary-500 to-accent-500 h-2 rounded-full transition-all" style={{ width: `${profile.atsScore}%` }} />
              </div>
            </div>
          )}
          {atsResult && (
            <div className="space-y-2 text-sm">
              <p className="text-slate-400 font-medium">💡 Suggestions:</p>
              {atsResult.suggestions.map((s: string, i: number) => (
                <p key={i} className="text-slate-300 pl-3 border-l border-primary-500/30">{s}</p>
              ))}
            </div>
          )}
        </div>

        {/* Links */}
        <div className="glass rounded-2xl p-6 space-y-4">
          <h2 className="font-semibold text-white text-lg">🔗 Links & Bio</h2>
          {[
            { label: 'LinkedIn', key: 'linkedinUrl', placeholder: 'https://linkedin.com/in/...' },
            { label: 'GitHub', key: 'githubUrl', placeholder: 'https://github.com/...' },
            { label: 'Portfolio', key: 'portfolioUrl', placeholder: 'https://yoursite.com' },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label className="text-xs text-slate-500 mb-1 block">{label}</label>
              {editing ? (
                <input value={f?.[key] || ''} onChange={e => setForm((p: any) => ({ ...p, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className="w-full bg-surface-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary-500 text-sm" />
              ) : f?.[key] ? (
                <a href={f[key]} target="_blank" className="text-primary-400 hover:underline text-sm">{f[key]}</a>
              ) : <p className="text-slate-500 text-sm">Not set</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
