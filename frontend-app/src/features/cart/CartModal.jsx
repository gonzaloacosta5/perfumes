import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import './CartLuxury.css';
import mpLogo from '../../images/mp.png';

const WHATSAPP_PHONE_NUMBER = '5491136683489'; 

const CartModal = ({ cartItems, isOpen, onClose, onCheckoutComplete }) => {
  const { user } = useAuth();
  const [view, setView] = useState('list');
  
  if (!isOpen) return null;

  const total = cartItems.reduce((sum, item) => sum + item.price, 0);

  const handleProceedToCheckout = () => {
    if (!user) {
      alert('Por favor, inicia sesión para continuar con la compra.');
      return;
    }
    setView('checkout');
  };

  const submitPurchase = async (paymentMethod) => {
    setView('loading');
    const status = paymentMethod === 'MERCADOPAGO' ? 'PENDIENTE_DE_PAGO' : 'EN_PROCESO';
    
    try {
      // El backend espera una compra por item, así que iteramos el carrito
      const createdPurchaseIds = [];
      for (const item of cartItems) {
        const purchaseData = {
          userId: user.id,
          perfumeId: item.id,
          quantity: 1,
          totalPrice: item.price,
          status: status,
          paymentMethod: paymentMethod,
        };

        const baseUrl = import.meta.env.VITE_COMPRAS_API_URL || 'http://localhost:8084';
        const response = await fetch(`${baseUrl}/api/v1/purchases`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(purchaseData),
        });

        if (!response.ok) throw new Error('Hubo un problema al procesar tu pedido.');
        
        const savedPurchase = await response.json();
        if (savedPurchase.id) createdPurchaseIds.push(savedPurchase.id);
      }

      if (paymentMethod === 'WHATSAPP') {
        const phoneNumber = WHATSAPP_PHONE_NUMBER.replace(/\D/g, '');
        const cartItemsText = cartItems.map(item => `- ${item.name} (${item.brand})`).join('%0A');
        const totalText = `Total: $${total.toFixed(2)}`;
        const message = `¡Hola! Quiero confirmar mi pedido:%0A%0A${cartItemsText}%0A%0A${totalText}`;
        
        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${message}`;
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        onClose(); 
      } else { 
        try {
          const baseUrl = import.meta.env.VITE_COMPRAS_API_URL || 'http://localhost:8084';
          const mpResponse = await fetch(`${baseUrl}/api/v1/mercadopago/create-preference`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ total: total, external_reference: createdPurchaseIds.join(',') })
          });
          
          if (!mpResponse.ok) {
            const errData = await mpResponse.json().catch(() => ({}));
            throw new Error(errData.error || 'Error al generar el link de pago con Mercado Pago');
          }
          
          const data = await mpResponse.json();
          if (data.init_point) window.location.href = data.init_point;
        } catch (mpError) {
          alert(mpError.message);
          setView('checkout');
        }
      }

    } catch (error) {
      alert(error.message);
      setView('checkout'); 
    }
  };

  const renderContent = () => {
    switch (view) {
      case 'loading': 
        return <div className="status-view"><h3>Procesando autorización...</h3><div className="spinner-luxury"></div></div>;
      case 'success': 
        return <div className="status-view"><h3 style={{color: '#fff'}}>¡Adquisición Exitosa!</h3><p>Tu fragancia está en camino. Recibirás un comprobante en breve.</p></div>;
      case 'checkout':
        return (
          <div className="payment-selection-container">
            <div className="checkout-header">
              <h3>Finalizar Orden</h3>
              <p>Selecciona tu método de pago preferido</p>
            </div>
            <div className="payment-cards">
              <button className="payment-card mp" onClick={() => submitPurchase('MERCADOPAGO')}>
                <img src={mpLogo} alt="Mercado Pago" />
                <span>Pagar con Mercado Pago</span>
              </button>
              <button className="payment-card wa" onClick={() => submitPurchase('WHATSAPP')}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="#25D366" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/>
                </svg>
                <span>Asesoría por WhatsApp</span>
              </button>
            </div>
            <div className="luxury-actions">
              <button className="btn-luxury-outline" style={{ width: '100%' }} onClick={() => setView('list')}>← Volver al Carrito</button>
            </div>
          </div>
        );
      default: // 'list'
        return (
          <>
            {cartItems.length === 0 ? <p style={{ color: '#888', textAlign: 'center', padding: '2rem 0' }}>Tu colección actual está vacía.</p> : (
              <>
                <ul className="luxury-cart-list">
                  {cartItems.map((item, index) => (
                    <li key={`${item.id}-${index}`} className="luxury-cart-item">
                      <img src={item.imageUrl} alt={item.name} className="cart-item-img" />
                      <div className="luxury-item-details">
                        <span className="name">{item.name}</span>
                        <span className="price">${item.price.toFixed(2)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="luxury-cart-total">
                  <span>Subtotal</span>
                  <span style={{ color: '#fff' }}>${total.toFixed(2)}</span>
                </div>
              </>
            )}
            <div className="luxury-actions">
              <button className="btn-luxury-outline" onClick={onClose}>Cerrar</button>
              <button className="btn-luxury-solid" onClick={handleProceedToCheckout} disabled={cartItems.length === 0}>
                Finalizar Compra
              </button>
            </div>
          </>
        );
    }
  };

  return (
    <div className="luxury-modal-overlay" onClick={onClose}>
      <div className="luxury-modal-content large" onClick={e => e.stopPropagation()}>
        <button className="luxury-close-btn" onClick={onClose}>✕</button>
        <div className="modal-header"><h2>Tu Carrito de Compras</h2></div>
        <div className="modal-body">{renderContent()}</div>
      </div>
    </div>
  );
};

export default CartModal;