import React, { useEffect, useState } from 'react'
import GlassCard from '../components/GlassCard'
import SummaryCard from '../components/SummaryCard'
import { useClient } from '../context/ClientContext'
import './dashboard.css'

export default function Dashboard(){
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const { selectedClient, searchQuery } = useClient()

  async function fetchData(){
    setLoading(true)
    const res = await fetch(`http://localhost:3001/api/portfolio?client_id=${selectedClient}`)
    const json = await res.json()
    // Default to empty array if no portfolio data is found
    if (!json.items) {
      json.items = []
      json.net_cash_needed = 0
      json.total_to_buy = 0
      json.total_to_sell = 0
    }
    setData(json)
    setLoading(false)
  }

  useEffect(()=>{ fetchData() }, [selectedClient])

  async function saveRecommendation(){
    if(!data) return
    const payload = {
      client_id: data.client_id,
      portfolio_value: data.portfolio_value,
      total_to_buy: data.total_to_buy,
      total_to_sell: data.total_to_sell,
      net_cash_needed: data.net_cash_needed,
      items: data.items
    }

    const res = await fetch('http://localhost:3001/api/rebalance/save', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    })

    if(res.ok) alert('Recommendation saved')
    else alert('Save failed')
  }

  function actionClass(action){
    if(!action) return 'action-hold'
    if(action === 'BUY') return 'action-buy'
    if(action === 'SELL') return 'action-sell'
    if(action === 'REVIEW') return 'action-review'
    return 'action-hold'
  }

  return (
    <div className="dashboard-container">

      <div className="summary-row">
        <div className="summary-card">
          <SummaryCard label="Total BUY" value={data?.total_to_buy} accent="var(--success)" />
        </div>

        <div className="summary-card">
          <SummaryCard label="Total SELL" value={data?.total_to_sell} accent="var(--danger)" />
        </div>

        <div className="summary-card">
          <SummaryCard label="Cash Needed" value={data?.net_cash_needed} accent="var(--accent)" />
        </div>
      </div>

      <GlassCard title="Rebalance Recommendation">

        <div className="table-header">
          <div className="fund-title">Funds</div>

          <div className="button-group">
            <button className="btn primary" onClick={fetchData}>
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>

            <button className="btn success" onClick={saveRecommendation}>
              Save Recommendation
            </button>
          </div>
        </div>

        <table className="portfolio-table">
          <thead>
            <tr>
              <th>Fund Name</th>
              <th>Target %</th>
              <th>Current %</th>
              <th>Drift</th>
              <th>Action</th>
              <th>Amount</th>
            </tr>
          </thead>

          <tbody>
            {data && data.items.filter(it => 
              searchQuery ? it.fund_name.toLowerCase().includes(searchQuery.toLowerCase()) : true
            ).map(it => (
              <tr key={it.fund_id}>
                <td className="fund-name">
                  {it.fund_name}
                  {!it.is_model_fund &&
                    <span className="not-model">Not in model</span>}
                </td>

                <td>{it.target_pct}%</td>
                <td>{it.current_pct}%</td>
                <td className="drift">{it.drift}%</td>

                <td>
                  <span className={`action-badge ${actionClass(it.action)}`}>
                    {it.action}
                  </span>
                </td>

                <td className="amount">
                  ₹{it.amount.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

      </GlassCard>

    </div>
  )
}