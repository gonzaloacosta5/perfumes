import React from 'react';

const MyFavorites = ({ isOpen, onClose, favoritePerfumes, onPerfumeClick }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content large" onClick={e => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>✕</button>
        <div className="modal-header" style={{ marginBottom: '1.5rem' }}>
          <h2>Mi Colección de Favoritos</h2>
        </div>
        
        <div className="modal-body">
          {favoritePerfumes.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-text">Aún no has guardado ninguna joya en tus favoritos.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem' }}>
              {favoritePerfumes.map(perfume => (
                <div 
                  key={perfume.id} 
                  style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '12px', overflow: 'hidden', cursor: 'pointer', border: '1px solid rgba(212,175,55,0.2)' }}
                  onClick={() => {
                    onPerfumeClick(perfume);
                    onClose();
                  }}
                >
                  <img src={perfume.imageUrl} alt={perfume.name} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
                  <div style={{ padding: '1rem' }}>
                    <h4 style={{ margin: '0 0 0.25rem 0', color: '#fff', fontSize: '1.1rem' }}>{perfume.name}</h4>
                    <span style={{ color: '#d4af37', fontSize: '0.9rem' }}>{perfume.brand}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyFavorites;