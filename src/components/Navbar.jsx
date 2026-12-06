import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../redux/authSlice';
export default function Navbar() {
   const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const linkClass = ({ isActive }) => isActive ? 'nav-link active' : 'nav-link';

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };
  return (
    <header style={{ backgroundColor: '#1e3a8a', color: 'white', padding: '14px 20px' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Polytech Portal -- MERN S8</h1>
          <p style={{ fontSize: '0.8rem', color: '#93c5fd' }}>Authentification JWT avec Redux Toolkit</p>
        </div>
      <nav style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <NavLink to="/" end className={linkClass}>Accueil</NavLink>
          <NavLink to="/articles" className={linkClass}>Articles</NavLink>
          {user ? (
            <>
              <NavLink to="/nouveau" className={linkClass}>+ Publier</NavLink>
              <span style={{ fontSize: '0.85rem' }}>{user.name}</span>
              <button onClick={handleLogout} className="nav-link">Déconnexion</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Connexion</NavLink>
              <NavLink to="/register" className={linkClass}>Inscription</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
