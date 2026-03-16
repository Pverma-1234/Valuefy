const mongoose = require('mongoose');

const RebalanceItemSchema = new mongoose.Schema({
  session_id: { type: mongoose.Schema.Types.ObjectId, ref: 'RebalanceSession', required: true },
  fund_id: { type: String, required: true },
  fund_name: { type: String, required: true },
  action: { type: String, required: true },
  amount: { type: Number, required: true },
  current_pct: { type: Number, required: true },
  target_pct: { type: Number, required: true },
  post_rebalance_pct: { type: Number, required: true },
  is_model_fund: { type: Boolean, default: true }
});

module.exports = mongoose.model('RebalanceItem', RebalanceItemSchema);
