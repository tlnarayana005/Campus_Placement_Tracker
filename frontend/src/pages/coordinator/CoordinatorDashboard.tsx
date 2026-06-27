import { useQuery } from '@tanstack/react-query'
import { analyticsApi } from '../../api'
import { Bar, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, Title } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, Title)

const StatCard = ({ label, value, icon, sub }: any) => (
  <div className="glass rounded-2xl p-6 animate-fade-in">
    <div className="flex items-center justify-between mb-3">
      <span className="text-3xl">{icon}</span>
      <span className="text-xs text-slate-500 bg-surface-900/50 px-2 py-1 rounded-lg">{sub}</span>
    </div>
    <p className="text-3xl font-bold gradient-text">{value ?? '—'}</p>
    <p className="text-slate-400 text-sm mt-1">{label}</p>
  </div>
)

export default function CoordinatorDashboard() {
  const { data: overview } = useQuery({ queryKey: ['analytics-overview'], queryFn: () => analyticsApi.getOverview() })
  const { data: branchData } = useQuery({ queryKey: ['analytics-branch'], queryFn: () => analyticsApi.getBranchWise() })
  const { data: pkgData } = useQuery({ queryKey: ['analytics-package'], queryFn: () => analyticsApi.getPackageDistribution() })
  const { data: statusData } = useQuery({ queryKey: ['analytics-status'], queryFn: () => analyticsApi.getApplicationStatus() })

  const stats = overview?.data?.data
  const branches = branchData?.data?.data || []
  const packages = pkgData?.data?.data || []
  const statuses = statusData?.data?.data || []

  const barData = {
    labels: branches.map((b: any) => b.branch),
    datasets: [
      { label: 'Total', data: branches.map((b: any) => b.total), backgroundColor: 'rgba(99,102,241,0.4)', borderColor: '#6366f1', borderWidth: 1 },
      { label: 'Placed', data: branches.map((b: any) => b.placed), backgroundColor: 'rgba(16,185,129,0.4)', borderColor: '#10b981', borderWidth: 1 },
    ],
  }

  const doughnutData = {
    labels: statuses.map((s: any) => s.status.replace(/_/g,' ')),
    datasets: [{ data: statuses.map((s: any) => s.count), backgroundColor: ['#6366f1','#f59e0b','#06b6d4','#8b5cf6','#10b981','#ef4444','#6b7280'], borderWidth: 0 }],
  }

  const chartOptions = { responsive: true, plugins: { legend: { labels: { color: '#94a3b8' } } }, scales: { x: { ticks: { color: '#64748b' }, grid: { color: 'rgba(100,116,139,0.1)' } }, y: { ticks: { color: '#64748b' }, grid: { color: 'rgba(100,116,139,0.1)' } } } }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">📊 Placement Dashboard</h1>
        <p className="text-slate-400 mt-1">Real-time placement statistics</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Students" value={stats?.totalStudents} icon="👥" sub="Registered" />
        <StatCard label="Placed" value={stats?.placedStudents} icon="🎉" sub={`${stats?.placementRate}%`} />
        <StatCard label="Avg Package" value={stats?.avgPackage ? `${Number(stats.avgPackage).toFixed(1)} LPA` : '—'} icon="💰" sub="Average" />
        <StatCard label="Max Package" value={stats?.maxPackage ? `${Number(stats.maxPackage).toFixed(1)} LPA` : '—'} icon="🚀" sub="Highest" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Branch-wise Placement</h2>
          {branches.length > 0 ? <Bar data={barData} options={chartOptions as any} /> : <p className="text-slate-500 text-center py-10">No data yet</p>}
        </div>
        <div className="glass rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Application Status Distribution</h2>
          {statuses.length > 0 ? (
            <div className="max-w-xs mx-auto"><Doughnut data={doughnutData} options={{ responsive: true, plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 10, font: { size: 11 } } } } }} /></div>
          ) : <p className="text-slate-500 text-center py-10">No data yet</p>}
        </div>
      </div>

      {/* Package distribution */}
      <div className="glass rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">📦 Package Distribution</h2>
        <div className="flex items-end gap-3 h-32">
          {packages.map((p: any) => {
            const max = Math.max(...packages.map((x: any) => x.count), 1)
            return (
              <div key={p.range} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs text-primary-300 font-medium">{p.count}</span>
                <div className="w-full bg-gradient-to-t from-primary-600 to-primary-400 rounded-t-lg transition-all" style={{ height: `${(p.count/max)*100}%`, minHeight: p.count > 0 ? '8px' : '0' }} />
                <span className="text-xs text-slate-500 text-center leading-tight">{p.range}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
