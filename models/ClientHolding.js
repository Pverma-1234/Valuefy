const mongoose = require('mongoose');

const ClientHoldingSchema = new mongoose.Schema({
  client_id: { type: String, required: true, index: true },
  fund_id: { type: String, required: true },
  fund_name: { type: String, required: true },
  current_value: { type: Number, required: true }
});

module.exports = mongoose.model('ClientHolding', ClientHoldingSchema);
