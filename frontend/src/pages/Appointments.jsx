import React, { useState, useEffect, useCallback } from 'react'
import { Calendar as BigCal, dateFnsLocalizer } from 'react-big-calendar'
import { format, parse, startOfWeek, getDay } from 'date-fns'
import { enUS } from 'date-fns/locale/en-US'
import {
  Plus, X, Loader2, AlertCircle, Trash2, CalendarDays,
  User, Stethoscope, Clock, FileText,
} from 'lucide-react'
import { appointmentAPI, patientAPI, doctorAPI } from '../api/api'

const locales = { 'en-US': enUS }
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales })

const STATUSES = ['scheduled', 'completed', 'cancelled']

const EMPTY_FORM = {
  patientId: '', doctorId: '', date: '', time: '09:00',
  status: 'scheduled', notes: '',
}

export default function Appointments() {
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [viewEvent, setViewEvent] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const fetchAll = useCallback(async () => {
    setLoading(true)
    try {
      const [aRes, pRes, dRes] = await Promise.all([
        appointmentAPI.getAll(),
        patientAPI.getAll({ limit: 200 }),
        doctorAPI.getAll(),
      ])
      setAppointments(aRes.data.appointments || [])
      setPatients(pRes.data.patients || [])
      setDoctors(dRes.data.doctors || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  // Convert appointments to calendar events
  const calendarEvents = appointments.map((appt) => {
    const [h, m] = (appt.time || '09:00').split(':').map(Number)
    const [y, mo, d] = (appt.date || '2024-01-01').split('-').map(Number)
    const start = new Date(y, mo - 1, d, h, m)
    const end = new Date(y, mo - 1, d, h + 1, m)
    return {
      id: appt._id,
      title: `${appt.patientName || 'Patient'} → Dr. ${appt.doctorName || 'Doctor'}`,
      start,
      end,
      resource: appt,
      status: appt.status,
    }
  })

  const eventStyleGetter = (event) => {
    const colors = {
      scheduled: { background: 'linear-gradient(135deg,#3b82f6,#2563eb)', className: '' },
      completed: { background: 'linear-gradient(135deg,#10b981,#059669)', className: 'completed' },
      cancelled: { background: 'linear-gradient(135deg,#f43f5e,#be123c)', className: 'cancelled' },
    }
    const c = colors[event.status] || colors.scheduled
    return {
      style: { background: c.background, border: 'none', borderRadius: '6px' },
      className: c.className,
    }
  }

  const handleSelectSlot = ({ start }) => {
    const dateStr = format(start, 'yyyy-MM-dd')
    setForm({ ...EMPTY_FORM, date: dateStr })
    setError('')
    setModalOpen(true)
  }

  const handleSelectEvent = (event) => {
    setViewEvent(event.resource)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const patient = patients.find((p) => p._id === form.patientId)
      const doctor = doctors.find((d) => d._id === form.doctorId)
      const payload = {
        ...form,
        patientName: patient?.name || '',
        doctorName: doctor?.name || '',
      }
      await appointmentAPI.create(payload)
      setModalOpen(false)
      fetchAll()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create appointment')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await appointmentAPI.delete(id)
      setViewEvent(null)
      fetchAll()
    } catch (err) {
      console.error(err)
    }
  }

  const handleStatusChange = async (id, status) => {
    try {
      await appointmentAPI.update(id, { status })
      setViewEvent((v) => v ? { ...v, status } : v)
      fetchAll()
    } catch (err) {
      console.error(err)
    }
  }

  const statusBadge = (s) => {
    const cls = {
      scheduled: 'badge-scheduled',
      completed: 'badge-completed',
      cancelled: 'badge-cancelled',
    }
    return <span className={cls[s] || 'badge-scheduled'}>{s}</span>
  }

  const generateTimeSlots = () => {
    const slots = []
    for (let h = 8; h <= 19; h++) {
      ['00', '30'].forEach((m) => {
        const time = `${String(h).padStart(2, '0')}:${m}`
        const display = new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
        slots.push({ value: time, label: display })
      })
    }
    return slots
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-sm text-slate-500">
          <span>Click on a date to create a new appointment</span>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-blue-500 inline-block" /> Scheduled
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block" /> Completed
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-rose-500 inline-block" /> Cancelled
            </span>
          </div>
        </div>
        <button id="add-appt-btn" onClick={() => { setForm(EMPTY_FORM); setError(''); setModalOpen(true) }} className="btn-primary">
          <Plus size={16} /> New Appointment
        </button>
      </div>

      {/* Calendar */}
      <div className="glass-card p-5">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={32} className="text-blue-500 animate-spin" />
          </div>
        ) : (
          <BigCal
            localizer={localizer}
            events={calendarEvents}
            startAccessor="start"
            endAccessor="end"
            style={{ height: 620 }}
            onSelectSlot={handleSelectSlot}
            onSelectEvent={handleSelectEvent}
            selectable
            eventPropGetter={eventStyleGetter}
            defaultView="month"
            views={['month', 'week', 'day']}
            popup
          />
        )}
      </div>

      {/* Create Appointment Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}>
          <div className="modal-content">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <CalendarDays size={20} className="text-blue-400" />
                New Appointment
              </h2>
              <button onClick={() => setModalOpen(false)} className="btn-secondary p-2">
                <X size={16} />
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-sm mb-4">
                <AlertCircle size={16} /> {error}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="form-label">
                  <User size={12} className="inline mr-1 mb-0.5" />
                  Patient
                </label>
                <select
                  value={form.patientId}
                  onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                  className="select-field"
                  required
                >
                  <option value="">Select Patient</option>
                  {patients.map((p) => (
                    <option key={p._id} value={p._id}>{p.name} · {p.contact}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">
                  <Stethoscope size={12} className="inline mr-1 mb-0.5" />
                  Doctor
                </label>
                <select
                  value={form.doctorId}
                  onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
                  className="select-field"
                  required
                >
                  <option value="">Select Doctor</option>
                  {doctors.map((d) => (
                    <option key={d._id} value={d._id}>Dr. {d.name} · {d.specialization}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="form-label">
                    <Clock size={12} className="inline mr-1 mb-0.5" />
                    Time Slot
                  </label>
                  <select
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    className="select-field"
                  >
                    {generateTimeSlots().map((slot) => (
                      <option key={slot.value} value={slot.value}>{slot.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="form-label">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="select-field"
                >
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label className="form-label">
                  <FileText size={12} className="inline mr-1 mb-0.5" />
                  Notes (optional)
                </label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="input-field min-h-[80px] resize-none"
                  placeholder="Any additional notes..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? <><Loader2 size={15} className="animate-spin" />Booking...</> : 'Book Appointment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Appointment Modal */}
      {viewEvent && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setViewEvent(null)}>
          <div className="modal-content max-w-md">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <CalendarDays size={20} className="text-blue-400" />
                Appointment Details
              </h2>
              <button onClick={() => setViewEvent(null)} className="btn-secondary p-2">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="glass-card p-4 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Patient</p>
                    <p className="text-white font-semibold">{viewEvent.patientName || 'N/A'}</p>
                  </div>
                  {statusBadge(viewEvent.status)}
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Doctor</p>
                  <p className="text-white font-semibold">Dr. {viewEvent.doctorName || 'N/A'}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Date</p>
                    <p className="text-slate-300">{viewEvent.date}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Time</p>
                    <p className="text-slate-300">{viewEvent.time}</p>
                  </div>
                </div>
                {viewEvent.notes && (
                  <div>
                    <p className="text-xs text-slate-500 mb-1">Notes</p>
                    <p className="text-slate-300 text-sm">{viewEvent.notes}</p>
                  </div>
                )}
              </div>

              {/* Status update */}
              <div>
                <p className="form-label">Update Status</p>
                <div className="flex gap-2">
                  {STATUSES.filter((s) => s !== viewEvent.status).map((s) => (
                    <button
                      key={s}
                      onClick={() => handleStatusChange(viewEvent._id, s)}
                      className="btn-secondary flex-1 text-xs capitalize"
                    >
                      Mark {s}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleDelete(viewEvent._id)}
                className="btn-danger w-full justify-center"
              >
                <Trash2 size={15} /> Delete Appointment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
