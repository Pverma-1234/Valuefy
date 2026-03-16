import React, { useEffect, useState } from 'react'
import GlassCard from '../components/GlassCard'
import SummaryCard from '../components/SummaryCard'
import { useClient } from '../context/ClientContext'
import './portfolioAnalytics.css'

export default function PortfolioAnalytics() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const { selectedClient, searchQuery } = useClient()

  async function fetchData() {
    try {
      setLoading(true)
      const res = await fetch(`http://localhost:3001/api/portfolio?client_id=${selectedClient}`)
      const json = await res.json()
      // Default empty array to prevent mapping errors if no holdings
      if (!json.items) json.items = []
      setData(json)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [selectedClient])

  if (loading) {
    return (
      <div className="analytics-container loading-state">
        <p>Loading analytics...</p>
      </div>
    )
  }

  if (!data) return null;

  return (
    <div className="analytics-container">
      <div className="analytics-header">
        <h2>Portfolio Analytics</h2>
        <div className="cash-indicator">
          Net Cash Needed: <span className="cash-value">₹{data.net_cash_needed?.toLocaleString() || 0}</span>
        </div>
      </div>

      <div className="analytics-summary-row">
        <div className="summary-card-wrapper">
          <SummaryCard label="Total Portfolio Value" value={data.portfolio_value} accent="var(--text)" />
        </div>
        <div className="summary-card-wrapper">
          <SummaryCard label="Total Buy Amount" value={data.total_to_buy} accent="var(--success)" />
        </div>
        <div className="summary-card-wrapper">
          <SummaryCard label="Total Sell Amount" value={data.total_to_sell} accent="var(--danger)" />
        </div>
      </div>

      <GlassCard title="Portfolio Allocation">
        <div className="table-responsive">
          <table className="analytics-table">
            <thead>
              <tr>
                <th>Fund Name</th>
                <th>Current %</th>
                <th>Target %</th>
                <th>Drift %</th>
                <th>Allocation Visualization</th>
              </tr>
            </thead>
            <tbody>
              {data.items && data.items.filter(it => 
                searchQuery ? it.fund_name.toLowerCase().includes(searchQuery.toLowerCase()) : true
              ).map(it => (
                <tr key={it.fund_id}>
                  <td className="fund-name-bold">{it.fund_name}</td>
                  <td>{it.current_pct}%</td>
                  <td>{it.target_pct}%</td>
                  <td className="drift-val">{it.drift}%</td>
                  <td className="bar-container-cell">
                    <div className="bar-wrapper">
                      <div 
                        className="alloc-bar" 
                        style={{ width: `${Math.min(it.current_pct, 100)}%` }}
                      ></div>
                      <span className="alloc-label">{it.current_pct}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  )
}
