import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { LiveDot } from './Icons';

// Admin landing page for one game type. A party has a single live game per
// type: start it with one tap (no naming), and archive it when finished to
// start a fresh one.
export default function AdminGameTypeHome({ gameType, title, route, noun, Icon, legacyUntyped = false }) {
  const { api, adminGet } = useGame();
  const navigate = useNavigate();
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const fetchGames = useCallback(async () => {
    try {
      const data = await adminGet('/admin/games');
      const mine = Array.isArray(data)
        ? data.filter(g => g.gameType === gameType || (legacyUntyped && !g.gameType))
        : [];
      setGames(mine);
    } finally {
      setLoading(false);
    }
  }, [adminGet, gameType, legacyUntyped]);

  useEffect(() => { fetchGames(); }, [fetchGames]);

  if (sessionStorage.getItem('adminAuthed') !== 'yes') {
    return <Navigate to="/admin" replace />;
  }

  const activeGames = games.filter(g => g.status === 'active');
  const archivedGames = games.filter(g => g.status === 'archived').reverse();
  const hasActive = activeGames.length > 0;

  const handleStart = async () => {
    setBusy(true); setError('');
    const res = await api('/admin/games', { gameType });
    setBusy(false);
    if (res.ok) navigate(`${route}/${res.game.id}`);
    else if (res.game?.id) navigate(`${route}/${res.game.id}`);
    else setError(res.error || 'Could not start the game');
  };

  const handleArchive = async gameId => {
    if (!confirm(`Archive this ${title} game? Players won't be able to join it, and you can start a fresh one.`)) return;
    await api(`/admin/games/${gameId}/archive`, {});
    fetchGames();
  };

  const handleRestore = async gameId => {
    setError('');
    const res = await api(`/admin/games/${gameId}/unarchive`, {});
    if (!res.ok) setError(res.error || 'Could not restore this game');
    fetchGames();
  };

  const logout = () => {
    sessionStorage.removeItem('adminAuthed');
    navigate('/');
  };

  const phaseLabel = phase => {
    if (phase === 'lobby') return { label: 'Not started', cls: 'bg-wood-pale text-wood-mid border-wood-light/40' };
    if (phase === 'active') return { label: <><LiveDot /> Live</>, cls: 'bg-sage-pale text-sage border-sage-light' };
    if (phase === 'leaderboard') return { label: 'Finished', cls: 'bg-honey-pale text-honey border-honey-light' };
    if (phase === 'revealed') return { label: 'Finished', cls: 'bg-honey-pale text-honey border-honey-light' };
    return { label: phase, cls: 'bg-canvas text-sage-mid border-sage-light/30' };
  };

  const plural = (n, word) => `${n} ${word}${n !== 1 ? 's' : ''}`;

  return (
    <div className="min-h-screen bg-canvas pb-16">
      <div className="bg-white shadow-sm px-4 py-3 flex items-center justify-between sticky top-0 z-10 border-b border-sage-light/30">
        <div>
          <div className="font-semibold text-wood text-base">{title}</div>
          <div className="text-xs text-sage-mid">Admin</div>
        </div>
        <div className="flex gap-3 items-center">
          <button onClick={() => navigate('/admin/hub')} className="text-sm text-wood-light hover:text-wood-mid transition">← Admin</button>
          <button onClick={logout} className="text-sm text-red-400 hover:text-red-500 transition">Logout</button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-5 space-y-5">
        {error && <p className="text-sm text-red-400">{error}</p>}

        {loading ? (
          <div className="text-center py-10 text-sage-mid text-sm">Loading…</div>
        ) : hasActive ? (
          <div className="space-y-3">
            {activeGames.map(g => {
              const { label, cls } = phaseLabel(g.phase);
              const finished = g.phase === 'leaderboard' || g.phase === 'revealed';
              return (
                <div key={g.id} className="bg-white rounded-2xl shadow border border-sage-light/30 overflow-hidden">
                  <div className="p-5 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-sage-pale flex items-center justify-center flex-shrink-0"><Icon className="w-10 h-10" /></div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-wood text-lg">{title}</div>
                      <div className="flex flex-wrap gap-2 mt-1.5">
                        <span className={`text-xs px-2 py-0.5 rounded-full border font-semibold ${cls}`}>{label}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full border border-sage-light/30 text-sage-mid">{plural(g.itemCount, noun)}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full border border-sage-light/30 text-sage-mid">{plural(g.participantCount, 'player')}</span>
                      </div>
                    </div>
                  </div>
                  {finished && (
                    <p className="px-5 pb-3 text-xs text-sage-mid">This game is finished. Leave it up so guests can see the results, or archive it to start a new one.</p>
                  )}
                  <div className="flex border-t border-sage-light/20">
                    <button
                      onClick={() => navigate(`${route}/${g.id}`)}
                      className="flex-1 py-3 text-sm font-semibold text-sage hover:bg-sage-pale transition text-center"
                    >
                      Manage →
                    </button>
                    <button
                      onClick={() => handleArchive(g.id)}
                      className="px-5 py-3 text-sm text-wood-light hover:text-red-400 hover:bg-red-50 border-l border-sage-light/20 transition"
                    >
                      Archive
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow border border-sage-light/30 p-8 text-center">
            <div className="mb-3"><Icon className="w-14 h-14" /></div>
            <p className="text-wood font-semibold mb-1">No {title} game running</p>
            <p className="text-sage-mid text-sm mb-5">Start one and add your {noun}s.</p>
            <button
              onClick={handleStart}
              disabled={busy}
              className="w-full bg-sage hover:bg-sage-mid disabled:opacity-40 text-white font-semibold py-3 rounded-full text-base transition"
            >
              {busy ? 'Starting…' : `Start ${title}`}
            </button>
          </div>
        )}

        {archivedGames.length > 0 && (
          <div>
            <h2 className="text-xs font-semibold text-wood-mid uppercase tracking-wide mb-3">Archived</h2>
            <div className="space-y-2">
              {archivedGames.map(g => (
                <div key={g.id} className="bg-white rounded-2xl border border-sage-light/20 p-4 flex items-center gap-3 opacity-60">
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-wood text-sm truncate">
                      {title} · {new Date(g.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </div>
                    <div className="text-xs text-sage-mid">{plural(g.itemCount, noun)} · {plural(g.participantCount, 'player')}</div>
                  </div>
                  {!hasActive && (
                    <button
                      onClick={() => handleRestore(g.id)}
                      className="text-xs text-sage border border-sage-light px-3 py-1.5 rounded-full hover:bg-sage-pale transition shrink-0"
                    >
                      Restore
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
