import React, { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import './Dashboard.css';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../contexts/AuthContext';
import CartModal from '../features/cart/CartModal';
import AddedToCartModal from '../features/cart/AddedToCartModal';
import MyOrders from '../features/orders/MyOrders';
import PersonalDataModal from '../features/auth/PersonalDataModal';
import HelpContactModal from '../features/auth/HelpContactModal';
import MyFavorites from '../components/layout/MyFavorites';
import AddPerfumeModal from '../components/AddPerfumeModal';
import diorImg from '../images/diorsauvage.webp';
import bleuImg from '../images/bleu.webp';
import bossImg from '../images/boss.webp';

// Componente para manejar imágenes fallidas o nulas
const PerfumeImage = ({ src, alt, brand }) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className="perfume-image-fallback" style={{
        background: 'linear-gradient(135deg, #1a1a1a 0%, #333 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        width: '100%',
        minHeight: '200px',
        color: '#ffffff',
        fontSize: '3rem'
      }}>
        <span className="fallback-letter">{brand ? brand.charAt(0).toUpperCase() : 'P'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className="perfume-img"
      onError={() => setHasError(true)}
    />
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const [perfumes, setPerfumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [favoriteIds, setFavoriteIds] = useState([]);
  const [selectedPerfume, setSelectedPerfume] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [errorReviews, setErrorReviews] = useState(null);
  
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newReview, setNewReview] = useState({ author: '', comment: '', rating: 5 });
  
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isPersonalDataOpen, setIsPersonalDataOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  
  const [lastAddedItem, setLastAddedItem] = useState(null);
  const [isAddedModalOpen, setIsAddedModalOpen] = useState(false);
  const [isAddPerfumeModalOpen, setIsAddPerfumeModalOpen] = useState(false);

  useEffect(() => {
    const fetchPerfumes = async () => {
      try {
        const response = await fetch('http://localhost:8081/api/v1/perfumes');
        if (!response.ok) throw new Error('Error al cargar el catálogo de perfumes');
        const data = await response.json();
        
        const mappedPerfumes = data.map(perfume => {
          const name = perfume.name?.toLowerCase() || '';
          if (name.includes('sauvage')) return { ...perfume, imageUrl: diorImg };
          if (name.includes('bleu')) return { ...perfume, imageUrl: bleuImg };
          if (name.includes('boss') || name.includes('bottled')) return { ...perfume, imageUrl: bossImg };
          return perfume;
        });
        
        setPerfumes(mappedPerfumes);
      } catch (err) {
        setError(err.message);
      } finally { setLoading(false); }
    };
    fetchPerfumes();
  }, []);

  useEffect(() => {
    const fetchFavorites = async () => {
      if (user) {
        try {
          const response = await fetch(`http://localhost:8083/api/v1/favorites/user/${user.id}`);
          if (response.ok) {
            const data = await response.json();
            setFavoriteIds(data.map(fav => fav.perfumeId));
          }
        } catch (err) { console.error('Error cargando favoritos', err); }
      } else {
        setFavoriteIds([]);
      }
    };
    fetchFavorites();
  }, [user]);

  const toggleFavorite = async (perfumeId) => {
    if (!user) return alert("Inicia sesión para guardar favoritos.");
    const isFav = favoriteIds.includes(perfumeId);
    
    try {
      if (isFav) {
        await fetch(`http://localhost:8083/api/v1/favorites/user/${user.id}/perfume/${perfumeId}`, { method: 'DELETE' });
        setFavoriteIds(favoriteIds.filter(id => id !== perfumeId));
      } else {
        await fetch(`http://localhost:8083/api/v1/favorites`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: user.id, perfumeId: perfumeId })
        });
        setFavoriteIds([...favoriteIds, perfumeId]);
      }
    } catch (err) { console.error('Error al actualizar favoritos', err); }
  };

  const handleViewReviews = async (perfume) => {
    setSelectedPerfume(perfume);
    setLoadingReviews(true);
    setErrorReviews(null);
    setReviews([]);
    setShowReviewForm(false);

    console.log('Datos del Perfume seleccionado:', perfume);

    try {
      const isBleuDeChanel = perfume.name && perfume.name.toLowerCase().includes('bleu');
      const reviewId = isBleuDeChanel ? 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' : perfume.id;

      const response = await fetch(`http://localhost:8082/api/v1/reviews/perfume/${reviewId}`);
      if (!response.ok) throw new Error('Error al cargar las reseñas');
      const data = await response.json();
      setReviews(Array.isArray(data) ? data : (data ? [data] : []));
    } catch (err) {
      setErrorReviews(err.message);
    } finally { setLoadingReviews(false); }
  };

  const closeModal = () => setSelectedPerfume(null);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const payload = {
        perfumeId: selectedPerfume.id,
        author: user ? `${user.name} ${user.lastName || ''}`.trim() : (newReview.author || 'Anónimo'),
        comment: newReview.comment,
        rating: newReview.rating
      };
      
      const response = await fetch('http://localhost:8082/api/v1/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('Error al enviar la reseña');
      
      const savedReview = await response.json();
      setReviews([...reviews, savedReview]);
      setShowReviewForm(false);
      setNewReview({ author: '', comment: '', rating: 5 });
    } catch (err) { alert(err.message); } finally { setIsSubmitting(false); }
  };

  const renderStars = (rating) => {
    return '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
  };

  const renderNoteTags = (notesString) => {
    if (!notesString) return <span style={{ color: '#888' }}>No especificado</span>;
    
    const notesArray = Array.isArray(notesString) 
      ? notesString 
      : typeof notesString === 'string' ? notesString.split(',') : [];

    return (
      <div className="note-tags">
        {notesArray.map((note, index) => (
          <span key={index} className="note-tag">{note.trim()}</span>
        ))}
      </div>
    );
  };

  const handleAddToCart = (perfume) => {
    setCart(prevCart => [...prevCart, perfume]);
    setLastAddedItem(perfume);
    setIsAddedModalOpen(true);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      const newPerfume = {
        id: Date.now(),
        name: 'Perfume Subido',
        brand: user ? user.name : 'Mi Marca',
        profile: 'Custom',
        price: 0,
        imageUrl: imageUrl
      };
      setPerfumes([newPerfume, ...perfumes]);
    }
  };

  if (loading) return <div className="luxury-loading">Descubriendo fragancias...</div>;
  if (error) return <div className="luxury-error">Error: {error}</div>;

  return (
    <div className="luxury-dashboard">
      <div className="dashboard-inner">
        <Navbar 
          cartCount={cart.length} 
          onAddPerfumeClick={() => setIsAddPerfumeModalOpen(true)}
          onCartClick={() => setIsCartOpen(true)}
          onOrdersClick={() => setIsOrdersOpen(true)}
          onPersonalDataClick={() => setIsPersonalDataOpen(true)}
          onHelpClick={() => setIsHelpOpen(true)}
          onFavoritesClick={() => setIsFavoritesOpen(true)}
        />

        <div className="luxury-grid">
          {perfumes.map((perfume) => {
            const isFav = favoriteIds.includes(perfume.id);
            return (
              <div key={perfume.id} className="luxury-card">
                <div className="card-image-wrapper" onClick={() => handleViewReviews(perfume)} style={{ cursor: 'pointer' }}>
                  <PerfumeImage src={perfume.imageUrl} alt={perfume.name} brand={perfume.brand} />
                  <span className="perfume-profile-pill">{perfume.profile}</span>
                  <button 
                    className="favorite-toggle-btn"
                    onClick={(e) => { e.stopPropagation(); toggleFavorite(perfume.id); }}
                  >
                    <Star size={24} fill={isFav ? "#d4af37" : "none"} color={isFav ? "#d4af37" : "#fff"} />
                  </button>
                </div>
                <div className="card-content">
                  <div className="card-header">
                    <h2 className="perfume-name">{perfume.name}</h2>
                    <h4 className="perfume-brand">{perfume.brand}</h4>
                    <span className="perfume-price">${perfume.price?.toFixed(2)}</span>
                  </div>
                  <div className="card-actions">
                    <button className="btn-primary" onClick={() => handleViewReviews(perfume)}>
                      Ver Detalles
                    </button>
                    <button className="btn-secondary" onClick={() => handleAddToCart(perfume)}>Comprar</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedPerfume && (
        <div className="modal-overlay detail-page-overlay" onClick={closeModal}>
          <div className="modal-content detail-page-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn detail-close-btn" onClick={closeModal}>✕</button>
            
            <div className="detail-left">
              <PerfumeImage src={selectedPerfume.imageUrl} alt={selectedPerfume.name} brand={selectedPerfume.brand} />
            </div>

            <div className="detail-right">
              <div className="modal-header detail-header">
                <p className="modal-brand">{selectedPerfume.brand}</p>
                <h2>{selectedPerfume.name}</h2>
                <span className="detail-price">${selectedPerfume.price?.toFixed(2)}</span>
              </div>

              <div className="perfume-specs">
                <div className="spec-item"><span className="spec-label">Perfil Olfativo</span><span className="spec-value">{selectedPerfume.profile || 'N/A'}</span></div>
                <div className="spec-item"><span className="spec-label">Género</span><span className="spec-value">{selectedPerfume.gender || 'Unisex'}</span></div>
                <div className="spec-item"><span className="spec-label">Ocasiones</span><span className="spec-value">{selectedPerfume.occasions || 'Versátil'}</span></div>
                <div className="spec-item"><span className="spec-label">Duración</span><span className="spec-value">{selectedPerfume.duration || 'Moderada'}</span></div>
                <div className="spec-item"><span className="spec-label">Proyección</span><span className="spec-value">{selectedPerfume.projection || 'Media'}</span></div>
                <div className="spec-item">
                  <span className="spec-label">Estaciones</span>
                  <span className="spec-value detail-seasons">
                    {selectedPerfume.seasons && selectedPerfume.seasons.length > 0 
                      ? selectedPerfume.seasons.join(' • ') 
                      : 'Todo el año'}
                  </span>
                </div>
              </div>
              
              {(selectedPerfume?.topNotes || selectedPerfume?.heartNotes || selectedPerfume?.baseNotes) && (
                <div className="detail-notes olfactory-pyramid">
                  <h3 style={{ borderBottom: 'none', marginBottom: '1rem', paddingBottom: 0 }}>Pirámide Olfativa</h3>
                  {selectedPerfume?.topNotes && (
                    <div className="pyramid-level top-notes">
                      <span className="spec-label">Notas de Salida</span>
                      {renderNoteTags(selectedPerfume?.topNotes)}
                    </div>
                  )}
                  {selectedPerfume?.heartNotes && (
                    <div className="pyramid-level heart-notes">
                      <span className="spec-label">Notas de Corazón</span>
                      {renderNoteTags(selectedPerfume?.heartNotes)}
                    </div>
                  )}
                  {selectedPerfume?.baseNotes && (
                    <div className="pyramid-level base-notes">
                      <span className="spec-label">Notas de Fondo</span>
                      {renderNoteTags(selectedPerfume?.baseNotes)}
                    </div>
                  )}
                </div>
              )}

              <h3>Reseñas Verificadas</h3>
              {loadingReviews && <p className="status-text">Cargando reseñas de la bóveda...</p>}
              {errorReviews && <p className="status-error">Error: {errorReviews}</p>}
              
              {!loadingReviews && !errorReviews && reviews.length === 0 && !showReviewForm && (
                <div className="empty-state">
                  <p className="empty-state-text">Sé el primero en reseñar esta joya.</p>
                  <button className="btn-primary highlight" onClick={() => setShowReviewForm(true)}>Subir mi Reseña</button>
                </div>
              )}
              
              {!loadingReviews && !errorReviews && !showReviewForm && reviews.map((r) => (
                <div key={r.id} className="modal-review-card">
                  <div className="mr-header">
                    <strong className="mr-author">{r.author || 'Anónimo'}</strong>
                    <span className="gold-stars">{renderStars(r.rating || 5)}</span>
                  </div>
                  <p className="mr-comment">"{r.comment}"</p>
                </div>
              ))}

              {!loadingReviews && !errorReviews && reviews.length > 0 && !showReviewForm && (
                <button className="btn-secondary add-more-btn" onClick={() => setShowReviewForm(true)}>Añadir otra reseña</button>
              )}

              {showReviewForm && (
                <form className="review-form" onSubmit={handleSubmitReview}>
                  {user ? (
                    <div className="form-group smart-author">
                      <p>Publicar como <strong style={{color: '#d4af37'}}>{user.name} {user.lastName || ''}</strong></p>
                    </div>
                  ) : (
                    <div className="form-group">
                      <label>Nombre</label>
                      <input type="text" required placeholder="Ej: Gonzalo A." value={newReview.author} onChange={e => setNewReview({...newReview, author: e.target.value})} />
                    </div>
                  )}
                  <div className="form-group">
                    <label>Comentario</label>
                    <textarea required placeholder="Escribe tus impresiones..." value={newReview.comment} onChange={e => setNewReview({...newReview, comment: e.target.value})}></textarea>
                  </div>
                  <div className="form-group">
                    <label>Rating (Estrellas)</label>
                    <input type="number" min="1" max="5" required value={newReview.rating} onChange={e => setNewReview({...newReview, rating: parseInt(e.target.value)})} />
                  </div>
                  <div className="form-group file-group">
                    <label>Imagen del Frasco (Opcional)</label>
                    <div className="file-upload-wrapper">
                      <input type="file" accept="image/*" className="file-input" />
                    </div>
                  </div>
                  <div className="form-actions">
                    <button type="button" className="btn-secondary" onClick={() => setShowReviewForm(false)}>Cancelar</button>
                    <button type="submit" className="btn-primary" disabled={isSubmitting}>
                      {isSubmitting ? 'Enviando...' : 'Publicar Reseña'}
                    </button>
                  </div>
                </form>
              )}

              <div className="detail-actions">
                <button className="btn-primary buy-large-btn" onClick={() => handleAddToCart(selectedPerfume)}>
                  Añadir al Carrito - ${selectedPerfume.price?.toFixed(2)}
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      <AddedToCartModal
        isOpen={isAddedModalOpen}
        onClose={() => setIsAddedModalOpen(false)}
        item={lastAddedItem}
        onGoToCart={() => {
          setIsAddedModalOpen(false);
          setIsCartOpen(true);
        }}
      />

      <CartModal 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onCheckoutComplete={() => {
          setCart([]);
          setIsCartOpen(false);
        }}
      />

      <MyOrders isOpen={isOrdersOpen} onClose={() => setIsOrdersOpen(false)} />

      <PersonalDataModal isOpen={isPersonalDataOpen} onClose={() => setIsPersonalDataOpen(false)} />
      <HelpContactModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
      
      <MyFavorites 
        isOpen={isFavoritesOpen} 
        onClose={() => setIsFavoritesOpen(false)} 
        favoritePerfumes={perfumes.filter(p => favoriteIds.includes(p.id))}
        onPerfumeClick={handleViewReviews}
      />
      
      <AddPerfumeModal 
        isOpen={isAddPerfumeModalOpen}
        onClose={() => setIsAddPerfumeModalOpen(false)}
        onPerfumeAdded={(newPerfume) => setPerfumes([newPerfume, ...perfumes])}
      />
    </div>
  );
};

export default Dashboard;