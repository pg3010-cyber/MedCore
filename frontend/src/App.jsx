import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './components/AuthContext'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Patients from './pages/Patients'
import Doctors from './pages/Doctors'
import Appointments from './pages/Appointments'

const PAGE_TITLES = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of hospital operations' },
  '/patients': { title: 'Patients', subtitle: 'Manage patient records' },
  '/doctors': { title: 'Doctors', subtitle: 'Medical staff management' },
  '/appointments': { title: 'Appointments', subtitle: 'Schedule and track appointments' },
}

function ProtectedLayout({ children, path }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0f1e' }}>
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-500 text-sm">Loading MedCore...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />

  const pageInfo = PAGE_TITLES[path] || { title: 'MedCore', subtitle: '' }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="page-content flex-1">
        <TopBar title={pageInfo.title} subtitle={pageInfo.subtitle} />
        <main className="p-6">{children}</main>
      </div>
    </div>
  )
}

function AppRoutes() {
  const { isAuthenticated } = useAuth()

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedLayout path="/dashboard">
            <Dashboard />
          </ProtectedLayout>
        }
      />
      <Route
        path="/patients"
        element={
          <ProtectedLayout path="/patients">
            <Patients />
          </ProtectedLayout>
        }
      />
      <Route
        path="/doctors"
        element={
          <ProtectedLayout path="/doctors">
            <Doctors />
          </ProtectedLayout>
        }
      />
      <Route
        path="/appointments"
        element={
          <ProtectedLayout path="/appointments">
            <Appointments />
          </ProtectedLayout>
        }
      />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
