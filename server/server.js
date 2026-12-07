const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

dotenv.config();

const articleRoutes = require('./routes/articleRoutes');
const userRoutes = require('./routes/userRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origine bloquee par CORS_ORIGINS'));
  }
}));
app.use(express.json());

// Sonde demandee par le TP9 pour Render.
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    uptimeSeconds: Math.floor(process.uptime())
  });
});

// Routes TP4 / TP8 / TP9
app.use('/api/auth', userRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/ai', aiRoutes);

async function startServer() {
  try {
    await connectDB(process.env.MONGODB_URI);
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Serveur MERN demarre sur le port ${PORT}`);
    });
  } catch (err) {
    console.error('Erreur de demarrage :', err.message);
    process.exit(1);
  }
}

startServer();
