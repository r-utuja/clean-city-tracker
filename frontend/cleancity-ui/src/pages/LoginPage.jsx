import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/authApi.js';
import useAuth from '../hooks/useAuth.js';
import PageHeader from '../components/layout/PageHeader.jsx';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const { setUser } = useAuth();
  const navigate = useNavigate();

  async function handleLogin(email, password) {
    try {
      setError('');
      const user = await authApi.login({ email, password });
      setUser(user);
      navigate(user.role === 'MANAGER' ? '/manager' : '/citizen');
    } catch (err) {
      setError(err.message || 'Failed to fetch. Is the backend server running?');
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (!form.email || !form.password) {
      setError('Please enter both email and password');
      return;
    }
    await handleLogin(form.email, form.password);
  }

  return (
    <>
      <PageHeader eyebrow="Access" title="Sign in" />
      <div className="form-panel compact">
        <form onSubmit={submit} style={{ display: 'grid', gap: '14px' }}>
          <label>
            Email
            <input 
              placeholder="e.g. citizen@pune.in"
              value={form.email} 
              onChange={(event) => setForm({ ...form, email: event.target.value })} 
            />
          </label>
          <label>
            Password
            <input 
              type="password" 
              placeholder="••••••••"
              value={form.password} 
              onChange={(event) => setForm({ ...form, password: event.target.value })} 
            />
          </label>
          
          {error && <div className="error">{error}</div>}
          
          <button type="submit" style={{ width: '100%' }}>Sign in</button>
        </form>

        <p style={{ marginTop: '16px', textAlign: 'center', fontSize: '13px', color: '#64748b' }}>
          Don't have an account?{' '}
          <span 
            style={{ color: '#0f766e', cursor: 'pointer', fontWeight: '700' }} 
            onClick={() => navigate('/register')}
          >
            Register here
          </span>
        </p>

        <div style={{ marginTop: '24px', borderTop: '1px solid #e2e8f0', paddingTop: '20px' }}>
          <span style={{ display: 'block', fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', color: '#64748b', marginBottom: '12px', textAlign: 'center', letterSpacing: '0.5px' }}>
            Quick Demo Login Accounts
          </span>
          <div className="demo-accounts">
            <div 
              className="demo-card" 
              onClick={() => handleLogin('citizen@pune.in', 'password')}
            >
              <strong>Citizen Account</strong>
              <span>Aarav Patil</span>
              <span style={{ fontSize: '11px', color: '#0f766e', marginTop: '4px', fontWeight: '600' }}>citizen@pune.in</span>
            </div>
            <div 
              className="demo-card" 
              onClick={() => handleLogin('manager@pune.gov', 'password')}
            >
              <strong>Manager Account</strong>
              <span>Meera Joshi</span>
              <span style={{ fontSize: '11px', color: '#0f766e', marginTop: '4px', fontWeight: '600' }}>manager@pune.gov</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
