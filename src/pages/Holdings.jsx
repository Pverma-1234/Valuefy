import React, { useEffect, useState } from 'react'
import GlassCard from '../components/GlassCard'
import SummaryCard from '../components/SummaryCard'
import { useClient } from '../context/ClientContext'

export default function Holdings(){
  const [data, setData] = useState(null)
  const { selectedClient, searchQuery } = useClient()

  useEffect(()=>{ 
    fetch(`http://localhost:3001/api/holdings?client_id=${selectedClient}`)
      .then(r=>r.json())
      .then(setData) 
  }, [selectedClient])

  return (
    <div>
      <div style={{display:'flex',gap:18,marginBottom:12}}>
        <div className="glass glass-card" style={{flex:1}}>
          <SummaryCard label="Total portfolio value" value={data?.portfolio_value} />
        </div>
      </div>

      <GlassCard title="Holdings">
        <table className="table">
          <thead>
            <tr><th>Fund Name</th><th>Current Value</th></tr>
          </thead>
          <tbody>
            {data && data.holdings.filter(h =>
              searchQuery ? h.fund_name.toLowerCase().includes(searchQuery.toLowerCase()) : true
            ).map(h => (
              <tr key={h.fund_id}><td>{h.fund_name}</td><td>₹{Number(h.current_value).toLocaleString()}</td></tr>
            ))}
          </tbody>
        </table>
      </GlassCard>
    </div>
  )
}
