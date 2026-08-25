import { useEffect, useState } from 'react'
import { listAssignments, createAssignment, changeAssignmentStatus, listVehicles, listDrivers, listSuppliers } from '../api/endpoints'
import Modal from '../components/Modal'

const emptyForm = {
  vehicle_id: '',
  driver_id: '',
  supplier_id: '',
  start_date: '',
  end_date: '',
}

// Matches the backend's VALID_TRANSITIONS in app/routers/assignments.py
const NEXT_STATUS = {
  AVAILABLE: ['ASSIGNED'],
  ASSIGNED: ['DISPATCHED', 'AVAILABLE'],
  DISPATCHED: ['HANDOVER'],
  HANDOVER: ['RECOVERY'],
  RECOVERY: ['RELIEVED', 'ASSIGNED'],
  RELIEVED: [],
}

const STATUS_COLORS = {
  AVAILABLE: '#64748b',
  ASSIGNED: '#2563eb',
  DISPATCHED: '#d97706',
  HANDOVER: '#7c3aed',
  RECOVERY: '#dc2626',
  RELIEVED: '#16a34a',
}

export default function Assignments() {
  const [assignments, setAssignments] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [drivers, setDrivers] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [statusUpdating, setStatusUpdating] = useState(null)

  const loadAssignments = () => {
    setLoading(true)
    listAssignments({ page_size: 50 })
      .then((data) => setAssignments(data.items))
      .catch(() => setError('Could not load assignments.'))
      .finally(() => setLoading(false))
  }

  useEffect(loadAssignments, [])

  const openModal = () => {
    setForm(emptyForm)
    setFormError('')
    listVehicles({ page_size: 100 }).then((d) => setVehicles(d.items)).catch(() => {})
    listDrivers({ page_size: 100 }).then((d) => setDrivers(d.items)).catch(() => {})
    listSuppliers({ page_size: 100 }).then((d) => setSuppliers(d.items)).catch(() => {})
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      await createAssignment({
        vehicle_id: Number(form.vehicle_id),
        driver_id: form.driver_id ? Number(form.driver_id) : null,
        supplier_id: form.supplier_id ? Number(form.supplier_id) : null,
        start_date: form.start_date ? new Date(form.start_date).toISOString() : null,
        end_date: form.end_date ? new Date(form.end_date).toISOString() : null,
      })
      setShowModal(false)
      loadAssignments()
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Could not save assignment.')
    } finally {
      setSaving(false)
    }
  }

  const handleStatusChange = async (assignmentId, newStatus) => {
    setStatusUpdating(assignmentId)
    try {
      await changeAssignmentStatus(assignmentId, newStatus)
      loadAssignments()
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not update status.')
    } finally {
      setStatusUpdating(null)
    }
  }

  const vehicleLabel = (id) => vehicles.find((v) => v.id === id)?.registration_number
  const driverLabel = (id) => drivers.find((d) => d.id === id)?.full_name

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Vehicle Allotment</h1>
        <button className="primary-btn" onClick={openModal}>+ New Assignment</button>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {loading ? (
        <p>Loading…</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Vehicle</th>
              <th>Driver</th>
              <th>Status</th>
              <th>Start Date</th>
              <th>Next Step</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((a) => (
              <tr key={a.id}>
                <td>#{a.id}</td>
                <td>{a.vehicle_id}</td>
                <td>{a.driver_id || '-'}</td>
                <td>
                  <span className="status-pill" style={{ background: STATUS_COLORS[a.status] + '22', color: STATUS_COLORS[a.status] }}>
                    {a.status}
                  </span>
                </td>
                <td>{a.start_date ? new Date(a.start_date).toLocaleDateString() : '-'}</td>
                <td>
                  {(NEXT_STATUS[a.status] || []).map((next) => (
                    <button
                      key={next}
                      className="secondary-btn small"
                      disabled={statusUpdating === a.id}
                      onClick={() => handleStatusChange(a.id, next)}
                      style={{ marginRight: 6 }}
                    >
                      → {next}
                    </button>
                  ))}
                  {(NEXT_STATUS[a.status] || []).length === 0 && <span className="empty-row">Final</span>}
                </td>
              </tr>
            ))}
            {assignments.length === 0 && (
              <tr><td colSpan={6} className="empty-row">No assignments found.</td></tr>
            )}
          </tbody>
        </table>
      )}

      {showModal && (
        <Modal title="New Vehicle Assignment" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit}>
            {formError && <div className="error-banner">{formError}</div>}

            <label>Vehicle</label>
            <select required value={form.vehicle_id}
              onChange={(e) => setForm({ ...form, vehicle_id: e.target.value })}>
              <option value="">Select vehicle…</option>
              {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration_number}</option>)}
            </select>

            <label>Driver (optional)</label>
            <select value={form.driver_id}
              onChange={(e) => setForm({ ...form, driver_id: e.target.value })}>
              <option value="">None</option>
              {drivers.map((d) => <option key={d.id} value={d.id}>{d.full_name}</option>)}
            </select>

            <label>Supplier (optional)</label>
            <select value={form.supplier_id}
              onChange={(e) => setForm({ ...form, supplier_id: e.target.value })}>
              <option value="">None (company vehicle)</option>
              {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>

            <label>Start Date</label>
            <input type="date" value={form.start_date}
              onChange={(e) => setForm({ ...form, start_date: e.target.value })} />

            <label>End Date</label>
            <input type="date" value={form.end_date}
              onChange={(e) => setForm({ ...form, end_date: e.target.value })} />

            <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Create Assignment'}</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
