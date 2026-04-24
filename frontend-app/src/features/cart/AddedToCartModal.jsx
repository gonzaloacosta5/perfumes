import React from 'react';
import './CartLuxury.css';

const AddedToCartModal = ({ isOpen, onClose, onGoToCart, item }) => {
  if (!isOpen || !item) return null;

  return (
    <div className="luxury-modal-overlay" onClick={onClose}>
      <div className="luxury-modal-content" onClick={e => e.stopPropagation()}>
        <button className="luxury-close-btn" onClick={onClose}>✕</button>
        
        <div className="luxury-modal-header">
          <h2 style={{ color: '#fff', borderBottom: 'none', textAlign: 'center', marginBottom: '0.5rem' }}>
            Agregado a tu colección
          </h2>
        </div>

        <div className="added-item-preview">
          <img src={item.imageUrl} alt={item.name} className="added-item-img" />
          <div className="added-item-info">
            <h4>{item.name}</h4>
            <p>{item.brand}</p>
            <span className="price">${item.price?.toFixed(2)}</span>
          </div>
        </div>

        <div className="luxury-actions">
          <button className="btn-luxury-outline" onClick={onClose}>Seguir explorando</button>
          <button className="btn-luxury-solid" onClick={onGoToCart}>Ver Carrito</button>
        </div>
      </div>
    </div>
  );
};

export default AddedToCartModal;