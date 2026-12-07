const express = require('express');
const router = express.Router();
const {
  getAllArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
  getMyArticles
} = require('../controllers/articleController');
const { protect } = require('../middlewares/authMiddleware');

// Lecture publique
router.get('/', getAllArticles);
router.get('/mine', protect, getMyArticles);
router.get('/:id', getArticleById);

// Ecriture protégée par JWT
router.post('/', protect, createArticle);
router.put('/:id', protect, updateArticle);
router.delete('/:id', protect, deleteArticle);

module.exports = router;
