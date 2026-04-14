import React, { useState, useEffect, useCallback } from 'react'
import {
  Plus, Search, Pencil, Trash2, ChevronLeft, ChevronRight,
  Loader2, AlertCircle, X, User, Phone, MapPin, Droplets, HeartPulse,
} from 'lucide-react'
import { patientAPI } from '../api/api'

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
const GENDERS = ['Male', 'Female', 'Other']

const EMPTY_FORM = {
  name: '', age: '', gender: 'Male', contact: '',
  bloodGroup: 'O+', address: '', medicalHistory: '',
}

export default function Patients() {
  const [patients, setPatients] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [editData, setEditData] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const fetchPatients = useCallback(async () => {
    setLoading(true)
    try {
      const res = await patientAPI.getAll({ page, limit: 10, search })
      setPatients(res.data.patients)
      setTotal(res.data.total)
      setPages(res.data.pages)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [page, search])

  useEffect(() => { fetchPatients() }, [fetchPatients])

  useEffect(() => {
    const t = setTimeout(() => setPage(1), 400)
    return () => clearTimeout(t)
  }, [search])

  const openAdd = () => {
    setEditData(null)
    setForm(EMPTY_FORM)
    setError('')
    setModalOpen(true)
  }

  const openEdit = (patient) => {
    setEditData(patient)
    setForm({
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      contact: patient.contact,
      bloodGroup: patient.bloodGroup,
      address: patient.address || '',
      medicalHistory: (patient.medicalHistory || []).join(', '),
    })
    setError('')
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = {
        ...form,
        age: Number(form.age),
        medicalHistory: form.medicalHistory
          ? form.medicalHistory.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
      }
      if (editData) {
        await patientAPI.update(editData._id, payload)
      } else {
        await patientAPI.create(payload)
      }
      setModalOpen(false)
      fetchPatients()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save patient')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    try {
      await patientAPI.delete(deleteId)
      setDeleteId(null)
      fetchPatients()
    } catch (err) {
      console.error(err)
    }
  }

  const bloodGroupColor = (bg) => {
    if (['O+', 'O-'].includes(bg)) return 'text-emerald-400 bg-emerald-400/10'
    if (['A+', 'A-'].includes(bg)) return 'text-blue-400 bg-blue-400/10'
    if (['B+', 'B-'].includes(bg)) return 'text-purple-400 bg-purple-400/10'
    return 'text-amber-400 bg-amber-400/10'
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
          <input
            type="text"
            placeholder="Search patients by name or contact..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-9"
            id="patient-search"
          />
        </div>
        <button id="add-patient-btn" onClick={openAdd} className="btn-primary whitespace-nowrap">
          <Plus size={16} />
          Add Patient
        </button>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-white/[0.06] flex items-center justify-between">
          <p className="text-sm text-slate-400">
            Showing <span className="text-white font-semibold">{patients.length}</span> of{' '}
            <span className="text-white font-semibold">{total}</span> patients
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={28} className="text-blue-500 animate-spin" />
          </div>
        ) : patients.length === 0 ? (
          <div className="text-center py-16 text-slate-600">
            <User size={48} className="mx-auto mb-3 opacity-20" />
            <p className="text-sm">{search ? 'No patients match your search' : 'No patients registered yet'}</p>
            <button onClick={openAdd} className="btn-primary mt-4 mx-auto">
              <Plus size={15} /> Add First Patient
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Age / Gender</th>
                  <th>Contact</th>
                  <th>Blood Group</th>
                  <th>Medical History</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500/30 to-cyan-500/30 border border-blue-500/20 flex items-center justify-center text-xs font-bold text-blue-400">
                          {p.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-200">{p.name}</p>
                          {p.address && (
                            <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                              <MapPin size={10} /> {p.address}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="text-slate-300">{p.age}</span>
                      <span className="text-slate-600 mx-1">/</span>
                      <span className="text-slate-400">{p.gender}</span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Phone size={13} />
                        {p.contact}
                      </div>
                    </td>
                    <td>
                      <span className={`px-2 py-0.5 rounded-lg text-xs font-bold ${bloodGroupColor(p.bloodGroup)}`}>
                        <Droplets size={11} className="inline mr-1" />
                        {p.bloodGroup}
                      </span>
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {(p.medicalHistory || []).slice(0, 2).map((h, i) => (
                          <span key={i} className="px-2 py-0.5 text-xs bg-white/[0.06] text-slate-400 rounded-lg">{h}</span>
                        ))}
                        {(p.medicalHistory || []).length > 2 && (
                          <span className="px-2 py-0.5 text-xs text-slate-600">
                            +{p.medicalHistory.length - 2} more
                          </span>
                        )}
                        {(p.medicalHistory || []).length === 0 && (
                          <span className="text-slate-700 text-xs">None</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEdit(p)}
                          className="p-1.5 rounded-lg hover:bg-blue-500/20 text-slate-600 hover:text-blue-400 transition-all"
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => setDeleteId(p._id)}
                          className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-600 hover:text-rose-400 transition-all"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="p-4 border-t border-white/[0.06] flex items-center justify-between">
            <p className="text-xs text-slate-600">Page {page} of {pages}</p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary py-1.5 px-3 disabled:opacity-30"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                disabled={page === pages}
                className="btn-secondary py-1.5 px-3 disabled:opacity-30"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setModalOpen(false)}>
          <div className="modal-content">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <HeartPulse size={20} className="text-blue-400" />
                  {editData ? 'Edit Patient' : 'Add New Patient'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Fill in the patient details below</p>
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
                    placeholder="e.g. Rajesh Kumar"
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Age</label>
                  <input
                    type="number"
                    value={form.age}
                    onChange={(e) => setForm({ ...form, age: e.target.value })}
                    className="input-field"
                    placeholder="25"
                    min="0" max="150"
                    required
                  />
                </div>
                <div>
                  <label className="form-label">Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="select-field"
                  >
                    {GENDERS.map((g) => <option key={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Contact Number</label>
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
                  <label className="form-label">Blood Group</label>
                  <select
                    value={form.bloodGroup}
                    onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                    className="select-field"
                  >
                    {BLOOD_GROUPS.map((bg) => <option key={bg}>{bg}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="form-label">Address</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="input-field"
                    placeholder="123, Main St, Mumbai"
                  />
                </div>
                <div className="col-span-2">
                  <label className="form-label">Medical History (comma separated)</label>
                  <input
                    type="text"
                    value={form.medicalHistory}
                    onChange={(e) => setForm({ ...form, medicalHistory: e.target.value })}
                    className="input-field"
                    placeholder="Diabetes, Hypertension, Asthma"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? <><Loader2 size={15} className="animate-spin" />Saving...</> : (editData ? 'Update Patient' : 'Add Patient')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setDeleteId(null)}>
          <div className="modal-content max-w-sm">
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-rose-500/15 border border-rose-500/25 flex items-center justify-center mx-auto mb-4">
                <Trash2 size={24} className="text-rose-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Delete Patient?</h3>
              <p className="text-slate-400 text-sm mb-6">
                This action cannot be undone. All patient data will be permanently removed.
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
