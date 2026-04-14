import React from 'react'
import { Bell, Search, Shield } from 'lucide-react'
import { useAuth } from './AuthContext'

export default function TopBar({ title, subtitle }) {
  const { user } = useAuth()

  return (
    <header className="h-16 border-b border-white/[0.06] bg-dark-900/80 backdrop-blur-md sticky top-0 z-30 px-6 flex items-center justify-between">
      <div>
        <h2 className="text-white font-semibold text-lg leading-none">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        {/* Search bar */}
        <div className="relative hidden md:flex items-center">
          <Search size={15} className="absolute left-3 text-slate-600" />
          <input
            type="text"
            placeholder="Global search..."
            className="bg-white/[0.05] border border-white/[0.08] rounded-xl pl-9 pr-4 py-2 text-sm text-slate-400 placeholder-slate-600 focus:outline-none focus:border-blue-500/50 focus:bg-white/[0.07] transition-all w-56"
          />
        </div>

        {/* Notification bell */}
        <button className="relative p-2 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.07] transition-all text-slate-400 hover:text-white">
          <Bell size={17} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-blue-500"></span>
        </button>

        {/* Role badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-500/10 border border-blue-500/20">
          <Shield size={13} className="text-blue-400" />
          <span className="text-xs font-semibold text-blue-400 capitalize">{user?.role || 'admin'}</span>
        </div>
      </div>
    </header>
  )
}
