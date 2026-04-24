import React from 'react';
import { useAuth } from '../../contexts/AuthContext';

const ProfileDropdown = ({ onClose, onOrdersClick, onPersonalDataClick, onHelpClick, onFavoritesClick }) => {
  const { user, logout } = useAuth();

  const handleItemClick = (item) => {
    if (item === 'Mis pedidos') {
      onOrdersClick();
    }
    if (item === 'Datos personales' && onPersonalDataClick) {
      onPersonalDataClick();
    }
    if (item === 'Ayuda' && onHelpClick) {
      onHelpClick();
    }
    if (item === 'Mis favoritos' && onFavoritesClick) {
      onFavoritesClick();
    }
    onClose();
  };

  return (
    <div style={{ position: 'absolute', top: '120%', right: 0, background: 'white', border: '1px solid #ddd', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', zIndex: 50, width: '220px', padding: '0.5rem 0', color: '#333' }}>
      <div style={{ padding: '0.5rem 1rem', borderBottom: '1px solid #eee', fontWeight: 'bold' }}>
        {user.name} {user.lastName || ''}
        <div style={{ fontSize: '0.8rem', color: '#888', fontWeight: 'normal' }}>Rol: {user.role}</div>
      </div>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {['Datos personales', 'Mis favoritos', 'Mis pedidos', 'Ayuda'].map(item => (
          <li key={item} onClick={() => handleItemClick(item)} style={{ padding: '0.75rem 1rem', cursor: 'pointer', borderBottom: '1px solid #f5f5f5' }} className="dropdown-item">{item}</li>
        ))}
        <li 
          style={{ padding: '0.75rem 1rem', cursor: 'pointer', color: '#e63946', fontWeight: 'bold' }} 
          onClick={logout}
        >
          Cerrar sesión
        </li>
      </ul>
    </div>
  );
};

export default ProfileDropdown;