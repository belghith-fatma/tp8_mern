const express = require('express');
const { protect } = require('../middlewares/authMiddleware');
const { genererBrouillon, resumerArticle } = require('../services/geminiService');

const router = express.Router();

// POST /api/ai/draft : route protégée par le middleware JWT.
router.post('/draft', protect, async (req, res) => {
  const { titre } = req.body;
  if (typeof titre !== 'string' || titre.trim().length < 3) {
    return res.status(400).json({ message: 'Titre requis (3 caracteres min).' });
  }
  try {
    const brouillon = await genererBrouillon(titre.trim());
    return res.status(200).json({ brouillon });
  } catch (err) {
    console.error('Erreur Gemini draft :', err.message);
    return res.status(502).json({ message: 'Erreur lors de la generation Gemini.' });
  }
});

// POST /api/ai/summarize : résumé JSON en 3 points.
router.post('/summarize', async (req, res) => {
  const { titre, contenu } = req.body;
  if (typeof contenu !== 'string' || contenu.trim().length < 30) {
    return res.status(400).json({ message: 'Contenu trop court pour un resume.' });
  }
  try {
    const synthese = await resumerArticle(titre || 'Article MERN', contenu.trim());
    return res.status(200).json(synthese);
  } catch (err) {
    console.error('Erreur Gemini summarize :', err.message);
    return res.status(502).json({ message: 'Erreur lors de la synthese Gemini.' });
  }
});

module.exports = router;
