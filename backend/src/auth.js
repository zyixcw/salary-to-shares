const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('./database');

const JWT_SECRET = process.env.JWT_SECRET || 'secret_key_change_in_production';
const SALT_ROUNDS = 12;

class AuthService {
  async register(email, password) {
    if (!email || !password) throw new Error('Email et mot de passe requis');
    if (!/\S+@\S+\.\S+/.test(email)) throw new Error('Email invalide');

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const existingUser = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUser) throw new Error('Email déjà utilisé');

    const result = await db.run('INSERT INTO users (email, password) VALUES (?, ?)', [email, hashedPassword]);
    return { id: result.id, email };
  }

  async login(email, password) {
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) throw new Error('Utilisateur non trouvé');

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new Error('Mot de passe incorrect');

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '1d' });
    return { token, user: { id: user.id, email: user.email } };
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (err) {
      throw new Error('Token invalide');
    }
  }
}

module.exports = new AuthService();