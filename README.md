# MERN Seance 8 — Archive de Rattrapage (Pour Absents de la Seance 7)

> **Etudiants presents a la Seance 7 :** continuez directement sur **votre propre projet de la Seance 7**
> en executant `npm install @reduxjs/toolkit react-redux bcryptjs jsonwebtoken` et en suivant le guide
> `S8_Seance_Interactive.pdf` pas a pas.
>
> **Etudiants absents a la Seance 7 :** utilisez ce dossier starter qui reprend la base S7 prete a demarrer.

## Demarrage (Rattrapage Absents)
```bash
npm install
# Terminal 1 (API Express : port 5000)
npm run server
# Terminal 2 (Client React Vite : port 5173)
npm run dev
```
Compte de test : `etudiant@polytecsousse.tn` / `mern2026`.


# Guide de compréhension — TP8 MERN Séance 8

Ce projet est complété en conservant l'arborescence et le backend fournis dans le ZIP du professeur. Les modifications portent sur les TODO du frontend et sur les petites corrections nécessaires pour que le frontend parle le format réellement renvoyé par le backend inclus dans cette archive.

## 1. Redux : `src/redux/authSlice.js`

- `initialState` restaure `user` et `token` depuis `localStorage` au chargement.
- `loginSuccess` reçoit `{ user, token }`, met à jour l'état Redux et sauvegarde les deux valeurs dans le navigateur.
- `logout` remet `user` et `token` à `null` et efface les deux clés du stockage.
- Le mot de passe n'est jamais stocké dans Redux ou dans `localStorage`.

À retenir : Redux garde l'état partagé pendant l'utilisation de l'application. `localStorage` permet de retrouver la session après un rafraîchissement, mais il ne remplace pas la vérification du JWT côté serveur.

## 2. Store : `src/redux/store.js`

`configureStore` crée le store Redux et enregistre `authReducer` sous la clé `auth`. C'est pourquoi les composants lisent `state.auth.user` et `state.auth.token`.

## 3. Provider : `src/main.jsx`

`Provider` entoure l'application et lui transmet `store`. Sans lui, `useSelector` et `useDispatch` ne trouvent pas le store Redux.

## 4. Axios : `src/services/api.js`

L'instance Axios a comme base URL `http://localhost:5000/api`.

- Intercepteur de requête : lit le token dans Redux (ou dans localStorage en secours), puis ajoute `Authorization: Bearer <token>`.
- `return config` est indispensable : Axios doit recevoir la configuration pour envoyer la requête.
- Intercepteur de réponse : si une requête protégée renvoie 401, la session est effacée et l'utilisateur est renvoyé vers la connexion.
- Les erreurs 401 de `/auth/login` et `/auth/register` ne déclenchent pas la déconnexion automatique : un mauvais mot de passe doit simplement afficher l'erreur du formulaire.

## 5. Connexion : `src/pages/Login.jsx`

Le formulaire appelle `POST /auth/login` avec `{ email, password }`. Le backend vérifie le mot de passe avec bcrypt et renvoie `{ token, user }`. `dispatch(loginSuccess(...))` transmet cette réponse au reducer. Ensuite, `navigate('/articles')` redirige vers le catalogue.

Différence importante :
- `loginSuccess(...)` crée une action.
- `dispatch(loginSuccess(...))` envoie réellement l'action au store.

## 6. Route protégée : `src/components/ProtectedRoute.jsx` et `src/App.jsx`

`ProtectedRoute` lit `state.auth.user`. Si aucun utilisateur n'est connecté, `<Navigate>` redirige vers `/login`. Sinon, `children` affiche la page demandée.

Dans `App.jsx`, seule la route `/nouveau` est enveloppée dans `ProtectedRoute`, comme demandé par le TODO du starter.

Attention : cette protection concerne l'interface. La vraie sécurité des opérations est assurée par le middleware `protect` du backend, qui vérifie la signature et l'expiration du JWT.

## 7. Navbar : `src/components/Navbar.jsx`

La Navbar lit l'utilisateur avec `useSelector`. Si `user` existe, elle affiche son nom, le lien de publication et Déconnexion. Sinon, elle affiche Connexion et Inscription. Le clic sur Déconnexion exécute `dispatch(logout())`, puis redirige vers `/login`.

Correction nécessaire : `useNavigate` était utilisé dans le starter sans être importé. Il est maintenant importé depuis `react-router-dom`.

## 8. Défi du bouton Supprimer : `src/pages/ArticleDetail.jsx`

`useSelector` récupère l'utilisateur connecté. Le bouton Supprimer est affiché seulement si `user` existe. La suppression envoie `DELETE /articles/:id`; Axios ajoute automatiquement le Bearer token.

Le backend décide si l'utilisateur a le droit de supprimer l'article (auteur ou administrateur). Cacher le bouton n'est pas une mesure de sécurité suffisante à lui seul.

## 9. Compatibilité avec le backend présent dans cette archive

Le backend inclus dans le ZIP utilise les propriétés `title`, `category`, `content`, `_id`, et renvoie la liste sous la forme `{ total, articles }`. Le frontend de départ utilisait des noms différents (`titre`, `categorie`, `contenu`, `id`, `auteur`) et traitait la réponse comme un tableau direct.

Les adaptations faites dans `ArticleCreate.jsx`, `ArticleList.jsx` et `ArticleDetail.jsx` alignent donc le frontend sur le backend déjà présent. Aucun contrôleur, modèle, middleware ou route du backend n'a été remplacé.

## 10. Configuration et lancement

1. Copier `.env.example` vers `.env`.
2. Renseigner `MONGODB_URI` et une vraie valeur secrète pour `JWT_SECRET`.
3. Dans le dossier du projet : `npm install`.
4. Terminal 1 : `npm run server`.
5. Terminal 2 : `npm run dev`.
6. Créer un compte avec Inscription, puis se connecter.

Le compte de démonstration mentionné dans le README du professeur (`etudiant@polytecsousse.tn` / `mern2026`) n'est pas automatiquement créé par le backend MongoDB de cette archive. Si ce compte n'existe pas dans ta base, crée ton propre compte via Inscription.

## Questions orales à savoir expliquer

- Pourquoi `Provider` ? Pour rendre le store accessible aux composants.
- Pourquoi `useSelector` ? Pour lire une partie de l'état Redux.
- Pourquoi `useDispatch` ? Pour envoyer une action au store.
- Pourquoi `localStorage` ? Pour restaurer la session après F5.
- Pourquoi `Bearer` ? C'est le schéma utilisé dans l'en-tête Authorization pour transmettre le token.
- Pourquoi `jwt.verify` côté serveur ? Pour vérifier la signature et l'expiration du token.
- Pourquoi `ProtectedRoute` ne suffit pas ? Parce qu'un utilisateur peut appeler directement l'API sans passer par l'interface.
- Pourquoi bcrypt ? Pour comparer le mot de passe saisi au hash enregistré, sans stocker le mot de passe en clair.
