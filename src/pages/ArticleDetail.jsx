import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';

export default function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const [article, setArticle] = useState(null);

  useEffect(() => {
    api.get(`/articles/${id}`)
      .then((res) => setArticle(res.data))
      .catch(() => {});
  }, [id]);

  const handleDelete = async () => {
    try {
      await api.delete(`/articles/${id}`);
      navigate('/articles');
    } catch (err) {
      window.alert(err.response?.data?.message || 'Suppression impossible.');
    }
  };

  if (!article) return <p style={{ padding: '30px' }}>Chargement...</p>;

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
      <p style={{ color: '#64748b', marginBottom: '20px' }}>Par <strong>{article.author?.name || 'Inconnu'}</strong></p>
      <p style={{ lineHeight: 1.7 }}>{article.content}</p>
      <div style={{ marginTop: '24px' }}><Link to="/articles">&larr; Retour au catalogue</Link></div>
    </article>
  );
}
