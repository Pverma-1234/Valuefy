import React from 'react'
import ClientSelector from './ClientSelector'
import { useClient } from '../context/ClientContext'

export default function Navbar(){
  const { searchQuery, setSearchQuery } = useClient()

  return (
    <div className="glass topbar">
      <div style={{display:'flex',alignItems:'center',gap:12}}>
        <div style={{width:44,height:44,borderRadius:10,background:'linear-gradient(90deg,var(--accent),#7dd3fc)'}}></div>
        <div>
          <div style={{fontWeight:700, marginBottom: 4}}>Portfolio Rebalancer</div>
          <ClientSelector />
        </div>
      </div>

      <div style={{display:'flex',alignItems:'center',gap:12}}>
        <input 
          className="input" 
          placeholder="Search funds..." 
          style={{width:220}}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)} 
        />
      </div>
    </div>
  )
}
