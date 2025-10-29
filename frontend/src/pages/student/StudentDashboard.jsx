import React, { useState } from 'react';
import { useAuth } from '../../contexts/UserContext';
import { useNavigation } from '../../contexts/NavigationContext';
import StudentProfile from '../../components/student/StudentProfile';
import Library from '../../components/common/Library';
import './StudentDashboard.css'; // Import the new CSS file

export default function StudentDashboard() {
  const { user, logout } = useAuth();
  const { updateBreadcrumbs } = useNavigation();
  const [activeMenu, setActiveMenu] = useState('dashboard');

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'profile', label: 'Mon Profil', highlighted: true, color: 'profile' },
    { id: 'grades', label: 'Mes Notes', highlighted: true, color: 'grades' },
    { id: 'schedule', label: 'Emploi du Temps' },
    { id: 'library', label: 'Bibliothèque', highlighted: true, color: 'library' },
  ];

  return (
    <div className="app">
      <Sidebar
        menuItems={menuItems}
        activeMenu={activeMenu}
        setActiveMenu={setActiveMenu}
        user={user}
        logout={logout}
        updateBreadcrumbs={updateBreadcrumbs}
      />
      <MainContent activeMenu={activeMenu} />
    </div>
  );
}

// Composant Sidebar
function Sidebar({ menuItems, activeMenu, setActiveMenu, user, logout, updateBreadcrumbs }) {
  return (
    <div className="sidebar">
      <div className="user-info">
        <h2>Bonjour {user?.firstName}</h2>
        <p>Rôle Étudiant</p>
      </div>

      <ul className="menu">
        {menuItems.map(item => (
          <li
            key={item.id}
            className={`menu-item ${activeMenu === item.id ? 'active' : ''} ${item.color || ''}`}
            onClick={() => {
              setActiveMenu(item.id);
              if (item.id === 'grades') {
                window.location.href = '/grades';
              } else if (item.id === 'schedule') {
                window.location.href = '/schedule';
              } else {
                updateBreadcrumbs([{ label: 'Accueil', path: '/' }, { label: item.label, path: `/${item.id}` }]);
              }
            }}
          >
            <input
              type="checkbox"
              checked={activeMenu === item.id}
              readOnly
            />
            <label className={item.highlighted ? 'highlighted' : ''}>
              {item.label}
            </label>
          </li>
        ))}
        <li className="menu-item logout">
          <input type="checkbox" id="logout" />
          <label htmlFor="logout" onClick={logout}>Déconnexion</label>
        </li>
      </ul>
    </div>
  );
}

// Composant MainContent
function MainContent({ activeMenu }) {
  const getContentTitle = () => {
    switch(activeMenu) {
      case 'profile': return 'Mon Profil';
      case 'grades': return 'Mes Notes';
      case 'schedule': return 'Emploi du Temps';
      case 'library': return 'Bibliothèque';
      case 'dashboard': return 'Tableau de Bord';
      default: return 'Dashboard';
    }
  };

  return (
    <div className="main-content">
      <div className="header">
        <h1>Tableau de Bord Étudiant</h1>
        <div className="date">24 Octobre 2025</div>
      </div>

      <div className="stats">
        <div className="stat-card">
          <h3>Livres empruntés</h3>
          <div className="value">0</div>
        </div>
        <div className="stat-card">
          <h3>Réservations</h3>
          <div className="value">0</div>
        </div>
        <div className="stat-card">
          <h3>Moyenne générale</h3>
          <div className="value">--</div>
        </div>
      </div>

      <div className="content-area">
        <h2>{getContentTitle()}</h2>
        <p>Interface de {getContentTitle().toLowerCase()} avec fonctionnalités d'accès et de consultation.</p>
        {/* Contenu spécifique selon le menu sélectionné */}
        {activeMenu === 'profile' && <StudentProfile />}
        {activeMenu === 'library' && <Library />}
      </div>
    </div>
  );
}
