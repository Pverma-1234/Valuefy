import React, { useEffect, useState } from 'react'
import GlassCard from '../components/GlassCard'

export default function EditModel(){
  const [funds, setFunds] = useState([])
  const [msg, setMsg] = useState('')

  useEffect(()=>{ fetchFunds() }, [])

  async function fetchFunds(){
    const res = await fetch('http://localhost:3001/api/model-funds')
    const json = await res.json()
    setFunds(json.funds || [])
  }

  function updatePct(i, val){
    const copy = [...funds]
    copy[i].allocation_pct = Number(val)
    setFunds(copy)
  }

  async function save(){
    const total = funds.reduce((s,f)=>s + Number(f.allocation_pct || 0), 0)
    if (Math.abs(total - 100) > 0.0001) return setMsg('Allocations must sum to 100')
    const payload = { funds: funds.map(f=>({ fund_id: f.fund_id, allocation_pct: f.allocation_pct, fund_name: f.fund_name })) }
    const res = await fetch('http://localhost:3001/api/model-funds', { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) })
    if (res.ok) { setMsg('Saved'); fetchFunds() } else { const j = await res.json(); setMsg(j.error || 'Failed') }
  }

  return (
    <div>
      <GlassCard title="Edit Model Portfolio">
        <div style={{margin:'8px 0'}} className="muted">Ensure allocations sum to exactly 100%</div>
        <table className="table">
          <thead><tr><th>Fund</th><th>Allocation %</th></tr></thead>
          <tbody>
            {funds.map((f,i)=> (
              <tr key={f.fund_id}><td>{f.fund_name}</td><td><input className="input" type="number" value={f.allocation_pct} onChange={e=>updatePct(i,e.target.value)} /></td></tr>
            ))}
          </tbody>
        </table>

        <div style={{marginTop:12,display:'flex',gap:8}}>
          <button className="btn" onClick={save}>Save</button>
          <button className="btn secondary" onClick={fetchFunds}>Reset</button>
        </div>
        {msg && <div style={{marginTop:8,color:'var(--warning)'}}>{msg}</div>}
      </GlassCard>
    </div>
  )
}
