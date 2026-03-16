const express = require('express');
const router = express.Router();

// GET /api/holdings?client_id=C001
const Holding = require('../models/ClientHolding');

router.get('/', async (req, res) => {
  try {
    const client_id = req.query.client_id || 'C001';
    const holdings = await Holding.find({ client_id });
    const portfolio_value = holdings.reduce((s, h) => s + Number(h.current_value || 0), 0);
    res.json({ client_id, portfolio_value, holdings });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/holdings
router.put('/', async (req, res) => {
  try {
    const { client_id, holdings } = req.body;
    
    if (!client_id || !Array.isArray(holdings)) {
      return res.status(400).json({ error: 'Invalid request payload' });
    }

    // Process each holding update
    const updatePromises = holdings.map(async (h) => {
      if (!h.fund_id) return;
      return Holding.findOneAndUpdate(
        { client_id, fund_id: h.fund_id },
        { current_value: h.current_value || 0 },
        { new: true, upsert: true } // Upsert if somehow missing
      );
    });

    await Promise.all(updatePromises);
    
    res.json({ success: true, message: 'Holdings updated successfully' });
  } catch (err) {
    console.error('Error updating holdings:', err);
    res.status(500).json({ error: 'Failed to update holdings' });
  }
});

module.exports = router;
