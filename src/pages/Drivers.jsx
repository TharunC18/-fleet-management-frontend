import { useEffect, useState } from 'react'
import { listDrivers, createDriver } from '../api/endpoints'
import Modal from '../components/Modal'

const emptyForm = {
  driver_code: '',
  full_name: '',
  mobile: '',
  email: '',
  license_number: '',
  license_expiry: '',
}

export default function Drivers() {
  const [drivers, setDrivers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const loadDrivers = () => {
    setLoading(true)
    listDrivers({ search: search || undefined, page_size: 50 })
      .then((data) => setDrivers(data.items))
      .catch(() => setError('Could not load drivers.'))
      .finally(() => setLoading(false))
  }

  useEffect(loadDrivers, [search])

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
      await createDriver({
        ...form,
        license_expiry: form.license_expiry ? new Date(form.license_expiry).toISOString() : null,
      })
      setShowModal(false)
      loadDrivers()
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Could not save driver.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Drivers</h1>
        <button className="primary-btn" onClick={openModal}>+ Add Driver</button>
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
              <th>Driver Code</th>
              <th>Name</th>
              <th>Mobile</th>
              <th>License No.</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {drivers.map((d) => (
              <tr key={d.id}>
                <td>{d.driver_code}</td>
                <td>{d.full_name}</td>
                <td>{d.mobile}</td>
                <td>{d.license_number || '-'}</td>
                <td>
                  <span className={'status-pill ' + (d.is_active ? 'active' : 'inactive')}>
                    {d.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
            {drivers.length === 0 && (
              <tr><td colSpan={5} className="empty-row">No drivers found.</td></tr>
            )}
          </tbody>
        </table>
      )}

      {showModal && (
        <Modal title="Add Driver" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit}>
            {formError && <div className="error-banner">{formError}</div>}

            <label>Driver Code</label>
            <input required value={form.driver_code}
              onChange={(e) => setForm({ ...form, driver_code: e.target.value })} />

            <label>Full Name</label>
            <input required value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })} />

            <label>Mobile</label>
            <input required value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })} />

            <label>Email</label>
            <input type="email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />

            <label>License Number</label>
            <input value={form.license_number}
              onChange={(e) => setForm({ ...form, license_number: e.target.value })} />

            <label>License Expiry</label>
            <input type="date" value={form.license_expiry}
              onChange={(e) => setForm({ ...form, license_expiry: e.target.value })} />

            <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Driver'}</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
