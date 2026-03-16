import React, { useEffect, useState } from 'react'
import GlassCard from '../components/GlassCard'
import { useClient } from '../context/ClientContext'
import './editHoldings.css'

export default function EditHoldings() {
  const [holdings, setHoldings] = useState([])
  const [originalHoldings, setOriginalHoldings] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const { selectedClient, searchQuery } = useClient()

  async function fetchHoldings() {
    try {
      setLoading(true)
      const res = await fetch(`http://localhost:3001/api/holdings?client_id=${selectedClient}`)
      const json = await res.json()
      
      // Initialize with action "HOLD" and amount 0
      const fetchedHoldings = (json.holdings || []).map(h => ({
        ...h,
        original_amount: h.current_value || h.amount || 0, // Keep original unmodified amount separate 
        action: 'HOLD',            // Default to no action
        trade_amount: ''           // No trade by default
      }))

      setHoldings(fetchedHoldings)
      setOriginalHoldings(JSON.parse(JSON.stringify(fetchedHoldings)))
      setMessage(null)
    } catch (e) {
      console.error('Error fetching holdings:', e)
      setMessage({ type: 'error', text: 'Failed to fetch holdings.' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHoldings()
  }, [selectedClient])

  function handleActionChange(index, newAction) {
    const updatedHoldings = [...holdings]
    updatedHoldings[index].action = newAction
    
    // Clear trade amount if action is HOLD
    if (newAction === 'HOLD') {
      updatedHoldings[index].trade_amount = ''
    }
    
    setHoldings(updatedHoldings)
  }

  function handleTradeAmountChange(index, tradeVal) {
    const updatedHoldings = [...holdings]
    updatedHoldings[index].trade_amount = tradeVal === '' ? '' : Number(tradeVal)
    setHoldings(updatedHoldings)
  }

  function calculateFinalAmount(holding) {
    const base = holding.original_amount
    const trade = Number(holding.trade_amount) || 0

    if (holding.action === 'BUY') {
      return base + trade
    } else if (holding.action === 'SELL') {
      return Math.max(0, base - trade) // Cannot sell more than we have
    }
    return base // HOLD
  }

  function handleReset() {
    setHoldings(JSON.parse(JSON.stringify(originalHoldings)))
    setMessage(null)
  }

  async function handleSave() {
    try {
      setSaving(true)
      setMessage(null)

      const payload = {
        client_id: selectedClient,
        holdings: holdings.map(h => ({
          fund_id: h.fund_id,
          current_value: calculateFinalAmount(h)   // Submit the calculated final amount as current_value
        }))
      }

      const res = await fetch('http://localhost:3001/api/holdings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      if (res.ok) {
        setMessage({ type: 'success', text: 'Holdings saved successfully!' })
        
        // Update original amounts to current saved state and reset trade actions
        const savedHoldings = holdings.map(h => ({
          ...h,
          original_amount: calculateFinalAmount(h),
          amount: calculateFinalAmount(h),
          action: 'HOLD',
          trade_amount: ''
        }))
        
        setHoldings(savedHoldings)
        setOriginalHoldings(JSON.parse(JSON.stringify(savedHoldings)))
      } else {
        setMessage({ type: 'error', text: 'Failed to save holdings. Please try again.' })
      }
    } catch (e) {
      console.error('Error saving holdings:', e)
      setMessage({ type: 'error', text: 'Network error while saving.' })
    } finally {
      setSaving(false)
      
      setTimeout(() => {
        setMessage(prev => prev?.type === 'success' ? null : prev)
      }, 3000)
    }
  }

  if (loading) {
    return (
      <div className="edit-holdings-container loading-state">
        <p>Loading your holdings...</p>
      </div>
    )
  }

  return (
    <div className="edit-holdings-container">
      <div className="header-section">
        <h2>Trade Holdings</h2>
        <p className="subtitle">Execute buy or sell orders for your portfolio</p>
      </div>

      {message && (
        <div className={`status-message ${message.type}`}>
          {message.text}
        </div>
      )}

      <GlassCard title="Current Allocation & Trades">
        <div className="table-responsive">
          <table className="holdings-table">
            <thead>
              <tr>
                <th>Fund Name</th>
                <th>Current Value</th>
                <th>Action</th>
                <th className="amount-col">Trade Amount (₹)</th>
                <th>Final Target Value</th>
              </tr>
            </thead>
            <tbody>
              {holdings.length > 0 ? (
                holdings.filter(it => 
                  searchQuery ? it.fund_name.toLowerCase().includes(searchQuery.toLowerCase()) : true
                ).map((it, originalIndex) => {
                  // Find the true index in the original holdings array when updating values
                  const index = holdings.findIndex(h => h.fund_id === it.fund_id)
                  const finalAmount = calculateFinalAmount(it)
                  const difference = finalAmount - it.original_amount

                  return (
                    <tr key={it.fund_id}>
                      <td className="fund-name-cell">{it.fund_name}</td>
                      <td className="current-amount">₹{it.original_amount?.toLocaleString() || 0}</td>
                      
                      <td>
                        <select 
                          className="action-dropdown"
                          value={it.action}
                          onChange={(e) => handleActionChange(index, e.target.value)}
                        >
                          <option value="HOLD">HOLD</option>
                          <option value="BUY">BUY</option>
                          <option value="SELL">SELL</option>
                        </select>
                      </td>

                      <td className="amount-input-cell">
                        <div className={`input-prefix-wrapper ${it.action === 'HOLD' ? 'disabled' : ''}`}>
                          <span className="currency-prefix">₹</span>
                          <input
                            type="number"
                            className="amount-input"
                            value={it.trade_amount}
                            onChange={(e) => handleTradeAmountChange(index, e.target.value)}
                            placeholder="0"
                            min="0"
                            disabled={it.action === 'HOLD'}
                          />
                        </div>
                      </td>

                      <td className="final-amount-cell">
                        <div className="final-wrapper">
                          <span className="final-value">₹{finalAmount?.toLocaleString() || 0}</span>
                          {difference !== 0 && (
                            <span className={`diff-badge ${difference > 0 ? 'diff-up' : 'diff-down'}`}>
                              {difference > 0 ? '+' : ''}{difference?.toLocaleString() || 0}
                            </span>
                          )}
                        </div>
                      </td>

                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="5" className="empty-state">No holdings found for this client.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        <div className="action-buttons">
          <button 
            className="btn-secondary" 
            onClick={handleReset}
            disabled={saving || holdings.length === 0}
          >
            Clear Trades
          </button>
          <button 
            className="btn-primary" 
            onClick={handleSave}
            disabled={saving || holdings.length === 0}
          >
            {saving ? 'Executing...' : 'Execute Trades'}
          </button>
        </div>
      </GlassCard>
    </div>
  )
}
