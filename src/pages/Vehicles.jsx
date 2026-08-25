import { useEffect, useState } from 'react'
import { listVehicles, createVehicle, listVehicleMakes, listVehicleModels } from '../api/endpoints'
import Modal from '../components/Modal'

const emptyForm = {
  registration_number: '',
  display_number: '',
  make_id: '',
  model_id: '',
  year: '',
  fuel_type_id: '',
  gps_enabled: false,
}

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [makes, setMakes] = useState([])
  const [models, setModels] = useState([])
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const loadVehicles = () => {
    setLoading(true)
    listVehicles({ search: search || undefined, page_size: 50 })
      .then((data) => setVehicles(data.items))
      .catch(() => setError('Could not load vehicles.'))
      .finally(() => setLoading(false))
  }

  useEffect(loadVehicles, [search])

  const openModal = () => {
    setForm(emptyForm)
    setFormError('')
    listVehicleMakes().then(setMakes).catch(() => {})
    setShowModal(true)
  }

  const handleMakeChange = (makeId) => {
    setForm((f) => ({ ...f, make_id: makeId, model_id: '' }))
    if (makeId) {
      listVehicleModels(makeId).then(setModels).catch(() => setModels([]))
    } else {
      setModels([])
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      await createVehicle({
        ...form,
        make_id: Number(form.make_id),
        model_id: Number(form.model_id),
        year: form.year ? Number(form.year) : null,
        fuel_type_id: form.fuel_type_id ? Number(form.fuel_type_id) : null,
      })
      setShowModal(false)
      loadVehicles()
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Could not save vehicle.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Vehicles</h1>
        <button className="primary-btn" onClick={openModal}>+ Add Vehicle</button>
      </div>

      <input
        className="search-input"
        placeholder="Search by registration number…"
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
              <th>Registration No.</th>
              <th>Make / Model</th>
              <th>Year</th>
              <th>GPS</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v) => (
              <tr key={v.id}>
                <td>{v.registration_number}</td>
                <td>{v.make_name} {v.model_name}</td>
                <td>{v.year || '-'}</td>
                <td>{v.gps_enabled ? 'Yes' : 'No'}</td>
                <td>
                  <span className={'status-pill ' + (v.is_active ? 'active' : 'inactive')}>
                    {v.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
            {vehicles.length === 0 && (
              <tr><td colSpan={5} className="empty-row">No vehicles found.</td></tr>
            )}
          </tbody>
        </table>
      )}

      {showModal && (
        <Modal title="Add Vehicle" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit}>
            {formError && <div className="error-banner">{formError}</div>}

            <label>Registration Number</label>
            <input required value={form.registration_number}
              onChange={(e) => setForm({ ...form, registration_number: e.target.value })} />

            <label>Display Number</label>
            <input value={form.display_number}
              onChange={(e) => setForm({ ...form, display_number: e.target.value })} />

            <label>Make</label>
            <select required value={form.make_id} onChange={(e) => handleMakeChange(e.target.value)}>
              <option value="">Select make…</option>
              {makes.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>

            <label>Model</label>
            <select required value={form.model_id} disabled={!form.make_id}
              onChange={(e) => setForm({ ...form, model_id: e.target.value })}>
              <option value="">Select model…</option>
              {models.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>

            <label>Year</label>
            <input type="number" value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })} />

            <label className="checkbox-label">
              <input type="checkbox" checked={form.gps_enabled}
                onChange={(e) => setForm({ ...form, gps_enabled: e.target.checked })} />
              GPS Enabled
            </label>

            <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Vehicle'}</button>
          </form>
        </Modal>
      )}
    </div>
  )
}
