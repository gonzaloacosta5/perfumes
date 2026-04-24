import React from 'react';

const HelpContactModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const infoGroupStyle = { display: 'flex', flexDirection: 'column', gap: '0.25rem' };
  const labelStyle = { color: '#9ca3af', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px' };
  const valueStyle = { color: '#ffffff', fontSize: '1.2rem', fontWeight: '300' };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px', padding: '3rem' }}>
        <button className="close-btn" onClick={onClose}>✕</button>
        
        <div className="modal-header" style={{ marginBottom: '2rem' }}>
          <h2>Contacto y Ayuda</h2>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(212, 175, 55, 0.2)' }}>
            <p style={{ color: '#d1d5db', fontStyle: 'italic', margin: 0, lineHeight: 1.6, textAlign: 'center', fontSize: '1.05rem' }}>
              "Nuestra misión es brindarte las fragancias más deseadas con una experiencia de compra inigualable."
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginTop: '0.5rem' }}>
            <div style={infoGroupStyle}><span style={labelStyle}>Email de Soporte</span><span style={valueStyle}>gonzaloacosta5@outlook.com</span></div>
            <div style={infoGroupStyle}><span style={labelStyle}>Asesoría por WhatsApp</span><span style={valueStyle}>+54 11 3668-3489</span></div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default HelpContactModal;