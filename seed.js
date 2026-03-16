const Client = require('./models/Client');
const ModelFund = require('./models/ModelFund');
const Holding = require('./models/ClientHolding');

module.exports = async function seed() {

  console.log("Checking existing data...");

  const clientCount = await Client.countDocuments();
  if (clientCount > 0) {
    console.log("Clients already exist. Skipping seed.");
    return;
  }

  console.log("Seeding clients...");

  await Client.insertMany([
    {
      client_id: "C001",
      client_name: "Akash Jasrotia",
      risk_profile: "Moderate",
      investment_horizon: "10 Years",
      total_portfolio_value: 580000
    },
    {
      client_id: "C002",
      client_name: "Rahul Sharma",
      risk_profile: "Aggressive",
      investment_horizon: "15 Years",
      total_portfolio_value: 750000
    },
    {
      client_id: "C003",
      client_name: "Priya Singh",
      risk_profile: "Conservative",
      investment_horizon: "7 Years",
      total_portfolio_value: 250000
    }
  ]);

  console.log("Seeding model funds...");

  const existingFunds = await ModelFund.countDocuments();

  if (existingFunds === 0) {
    await ModelFund.insertMany([
      { fund_id: "F001", fund_name: "Mirae Asset Large Cap Fund", asset_class: "Equity", allocation_pct: 30 },
      { fund_id: "F002", fund_name: "Parag Parikh Flexi Cap Fund", asset_class: "Equity", allocation_pct: 25 },
      { fund_id: "F003", fund_name: "HDFC Mid Cap Opportunities Fund", asset_class: "Equity", allocation_pct: 20 },
      { fund_id: "F004", fund_name: "ICICI Prudential Bond Fund", asset_class: "Debt", allocation_pct: 15 },
      { fund_id: "F005", fund_name: "Nippon India Gold ETF", asset_class: "Commodity", allocation_pct: 10 }
    ]);
  }

  console.log("Seeding holdings...");

  await Holding.insertMany([

    // C001
    { client_id: "C001", fund_id: "F001", fund_name: "Mirae Asset Large Cap Fund", current_value: 90000 },
    { client_id: "C001", fund_id: "F002", fund_name: "Parag Parikh Flexi Cap Fund", current_value: 155000 },
    { client_id: "C001", fund_id: "F003", fund_name: "HDFC Mid Cap Opportunities Fund", current_value: 0 },
    { client_id: "C001", fund_id: "F004", fund_name: "ICICI Prudential Bond Fund", current_value: 110000 },
    { client_id: "C001", fund_id: "F005", fund_name: "Nippon India Gold ETF", current_value: 145000 },
    { client_id: "C001", fund_id: "F006", fund_name: "Axis Bluechip Fund", current_value: 80000 },

    // C002
    { client_id: "C002", fund_id: "F001", fund_name: "Mirae Asset Large Cap Fund", current_value: 200000 },
    { client_id: "C002", fund_id: "F002", fund_name: "Parag Parikh Flexi Cap Fund", current_value: 180000 },
    { client_id: "C002", fund_id: "F004", fund_name: "ICICI Prudential Bond Fund", current_value: 220000 },
    { client_id: "C002", fund_id: "F007", fund_name: "SBI Bluechip Fund", current_value: 90000 },
    { client_id: "C002", fund_id: "F008", fund_name: "DSP Tax Saver Fund", current_value: 60000 },

    // C003
    { client_id: "C003", fund_id: "F001", fund_name: "Mirae Asset Large Cap Fund", current_value: 76000 },
    { client_id: "C003", fund_id: "F002", fund_name: "Parag Parikh Flexi Cap Fund", current_value: 62000 },
    { client_id: "C003", fund_id: "F003", fund_name: "HDFC Mid Cap Opportunities Fund", current_value: 48000 },
    { client_id: "C003", fund_id: "F004", fund_name: "ICICI Prudential Bond Fund", current_value: 38000 },
    { client_id: "C003", fund_id: "F005", fund_name: "Nippon India Gold ETF", current_value: 26000 }

  ]);

  console.log("Seeding complete.");
};