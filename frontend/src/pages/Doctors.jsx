import React, { useState, useEffect, useCallback } from 'react'
import {
  Plus, Filter, Pencil, Trash2, Loader2, AlertCircle, X,
  Stethoscope, Phone, Award, Clock, Star,
} from 'lucide-react'
import { doctorAPI } from '../api/api'

const SPECIALIZATIONS = [
  'Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics',
  'Dermatology', 'Oncology', 'Gynecology', 'Psychiatry',
  'Radiology', 'Anesthesiology', 'General Surgery', 'Internal Medicine',
]

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const EMPTY_FORM = {
  name: '', specialization: 'Cardiology', experience: '',
  contact: '', qualification: '',
  availability: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
}

const SPEC_COLORS = {
  Cardiology: 'from-rose-500/20 to-red-500/20 border-rose-500/20',
  Neurology: 'from-purple-500/20 to-violet-500/20 border-purple-500/20',
  Orthopedics: 'from-blue-500/20 to-sky-500/20 border-blue-500/20',
  Pediatrics: 'from-amber-500/20 to-yellow-500/20 border-amber-500/20',
  Dermatology: 'from-pink-500/20 to-fuchsia-500/20 border-pink-500/20',
  Oncology: 'from-slate-500/20 to-zinc-500/20 border-slate-500/20',
  Gynecology: 'from-teal-500/20 to-cyan-500/20 border-teal-500/20',
  Psychiatry: 'from-indigo-500/20 to-blue-500/20 border-indigo-500/20',
}

export default function Doctors() {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [specFilter, setSpecFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [editData, setEditData] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const fetchDoctors = useCallback(async () => {
    setLoading(true)
    try {
      const res = await doctorAPI.getAll(specFilter ? { specialization: specFilter } : {})
      setDoctors(res.data.doctors)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [specFilter])

  useEffect(() => { fetchDoctors() }, [fetchDoctors])

  const openAdd = () => {
    setEditData(null)
    setForm(EMPTY_FORM)
    setError('')
    setModalOpen(true)
  }

  const openEdit = (doctor) => {
    setEditData(doctor)
    setForm({
      name: doctor.name,
      specialization: doctor.specialization,
      experience: doctor.experience,
      contact: doctor.contact,
      qualification: doctor.qualification,
      availability: doctor.availability || [],
    })
    setError('')
    setModalOpen(true)
  }

  const toggleAvailability = (day) => {
    setForm((f) => ({
      ...f,
      availability: f.availability.includes(day)
        ? f.availability.filter((d) => d !== day)
        : [...f.availability, day],
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = { ...form, experience: Number(form.experience) }
      if (editData) {
        await doctorAPI.update(editData._id, payload)
      } else {
        await doctorAPI.create(payload)
      }
      setModalOpen(false)
      fetchDoctors()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save doctor')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    try {
      await doctorAPI.delete(deleteId)
      setDeleteId(null)
      fetchDoctors()
    } catch (err) {
      console.error(err)
    }
  }

  const getCardColor = (spec) => SPEC_COLORS[spec] || 'from-blue-500/20 to-cyan-500/20 border-blue-500/20'
  const getInitialBg = (name) => {
    const colors = ['from-blue-500 to-cyan-500', 'from-purple-500 to-violet-500', 'from-emerald-500 to-teal-500', 'from-amber-500 to-orange-500', 'from-rose-500 to-pink-500']
    return colors[name.charCodeAt(0) % colors.length]
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Filter size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
            <select
              id="spec-filter"
              value={specFilter}
              onChange={(e) => setSpecFilter(e.target.value)}
              className="select-field pl-9 w-52"
            >
              <option value="">All Specializations</option>
              {SPECIALIZATIONS.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <button id="add-doctor-btn" onClick={openAdd} className="btn-primary whitespace-nowrap">
          <Plus size={16} /> Add Doctor
        </button>
      </div>

      {/* Doctor count */}
      <p className="text-sm text-slate-500">
        <span className="text-white font-semibold">{doctors.length}</span> doctor{doctors.length !== 1 ? 's' : ''} found
        {specFilter && <span> in <span className="text-blue-400">{specFilter}</span></span>}
      </p>

      {/* Card Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={32} className="text-blue-500 animate-spin" />
        </div>
      ) : doctors.length === 0 ? (
        <div className="text-center py-20 text-slate-600">
          <Stethoscope size={48} className="mx-auto mb-3 opacity-20" />
          <p className="text-sm">No doctors found{specFilter ? ` for ${specFilter}` : ''}</p>
          <button onClick={openAdd} className="btn-primary mt-4 mx-auto">
            <Plus size={15} /> Add First Doctor
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {doctors.map((doc) => (
            <div
              key={doc._id}
              className={`relative glass-card p-5 bg-gradient-to-br ${getCardColor(doc.specialization)} overflow-hidden`}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getInitialBg(doc.name)} flex items-center justify-center text-lg font-bold text-white shadow-lg`}>
                    {doc.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm leading-none">Dr. {doc.name}</h3>
                    <p className="text-xs text-blue-400 mt-1 font-medium">{doc.specialization}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => openEdit(doc)}
                    className="p-1.5 rounded-lg hover:bg-blue-500/20 text-slate-600 hover:text-blue-400 transition-all"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => setDeleteId(doc._id)}
                    className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-600 hover:text-rose-400 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Info */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Award size={13} className="text-amber-400" />
                  <span>{doc.qualification}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Star size={13} className="text-yellow-400" />
                  <span>{doc.experience} year{doc.experience !== 1 ? 's' : ''} experience</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Phone size={13} className="text-emerald-400" />
                  <span>{doc.contact}</span>
                </div>
              </div>

              {/* Availability */}
              <div className="mt-4 pt-4 border-t border-white/[0.06]">
                <div className="flex items-center gap-1.5 mb-2">
                  <Clock size={12} className="text-slate-500" />
                  <span className="text-xs text-slate-500">Availability</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {WEEKDAYS.map((day) => (
                    <span
                      key={day}
                      className={`text-xs px-1.5 py-0.5 rounded-md font-medium ${
                        (doc.availability || []).includes(day)
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/25'
                          : 'bg-white/[0.04] text-slate-700 border border-white/[0.05]'
                      }`}
                    >
                      {day.slice(0, 3)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}>
          <div className="modal-content">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Stethoscope size={20} className="text-blue-400" />
                  {editData ? 'Edit Doctor' : 'Add New Doctor'}
                </h2>
              </div>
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
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input-field"
                    placeholder="e.g. Priya Sharma"
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Specialization</label>
                  <select
                    value={form.specialization}
                    onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                    className="select-field"
                  >
                    {SPECIALIZATIONS.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Experience (years)</label>
                  <input
                    type="number"
                    value={form.experience}
                    onChange={(e) => setForm({ ...form, experience: e.target.value })}
                    className="input-field"
                    placeholder="10"
                    min="0"
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Contact</label>
                  <input
                    type="text"
                    value={form.contact}
                    onChange={(e) => setForm({ ...form, contact: e.target.value })}
                    className="input-field"
                    placeholder="+91 98765 43210"
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Qualification</label>
                  <input
                    type="text"
                    value={form.qualification}
                    onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                    className="input-field"
                    placeholder="MBBS, MD"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="form-label">Availability</label>
                  <div className="flex flex-wrap gap-2">
                    {WEEKDAYS.map((day) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleAvailability(day)}
                        className={`text-xs px-3 py-1.5 rounded-lg border font-medium transition-all ${
                          form.availability.includes(day)
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                            : 'bg-white/[0.04] text-slate-600 border-white/[0.08] hover:text-slate-400'
                        }`}
                      >
                        {day.slice(0, 3)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? <><Loader2 size={15} className="animate-spin" />Saving...</> : (editData ? 'Update Doctor' : 'Add Doctor')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setDeleteId(null)}>
          <div className="modal-content max-w-sm">
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-rose-500/15 border border-rose-500/25 flex items-center justify-center mx-auto mb-4">
                <Trash2 size={24} className="text-rose-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Delete Doctor?</h3>
              <p className="text-slate-400 text-sm mb-6">
                This will permanently remove this doctor from the system.
              </p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Cancel</button>
                <button onClick={handleDelete} className="btn-danger flex-1">Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
