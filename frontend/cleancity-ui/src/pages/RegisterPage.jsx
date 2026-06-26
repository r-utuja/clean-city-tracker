import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/authApi.js';
import PageHeader from '../components/layout/PageHeader.jsx';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'CITIZEN' });
  const [created, setCreated] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  async function submit(event) {
    event.preventDefault();
    setError('');
    setCreated(null);

    if (!form.name || !form.email || !form.password || !form.phone) {
      setError('Please fill in all the details.');
      return;
    }

    setLoading(true);
    try {
      const newUser = await authApi.register({
        ...form,
        role: 'CITIZEN' // strictly register as citizen
      });
      setCreated(newUser);
      // Clear form on success
      setForm({ name: '', email: '', password: '', phone: '', role: 'CITIZEN' });
    } catch (err) {
      setError(err.message || 'Failed to create account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHeader eyebrow="Access" title="Create account" />
      <div className="form-panel compact">
        <form onSubmit={submit} style={{ display: 'grid', gap: '14px' }}>
          <label>
            Full Name
            <input 
              placeholder="e.g. Aarav Patil"
              value={form.name} 
              onChange={(event) => update('name', event.target.value)} 
            />
          </label>
          <label>
            Email
            <input 
              placeholder="e.g. citizen@pune.in"
              value={form.email} 
              onChange={(event) => update('email', event.target.value)} 
            />
          </label>
          <label>
            Password
            <input 
              type="password" 
              placeholder="••••••••"
              value={form.password} 
              onChange={(event) => update('password', event.target.value)} 
            />
          </label>
          <label>
            Phone Number
            <input 
              placeholder="e.g. 9000000001"
              value={form.phone} 
              onChange={(event) => update('phone', event.target.value)} 
            />
          </label>

          {error && <div className="error">{error}</div>}
          {created && <div className="success">Created Citizen account #{created.id} successfully! You can now log in.</div>}

          <button type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Creating...' : 'Create account'}
          </button>
        </form>

        <p style={{ marginTop: '16px', textAlign: 'center', fontSize: '13px', color: '#64748b' }}>
          Already have an account?{' '}
          <span 
            style={{ color: '#0f766e', cursor: 'pointer', fontWeight: '700' }} 
            onClick={() => navigate('/login')}
          >
            Sign in here
          </span>
        </p>
      </div>
    </>
  );
}
