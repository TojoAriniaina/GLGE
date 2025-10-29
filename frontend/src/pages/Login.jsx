import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/UserContext';
import '../App.css';

const LoginPage = () => {
  const [activeForm, setActiveForm] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const showLoginForm = (userType) => {
    setActiveForm(userType);
    setError('');
  };

  const hideLoginForm = () => {
    setActiveForm(null);
    setError('');
  };

  const handleLogin = async (userType, email, password) => {
    // Validation basique
    if (!email || !password) {
      setError('Veuillez remplir tous les champs');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await login(userType, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="header">
        <h1>Plateforme AI&DEV Academy</h1>
        {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
      </div>

      <div className="login-options">
        {/* Carte Étudiant */}
        <LoginCard
          userType="student"
          title="Étudiant"
          activeForm={activeForm}
          onShowForm={showLoginForm}
          onHideForm={hideLoginForm}
          onLogin={handleLogin}
          loading={loading}
        />

        {/* Carte Enseignant */}
        <LoginCard
          userType="teacher"
          title="Enseignant"
          activeForm={activeForm}
          onShowForm={showLoginForm}
          onHideForm={hideLoginForm}
          onLogin={handleLogin}
          loading={loading}
        />

        {/* Carte Administrateur */}
        <LoginCard
          userType="admin"
          title="Administrateur"
          activeForm={activeForm}
          onShowForm={showLoginForm}
          onHideForm={hideLoginForm}
          onLogin={handleLogin}
          loading={loading}
        />
      </div>

      <div className="subtitle">
        <p>Connectez-vous selon votre profil</p>
      </div>
    </div>
  );
};

const LoginCard = ({ userType, title, icon, activeForm, onShowForm, onHideForm, onLogin, loading }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(userType, email, password);
    setEmail('');
    setPassword('');
  };

  const isActive = activeForm === userType;

  return (
    <div className={`login-card ${userType}`}>
      <div className="icon">{icon}</div>
      <h2>{title}</h2>
      
      {!isActive ? (
        <button 
          className="login-btn" 
          onClick={() => onShowForm(userType)}
        >
          Connexion {title}
        </button>
      ) : (
        <form className="login-form active" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor={`${userType}-email`}>Email :</label>
            <input
              type="email"
              id={`${userType}-email`}
              placeholder={`votre.email@${userType}.com`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor={`${userType}-password`}>Mot de passe :</label>
            <input
              type="password"
              id={`${userType}-password`}
              placeholder="Votre mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
          <button 
            type="button" 
            className="back-btn" 
            onClick={onHideForm}
          >
            Retour
          </button>
        </form>
      )}
    </div>
  );
};

export default LoginPage;
