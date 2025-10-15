const fetch = require('node-fetch');
const db = require('./database');

const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY || 'sandbox_c123abc'; 
const CACHE_DURATION = 60 * 60 * 1000; 
const ANNUAL_RETURN_RATE = 0.07; 

class MarketService {
  constructor() {
    this.cache = new Map();
  }

  async getStockPrice(symbol) {
    const cacheKey = `price_${symbol}`;
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.price;
    }

    try {
      const url = `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${FINNHUB_API_KEY}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Erreur API: ${response.status}`);
      const data = await response.json();
      const price = data.c; 
      if (!price) throw new Error('Prix non trouvé');

      this.cache.set(cacheKey, { price, timestamp: Date.now() });
      return price;
    } catch (err) {
      console.error('Erreur fetch prix:', err);
      return 100; 
    }
  }

  async simulateInvestment(userId, salary, allocation) { 
    let totalAllocation = Object.values(allocation).reduce((sum, perc) => sum + perc, 0);
    if (totalAllocation !== 100) throw new Error('Répartition doit être 100%');

    const monthlyInvestment = salary * 0.1; 
    const months = 120; 
    let projected = 0;

    const monthlyRate = ANNUAL_RETURN_RATE / 12;
    for (let i = 1; i <= months; i++) {
      projected = (projected + monthlyInvestment) * (1 + monthlyRate);
    }

    const allocJson = JSON.stringify(allocation);
    const result = await db.run(
      'INSERT INTO investments (user_id, salary, allocation, projected_amount) VALUES (?, ?, ?, ?)',
      [userId, salary, allocJson, projected]
    );


    await db.run('INSERT INTO history (investment_id, value) VALUES (?, ?)', [result.id, projected]);

    return { id: result.id, projected };
  }

  async getHistory(investmentId) {
    return await db.all('SELECT * FROM history WHERE investment_id = ? ORDER BY date DESC', [investmentId]);
  }

  async exportCSV(userId) {
    const investments = await db.all('SELECT * FROM investments WHERE user_id = ?', [userId]);
    let csv = 'ID,Salaire,Allocation,Projected,Date\n';
    investments.forEach(inv => {
      csv += `${inv.id},${inv.salary},${inv.allocation},${inv.projected_amount},${inv.created_at}\n`;
    });
    return csv;
  }

  async getUserHistory(userId) {
  return await db.all(`
    SELECT h.*, i.created_at as inv_date, i.salary, i.allocation
    FROM history h
    JOIN investments i ON h.investment_id = i.id
    WHERE i.user_id = ?
    ORDER BY h.date DESC
  `, [userId]);
}

}

module.exports = new MarketService();