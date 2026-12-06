
const Article = require('../models/articleModel');
const mongoose = require('mongoose');

// GET /api/articles
// Récupérer tous les articles avec filtre optionnel par auteur
const getAllArticles = async (req, res) => {
  try {
    const { author } = req.query;
    const filtre = {};

    if (author) {
      if (!mongoose.Types.ObjectId.isValid(author)) {
        return res.status(400).json({
          message: 'Identifiant auteur invalide'
        });
      }

      filtre.author = author;
    }

    const articles = await Article.find(filtre)
      .populate('author', 'name email role')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      total: articles.length,
      articles
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message
    });
  }
};
const getMyArticles = async (req, res) => {
  try {
    const articles = await Article.find({ author: req.user._id })
      .populate('author', 'name email');

    return res.status(200).json({
      total: articles.length,
      articles
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};
// GET /api/articles/:id
// Récupérer un article par son identifiant
const getArticleById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Identifiant article invalide'
      });
    }

    const article = await Article.findById(id)
      .populate('author', 'name email role');

    if (!article) {
      return res.status(404).json({
        message: 'Article non trouvé'
      });
    }

    return res.status(200).json(article);
  } catch (err) {
    return res.status(500).json({
      message: err.message
    });
  }
};

// POST /api/articles
// Créer un article : authentification JWT obligatoire
const createArticle = async (req, res) => {
  try {
    const { title, content, category } = req.body;

    if (
      typeof title !== 'string' ||
      typeof content !== 'string' ||
      !title.trim() ||
      !content.trim()
    ) {
      return res.status(400).json({
        message: 'Titre et contenu obligatoires'
      });
    }

    // L'auteur est extrait du token JWT vérifié
    const newArticle = await Article.create({
      title: title.trim(),
      category: category || 'Cybersecurite',
      content: content.trim(),
      author: req.user._id
    });

    const populated = await newArticle.populate(
      'author',
      'name email role'
    );

    return res.status(201).json(populated);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        message: err.message
      });
    }

    return res.status(500).json({
      message: err.message
    });
  }
};

// PUT /api/articles/:id
// Modifier un article : auteur ou administrateur uniquement
const updateArticle = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Identifiant invalide'
      });
    }

    const article = await Article.findById(id);

    if (!article) {
      return res.status(404).json({
        message: 'Article non trouvé'
      });
    }

    // Vérification des droits de propriété
    const isAuthor =
      article.author.toString() === req.user._id.toString();

    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({
        message:
          "Action interdite : vous n'êtes pas l'auteur de cet article"
      });
    }

    // Mise à jour des champs autorisés
    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({
          message: 'Le titre ne peut pas être vide'
        });
      }

      article.title = title.trim();
    }

    if (content !== undefined) {
      if (typeof content !== 'string' || !content.trim()) {
        return res.status(400).json({
          message: 'Le contenu ne peut pas être vide'
        });
      }

      article.content = content.trim();
    }

    await article.save();

    const populated = await article.populate(
      'author',
      'name email role'
    );

    return res.status(200).json(populated);
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({
        message: 'Identifiant invalide'
      });
    }

    if (err.name === 'ValidationError') {
      return res.status(400).json({
        message: err.message
      });
    }

    return res.status(500).json({
      message: err.message
    });
  }
};

// DELETE /api/articles/:id
// Supprimer un article : auteur ou administrateur uniquement
const deleteArticle = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Identifiant invalide'
      });
    }

    const article = await Article.findById(id);

    if (!article) {
      return res.status(404).json({
        message: 'Article non trouvé'
      });
    }

    // Vérification des droits de propriété
    const isAuthor =
      article.author.toString() === req.user._id.toString();

    const isAdmin = req.user.role === 'admin';

    if (!isAuthor && !isAdmin) {
      return res.status(403).json({
        message:
          "Action interdite : vous n'êtes pas l'auteur de cet article"
      });
    }

    await Article.findByIdAndDelete(id);

    return res.status(200).json({
      message: 'Article supprimé avec succès',
      id: id
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({
        message: 'Identifiant invalide'
      });
    }

    return res.status(500).json({
      message: err.message
    });
  }
};

// Récupérer les articles d'un auteur
const getArticlesByAuthor = async (authorId) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(authorId)) {
      return [];
    }

    return await Article.find({ author: authorId })
      .populate('author', 'name email role')
      .sort({ createdAt: -1 });
  } catch (err) {
    throw err;
  }
};

// Exporter les fonctions
module.exports = {
  getAllArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
  getMyArticles,
  getArticlesByAuthor
};
