import { useEffect, useState } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { BabyFoodIcon, BookmarkIcon, FlagIcon, LibraryIcon, PartyIcon } from '../components/Icons';

export default function AdminBabyFood() {
  const { gameId } = useParams();
  const { api, adminGet, API_URL, state, allPlayers } = useGame();
  const navigate = useNavigate();

  const [foods, setFoods] = useState([]);
  const [gameInfo, setGameInfo] = useState(null);
  const [fakeFlavorsCount, setFakeFlavorsCount] = useState(5);
  const [correct, setCorrect] = useState('');
  const [fakes, setFakes] = useState(['', '', '', '', '']);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [library, setLibrary] = useState([]);
  const [libOpen, setLibOpen] = useState(false);
  const [libSearch, setLibSearch] = useState('');
  const [saveToLib, setSaveToLib] = useState(false);

  if (sessionStorage.getItem('adminAuthed') !== 'yes') return <Navigate to="/admin" replace />;

  const gameState = state?.gameId === gameId ? state : null;
  const phase = gameState?.phase || gameInfo?.phase || 'lobby';

  const load = async () => {
    const [foodsData, gamesData, settingsData, libData] = await Promise.all([
      adminGet(`/admin/games/${gameId}/baby-foods`),
      adminGet('/admin/games'),
      adminGet(`/admin/games/${gameId}/settings`),
      adminGet('/admin/baby-food-library'),
    ]);
    setFoods(foodsData || []);
    const g = (gamesData || []).find(g => g.id === gameId);
    if (g) setGameInfo(g);
    const count = settingsData?.fakeFlavorsCount ?? 5;
    setFakeFlavorsCount(count);
    setFakes(Array(count).fill(''));
    setLibrary(libData || []);
  };

  const saveFakeFlavorsCount = async (count) => {
    setFakeFlavorsCount(count);
    setFakes(Array(count).fill(''));
    setCorrect('');
    await api(`/admin/games/${gameId}/settings`, { fakeFlavorsCount: count });
  };

  useEffect(() => { load(); }, [gameId]);

  const updateFake = (i, val) => {
    const updated = [...fakes];
    updated[i] = val;
    setFakes(updated);
  };

  const addFood = async e => {
    e.preventDefault();
    setError('');
    if (!correct.trim()) return setError('Enter the correct flavor');
    if (fakes.some(f => !f.trim())) return setError(`All ${fakeFlavorsCount} fake flavors are required`);
    setAdding(true);
    const result = await api(`/admin/games/${gameId}/baby-foods`, { correctFlavor: correct.trim(), fakeFlavors: fakes });
    if (result.ok) {
      if (saveToLib) {
        const secret = sessionStorage.getItem('adminSecret') || '';
        await fetch(`${API_URL}/admin/baby-food-library`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-admin-secret': secret },
          body: JSON.stringify({ correctFlavor: correct.trim(), fakeFlavors: fakes }),
        });
      }
      setCorrect('');
      setFakes(Array(fakeFlavorsCount).fill(''));
      setSaveToLib(false);
      await load();
    } else {
      setError(result.error || 'Failed to add food');
    }
    setAdding(false);
  };

  const deleteFood = async id => {
    await api(`/admin/games/${gameId}/baby-foods/${id}`, undefined, 'DELETE');
    await load();
  };

  const startGame = async () => {
    await api(`/admin/games/${gameId}/start-game`);
    await load();
  };

  const endGame = async () => {
    await api(`/admin/games/${gameId}/end-game`);
    await load();
  };

  const handleReset = async () => {
    if (!confirm('Reset this game? This clears all foods and scores.')) return;
    await api(`/admin/games/${gameId}/reset`, {});
    await load();
  };

  const logout = () => { sessionStorage.removeItem('adminAuthed'); navigate('/'); };

  const saveFoodToLibrary = async (food) => {
    const secret = sessionStorage.getItem('adminSecret') || '';
    const res = await fetch(`${API_URL}/admin/baby-food-library`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-secret': secret },
      body: JSON.stringify({ correctFlavor: food.correctFlavor, fakeFlavors: food.fakeFlavors }),
    });
    if (res.ok) {
      const libData = await adminGet('/admin/baby-food-library');
      setLibrary(libData || []);
    }
  };

  const addFromLibrary = async (item) => {
    const secret = sessionStorage.getItem('adminSecret') || '';
    await fetch(`${API_URL}/admin/games/${gameId}/baby-foods/from-library`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-secret': secret },
      body: JSON.stringify({ foodIds: [item.id] }),
    });
    await load();
  };

  const deleteFromLibrary = async (id) => {
    const secret = sessionStorage.getItem('adminSecret') || '';
    await fetch(`${API_URL}/admin/baby-food-library/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-secret': secret },
    });
    setLibrary(prev => prev.filter(f => f.id !== id));
  };

  const handleDragStart = (e, index) => {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };
  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };
  const handleDrop = async (e, dropIndex) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === dropIndex) { setDragIndex(null); setDragOverIndex(null); return; }
    const reordered = [...foods];
    const [moved] = reordered.splice(dragIndex, 1);
    reordered.splice(dropIndex, 0, moved);
    setFoods(reordered);
    setDragIndex(null); setDragOverIndex(null);
    const secret = sessionStorage.getItem('adminSecret') || '';
    await fetch(`${API_URL}/admin/games/${gameId}/reorder-foods`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-secret': secret },
      body: JSON.stringify({ ids: reordered.map(f => f.id) }),
    });
  };
  const handleDragEnd = () => { setDragIndex(null); setDragOverIndex(null); };

  const players = gameState?.participants || [];
  const submittedCount = players.filter(p => p.submitted).length;
  const totalPlayers = players.length > 0 ? players.length : allPlayers.length;

  return (
    <div className="min-h-screen bg-canvas pb-10">
      <div className="bg-white shadow-sm px-4 py-3 flex items-center justify-between sticky top-0 z-10 border-b border-sage-light/30">
        <div>
          <div className="font-semibold text-wood text-base">{gameInfo?.name || 'Baby Food Game'}</div>
          <div className="text-xs text-sage-mid">Admin · Baby Food</div>
        </div>
        <div className="flex gap-3 items-center">
          {players.length > 0 && <span className="text-xs text-sage-mid">{players.length} joined</span>}
          <button onClick={() => navigate('/admin/baby-food')} className="text-sm text-wood-light hover:text-wood-mid transition">← Games</button>
          <button onClick={logout} className="text-sm text-red-400 hover:text-red-500 transition">Logout</button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-5 space-y-5">

        {/* ── GAME SETTINGS ── */}
        <div className="bg-white rounded-2xl shadow border border-sage-light/30 overflow-hidden">
          <div className="bg-sage px-5 py-3">
            <h2 className="text-white font-semibold text-base">Game Settings</h2>
          </div>
          <div className="p-5 space-y-5">

            {/* Fake flavors count — always visible, editable only in lobby */}
            <div>
              <label className="block text-xs font-semibold text-wood-mid uppercase tracking-wide mb-3">Fake flavors per food</label>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <button type="button"
                    onClick={() => phase === 'lobby' && fakeFlavorsCount > 1 && saveFakeFlavorsCount(fakeFlavorsCount - 1)}
                    disabled={phase !== 'lobby' || fakeFlavorsCount <= 1}
                    className="w-8 h-8 rounded-full bg-sage-pale text-wood font-bold text-lg flex items-center justify-center disabled:opacity-30 hover:bg-sage-light transition"
                  >−</button>
                  <span className="w-6 text-center font-bold text-wood text-lg">{fakeFlavorsCount}</span>
                  <button type="button"
                    onClick={() => phase === 'lobby' && fakeFlavorsCount < 5 && saveFakeFlavorsCount(fakeFlavorsCount + 1)}
                    disabled={phase !== 'lobby' || fakeFlavorsCount >= 5}
                    className="w-8 h-8 rounded-full bg-sage-pale text-wood font-bold text-lg flex items-center justify-center disabled:opacity-30 hover:bg-sage-light transition"
                  >+</button>
                </div>
                <span className="text-xs text-sage-mid">Players pick from {fakeFlavorsCount + 1} options (1 correct + {fakeFlavorsCount} fake)</span>
              </div>
            </div>

            {/* Status chips + controls */}
            <div className="border-t border-sage-light/30 pt-4">
              {phase !== 'lobby' && (
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                    phase === 'active'   ? 'bg-sage-pale text-sage border-sage-light' :
                    phase === 'revealed' ? 'bg-honey-pale text-honey border-honey-light' :
                    'bg-wood-pale text-wood-mid border-wood-light/40'
                  }`}>{phase}</span>
                  {phase === 'active' && (
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                      submittedCount === totalPlayers && totalPlayers > 0
                        ? 'bg-sage-pale text-sage border-sage-light'
                        : 'bg-honey-pale text-honey border-honey-light'
                    }`}>
                      {submittedCount}/{totalPlayers} submitted{submittedCount === totalPlayers && totalPlayers > 0 ? ' ✓' : ' — waiting'}
                    </span>
                  )}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {phase === 'active' && (
                  <button onClick={endGame}
                    className="bg-wood-pale hover:bg-wood-light/30 text-wood-mid border border-wood-light/40 px-4 py-2 rounded-xl font-semibold text-sm transition">
                    <FlagIcon className="w-4 h-4 mr-1 align-text-bottom" />End Game & Reveal
                  </button>
                )}
                {phase === 'revealed' && (
                  <div className="flex items-center gap-2 text-sm text-sage font-medium">
                    <PartyIcon className="w-5 h-5" />Game complete! Answers revealed.
                  </div>
                )}
                <button onClick={handleReset}
                  className="bg-red-50 hover:bg-red-100 text-red-400 border border-red-200 px-4 py-2 rounded-xl font-semibold text-sm transition">
                  🗑 Reset All
                </button>
              </div>
            </div>

            {/* Save settings + Start game */}
            {phase === 'lobby' && (
              <>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => { setSettingsSaved(true); setTimeout(() => setSettingsSaved(false), 2000); }}
                    className="flex-1 bg-honey-pale hover:bg-honey-light/40 text-honey border border-honey-light font-semibold py-2.5 rounded-full text-sm transition"
                  >Save Settings</button>
                  {settingsSaved && <span className="text-sm text-sage font-medium">✓ Saved</span>}
                </div>
                <button
                  onClick={startGame}
                  disabled={foods.length === 0}
                  className="w-full bg-sage hover:bg-sage-mid disabled:opacity-40 text-white font-semibold py-3.5 rounded-full text-base transition"
                >
                  {foods.length === 0 ? 'Add foods below to start' : `▶  Start Game (${foods.length} food${foods.length !== 1 ? 's' : ''})`}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Players */}
        {players.length > 0 && (
          <div className="bg-white rounded-2xl shadow border border-sage-light/30 overflow-hidden">
            <div className="bg-sage px-5 py-3">
              <h2 className="text-white font-semibold text-base">Players <span className="font-normal text-white/70 text-sm">({players.length})</span></h2>
            </div>
            <div className="p-4 space-y-1">
              {players.sort((a, b) => b.totalScore - a.totalScore).map((p, i) => (
                <div key={p.name} className="flex items-center gap-2 text-sm">
                  <span className="text-wood-light w-4">{i + 1}</span>
                  <span className="flex-1 text-wood font-medium">{p.name}</span>
                  {phase === 'active' && <span className="text-xs text-sage-mid">{p.submitted ? '✓ submitted' : 'guessing…'}</span>}
                  {phase === 'revealed' && <span className="font-semibold text-sage">{p.totalScore} pt{p.totalScore !== 1 ? 's' : ''}</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Baby Food Library */}
        <div className="bg-white rounded-2xl shadow border border-sage-light/30 overflow-hidden">
            <button
              type="button"
              onClick={() => setLibOpen(o => !o)}
              className="w-full bg-sage px-5 py-3 flex items-center justify-between"
            >
              <h2 className="text-white font-semibold text-base">Food Library <span className="font-normal text-white/70 text-sm">({library.length})</span></h2>
              <span className="text-white/70 text-sm">{libOpen ? '▲' : '▼'}</span>
            </button>
            {libOpen && (
              <div>
                <div className="px-4 pt-3 pb-2">
                  <input
                    value={libSearch}
                    onChange={e => setLibSearch(e.target.value)}
                    placeholder="Search library…"
                    className="w-full bg-sage-pale border border-sage-light rounded-xl px-3 py-2 text-sm text-wood focus:outline-none focus:ring-2 focus:ring-sage-light"
                  />
                </div>
                {library.length === 0 ? (
                  <p className="px-4 pb-4 text-sm text-sage-mid">No foods in library yet. Fill out the form below and save to library.</p>
                ) : (
                  <div className="divide-y divide-sage-light/20">
                    {library
                      .filter(f => !libSearch || f.correctFlavor.toLowerCase().includes(libSearch.toLowerCase()))
                      .map(f => {
                        const alreadyInGame = foods.some(gf => gf.correctFlavor.toLowerCase() === f.correctFlavor.toLowerCase());
                        return (
                          <div key={f.id} className="flex items-start gap-3 px-4 py-3">
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-semibold text-sage">✓ {f.correctFlavor}</div>
                              <div className="text-xs text-wood-light mt-0.5 truncate">{f.fakeFlavors.join(', ')}</div>
                            </div>
                            <div className="flex gap-2 flex-shrink-0">
                              <button
                                onClick={() => addFromLibrary(f)}
                                disabled={alreadyInGame}
                                className="text-xs bg-sage-pale hover:bg-sage-light/40 text-sage border border-sage-light px-2.5 py-1 rounded-full disabled:opacity-40 transition"
                              >{alreadyInGame ? 'Added' : '+ Add'}</button>
                              <button
                                onClick={() => deleteFromLibrary(f.id)}
                                className="text-xs text-red-300 hover:text-red-500 transition"
                              >✕</button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}
          </div>

        {/* Add food form */}
        <form onSubmit={addFood} className="bg-white rounded-2xl shadow border border-sage-light/30 overflow-hidden">
            <div className="bg-sage px-5 py-3">
              <h2 className="text-white font-semibold text-base">Add Baby Food <span className="font-normal text-white/70 text-sm">#{foods.length + 1}</span></h2>
            </div>
            <div className="p-4 space-y-3">
            {error && <div className="text-xs text-red-500">{error}</div>}

            <div>
              <label className="text-xs text-wood-mid block mb-1">Correct Flavor</label>
              <input
                value={correct}
                onChange={e => setCorrect(e.target.value)}
                placeholder="e.g. Sweet Potato"
                className="w-full bg-sage-pale border border-sage-light rounded-xl px-3 py-2 text-sm text-wood focus:outline-none focus:ring-2 focus:ring-sage-light"
              />
            </div>

            <div>
              <label className="text-xs text-wood-mid block mb-1">{fakeFlavorsCount} Fake Flavor{fakeFlavorsCount !== 1 ? 's' : ''}</label>
              <div className="space-y-2">
                {fakes.map((f, i) => (
                  <input
                    key={i}
                    value={f}
                    onChange={e => updateFake(i, e.target.value)}
                    placeholder={`Fake flavor ${i + 1}`}
                    className="w-full bg-sage-pale border border-sage-light rounded-xl px-3 py-2 text-sm text-wood focus:outline-none focus:ring-2 focus:ring-sage-light"
                  />
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={saveToLib} onChange={e => setSaveToLib(e.target.checked)}
                className="w-4 h-4 accent-sage rounded" />
              <span className="text-sm text-wood-mid">Save to food library</span>
            </label>
            <button
              type="submit"
              disabled={adding}
              className="w-full bg-sage hover:bg-sage-mid disabled:opacity-40 text-white font-semibold py-2 rounded-full transition"
            >
              Add Food
            </button>
            </div>
          </form>

        {/* Food list */}
        {foods.length > 0 && (
          <div className="bg-white rounded-2xl shadow border border-sage-light/30 overflow-hidden">
            <div className="bg-sage px-5 py-3 flex items-center justify-between">
              <h2 className="text-white font-semibold text-base">Baby Foods <span className="font-normal text-white/70 text-sm">({foods.length})</span></h2>
              {phase === 'lobby' && <span className="text-white/60 text-xs">drag to reorder</span>}
            </div>
            <div className="divide-y divide-sage-light/20">
              {foods.map((f, idx) => (
                <div
                  key={f.id}
                  draggable={phase === 'lobby'}
                  onDragStart={phase === 'lobby' ? e => handleDragStart(e, idx) : undefined}
                  onDragOver={e => handleDragOver(e, idx)}
                  onDrop={e => handleDrop(e, idx)}
                  onDragEnd={handleDragEnd}
                  className={`flex gap-3 items-start px-4 py-3 transition ${
                    dragOverIndex === idx && dragIndex !== idx ? 'bg-honey-pale' :
                    dragIndex === idx ? 'opacity-40' : ''
                  }`}
                >
                  <div className={`text-lg select-none leading-none mt-0.5 flex-shrink-0 ${phase === 'lobby' ? 'cursor-grab active:cursor-grabbing text-sage-light' : 'text-canvas'}`}>⠿</div>
                  <div className="w-6 h-6 rounded-full bg-sage-pale flex items-center justify-center text-xs font-bold text-sage flex-shrink-0 mt-0.5">{f.number}</div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-sage">✓ {f.correctFlavor}</div>
                    <div className="text-xs text-wood-light mt-0.5">{f.fakeFlavors.join(', ')}</div>
                  </div>
                  {phase === 'lobby' && (
                    <>
                      {library.some(l => l.correctFlavor.toLowerCase() === f.correctFlavor.toLowerCase()) ? (
                        <span className="text-sage-mid flex-shrink-0" title="In library"><LibraryIcon className="w-5 h-5" /></span>
                      ) : (
                        <button onClick={() => saveFoodToLibrary(f)} className="text-sage-mid hover:text-sage transition flex-shrink-0" title="Save to library"><BookmarkIcon className="w-5 h-5" /></button>
                      )}
                      <button onClick={() => deleteFood(f.id)} className="text-xs text-red-300 hover:text-red-500 transition flex-shrink-0">✕</button>
                    </>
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
