require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./database'); 
const authService = require('./auth');
const marketService = require('./marketService');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:3000' })); 
app.use(express.json());

// middleware auth
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Non autorisé' });
  try {
    req.user = authService.verifyToken(token);
    next();
  } catch (err) {
    res.status(401).json({ error: 'Token invalide' });
  }
};

// routes auth
app.post('/api/register', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await authService.register(email, password);
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const data = await authService.login(email, password);
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/investment', authMiddleware, async (req, res) => {
  try {
    const { salary, allocation } = req.body;
    const data = await marketService.simulateInvestment(req.user.id, salary, allocation);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/stock/:symbol', authMiddleware, async (req, res) => {
  try {
    const price = await marketService.getStockPrice(req.params.symbol);
    res.json({ price });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/history/:investmentId', authMiddleware, async (req, res) => {
  try {
    const history = await marketService.getHistory(req.params.investmentId);
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/export', authMiddleware, async (req, res) => {
  try {
    const csv = await marketService.exportCSV(req.user.id);
    res.header('Content-Type', 'text/csv');
    res.attachment('investments.csv');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/user/history', authMiddleware, async (req, res) => {
  try {
    const history = await marketService.getUserHistory(req.user.id);
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Erreur serveur' });
});

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});