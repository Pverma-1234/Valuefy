const express = require('express');
const router = express.Router();

// PUT /api/model-funds  - bulk update model allocations
// body: { funds: [{ fund_id, allocation_pct }, ...] }

const ModelFund = require('../models/ModelFund');

router.put('/', async (req, res) => {
  try {
    const { funds } = req.body;
    if (!Array.isArray(funds)) return res.status(400).json({ error: 'Invalid payload' });

    const total = funds.reduce((s, f) => s + Number(f.allocation_pct || 0), 0);
    // require sum to be exactly 100 (allow small float epsilon)
    if (Math.abs(total - 100) > 0.0001) {
      return res.status(400).json({ error: 'Allocations must sum to 100' });
    }

    // update each model fund. If fund id not exists, create it.
    const updated = [];
    for (const f of funds) {
      const doc = await ModelFund.findOneAndUpdate({ fund_id: f.fund_id }, { allocation_pct: Number(f.allocation_pct), fund_name: f.fund_name || f.fund_id }, { upsert: true, new: true });
      updated.push(doc);
    }

    res.json({ updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/model-funds
router.get('/', async (req, res) => {
  try {
    const funds = await ModelFund.find().sort({ fund_id: 1 });
    res.json({ funds });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
