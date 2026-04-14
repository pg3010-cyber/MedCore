import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  UserCog,
  Calendar,
  Activity,
  LogOut,
  Heart,
  ChevronRight,
} from 'lucide-react'
import { useAuth } from './AuthContext'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/patients', icon: Users, label: 'Patients' },
  { to: '/doctors', icon: UserCog, label: 'Doctors' },
  { to: '/appointments', icon: Calendar, label: 'Appointments' },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="p-5 border-b border-white/[0.06]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-glow">
            <Heart size={18} className="text-white" fill="white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-none">MedCore</h1>
            <p className="text-xs text-slate-500 mt-0.5">Hospital Management</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        <p className="text-xs font-semibold text-slate-600 uppercase tracking-widest px-2 mb-3 mt-2">
          Main Menu
        </p>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={18} />
            <span className="flex-1">{label}</span>
            <ChevronRight size={14} className="opacity-30" />
          </NavLink>
        ))}
      </nav>

      {/* System status */}
      <div className="p-4 border-t border-white/[0.06]">
        <div className="glass-card p-3 mb-3">
          <div className="flex items-center gap-2 mb-2">
            <Activity size={14} className="text-emerald-400" />
            <span className="text-xs text-slate-400 font-medium">System Status</span>
          </div>
          <div className="space-y-1">
            {['Auth', 'Patients', 'Doctors', 'Appointments'].map((svc) => (
              <div key={svc} className="flex items-center justify-between">
                <span className="text-xs text-slate-500">{svc}</span>
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs text-emerald-400">Online</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* User info */}
        <div className="flex items-center justify-between p-2 rounded-xl hover:bg-white/[0.04] transition-colors group">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-xs font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-300 leading-none">{user?.name || 'Admin'}</p>
              <p className="text-xs text-slate-600 mt-0.5 capitalize">{user?.role || 'admin'}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-600 hover:text-rose-400 transition-all"
            title="Logout"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  )
}
