import React, { useEffect, useState } from 'react'
import GlassCard from '../components/GlassCard'
import { useClient } from '../context/ClientContext'

export default function History(){
  const [data, setData] = useState(null)
  const { selectedClient } = useClient()

  useEffect(()=>{ 
    fetch(`http://localhost:3001/api/rebalance/history?client_id=${selectedClient}`)
      .then(r=>r.json())
      .then(setData) 
  }, [selectedClient])

  return (
    <div>
      <GlassCard title="Rebalance History">
        <table className="table">
          <thead>
            <tr><th>Date</th><th>Portfolio value</th><th>Total buy</th><th>Total sell</th><th>Net cash</th><th>Status</th></tr>
          </thead>
          <tbody>
            {data && data.sessions.map(s => (
              <tr key={s._id}>
                <td>{new Date(s.created_at).toLocaleString()}</td>
                <td>₹{Number(s.portfolio_value).toLocaleString()}</td>
                <td>₹{Number(s.total_to_buy).toLocaleString()}</td>
                <td>₹{Number(s.total_to_sell).toLocaleString()}</td>
                <td>₹{Number(s.net_cash_needed).toLocaleString()}</td>
                <td>{s.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </GlassCard>
    </div>
  )
}
