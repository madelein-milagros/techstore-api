import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './Login.css';

export default function VerifyMFA() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const qr = localStorage.getItem('qr');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('partial_token');
      const { data } = await api.post('/auth/verify-mfa', { token, mfa_code: code });
      const payload = JSON.parse(atob(data.token.split('.')[1]));
      login(data.token, payload.role);
      localStorage.removeItem('partial_token');
      localStorage.removeItem('qr');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Código incorrecto');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-bg">
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">TS</div>
          <span>TechStore</span>
        </div>
        <h2>Verificación MFA</h2>
        <p className="login-sub">Ingresa el código de Google Authenticator</p>
        {qr && (
          <div style={{ textAlign: 'center', margin: '16px 0' }}>
            <p style={{ fontSize: 13, color: 'var(--text-light)', marginBottom: 10 }}>
              Escanea este QR con Google Authenticator
            </p>
            <img src={qr} alt="QR MFA" style={{ width: 160, borderRadius: 8 }} />
          </div>
        )}
        {error && <div className="login-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Código de 6 dígitos</label>
            <input
              type="text"
              placeholder="123456"
              value={code}
              onChange={e => setCode(e.target.value)}
              maxLength={6}
              required
            />
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Verificando...' : 'Verificar'}
          </button>
        </form>
      </div>
    </div>
  );
}