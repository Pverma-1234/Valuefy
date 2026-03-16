import React, { useEffect, useState } from 'react'
import { useClient } from '../context/ClientContext'
import './clientSelector.css'

export default function ClientSelector() {
  const { selectedClient, setSelectedClient } = useClient()
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchClients() {
      try {
        const res = await fetch('http://localhost:3001/api/client/list')
        const json = await res.json()
        if (json.clients) {
          setClients(json.clients)
        }
      } catch (err) {
        console.error('Failed to fetch clients list:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchClients()
  }, [])

  if (loading) {
    return <div className="client-selector-loading">Loading clients...</div>
  }

  return (
    <div className="client-selector-container">
      <label htmlFor="client-select" className="client-selector-label">Client:</label>
      <div className="client-selector-wrapper">
        <select
          id="client-select"
          className="client-selector-dropdown"
          value={selectedClient}
          onChange={(e) => setSelectedClient(e.target.value)}
        >
          {clients.map(client => (
            <option key={client.client_id} value={client.client_id}>
              {client.name} ({client.client_id})
            </option>
          ))}
        </select>
        <span className="client-selector-icon">▼</span>
      </div>
    </div>
  )
}
