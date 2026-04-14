import axios from 'axios'

const AUTH_API = import.meta.env.VITE_AUTH_API || 'http://localhost:3001'
const PATIENT_API = import.meta.env.VITE_PATIENT_API || 'http://localhost:3002'
const DOCTOR_API = import.meta.env.VITE_DOCTOR_API || 'http://localhost:3003'
const APPT_API = import.meta.env.VITE_APPT_API || 'http://localhost:3004'

// Helper to get auth header
const getAuthHeader = () => {
  const token = localStorage.getItem('medcore_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

// ─── AUTH ────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (credentials) =>
    axios.post(`${AUTH_API}/auth/login`, credentials),
  register: (data) =>
    axios.post(`${AUTH_API}/auth/register`, data),
}

// ─── PATIENTS ────────────────────────────────────────────────────────────────
export const patientAPI = {
  getAll: (params = {}) =>
    axios.get(`${PATIENT_API}/patients`, {
      headers: getAuthHeader(),
      params,
    }),
  getById: (id) =>
    axios.get(`${PATIENT_API}/patients/${id}`, { headers: getAuthHeader() }),
  create: (data) =>
    axios.post(`${PATIENT_API}/patients`, data, { headers: getAuthHeader() }),
  update: (id, data) =>
    axios.put(`${PATIENT_API}/patients/${id}`, data, { headers: getAuthHeader() }),
  delete: (id) =>
    axios.delete(`${PATIENT_API}/patients/${id}`, { headers: getAuthHeader() }),
}

// ─── DOCTORS ────────────────────────────────────────────────────────────────
export const doctorAPI = {
  getAll: (params = {}) =>
    axios.get(`${DOCTOR_API}/doctors`, {
      headers: getAuthHeader(),
      params,
    }),
  getById: (id) =>
    axios.get(`${DOCTOR_API}/doctors/${id}`, { headers: getAuthHeader() }),
  create: (data) =>
    axios.post(`${DOCTOR_API}/doctors`, data, { headers: getAuthHeader() }),
  update: (id, data) =>
    axios.put(`${DOCTOR_API}/doctors/${id}`, data, { headers: getAuthHeader() }),
  delete: (id) =>
    axios.delete(`${DOCTOR_API}/doctors/${id}`, { headers: getAuthHeader() }),
}

// ─── APPOINTMENTS ────────────────────────────────────────────────────────────
export const appointmentAPI = {
  getAll: (params = {}) =>
    axios.get(`${APPT_API}/appointments`, {
      headers: getAuthHeader(),
      params,
    }),
  create: (data) =>
    axios.post(`${APPT_API}/appointments`, data, { headers: getAuthHeader() }),
  update: (id, data) =>
    axios.put(`${APPT_API}/appointments/${id}`, data, { headers: getAuthHeader() }),
  delete: (id) =>
    axios.delete(`${APPT_API}/appointments/${id}`, { headers: getAuthHeader() }),
}
