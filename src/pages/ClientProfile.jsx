import React, { useEffect, useState } from 'react'
import GlassCard from '../components/GlassCard'
import { useClient } from '../context/ClientContext'
import './clientProfile.css'

// ClientProfile page
// Fetches client meta information and displays it in a two-column glass card
export default function ClientProfile(){
  const [client, setClient] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { selectedClient } = useClient()

  useEffect(()=>{
    let mounted = true
    async function load(){
      setLoading(true)
      try{
        const res = await fetch(`http://localhost:3001/api/client?client_id=${selectedClient}`)
        if(!res.ok) throw new Error(`Server returned ${res.status}`)
        const json = await res.json()
        if(mounted) setClient(json.client || json)
      }catch(err){
        console.error('Failed to load client', err)
        if(mounted) setError('Failed to load client data')
      }finally{
        if(mounted) setLoading(false)
      }
    }
    load()
    return ()=>{ mounted = false }
  }, [selectedClient])

  if(loading) return (
    <GlassCard title="Client Profile">
      <div className="client-loading">Loading client profile…</div>
    </GlassCard>
  )

  if(error) return (
    <GlassCard title="Client Profile">
      <div className="client-error">{error}</div>
    </GlassCard>
  )

  // defensive accessors
  const clientName = client?.client_name || '—'
  const clientId = client?.client_id || '—'
  const risk = client?.risk_profile || client?.risk || 'Not set'
  const horizon = client?.investment_horizon || client?.horizon || 'Not set'
  const portfolioValue = client?.total_portfolio_value || client?.total_invested || client?.portfolio_value || 0

  return (
    <GlassCard title="Client Profile">
      <div className="client-grid">
        <div className="label">Client Name</div>
        <div className="value">{clientName}</div>

        <div className="label">Client ID</div>
        <div className="value">{clientId}</div>

        <div className="label">Risk Profile</div>
        <div className="value">{risk}</div>

        <div className="label">Investment Horizon</div>
        <div className="value">{horizon}</div>

        <div className="label">Portfolio Value</div>
        <div className="value">₹{Number(portfolioValue || 0).toLocaleString()}</div>
      </div>
    </GlassCard>
  )
}
