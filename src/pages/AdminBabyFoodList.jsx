import { useEffect, useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';

export default function AdminBabyFoodList() {
  const { api, adminGet } = useGame();
  const navigate = useNavigate();
  const [games, setGames] = useState([]);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  if (sessionStorage.getItem('adminAuthed') !== 'yes') return <Navigate to="/admin" replace />;

  const load = async () => {
    const data = await adminGet('/admin/games');
    setGames((data || []).filter(g => g.gameType === 'baby-food' && g.status !== 'archived'));
  };

  useEffect(() => { load(); }, []);

  const createGame = async e => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    await api('/admin/games', { name: newName.trim(), gameType: 'baby-food' });
    setNewName('');
    await load();
    setCreating(false);
  };

  const archiveGame = async id => {
    await api(`/admin/games/${id}/archive`);
    await load();
  };

  return (
    <div className="min-h-screen bg-canvas">
      <div className="bg-white shadow-sm px-4 py-3 flex items-center justify-between sticky top-0 z-10 border-b border-sage-light/30">
        <div>
          <div className="font-semibold text-wood text-base">Baby Food Games</div>
          <div className="text-xs text-sage-mid">Admin</div>
        </div>
        <button onClick={() => navigate('/admin/hub')} className="text-sm text-wood-light hover:text-wood-mid transition">← Hub</button>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-6 space-y-4">
        <form onSubmit={createGame} className="bg-white rounded-2xl shadow p-4 border border-sage-light/30 flex gap-2">
          <input
            value={newName}
            onChange={e => setNewName(e.target.value)}
            placeholder="New game name…"
            className="flex-1 bg-sage-pale border border-sage-light rounded-xl px-3 py-2 text-sm text-wood focus:outline-none focus:ring-2 focus:ring-sage-light"
          />
          <button
            type="submit"
            disabled={creating}
            className="bg-sage hover:bg-sage-mid text-white text-sm font-semibold px-4 py-2 rounded-xl transition"
          >
            Create
          </button>
        </form>

        {games.length === 0 && (
          <div className="text-center text-sage-mid py-10 text-sm">No games yet. Create one above.</div>
        )}

        {games.map(g => (
          <div key={g.id} className="bg-white rounded-2xl shadow p-4 border border-sage-light/30 flex items-center gap-3">
            <div className="flex-1">
              <div className="font-semibold text-wood">{g.name}</div>
              <div className="text-xs text-sage-mid mt-0.5">
                {g.itemCount} food{g.itemCount !== 1 ? 's' : ''} · {g.participantCount} player{g.participantCount !== 1 ? 's' : ''} · <span className="capitalize">{g.phase}</span>
              </div>
            </div>
            <button
              onClick={() => navigate(`/admin/baby-food/${g.id}`)}
              className="bg-sage hover:bg-sage-mid text-white text-sm font-semibold px-4 py-2 rounded-xl transition"
            >
              Manage
            </button>
            <button
              onClick={() => archiveGame(g.id)}
              className="text-xs text-wood-light hover:text-red-400 transition"
            >
              Archive
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
