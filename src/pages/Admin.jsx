import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { SettingsIcon } from '../components/Icons';

const API_BASE = /localhost|127\.0\.0\.1|192\.168\./.test(window.location.hostname)
  ? `http://${window.location.hostname}:3001`
  : '';

export default function Admin() {
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [authed, setAuthed] = useState(() => sessionStorage.getItem('adminAuthed') === 'yes');
  const navigate = useNavigate();

  if (authed) {
    return <Navigate to="/admin/hub" replace />;
  }

  const handleLogin = async e => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/admin/settings`, {
        headers: { 'x-admin-secret': input },
      });
      if (res.ok) {
        sessionStorage.setItem('adminAuthed', 'yes');
        sessionStorage.setItem('adminSecret', input);
        setAuthed(true);
      } else {
        setError('Incorrect password.');
        setInput('');
      }
    } catch {
      setError('Could not reach server. Is it running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow p-8 w-full max-w-sm border border-sage-light/30">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-full bg-sage-pale flex items-center justify-center  mx-auto mb-3"><SettingsIcon className="w-9 h-9" /></div>
          <h1 className="text-xl font-semibold text-wood">Admin Login</h1>
        </div>
        <form onSubmit={handleLogin}>
          <input
            type="password"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Password"
            className="w-full bg-sage-pale border border-sage-light rounded-xl px-4 py-3 text-lg text-wood placeholder-sage-mid focus:outline-none focus:ring-2 focus:ring-sage-light mb-3"
            autoFocus
          />
          {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-sage hover:bg-sage-mid text-white font-semibold py-3 rounded-full text-base transition disabled:opacity-60"
          >
            {loading ? 'Checking…' : 'Enter'}
          </button>
        </form>
        <button onClick={() => navigate('/')} className="mt-4 w-full text-sm text-wood-light hover:text-wood-mid transition">
          ← Back to Home
        </button>
      </div>
    </div>
  );
}
