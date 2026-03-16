const mongoose = require('mongoose');

const RebalanceSessionSchema = new mongoose.Schema({
  client_id: { type: String, required: true },
  created_at: { type: Date, default: Date.now },
  portfolio_value: { type: Number, required: true },
  total_to_buy: { type: Number, required: true },
  total_to_sell: { type: Number, required: true },
  net_cash_needed: { type: Number, required: true },
  status: { type: String, default: 'saved' }
});

module.exports = mongoose.model('RebalanceSession', RebalanceSessionSchema);
