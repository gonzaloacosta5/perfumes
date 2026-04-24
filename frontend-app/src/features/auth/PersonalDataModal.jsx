import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Pencil } from 'lucide-react';

const PersonalDataModal = ({ isOpen, onClose }) => {
  const { user, login } = useAuth();
  const [editData, setEditData] = useState({});
  const [isEditing, setIsEditing] = useState({
    name: false, lastName: false, phone: false, address: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    if (user) {
      setEditData({
        name: user.name || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        address: user.address || ''
      });
      setIsEditing({ name: false, lastName: false, phone: false, address: false });
      setMessage({ text: '', type: '' });
    }
  }, [user, isOpen]);
  
  if (!isOpen || !user) return null;

  const handleToggleEdit = (field) => {
    setIsEditing({ ...isEditing, [field]: !isEditing[field] });
  };

  const handleChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  const handleCancel = () => {
    setEditData({ name: user.name || '', lastName: user.lastName || '', phone: user.phone || '', address: user.address || '' });
    setIsEditing({ name: false, lastName: false, phone: false, address: false });
    setMessage({ text: '', type: '' });
  };

  const handleSave = async () => {
    setIsLoading(true);
    setMessage({ text: '', type: '' });
    try {
      const response = await fetch(`http://localhost:8083/api/v1/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...user, ...editData })
      });

      if (!response.ok) throw new Error('No se pudieron actualizar los datos.');

      const updatedUser = await response.json();
      login(updatedUser); // Actualiza el contexto global y el localStorage
      
      setIsEditing({ name: false, lastName: false, phone: false, address: false });
      setMessage({ text: 'Información actualizada exitosamente.', type: 'success' });
      setTimeout(() => setMessage({ text: '', type: '' }), 3500);
    } catch (error) {
      setMessage({ text: error.message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const hasActiveEdits = Object.values(isEditing).some(Boolean);

  const infoGroupStyle = { display: 'flex', flexDirection: 'column', gap: '0.5rem' };
  const labelStyle = { color: '#9ca3af', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px' };
  const valueContainerStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.03)', padding: '0.8rem 1rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' };
  const valueStyle = { color: '#ffffff', fontSize: '1.1rem', fontWeight: '300' };
  const inputStyle = { width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.4)', border: '1px solid #d4af37', borderRadius: '4px', color: '#fff', fontSize: '1.1rem', outline: 'none' };
  const iconBtnStyle = { background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', padding: '0.2rem', display: 'flex', transition: 'color 0.2s' };

  const renderEditableField = (fieldKey, label) => (
    <div style={infoGroupStyle}>
      <span style={labelStyle}>{label}</span>
      {isEditing[fieldKey] ? (
        <input name={fieldKey} value={editData[fieldKey]} onChange={handleChange} style={inputStyle} autoFocus />
      ) : (
        <div style={valueContainerStyle}>
          <span style={valueStyle}>{editData[fieldKey] || <span style={{color: '#666'}}>No registrado</span>}</span>
          <button style={iconBtnStyle} onClick={() => handleToggleEdit(fieldKey)} title={`Editar ${label}`} onMouseOver={e => e.currentTarget.style.color = '#fff'} onMouseOut={e => e.currentTarget.style.color = '#9ca3af'}>
            <Pencil size={16} />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '550px', padding: '3rem' }}>
        <button className="close-btn" onClick={onClose}>✕</button>
        
        <div className="modal-header" style={{ marginBottom: '2rem' }}>
          <h2>Datos Personales</h2>
        </div>

        {message.text && (
          <div style={{ padding: '1rem', marginBottom: '1.5rem', borderRadius: '8px', backgroundColor: message.type === 'success' ? 'rgba(46, 204, 113, 0.1)' : 'rgba(231, 76, 60, 0.1)', color: message.type === 'success' ? '#2ecc71' : '#e74c3c', border: `1px solid ${message.type === 'success' ? '#2ecc71' : '#e74c3c'}`, textAlign: 'center' }}>
            {message.text}
          </div>
        )}

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {renderEditableField('name', 'Nombre')}
            {renderEditableField('lastName', 'Apellido')}
          </div>
          
          <div style={infoGroupStyle}>
            <span style={labelStyle}>Correo Electrónico (No editable)</span>
            <div style={valueContainerStyle}><span style={valueStyle}>{user.email}</span></div>
          </div>
          
          {renderEditableField('phone', 'Teléfono')}
          {renderEditableField('address', 'Dirección de Envío')}
        </div>

        {hasActiveEdits && (
          <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem' }}>
            <button className="btn-secondary" style={{ flex: 1 }} onClick={handleCancel} disabled={isLoading}>Cancelar</button>
            <button className="btn-primary" style={{ flex: 1, background: '#d4af37', color: '#000', fontWeight: '600' }} onClick={handleSave} disabled={isLoading}>
              {isLoading ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PersonalDataModal;