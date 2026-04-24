import React, { useState } from 'react';
import { ShoppingCart, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import AuthModal from '../../features/auth/AuthModal';
import ProfileDropdown from '../../features/auth/ProfileDropdown';

const Navbar = ({ cartCount, onAddPerfumeClick, onCartClick, onOrdersClick, onPersonalDataClick, onHelpClick, onFavoritesClick }) => {
  const { user } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const handleAvatarClick = () => {
    if (user) {
      setShowDropdown(!showDropdown);
    } else {
      setShowAuthModal(true);
    }
  };

  return (
    <header className="luxury-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div className="header-titles">
        <h1>CATÁLOGO DE PERFUMES DE LUJO</h1>
        <p>Aromas únicos, Reseñas auténticas y Encuentra tu Firma Olfativa.</p>
      </div>
      
      <div className="header-actions" style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
        {user?.role === 'EMPLOYEE' && (
          <div className="upload-section">
            <div className="upload-box" style={{ margin: 0 }}>
              <h3 style={{ margin: '0 0 0.5rem 0' }}>Sube Tu Propio Perfume</h3>
              <button className="upload-btn" onClick={onAddPerfumeClick} style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', border: '1px solid #d4af37', background: 'transparent', color: '#d4af37', borderRadius: '4px' }}>
                <span className="icon">⇧</span> Cargar
              </button>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <div onClick={handleAvatarClick} style={{ cursor: 'pointer', padding: '8px', borderRadius: '50%', background: '#f5f5f5', display: 'flex' }}>
              <User size={28} color="#666" />
            </div>
            {showDropdown && user && (
              <ProfileDropdown 
                onOrdersClick={onOrdersClick} 
                onPersonalDataClick={onPersonalDataClick}
                onHelpClick={onHelpClick}
                onFavoritesClick={onFavoritesClick}
                onClose={() => setShowDropdown(false)} 
              />
            )}
          </div>


          <div className="cart-container" onClick={onCartClick} style={{ position: 'relative', cursor: 'pointer' }}>
            <ShoppingCart size={28} />
            {cartCount > 0 && (
              <span style={{ position: 'absolute', top: '-8px', right: '-8px', background: '#e63946', color: 'white', borderRadius: '50%', padding: '2px 6px', fontSize: '12px', fontWeight: 'bold' }}>
                {cartCount}
              </span>
            )}
          </div>
        </div>
      </div>

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
    </header>
  );
};

export default Navbar;