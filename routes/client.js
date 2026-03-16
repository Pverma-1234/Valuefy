const express = require('express')
const router = express.Router()

const Client = require('../models/Client')
const Holding = require('../models/ClientHolding')

// GET /api/client?client_id=C001
router.get('/', async (req, res) => {
  try {
    const client_id = req.query.client_id || 'C001'
    const client = await Client.findOne({ client_id }).lean()
    if (!client) return res.status(404).json({ error: 'Client not found' })

    // ensure portfolio value is present; if not, compute from holdings
    let portfolio_value = client.total_portfolio_value || 0
    if (!portfolio_value) {
      const holdings = await Holding.find({ client_id })
      portfolio_value = holdings.reduce((s, h) => s + Number(h.current_value || 0), 0)
    }

    const payload = {
      client_id: client.client_id,
      client_name: client.client_name,
      risk_profile: client.risk_profile || '',
      investment_horizon: client.investment_horizon || '',
      total_portfolio_value: portfolio_value
    }

    res.json({ client: payload })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

// GET /api/client/list (Fetch all clients for selector)
router.get('/list', async (req, res) => {
  try {
    const clients = await Client.find({}, 'client_id client_name').lean()
    
    // Format response to match user request requirements
    const formattedClients = clients.map(c => ({
      client_id: c.client_id,
      name: c.client_name
    }))
    
    res.json({ clients: formattedClients })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error fetching clients list' })
  }
})

module.exports = router
