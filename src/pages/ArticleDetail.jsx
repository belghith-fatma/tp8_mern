import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';

export default function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const [article, setArticle] = useState(null);
  const [synthese, setSynthese] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    api.get(`/articles/${id}`)
      .then((res) => setArticle(res.data))
      .catch(() => setErreur('Impossible de charger cet article.'));
  }, [id]);

  // Demande un résumé JSON et l'affiche sans découper une chaîne manuellement.
  const handleResumer = async () => {
    try {
      setErreur('');
      setLoadingAI(true);
      const res = await api.post('/ai/summarize', {
        titre: article.title,
        contenu: article.content
      });
      setSynthese(res.data);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur lors du resume Gemini.');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/articles/${id}`);
      navigate('/articles');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Suppression impossible.');
    }
  };

  if (!article) return <p style={{ padding: '30px' }}>{erreur || 'Chargement...'}</p>;

  return (
    <article style={{ background: 'white', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="badge">{article.category}</span>
        {user && (
          <button onClick={handleDelete} style={{ background: '#fee2e2', color: '#b91c1c', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
            Supprimer (JWT)
          </button>
        )}
      </div>
      <h1 style={{ fontSize: '1.8rem', margin: '12px 0 8px' }}>{article.title}</h1>
      <p style={{ color: '#64748b', marginBottom: '20px' }}>Par <strong>{article.author?.name || 'Auteur'}</strong></p>

      <section style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '16px', borderRadius: '10px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <h3 style={{ fontWeight: 'bold' }}>Synthese Express par Gemini</h3>
          <button type="button" onClick={handleResumer} disabled={loadingAI}
            style={{ background: '#059669', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '7px', cursor: loadingAI ? 'wait' : 'pointer' }}>
            {loadingAI ? 'Analyse en cours...' : 'Resumer en 3 points cles'}
          </button>
        </div>
        {synthese && (
          <div style={{ marginTop: '12px' }}>
            <p>Temps de lecture estime : {synthese.tempsLecture} min</p>
            <ul>{synthese.points.map((pt, i) => <li key={i}>{pt}</li>)}</ul>
          </div>
        )}
      </section>

      {erreur && <p style={{ color: '#b91c1c', marginBottom: '12px' }}>{erreur}</p>}
      <p style={{ lineHeight: 1.7, whiteSpace: 'pre-line' }}>{article.content}</p>
      <div style={{ marginTop: '24px' }}><Link to="/articles">&larr; Retour au catalogue</Link></div>
    </article>
  );
}
