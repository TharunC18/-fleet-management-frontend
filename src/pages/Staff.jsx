import { useEffect, useState } from 'react'
import { listStaff, createStaff, listDepartments, listDesignations } from '../api/endpoints'
import Modal from '../components/Modal'

const emptyForm = {
  employee_code: '',
  full_name: '',
  mobile: '',
  email: '',
  department_id: '',
  designation_id: '',
  joining_date: '',
}

export default function Staff() {
  const [staff, setStaff] = useState([])
  const [departments, setDepartments] = useState([])
  const [designations, setDesignations] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const loadStaff = () => {
    setLoading(true)
    listStaff({ search: search || undefined, page_size: 50 })
      .then((data) => setStaff(data.items))
      .catch(() => setError('Could not load staff.'))
      .finally(() => setLoading(false))
  }

  useEffect(loadStaff, [search])

  useEffect(() => {
    listDepartments().then(setDepartments).catch(() => {})
  }, [])

  useEffect(() => {
    if (form.department_id) {
      listDesignations(form.department_id).then(setDesignations).catch(() => {})
    } else {
      setDesignations([])
    }
  }, [form.department_id])

  const openModal = () => {
    setForm(emptyForm)
    setFormError('')
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      await createStaff({
        ...form,
        department_id: form.department_id ? Number(form.department_id) : null,
        designation_id: form.designation_id ? Number(form.designation_id) : null,
        joining_date: form.joining_date ? new Date(form.joining_date).toISOString() : null,
      })
      setShowModal(false)
      loadStaff()
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Could not save staff member.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Staff</h1>
        <button className="primary-btn" onClick={openModal}>+ Add Staff</button>
      </div>

      <input
        className="search-input"
        placeholder="Search by name, code, or mobile…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {error && <div className="error-banner">{error}</div>}
      {loading ? (
        <p>Loading…</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Employee Code</th>
              <th>Name</th>
              <th>Mobile</th>
              <th>Department</th>
              <th>Designation</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((s) => (
              <tr key={s.id}>
                <td>{s.employee_code}</td>
                <td>{s.full_name}</td>
                <td>{s.mobile}</td>
                <td>{s.department_name || '-'}</td>
                <td>{s.designation_name || '-'}</td>
                <td>
                  <span className={'status-pill ' + (s.is_active ? 'active' : 'inactive')}>
                    {s.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
            {staff.length === 0 && (
              <tr><td colSpan={6} className="empty-row">No staff found.</td></tr>
            )}
          </tbody>
        </table>
      )}

      {showModal && (
        <Modal title="Add Staff" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit}>
            {formError && <div className="error-banner">{formError}</div>}

            <label>Employee Code</label>
            <input required value={form.employee_code}
              onChange={(e) => setForm({ ...form, employee_code: e.target.value })} />

            <label>Full Name</label>
            <input required value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })} />

            <label>Mobile</label>
            <input required value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })} />

            <label>Email</label>
            <input type="email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />

            <label>Department</label>
            <select value={form.department_id}
              onChange={(e) => setForm({ ...form, department_id: e.target.value, designation_id: '' })}>
              <option value="">Select department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>

            <label>Designation</label>
            <select value={form.designation_id}
              onChange={(e) => setForm({ ...form, designation_id: e.target.value })}>
              <option value="">Select designation</option>
              {designations.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>

            <label>Joining Date</label>
            <input type="date" value={form.joining_date}
              onChange={(e) => setForm({ ...form, joining_date: e.target.value })} />

            <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Staff'}</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
