import React, { useEffect, useState } from 'react'
import { Users, UserCog, Calendar, Clock, TrendingUp, Activity, ArrowUpRight, Loader2 } from 'lucide-react'
import { patientAPI, doctorAPI, appointmentAPI } from '../api/api'

const StatCard = ({ title, value, icon: Icon, color, trend, subtitle }) => (
  <div className="stat-card" style={{ '--card-accent': color }}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">{title}</p>
        <p className="text-3xl font-bold text-white mt-2 leading-none">
          {value ?? <span className="loading-shimmer inline-block w-16 h-8 rounded" />}
        </p>
        {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
      </div>
      <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.06)' }}>
        <Icon size={22} className="text-slate-400" />
      </div>
    </div>
    {trend !== undefined && (
      <div className="flex items-center gap-1 mt-4">
        <ArrowUpRight size={14} className="text-emerald-400" />
        <span className="text-xs text-emerald-400 font-semibold">{trend}</span>
        <span className="text-xs text-slate-600">vs last month</span>
      </div>
    )}
  </div>
)

export default function Dashboard() {
  const [stats, setStats] = useState({ patients: null, doctors: null, appointments: null, pending: null })
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, dRes, aRes] = await Promise.all([
          patientAPI.getAll({ limit: 1 }),
          doctorAPI.getAll(),
          appointmentAPI.getAll(),
        ])

        const allAppts = aRes.data.appointments || []
        const today = new Date().toISOString().split('T')[0]
        const todayAppts = allAppts.filter((a) => a.date === today).length
        const pending = allAppts.filter((a) => a.status === 'scheduled').length

        setStats({
          patients: pRes.data.total,
          doctors: dRes.data.total,
          appointments: todayAppts,
          pending,
        })

        // Recent appointments (latest 8)
        const sorted = [...allAppts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        setRecent(sorted.slice(0, 8))
      } catch (err) {
        console.error('Dashboard fetch error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const statCards = [
    {
      title: 'Total Patients',
      value: stats.patients,
      icon: Users,
      color: 'linear-gradient(90deg, #3b82f6, #06b6d4)',
      trend: '+12%',
      subtitle: 'Registered patients',
    },
    {
      title: 'Total Doctors',
      value: stats.doctors,
      icon: UserCog,
      color: 'linear-gradient(90deg, #8b5cf6, #6366f1)',
      trend: '+3%',
      subtitle: 'Active medical staff',
    },
    {
      title: "Today's Appointments",
      value: stats.appointments,
      icon: Calendar,
      color: 'linear-gradient(90deg, #10b981, #059669)',
      trend: '+8%',
      subtitle: new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'short', day: 'numeric' }),
    },
    {
      title: 'Pending',
      value: stats.pending,
      icon: Clock,
      color: 'linear-gradient(90deg, #f59e0b, #d97706)',
      subtitle: 'Scheduled appointments',
    },
  ]

  const statusBadge = (status) => {
    const cls = {
      scheduled: 'badge-scheduled',
      completed: 'badge-completed',
      cancelled: 'badge-cancelled',
    }
    return <span className={cls[status] || 'badge-scheduled'}>{status}</span>
  }

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <StatCard key={card.title} {...card} />
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Recent appointments */}
        <div className="xl:col-span-2 glass-card p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-white font-semibold">Recent Appointments</h3>
              <p className="text-xs text-slate-500 mt-0.5">Latest scheduled appointments</p>
            </div>
            <Activity size={18} className="text-slate-600" />
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={24} className="text-blue-500 animate-spin" />
            </div>
          ) : recent.length === 0 ? (
            <div className="text-center py-12 text-slate-600">
              <Calendar size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">No appointments yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((appt) => (
                    <tr key={appt._id}>
                      <td className="font-medium text-slate-300">{appt.patientName || '—'}</td>
                      <td className="text-slate-400">{appt.doctorName || '—'}</td>
                      <td className="text-slate-400">{appt.date}</td>
                      <td className="text-slate-400">{appt.time}</td>
                      <td>{statusBadge(appt.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick stats */}
        <div className="glass-card p-5 space-y-4">
          <div>
            <h3 className="text-white font-semibold">Activity Overview</h3>
            <p className="text-xs text-slate-500 mt-0.5">Appointment status breakdown</p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={24} className="text-blue-500 animate-spin" />
            </div>
          ) : (
            <div className="space-y-4 mt-4">
              {[
                { label: 'Scheduled', color: '#3b82f6', key: 'scheduled' },
                { label: 'Completed', color: '#10b981', key: 'completed' },
                { label: 'Cancelled', color: '#f43f5e', key: 'cancelled' },
              ].map(({ label, color, key }) => {
                const count = recent.filter((a) => a.status === key).length
                const total = recent.length || 1
                const pct = Math.round((count / total) * 100)
                return (
                  <div key={key}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-400">{label}</span>
                      <span className="text-slate-500">{count} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: color }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Monitoring links */}
          <div className="mt-6 pt-4 border-t border-white/[0.06] space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Monitoring</p>
            <a
              href="http://localhost:9090"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] transition-colors group"
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-orange-500/20 flex items-center justify-center">
                  <TrendingUp size={12} className="text-orange-400" />
                </div>
                <span className="text-xs text-slate-400 group-hover:text-white transition-colors">Prometheus</span>
              </div>
              <ArrowUpRight size={13} className="text-slate-600" />
            </a>
            <a
              href="http://localhost:3000"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] transition-colors group"
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-amber-500/20 flex items-center justify-center">
                  <Activity size={12} className="text-amber-400" />
                </div>
                <span className="text-xs text-slate-400 group-hover:text-white transition-colors">Grafana</span>
              </div>
              <ArrowUpRight size={13} className="text-slate-600" />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
