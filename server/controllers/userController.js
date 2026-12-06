
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/userModel');
const Article = require('../models/articleModel');
const { estNonVide, estEmailValide } = require('../utils/validators');
const articleController = require('./articleController');

const handleError = (err, res) => {
  if (err.name === 'CastError') {
    return res.status(400).json({
      message: 'Identifiant de ressource invalide (format ObjectId attendu)'
    });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: err.message
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      message: 'Cet email est déjà utilisé'
    });
  }

  console.error(err);

  return res.status(500).json({
    message: 'Erreur interne du serveur'
  });
};


const generateToken = (id, role) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET non configuré dans le fichier .env');
  }

  return jwt.sign(
    { id: id.toString(), role },
    process.env.JWT_SECRET,
    { expiresIn: '2h' } 
  );
};

const createUser = async (req, res) => {
  try {
    const { name, email, age, role, bio, phone } = req.body;

    if (!estNonVide(name)) {
      return res.status(400).json({
        message: 'Le nom est obligatoire et ne doit pas être vide'
      });
    }

    if (!estEmailValide(email)) {
      return res.status(400).json({
        message: "L'email est invalide"
      });
    }

    const exists = await User.findOne({ email });

    if (exists) {
      return res.status(409).json({
        message: 'Cet email est déjà utilisé'
      });
    }

    const user = await User.create({
      name,
      email,
      age,
      role: 'user',
      bio,
      phone
    });

    return res.status(201).json({
      message: 'Utilisateur créé avec succès',
      user
    });
  } catch (err) {
    return handleError(err, res);
  }
};


const registerUser = async (req, res) => {
  try {
    const { name, email, password, age, bio, phone } = req.body;
 if (
      !estNonVide(name) ||
      !estEmailValide(email) ||
      !estNonVide(password)) {
      return res.status(400).json({
        message: 'Nom, email valide et mot de passe requis'
      });}
if (password.length < 8) {
      return res.status(400).json({
        message: 'Le mot de passe doit contenir au moins 8 caractères'
      }); }
const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(409).json({
        message: 'Cet email est déjà utilisé'});}
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      age,
      role: 'user',
      bio,
      phone});
const userPublic = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };
    return res.status(201).json({
      token: generateToken(user._id, user.role),
      user: userPublic
    });
  } catch (err) {
    return handleError(err, res);
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!estEmailValide(email) || !estNonVide(password)) {
      return res.status(400).json({
        message: 'Email et mot de passe requis'
      });
    }

    const user = await User.findOne({ email });

    if (
      !user ||
      !user.password ||
      !(await bcrypt.compare(password, user.password))
    ) {
      return res.status(401).json({
        message: 'Identifiants invalides'
      });
    }

    const userPublic = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    };
    return res.status(200).json({
      token: generateToken(user._id, user.role),
      user: userPublic
    });
  } catch (err) {
    return handleError(err, res);
  }
};

const getUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId).select('-password');

    if (!user) {
      return res.status(404).json({
        message: 'Utilisateur non trouvé'
      });
    }

    return res.status(200).json(user);
  } catch (err) {
    return handleError(err, res);
  }
};
const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({
        message: "Rôle invalide : 'user' ou 'admin' attendu"
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    return res.status(200).json(user);
  } catch (err) {
    return handleError(err, res);
  }
};
const updatePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!estNonVide(oldPassword) || !estNonVide(newPassword)) {
      return res.status(400).json({
        message: 'Ancien et nouveau mot de passe requis'
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: 'Le nouveau mot de passe doit contenir au moins 8 caractères'
      });
    }

    // On recharge l'utilisateur avec son mot de passe haché
    const user = await User.findById(req.user._id);

    // 3- Vérification de l'ancien mot de passe
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: 'Ancien mot de passe incorrect'
      });
    }

    // 4- Nouveau sel, hachage et sauvegarde
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    return res.status(200).json({
      message: 'Mot de passe mis à jour avec succès'
    });
  } catch (err) {
    return handleError(err, res);
  }
};
const getAllUsers = async (req, res) => {
  try {
    const { role } = req.query;
    const filtre = role ? { role } : {};

    const users = await User.find(filtre).select('-password');

    return res.status(200).json({
      total: users.length,
      users
    });
  } catch (err) {
    return handleError(err, res);
  }
};

const getAllUsersAdmin = async (req, res) => {
  try {
    const users = await User.find().select('-password');

    return res.status(200).json({
      total: users.length,
      users
    });
  } catch (err) {
    return handleError(err, res);
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        message: 'Utilisateur non trouvé'
      });
    }

    return res.status(200).json(user);
  } catch (err) {
    return handleError(err, res);
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: 'Utilisateur non trouvé'
      });
    }

    // Vérifier si l'utilisateur possède des articles.
    const hasArticles = await Article.findOne({
      author: id
    });

    if (hasArticles) {
      return res.status(400).json({
        message: 'Impossible de supprimer un utilisateur ayant des articles publiés'
      });
    }

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      message: 'Utilisateur supprimé avec succès',
      id
    });
  } catch (err) {
    return handleError(err, res);
  }
};

const getArticlesByEmail = async (req, res) => {
  try {
    const { email } = req.query;

    if (!estEmailValide(email)) {
      return res.status(400).json({
        message: 'Veuillez fournir un email valide : ?email=...'
      });
    }

    const user = await User.findOne({ email }).select('-password');

    if (!user) {
      return res.status(404).json({
        message: `Aucun utilisateur avec l'email ${email}`
      });
    }

    const articles = await articleController.getArticlesByAuthor(user.name);

    return res.status(200).json({
      user,
      total: articles.length,
      articles
    });
  } catch (err) {
    return handleError(err, res);
  }
};

module.exports = {
  createUser,
  registerUser,
  loginUser,
  getUserProfile,
  getAllUsers,
  getAllUsersAdmin,
  getUserById,
  deleteUser,
  getArticlesByEmail,
  updatePassword,
  updateUserRole
};
