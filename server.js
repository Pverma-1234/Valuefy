// server.js - entrypoint for backend
// Simple Express server exposing APIs for portfolio rebalancing
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/rebalancer';

// Models
const Client = require('./models/Client');
const ModelFund = require('./models/ModelFund');
const Holding = require('./models/ClientHolding');
const RebalanceSession = require('./models/RebalanceSession');
const RebalanceItem = require('./models/RebalanceItem');

// Routes
const portfolioRouter = require('./routes/portfolio');
const holdingsRouter = require('./routes/holdings');
const rebalanceRouter = require('./routes/rebalance');
const modelFundsRouter = require('./routes/modelFunds');
const clientRouter = require('./routes/client');

app.use('/api/portfolio', portfolioRouter);
app.use('/api/holdings', holdingsRouter);
app.use('/api/rebalance', rebalanceRouter);
app.use('/api/model-funds', modelFundsRouter);
app.use('/api/client', clientRouter);

// connect DB and seed sample data if missing
mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('Connected to MongoDB');
    await require('./seed')();
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB connection error', err);
    process.exit(1);
  });
