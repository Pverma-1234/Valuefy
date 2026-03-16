const mongoose = require('mongoose');

const ModelFundSchema = new mongoose.Schema({
  fund_id: { type: String, required: true, unique: true },
  fund_name: { type: String, required: true },
  asset_class: { type: String },
  allocation_pct: { type: Number, required: true }
});

module.exports = mongoose.model('ModelFund', ModelFundSchema);
