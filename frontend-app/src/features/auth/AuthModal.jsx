import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';

const AuthModal = ({ onClose }) => {
  const { login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [formData, setFormData] = useState({
    name: '', lastName: '', email: '', password: '', phone: '', address: ''
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!isLogin) {
      const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d).{8,}$/;
      if (!passwordRegex.test(formData.password)) {
        setErrorMsg('La contraseña debe tener al menos 8 caracteres, incluyendo letras y números.');
        return;
      }
    }

    try {
      const endpoint = isLogin ? '/api/v1/auth/login' : '/api/v1/auth/register';
      const body = isLogin 
        ? { email: formData.email, password: formData.password }
        : formData;

      const baseUrl = import.meta.env.VITE_USUARIOS_API_URL || 'http://localhost:8083';
      const res = await fetch(`${baseUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      
      if (!res.ok) {
        let errorMessage = isLogin ? 'Credenciales incorrectas' : 'Error al registrarse';
        try {
          const errorData = await res.json();
          if (errorData && errorData.error) {
            errorMessage = errorData.error;
          }
        } catch (parseErr) {} 
        throw new Error(errorMessage);
      }
      
      const data = await res.json();
      login(data);
      onClose();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px', width: '100%', padding: '2rem' }}>
        <button className="close-btn" onClick={onClose}>✕</button>
        <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>{isLogin ? 'Iniciar Sesión' : 'Registrarse'}</h2>
        
        {errorMsg && (
          <div style={{ padding: '0.75rem', marginBottom: '1rem', borderRadius: '4px', backgroundColor: 'rgba(231, 76, 60, 0.1)', color: '#e74c3c', border: '1px solid #e74c3c', textAlign: 'center', fontSize: '0.9rem' }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {!isLogin && (
            <>
              <input type="text" name="name" placeholder="Nombre" required onChange={handleChange} style={{ padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc' }}/>
              <input type="text" name="lastName" placeholder="Apellido" required onChange={handleChange} style={{ padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc' }}/>
              <input type="text" name="phone" placeholder="Teléfono" onChange={handleChange} style={{ padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc' }}/>
              <input type="text" name="address" placeholder="Dirección" onChange={handleChange} style={{ padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc' }}/>
            </>
          )}
          <input type="email" name="email" placeholder="Correo Electrónico" required onChange={handleChange} style={{ padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc' }}/>
          <input type="password" name="password" placeholder="Contraseña" required onChange={handleChange} style={{ padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc' }}/>
          
          <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem' }}>{isLogin ? 'Ingresar' : 'Crear Cuenta'}</button>
        </form>
        
        <p style={{ marginTop: '1.5rem', textAlign: 'center', cursor: 'pointer', color: '#666', textDecoration: 'underline' }} onClick={() => { setIsLogin(!isLogin); setErrorMsg(''); }}>
          {isLogin ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}
        </p>
      </div>
    </div>
  );
};

export default AuthModal;