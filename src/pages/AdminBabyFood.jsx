import { useEffect, useState } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { BabyFoodIcon, FlagIcon, PartyIcon } from '../components/Icons';

export default function AdminBabyFood() {
  const { gameId } = useParams();
  const { api, adminGet, state } = useGame();
  const navigate = useNavigate();

  const [foods, setFoods] = useState([]);
  const [gameInfo, setGameInfo] = useState(null);
  const [fakeFlavorsCount, setFakeFlavorsCount] = useState(5);
  const [correct, setCorrect] = useState('');
  const [fakes, setFakes] = useState(['', '', '', '', '']);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  if (sessionStorage.getItem('adminAuthed') !== 'yes') return <Navigate to="/admin" replace />;

  const gameState = state?.gameId === gameId ? state : null;
  const phase = gameState?.phase || gameInfo?.phase || 'lobby';

  const load = async () => {
    const [foodsData, gamesData, settingsData] = await Promise.all([
      adminGet(`/admin/games/${gameId}/baby-foods`),
      adminGet('/admin/games'),
      adminGet(`/admin/games/${gameId}/settings`),
    ]);
    setFoods(foodsData || []);
    const g = (gamesData || []).find(g => g.id === gameId);
    if (g) setGameInfo(g);
    const count = settingsData?.fakeFlavorsCount ?? 5;
    setFakeFlavorsCount(count);
    setFakes(Array(count).fill(''));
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
      setCorrect('');
      setFakes(['', '', '', '', '']);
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
  };

  const endGame = async () => {
    await api(`/admin/games/${gameId}/end-game`);
  };

  const players = gameState?.participants || [];
  const submittedCount = players.filter(p => p.submitted).length;

  return (
    <div className="min-h-screen bg-canvas pb-10">
      <div className="bg-white shadow-sm px-4 py-3 flex items-center justify-between sticky top-0 z-10 border-b border-sage-light/30">
        <div>
          <div className="font-semibold text-wood text-base">{gameInfo?.name || 'Baby Food Game'}</div>
          <div className="text-xs text-sage-mid capitalize">{phase}</div>
        </div>
        <button onClick={() => navigate('/admin/baby-food')} className="text-sm text-wood-light hover:text-wood-mid transition">← Back</button>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-6 space-y-6">

        {/* Phase controls */}
        {phase === 'lobby' && (
          <div className="bg-white rounded-2xl shadow p-4 border border-sage-light/30">
            <div className="text-sm text-wood-mid mb-3">Add all baby foods below, then start the game when ready.</div>
            <button
              onClick={startGame}
              disabled={foods.length === 0}
              className="w-full bg-sage hover:bg-sage-mid disabled:opacity-40 text-white font-semibold py-3 rounded-full transition"
            >
              <BabyFoodIcon className="w-5 h-5 mr-1 align-text-bottom" />Start Game ({foods.length} food{foods.length !== 1 ? 's' : ''})
            </button>
          </div>
        )}

        {phase === 'active' && (
          <div className="bg-white rounded-2xl shadow p-4 border border-sage-light/30">
            <div className="text-sm text-wood-mid mb-1">Game is live. Participants are submitting guesses.</div>
            <div className="text-xs text-sage-mid mb-3">{submittedCount} / {players.length} submitted</div>
            <button
              onClick={endGame}
              className="w-full bg-wood hover:bg-wood-mid text-white font-semibold py-3 rounded-full transition"
            >
              <FlagIcon className="w-5 h-5 mr-1 align-text-bottom" />End Game & Reveal Answers
            </button>
          </div>
        )}

        {phase === 'revealed' && (
          <div className="bg-white rounded-2xl shadow p-4 border border-sage-light/30 text-center">
            <div className=" mb-1"><PartyIcon className="w-9 h-9" /></div>
            <div className="font-semibold text-wood">Game complete! Answers revealed.</div>
          </div>
        )}

        {/* Players */}
        {players.length > 0 && (
          <div className="bg-white rounded-2xl shadow p-4 border border-sage-light/30">
            <div className="text-xs font-semibold text-wood-mid uppercase tracking-wide mb-3">Players ({players.length})</div>
            <div className="space-y-1">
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

        {/* Food list */}
        {foods.length > 0 && (
          <div className="bg-white rounded-2xl shadow p-4 border border-sage-light/30">
            <div className="text-xs font-semibold text-wood-mid uppercase tracking-wide mb-3">Baby Foods ({foods.length})</div>
            <div className="space-y-3">
              {foods.map(f => (
                <div key={f.id} className="flex gap-3 items-start">
                  <div className="w-8 h-8 rounded-full bg-sage-pale flex items-center justify-center text-sm font-bold text-sage flex-shrink-0">#{f.number}</div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-sage">✓ {f.correctFlavor}</div>
                    <div className="text-xs text-wood-light mt-0.5">{f.fakeFlavors.join(', ')}</div>
                  </div>
                  {phase === 'lobby' && (
                    <button onClick={() => deleteFood(f.id)} className="text-xs text-red-300 hover:text-red-500 transition flex-shrink-0">✕</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Settings */}
        {phase === 'lobby' && (
          <div className="bg-white rounded-2xl shadow p-4 border border-sage-light/30">
            <div className="text-xs font-semibold text-wood-mid uppercase tracking-wide mb-3">Game Settings</div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-wood">Fake flavors per food</div>
                <div className="text-xs text-sage-mid">Players pick from {fakeFlavorsCount + 1} options (1 correct + {fakeFlavorsCount} fake)</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fakeFlavorsCount > 1 && saveFakeFlavorsCount(fakeFlavorsCount - 1)}
                  disabled={fakeFlavorsCount <= 1}
                  className="w-8 h-8 rounded-full bg-sage-pale text-wood font-bold text-lg flex items-center justify-center disabled:opacity-30 hover:bg-sage-light transition"
                >−</button>
                <span className="w-6 text-center font-bold text-wood text-lg">{fakeFlavorsCount}</span>
                <button
                  type="button"
                  onClick={() => fakeFlavorsCount < 5 && saveFakeFlavorsCount(fakeFlavorsCount + 1)}
                  disabled={fakeFlavorsCount >= 5}
                  className="w-8 h-8 rounded-full bg-sage-pale text-wood font-bold text-lg flex items-center justify-center disabled:opacity-30 hover:bg-sage-light transition"
                >+</button>
              </div>
            </div>
          </div>
        )}

        {/* Add food form */}
        {phase === 'lobby' && (
          <form onSubmit={addFood} className="bg-white rounded-2xl shadow p-4 border border-sage-light/30 space-y-3">
            <div className="text-xs font-semibold text-wood-mid uppercase tracking-wide">Add Baby Food #{foods.length + 1}</div>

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

            <button
              type="submit"
              disabled={adding}
              className="w-full bg-sage hover:bg-sage-mid disabled:opacity-40 text-white font-semibold py-2 rounded-full transition"
            >
              Add Food
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
