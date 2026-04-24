import React, { useState } from 'react';

const AddPerfumeModal = ({ isOpen, onClose, onPerfumeAdded }) => {
  const [formData, setFormData] = useState({
    name: '', brand: '', price: '', gender: 'Unisex', profile: '',
    topNotes: '', heartNotes: '', baseNotes: '', 
    occasions: '', duration: '', projection: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price)
      };

      if (imageFile) {
        payload.imageUrl = URL.createObjectURL(imageFile);
      }

      const response = await fetch('http://localhost:8081/api/v1/perfumes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('Error al guardar el perfume en el catálogo.');
      
      const newPerfume = await response.json();
      
      if (imageFile && !newPerfume.imageUrl) {
        newPerfume.imageUrl = URL.createObjectURL(imageFile);
      }

      onPerfumeAdded(newPerfume);
      onClose();
    } catch (error) {
      alert(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStyle = { width: '100%', padding: '0.8rem', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '4px', color: '#fff' };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1050 }}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
        <button className="close-btn" onClick={onClose}>✕</button>
        <div className="modal-header"><h2>Agregar Nuevo Perfume</h2></div>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <input type="text" name="name" placeholder="Nombre (ej: Bleu)" required onChange={handleChange} style={inputStyle} />
            <input type="text" name="brand" placeholder="Marca (ej: Chanel)" required onChange={handleChange} style={inputStyle} />
            <input type="text" name="profile" placeholder="Familia Olfativa (ej: Amaderado)" required onChange={handleChange} style={inputStyle} />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <input type="number" name="price" placeholder="Precio ($)" step="0.01" required onChange={handleChange} style={inputStyle} />
            <select name="gender" value={formData.gender} onChange={handleChange} style={inputStyle}>
              <option value="Masculino">Masculino</option>
              <option value="Femenino">Femenino</option>
              <option value="Unisex">Unisex</option>
            </select>
          </div>

          <input type="text" name="topNotes" placeholder="Notas de Salida (ej: Limón, Menta)" onChange={handleChange} style={inputStyle} />
          <input type="text" name="heartNotes" placeholder="Notas de Corazón (ej: Jazmín)" onChange={handleChange} style={inputStyle} />
          <input type="text" name="baseNotes" placeholder="Notas de Fondo (ej: Cedro, Sándalo)" onChange={handleChange} style={inputStyle} />
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <input type="text" name="occasions" placeholder="Ocasiones" onChange={handleChange} style={inputStyle} />
            <input type="text" name="duration" placeholder="Duración (ej: 8 hs)" onChange={handleChange} style={inputStyle} />
            <input type="text" name="projection" placeholder="Proyección (ej: Fuerte)" onChange={handleChange} style={inputStyle} />
          </div>

          <div style={{ border: '1px dashed rgba(212,175,55,0.5)', padding: '1rem', borderRadius: '4px', textAlign: 'center' }}>
            <label style={{ color: '#d4af37', cursor: 'pointer' }}>
              Añadir Imagen del Frasco
              <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} style={{ display: 'none' }} />
            </label>
            {imageFile && <p style={{ fontSize: '0.8rem', marginTop: '0.5rem', color: '#fff' }}>{imageFile.name}</p>}
          </div>

          <button type="submit" className="btn-primary" style={{ marginTop: '1rem', padding: '1rem' }} disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Publicar Perfume'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddPerfumeModal;