import React from 'react'

export default function SummaryCard({ label, value, accent }){
  return (
    <div className="glass-card summary-card">
      <div className="label" style={{color:'var(--muted)'}}>{label}</div>
      <div className="value" style={{color:accent || 'var(--text)'}}>₹{Number(value || 0).toLocaleString()}</div>
    </div>
  )
}
