const express = require('express');
const router = express.Router();

// This endpoint computes the rebalancing suggestion for a client.
// GET /api/portfolio?client_id=C001
const ModelFund = require('../models/ModelFund');
const Holding = require('../models/ClientHolding');

router.get('/', async (req, res) => {
  try {
    const client_id = req.query.client_id || 'C001';

    const holdings = await Holding.find({ client_id });
    const modelFunds = await ModelFund.find();

    const portfolio_value = holdings.reduce((s, h) => s + Number(h.current_value || 0), 0);

    // map model funds by id for quick lookup
    const modelMap = {};
    modelFunds.forEach(mf => { modelMap[mf.fund_id] = mf; });

    // Build union of funds: include model funds and holdings
    const fundIds = new Set();
    holdings.forEach(h => fundIds.add(h.fund_id));
    modelFunds.forEach(mf => fundIds.add(mf.fund_id));

    const items = [];
    let total_to_buy = 0;
    let total_to_sell = 0;

    for (const fid of fundIds) {
      const holding = holdings.find(h => h.fund_id === fid);
      const model = modelMap[fid];
      const current_value = holding ? Number(holding.current_value || 0) : 0;
      const current_pct = portfolio_value > 0 ? (current_value / portfolio_value) * 100 : 0;
      const target_pct = model ? Number(model.allocation_pct || 0) : 0;
      const drift = target_pct - current_pct; // positive means buy
      const amount = (drift * portfolio_value) / 100; // can be negative
      let action = 'REVIEW';
      if (model) {
        if (drift > 0.0001) action = 'BUY';
        else if (drift < -0.0001) action = 'SELL';
        else action = 'HOLD';
      }

      if (action === 'BUY' && amount > 0) total_to_buy += amount;
      if (action === 'SELL' && amount < 0) total_to_sell += Math.abs(amount);

      const post_rebalance_pct = model ? target_pct : current_pct; // if not in model, keep current

      items.push({
        fund_id: fid,
        fund_name: model ? model.fund_name : (holding ? holding.fund_name : 'Unknown'),
        current_value,
        current_pct: Number(current_pct.toFixed(4)),
        target_pct: Number(target_pct.toFixed(4)),
        drift: Number(drift.toFixed(4)),
        action,
        amount: Number(amount.toFixed(2)),
        is_model_fund: !!model,
        post_rebalance_pct: Number(post_rebalance_pct.toFixed(4))
      });
    }

    const net_cash_needed = total_to_buy - total_to_sell;

    res.json({
      client_id,
      portfolio_value,
      items,
      total_to_buy: Number(total_to_buy.toFixed(2)),
      total_to_sell: Number(total_to_sell.toFixed(2)),
      net_cash_needed: Number(net_cash_needed.toFixed(2))
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
