const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'polytech_mern_2026_secret_key';

function protect(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Acces refuse : jeton JWT manquant.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    // Les contrôleurs TP4 utilisent req.user._id, tandis que le JWT contient id.
    req.user._id = req.user.id;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Jeton JWT invalide ou expire.' });
  }
}

function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Acces reserve aux administrateurs.' });
  }
  next();
}

module.exports = { JWT_SECRET, protect, adminOnly };
