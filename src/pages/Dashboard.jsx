import { useEffect, useState } from 'react'
import { getDashboardSummary } from '../api/endpoints'

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getDashboardSummary()
      .then(setSummary)
      .catch(() => setError('Could not load dashboard data.'))
  }, [])

  if (error) return <div className="error-banner">{error}</div>
  if (!summary) return <p>Loading…</p>

  const cards = [
    { label: 'Total Vehicles', value: summary.total_vehicles },
    { label: 'Active Vehicles', value: summary.active_vehicles },
    { label: 'Assigned Vehicles', value: summary.assigned_vehicles },
    { label: 'Available Vehicles', value: summary.available_vehicles },
    { label: 'Total Drivers', value: summary.total_drivers },
    { label: 'Active Drivers', value: summary.active_drivers },
    { label: 'Total Suppliers', value: summary.total_suppliers },
    { label: 'Supplier Outstanding', value: `₹${summary.total_supplier_outstanding.toLocaleString()}` },
    { label: 'Docs Expiring (30d)', value: summary.pending_documents_expiring_30_days },
    { label: 'Expired Documents', value: summary.expired_documents },
  ]

  return (
    <div>
      <h1 className="page-title">Dashboard</h1>
      <div className="card-grid">
        {cards.map((c) => (
          <div className="summary-card" key={c.label}>
            <div className="summary-value">{c.value}</div>
            <div className="summary-label">{c.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
