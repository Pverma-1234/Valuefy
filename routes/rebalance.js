const express = require('express');
const router = express.Router();

// POST /api/rebalance/save
// Saves a rebalance session and items

const RebalanceSession = require('../models/RebalanceSession');
const RebalanceItem = require('../models/RebalanceItem');

router.post('/save', async (req, res) => {
  try {
    // Expect the body to contain: client_id, portfolio_value, total_to_buy, total_to_sell, net_cash_needed, items:[]
    const { client_id, portfolio_value, total_to_buy, total_to_sell, net_cash_needed, items } = req.body;
    if (!client_id || portfolio_value == null || !Array.isArray(items)) {
      return res.status(400).json({ error: 'Invalid payload' });
    }

    const session = await RebalanceSession.create({ client_id, portfolio_value, total_to_buy, total_to_sell, net_cash_needed, status: 'saved' });

    const createdItems = [];
    for (const it of items) {
      const ri = await RebalanceItem.create({
        session_id: session._id,
        fund_id: it.fund_id,
        fund_name: it.fund_name,
        action: it.action,
        amount: it.amount,
        current_pct: it.current_pct,
        target_pct: it.target_pct,
        post_rebalance_pct: it.post_rebalance_pct,
        is_model_fund: !!it.is_model_fund
      });
      createdItems.push(ri);
    }

    res.json({ session, items: createdItems });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/rebalance/history?client_id=C001
const RebalanceSessionModel = require('../models/RebalanceSession');
const RebalanceItemModel = require('../models/RebalanceItem');

router.get('/history', async (req, res) => {
  try {
    const client_id = req.query.client_id || 'C001';
    const sessions = await RebalanceSessionModel.find({ client_id }).sort({ created_at: -1 }).lean();
    // attach items count
    const sessionsWithItems = await Promise.all(sessions.map(async s => {
      const count = await RebalanceItemModel.countDocuments({ session_id: s._id });
      return { ...s, items_count: count };
    }));
    res.json({ sessions: sessionsWithItems });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
