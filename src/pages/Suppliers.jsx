import { useEffect, useState } from 'react'
import { listSuppliers, createSupplier } from '../api/endpoints'
import Modal from '../components/Modal'

const emptyForm = {
  supplier_code: '',
  name: '',
  mobile: '',
  email: '',
  gst_number: '',
  pan_number: '',
}

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const loadSuppliers = () => {
    setLoading(true)
    listSuppliers({ search: search || undefined, page_size: 50 })
      .then((data) => setSuppliers(data.items))
      .catch(() => setError('Could not load suppliers.'))
      .finally(() => setLoading(false))
  }

  useEffect(loadSuppliers, [search])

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
      await createSupplier(form)
      setShowModal(false)
      loadSuppliers()
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Could not save supplier.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Suppliers</h1>
        <button className="primary-btn" onClick={openModal}>+ Add Supplier</button>
      </div>

      <input
        className="search-input"
        placeholder="Search suppliers…"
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
              <th>Supplier Code</th>
              <th>Name</th>
              <th>Mobile</th>
              <th>GST</th>
              <th>Outstanding</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map((s) => (
              <tr key={s.id}>
                <td>{s.supplier_code}</td>
                <td>{s.name}</td>
                <td>{s.mobile || '-'}</td>
                <td>{s.gst_number || '-'}</td>
                <td>₹{(s.outstanding_amount || 0).toLocaleString()}</td>
                <td>
                  <span className={'status-pill ' + (s.is_active ? 'active' : 'inactive')}>
                    {s.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
            {suppliers.length === 0 && (
              <tr><td colSpan={6} className="empty-row">No suppliers found.</td></tr>
            )}
          </tbody>
        </table>
      )}

      {showModal && (
        <Modal title="Add Supplier" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit}>
            {formError && <div className="error-banner">{formError}</div>}

            <label>Supplier Code</label>
            <input required value={form.supplier_code}
              onChange={(e) => setForm({ ...form, supplier_code: e.target.value })} />

            <label>Name</label>
            <input required value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />

            <label>Mobile</label>
            <input value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })} />

            <label>Email</label>
            <input type="email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />

            <label>GST Number</label>
            <input value={form.gst_number}
              onChange={(e) => setForm({ ...form, gst_number: e.target.value })} />

            <label>PAN Number</label>
            <input value={form.pan_number}
              onChange={(e) => setForm({ ...form, pan_number: e.target.value })} />

            <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Supplier'}</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
