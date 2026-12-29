import { useEffect, useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import PlayerAvatar from '../components/PlayerAvatar';

export default function AdminHub() {
  const navigate = useNavigate();
  const { api, adminGet, showerConfig, allPlayers, API_URL } = useGame();
  const [showerName, setShowerName] = useState('');
  const [momName, setMomName] = useState('');
  const [dadName, setDadName] = useState('');
  const [saved, setSaved] = useState(false);

  if (sessionStorage.getItem('adminAuthed') !== 'yes') {
    return <Navigate to="/admin" replace />;
  }

  useEffect(() => {
    setShowerName(showerConfig.name || '');
    setMomName(showerConfig.momName || '');
    setDadName(showerConfig.dadName || '');
  }, [showerConfig.name, showerConfig.momName, showerConfig.dadName]);

  const saveShower = async e => {
    e.preventDefault();
    await api('/admin/shower-config', { name: showerName, momName, dadName });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const removePlayer = async (name) => {
    const secret = sessionStorage.getItem('adminSecret') || '';
    await fetch(`${API_URL}/admin/players/${encodeURIComponent(name)}`, {
      method: 'DELETE',
      headers: { 'x-admin-secret': secret },
    });
  };

  const logout = () => {
    sessionStorage.removeItem('adminAuthed');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-canvas">
      <div className="bg-white shadow-sm px-4 py-3 flex items-center justify-between sticky top-0 z-10 border-b border-sage-light/30">
        <div>
          <div className="font-black text-sage text-base" style={{ fontFamily: 'Fraunces, Georgia, serif' }}>binkk <span className="text-honey text-sm">✦</span></div>
          <div className="text-xs text-sage-mid">{showerConfig.name || 'Set up your shower below'}</div>
        </div>
        <div className="flex gap-3 items-center">
          <button onClick={() => navigate('/')} className="text-sm text-wood-light hover:text-wood-mid transition">Home</button>
          <button onClick={logout} className="text-sm text-red-400 hover:text-red-500 transition">Logout</button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-6 space-y-6 pb-10">

        {/* Shower setup */}
        <div className="bg-white rounded-2xl shadow border border-sage-light/30 p-5">
          <div className="text-xs font-semibold text-wood-mid uppercase tracking-wide mb-4">🎀 Shower Details</div>
          <form onSubmit={saveShower} className="space-y-3">
            <div>
              <label className="text-xs text-wood-mid block mb-1">Shower Name</label>
              <input
                value={showerName}
                onChange={e => setShowerName(e.target.value)}
                placeholder="e.g. Emma & Jake's Baby Shower"
                className="w-full bg-sage-pale border border-sage-light rounded-xl px-3 py-2 text-sm text-wood focus:outline-none focus:ring-2 focus:ring-sage-light"
              />
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="text-xs text-wood-mid block mb-1">Mom's Name <span className="text-wood-light">(optional)</span></label>
                <input
                  value={momName}
                  onChange={e => setMomName(e.target.value)}
                  placeholder="e.g. Emma"
                  className="w-full bg-sage-pale border border-sage-light rounded-xl px-3 py-2 text-sm text-wood focus:outline-none focus:ring-2 focus:ring-sage-light"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs text-wood-mid block mb-1">Dad's Name <span className="text-wood-light">(optional)</span></label>
                <input
                  value={dadName}
                  onChange={e => setDadName(e.target.value)}
                  placeholder="e.g. Jake"
                  className="w-full bg-sage-pale border border-sage-light rounded-xl px-3 py-2 text-sm text-wood focus:outline-none focus:ring-2 focus:ring-sage-light"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full bg-sage hover:bg-sage-mid text-white font-semibold py-2 rounded-full text-sm transition"
            >
              {saved ? '✓ Saved!' : 'Save Shower Details'}
            </button>
          </form>
        </div>

        {/* Games */}
        <div>
          <h2 className="text-xs font-semibold text-wood-mid uppercase tracking-wide mb-4">Games</h2>

          <div className="space-y-3">
            <button
              onClick={() => navigate('/admin/price-is-right')}
              className="w-full bg-white rounded-2xl shadow p-5 flex items-center gap-4 text-left hover:shadow-md hover:border-sage-mid border border-sage-light/30 transition"
            >
              <div className="w-14 h-14 rounded-xl bg-sage-pale flex items-center justify-center text-3xl flex-shrink-0">💰</div>
              <div>
                <div className="font-semibold text-wood text-lg">Price Is Right</div>
                <div className="text-sm text-sage-mid">Manage items, run rounds, view scores</div>
              </div>
              <span className="ml-auto text-sage-mid">→</span>
            </button>

            <button
              onClick={() => navigate('/admin/mom-or-dad')}
              className="w-full bg-white rounded-2xl shadow p-5 flex items-center gap-4 text-left hover:shadow-md hover:border-sage-mid border border-sage-light/30 transition"
            >
              <div className="w-14 h-14 rounded-xl bg-sage-pale flex items-center justify-center text-3xl flex-shrink-0">👨‍👩‍👦</div>
              <div>
                <div className="font-semibold text-wood text-lg">Mommy or Daddy?</div>
                <div className="text-sm text-sage-mid">Manage questions, run rounds, view scores</div>
              </div>
              <span className="ml-auto text-sage-mid">→</span>
            </button>

            <button
              onClick={() => navigate('/admin/baby-food')}
              className="w-full bg-white rounded-2xl shadow p-5 flex items-center gap-4 text-left hover:shadow-md hover:border-sage-mid border border-sage-light/30 transition"
            >
              <div className="w-14 h-14 rounded-xl bg-sage-pale flex items-center justify-center text-3xl flex-shrink-0">🍼</div>
              <div>
                <div className="font-semibold text-wood text-lg">Baby Food</div>
                <div className="text-sm text-sage-mid">Add foods, start game, reveal answers</div>
              </div>
              <span className="ml-auto text-sage-mid">→</span>
            </button>
          </div>
        </div>

        {/* Players */}
        <div className="bg-white rounded-2xl shadow border border-sage-light/30 overflow-hidden">
          <div className="px-5 py-3 border-b border-sage-light/20">
            <div className="text-xs font-semibold text-wood-mid uppercase tracking-wide">👥 Players ({allPlayers.length})</div>
          </div>
          {allPlayers.length === 0 ? (
            <div className="px-5 py-6 text-center text-sage-mid text-sm">No players have joined yet.</div>
          ) : (
            <div className="divide-y divide-sage-light/20">
              {allPlayers.map(p => (
                <div key={p.name} className="flex items-center gap-3 px-4 py-3">
                  <PlayerAvatar avatar={p.avatar} size="sm" />
                  <span className="flex-1 text-sm font-medium text-wood truncate">{p.name}</span>
                  <button
                    onClick={() => removePlayer(p.name)}
                    className="text-xs text-red-300 hover:text-red-500 border border-red-200 hover:border-red-400 px-2.5 py-1 rounded-full transition"
                  >Remove</button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
