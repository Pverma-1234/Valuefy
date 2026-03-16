const mongoose = require('mongoose');

const ClientSchema = new mongoose.Schema({
  client_id: { type: String, required: true, unique: true },
  client_name: { type: String, required: true },
  total_invested: { type: Number, default: 0 },
  // optional profile fields
  risk_profile: { type: String, default: '' },
  investment_horizon: { type: String, default: '' },
  total_portfolio_value: { type: Number, default: 0 }
});

module.exports = mongoose.model('Client', ClientSchema);
