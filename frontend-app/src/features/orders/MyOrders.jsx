import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';

const WHATSAPP_PHONE_NUMBER = '5491136683489';

const MyOrders = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'EMPLOYEE';

  useEffect(() => {
    if (isOpen && user) {
      const fetchOrders = async () => {
        setLoading(true);
        setError(null);
        try {
          const baseUrl = import.meta.env.VITE_COMPRAS_API_URL || 'http://localhost:8084';
          const endpoint = isAdmin 
            ? `${baseUrl}/api/v1/purchases/admin/all-orders`
            : `${baseUrl}/api/v1/purchases/my-orders/${user.id}`;
          const response = await fetch(endpoint);
          if (!response.ok) throw new Error('No se pudo cargar el historial de pedidos.');
          const data = await response.json();
          setOrders(data);
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      fetchOrders();
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const getBadgeClasses = (status) => {
    switch (status) {
      case 'PENDIENTE_DE_PAGO': return 'bg-orange-100 text-orange-700 border-orange-300';
      case 'EN_PROCESO': return 'bg-sky-500 text-white border-sky-600';
      case 'PAGADO': return 'bg-emerald-500 text-white border-emerald-600';
      case 'COMPLETADO': return 'bg-green-700 text-white border-green-800';
      case 'RECHAZADO': return 'bg-rose-600 text-white border-rose-700';
      default: return 'bg-gray-200 text-gray-800 border-gray-300';
    }
  };

  const getSelectTextClass = (status) => {
    switch (status) {
      case 'PENDIENTE_DE_PAGO': return 'text-orange-500';
      case 'EN_PROCESO': return 'text-sky-400';
      case 'PAGADO': return 'text-emerald-400';
      case 'COMPLETADO': return 'text-green-500';
      case 'RECHAZADO': return 'text-rose-500';
      default: return 'text-gray-300';
    }
  };

  const getStatusBadge = (status) => {
    return (
      <span className={`px-3 py-1 rounded-full font-bold text-xs border flex items-center justify-center gap-1 shadow-sm ${getBadgeClasses(status)}`}>
        {status === 'COMPLETADO' && <span>✓</span>}
        {status.replace(/_/g, ' ')}
      </span>
    );
  };

  const handleWhatsAppSupport = (orderId) => {
    const message = `Hola, tengo una consulta sobre mi pedido #${orderId}`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    try {
      const baseUrl = import.meta.env.VITE_COMPRAS_API_URL || 'http://localhost:8084';
      const response = await fetch(`${baseUrl}/api/v1/purchases/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (!response.ok) throw new Error('Error al actualizar el estado del pedido');
      
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content large" onClick={e => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>✕</button>
        <div className="modal-header">
          <h2>{isAdmin ? 'Gestión Global de Pedidos' : 'Mis Pedidos'}</h2>
        </div>
        <div className="modal-body">
          {loading && <p>Cargando historial...</p>}
          {error && <p style={{ color: 'red' }}>{error}</p>}
          {!loading && !error && orders.length === 0 && <p>No hay pedidos registrados todavía.</p>}
          {!loading && !error && orders.length > 0 && (
            <ul className="cart-item-list">
              {orders.map(order => (
                <li key={order.id} className="cart-item" style={{ flexDirection: 'column', alignItems: 'stretch', padding: '1.5rem 1rem' }}>
                  <div className="cart-item-details" style={{flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem', width: '100%'}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'flex-start'}}>
                       <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                         {isAdmin && <strong style={{color: '#d4af37', fontSize: '0.95rem'}}>Cliente ID: {order.userId} - {order.userName}</strong>}
                         <span>Pedido #{order.id} - {new Date(order.purchaseDate).toLocaleDateString()}</span>
                       </div>
                       {isAdmin ? (
                         <div className="relative inline-block">
                           <select
                             value={order.status}
                             onChange={(e) => handleStatusChange(order.id, e.target.value)}
                             disabled={order.status === 'COMPLETADO' || order.status === 'RECHAZADO' || updatingOrderId === order.id}
                             className={`appearance-none bg-[#121212] border border-[#d4af37] rounded-full px-5 py-1.5 text-xs font-bold text-center outline-none transition-all shadow-sm min-w-[170px] ${getSelectTextClass(order.status)} ${(order.status === 'COMPLETADO' || order.status === 'RECHAZADO') ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer hover:bg-[#1a1a1a]'} ${updatingOrderId === order.id ? 'opacity-50' : ''}`}
                             style={{ textAlignLast: 'center' }}
                           >
                             <option value="PENDIENTE_DE_PAGO" className="text-orange-500 bg-[#121212]">PENDIENTE DE PAGO</option>
                             <option value="EN_PROCESO" className="text-sky-400 bg-[#121212]">EN PROCESO</option>
                             <option value="PAGADO" className="text-emerald-400 bg-[#121212]">PAGADO</option>
                             <option value="COMPLETADO" className="text-green-500 bg-[#121212]">COMPLETADO ✓</option>
                             <option value="RECHAZADO" className="text-rose-500 bg-[#121212]">RECHAZADO</option>
                           </select>
                           {updatingOrderId === order.id && (
                             <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                               <div className="w-3.5 h-3.5 border-2 border-[#d4af37] border-t-transparent rounded-full animate-spin"></div>
                             </div>
                           )}
                         </div>
                       ) : (
                         getStatusBadge(order.status)
                       )}
                    </div>
                    <div style={{fontSize: '0.9rem', color: '#ccc', marginBottom: '0.5rem'}}>
                        Producto: {order.perfumeName || `ID: ${order.perfumeId}`} <br/>
                        Total abonado: ${order.totalPrice.toFixed(2)} via {order.paymentMethod}
                    </div>
                    {!isAdmin && (
                      <button 
                        onClick={() => handleWhatsAppSupport(order.id)}
                        style={{
                          marginTop: '0.5rem', padding: '0.6rem 1rem',
                          backgroundColor: 'transparent', border: '1px solid #25D366',
                          color: '#25D366', borderRadius: '8px', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          width: '100%', fontWeight: 'bold', transition: 'all 0.3s ease'
                        }}
                        onMouseOver={(e) => { e.currentTarget.style.backgroundColor = 'rgba(37, 211, 102, 0.1)'; }}
                        onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                      >
                        Consultar por WhatsApp
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyOrders;