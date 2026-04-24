import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import Navbar from './components/Navbar';
import { useAuth } from './context/AuthContext';
import Toast from './components/Toast';
import CartModal from './components/CartModal';
import MyOrders from './components/MyOrders';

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

  const [selectedPerfume, setSelectedPerfume] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [errorReviews, setErrorReviews] = useState(null);
  
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newReview, setNewReview] = useState({ author: '', comment: '', rating: 5 });
  
  const [cart, setCart] = useState([]);
  const [toastMessage, setToastMessage] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);

  useEffect(() => {
    const fetchPerfumes = async () => {
      try {
        const response = await fetch('http://localhost:8081/api/v1/perfumes');
        if (!response.ok) throw new Error('Error al cargar el catálogo de perfumes');
        const data = await response.json();
        setPerfumes(data);
      } catch (err) {
        setError(err.message);
      } finally { setLoading(false); }
    };
    fetchPerfumes();
  }, []);

  const handleViewReviews = async (perfume) => {
    setSelectedPerfume(perfume);
    setLoadingReviews(true);
    setErrorReviews(null);
    setReviews([]);
    setShowReviewForm(false);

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
        author: user ? `${user.name} ${user.lastName || ''}`.trim() : 'Anónimo',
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

  const handleAddToCart = (perfume) => {
    setCart(prevCart => [...prevCart, perfume]);
    setToastMessage('Producto añadido al carrito');
    setTimeout(() => setToastMessage(''), 3100);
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
          onFileUpload={handleFileUpload}
          onCartClick={() => setIsCartOpen(true)}
          onOrdersClick={() => setIsOrdersOpen(true)}
        />

        <div className="luxury-grid">
          {perfumes.map((perfume) => {
            return (
              <div key={perfume.id} className="luxury-card">
                <div className="card-image-wrapper">
                  <PerfumeImage src={perfume.imageUrl} alt={perfume.name} brand={perfume.brand} />
                  <span className="perfume-profile-pill">{perfume.profile}</span>
                </div>
                <div className="card-content">
                  <div className="card-header">
                    <h2 className="perfume-name">{perfume.name}</h2>
                    <h4 className="perfume-brand">{perfume.brand}</h4>
                    <span className="perfume-price">${perfume.price?.toFixed(2)}</span>
                  </div>
                  <div className="card-actions">
                    <button className="btn-primary" onClick={() => handleViewReviews(perfume)}>
                      Ver Reseñas Completas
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
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={closeModal}>✕</button>
            <div className="modal-header">
              <h2>{selectedPerfume.name}</h2>
              <p className="modal-brand">{selectedPerfume.brand}</p>
            </div>
            <div className="modal-body">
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
                    <strong className="mr-author">{r.author}</strong>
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
                  {user && (
                    <div className="form-group smart-author">
                      <p>Publicar como <strong style={{color: '#d4af37'}}>{user.name} {user.lastName || ''}</strong></p>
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

            </div>
          </div>
        </div>
      )}

      <Toast message={toastMessage} />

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
    </div>
  );
};

export default Dashboard;