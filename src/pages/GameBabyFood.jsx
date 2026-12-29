import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import PlayerAvatar from '../components/PlayerAvatar';
import { BabyFoodIcon, CheckCircleIcon, MedalIcon, PartyIcon } from '../components/Icons';

export default function GameBabyFood() {
  const { gameId } = useParams();
  const { state, playerName, joinGameRoom, submitAll } = useGame();
  const navigate = useNavigate();

  const [guesses, setGuesses] = useState({}); // { [foodId]: flavorString }
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (playerName) joinGameRoom(gameId, playerName);
  }, [gameId, playerName]);

  const gameState = state?.gameId === gameId ? state : null;
  const phase = gameState?.phase;

  const meParticipant = gameState?.participants?.find(p => p.name === playerName);
  const hasSubmitted = meParticipant?.submitted || submitted;

  const foods = gameState?.foods || [];

  const handleGuess = (foodId, flavor) => {
    if (hasSubmitted) return;
    setGuesses(prev => ({ ...prev, [foodId]: flavor }));
  };

  const handleSubmit = () => {
    if (hasSubmitted) return;
    submitAll(guesses);
    setSubmitted(true);
    // Persist in sessionStorage
    sessionStorage.setItem(`bs_bf_submitted_${gameId}`, '1');
    sessionStorage.setItem(`bs_bf_guesses_${gameId}`, JSON.stringify(guesses));
  };

  // Restore from sessionStorage on mount
  useEffect(() => {
    if (sessionStorage.getItem(`bs_bf_submitted_${gameId}`) === '1') {
      setSubmitted(true);
      try {
        const saved = JSON.parse(sessionStorage.getItem(`bs_bf_guesses_${gameId}`) || '{}');
        setGuesses(saved);
      } catch {}
    }
  }, [gameId]);

  const allAnswered = foods.length > 0 && foods.every(f => guesses[f.id]);

  if (!gameState) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4">
        <div className=""><BabyFoodIcon className="w-12 h-12" /></div>
        <div className="text-wood font-semibold">Connecting…</div>
        <button onClick={() => navigate('/game/baby-food')} className="text-xs text-wood-light underline">Back</button>
      </div>
    );
  }

  if (phase === 'lobby') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 text-center">
        <div className=""><BabyFoodIcon className="w-14 h-14" /></div>
        <div className="font-semibold text-wood text-xl">{gameState.gameName}</div>
        <div className="text-sage-mid text-sm">Waiting for the host to start…</div>
        <div className="mt-4 text-xs text-wood-light">{gameState.participants?.length || 0} player{gameState.participants?.length !== 1 ? 's' : ''} in lobby</div>
      </div>
    );
  }

  if (phase === 'revealed') {
    const sorted = [...(gameState.participants || [])].sort((a, b) => b.totalScore - a.totalScore);
    const top3 = sorted.slice(0, 3);
    const medals = [<MedalIcon rank={1} className="w-6 h-6" />, <MedalIcon rank={2} className="w-6 h-6" />, <MedalIcon rank={3} className="w-6 h-6" />];
    return (
      <div className="min-h-screen flex flex-col items-center px-4 py-10">
        <div className="w-full bg-sage px-4 py-6 text-center -mx-4 -mt-10 mb-8 shadow-sm"
             style={{ marginLeft: '-1rem', marginRight: '-1rem', paddingLeft: '1rem', paddingRight: '1rem', width: 'calc(100% + 2rem)' }}>
          <div className=" mb-1"><PartyIcon className="w-10 h-10" /></div>
          <h1 className="text-xl font-semibold text-white">Answers Revealed!</h1>
          <p className="text-sage-light text-sm">{gameState.gameName}</p>
        </div>

        {/* Top 3 */}
        {top3.length > 0 && (
          <div className="w-full max-w-sm mb-6">
            <div className="text-xs font-semibold text-wood-mid uppercase tracking-wide mb-3 text-center">Top 3</div>
            <div className="space-y-2">
              {top3.map((p, i) => (
                <div key={p.name} className={`bg-white rounded-2xl shadow p-4 flex items-center gap-3 border ${i === 0 ? 'border-yellow-300' : 'border-sage-light/30'}`}>
                  <span className="text-2xl flex-shrink-0">{medals[i]}</span>
                  <PlayerAvatar avatar={p.avatar} size="sm" />
                  <span className="flex-1 font-semibold text-wood">{p.name}</span>
                  <span className="font-bold text-sage">{p.totalScore} pt{p.totalScore !== 1 ? 's' : ''}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Food answers */}
        <div className="w-full max-w-sm mb-6">
          <div className="text-xs font-semibold text-wood-mid uppercase tracking-wide mb-3">Answers</div>
          <div className="space-y-2">
            {foods.map(f => {
              const myGuess = guesses[f.id];
              const correct = myGuess === f.correctFlavor;
              return (
                <div key={f.id} className={`bg-white rounded-2xl shadow p-3 border ${correct ? 'border-sage/40' : 'border-red-200'}`}>
                  <div className="text-xs text-wood-light mb-1">Baby Food #{f.number}</div>
                  <div className="font-semibold text-sage">✓ {f.correctFlavor}</div>
                  {myGuess && myGuess !== f.correctFlavor && (
                    <div className="text-xs text-red-400 mt-0.5">Your guess: {myGuess}</div>
                  )}
                  {correct && <div className="text-xs text-sage mt-0.5">+1 pt ✓</div>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Full leaderboard */}
        {sorted.length > 3 && (
          <div className="w-full max-w-sm">
            <div className="text-xs font-semibold text-wood-mid uppercase tracking-wide mb-3">All Scores</div>
            <div className="bg-white rounded-2xl shadow p-4 border border-sage-light/30 space-y-2">
              {sorted.map((p, i) => (
                <div key={p.name} className="flex items-center gap-2 text-sm">
                  <span className="text-wood-light w-5 text-right flex-shrink-0">{i + 1}</span>
                  <PlayerAvatar avatar={p.avatar} size="sm" />
                  <span className={`flex-1 ${p.name === playerName ? 'font-bold text-sage' : 'text-wood'}`}>{p.name}</span>
                  <span className="font-semibold text-sage">{p.totalScore}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Active phase — show all foods, let player guess
  return (
    <div className="min-h-screen pb-32">
      <div className="bg-sage px-4 py-5 text-center shadow-sm mb-4">
        <div className=" mb-1"><BabyFoodIcon className="w-9 h-9" /></div>
        <div className="font-semibold text-white text-lg">{gameState.gameName}</div>
        <div className="text-sage-light text-sm">Guess the baby food flavor</div>
      </div>

      {hasSubmitted ? (
        <div className="text-center px-4 py-10">
          <div className=" mb-3"><CheckCircleIcon className="w-12 h-12" /></div>
          <div className="font-semibold text-wood text-lg">Guesses submitted!</div>
          <div className="text-sage-mid text-sm mt-1">Waiting for the host to reveal answers…</div>
          <div className="mt-4 space-y-2 max-w-sm mx-auto">
            {foods.map(f => (
              <div key={f.id} className="bg-white rounded-xl shadow p-3 border border-sage-light/30 flex gap-3 items-center text-sm">
                <span className="w-8 h-8 rounded-full bg-sage-pale flex items-center justify-center text-sm font-bold text-sage flex-shrink-0">#{f.number}</span>
                <span className="text-wood">{guesses[f.id] || <span className="text-wood-light italic">no guess</span>}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="px-4 space-y-5 max-w-sm mx-auto">
          {foods.map(f => (
            <div key={f.id} className="bg-white rounded-2xl shadow p-4 border border-sage-light/30">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-sage-pale flex items-center justify-center text-sm font-bold text-sage flex-shrink-0">#{f.number}</div>
                <span className="text-sm font-semibold text-wood">Baby Food #{f.number}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(f.options || []).map(opt => (
                  <button
                    key={opt}
                    onClick={() => handleGuess(f.id, opt)}
                    className={`py-2 px-3 rounded-xl text-sm font-medium border transition text-left ${
                      guesses[f.id] === opt
                        ? 'bg-sage text-white border-sage'
                        : 'bg-sage-pale text-wood border-sage-light hover:border-sage'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {!hasSubmitted && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-sage-light/30 px-4 py-4 shadow-lg">
          <div className="max-w-sm mx-auto">
            <div className="text-xs text-wood-light text-center mb-2">
              {Object.keys(guesses).length} / {foods.length} answered
            </div>
            <button
              onClick={handleSubmit}
              disabled={!allAnswered}
              className="w-full bg-sage hover:bg-sage-mid disabled:opacity-40 text-white font-semibold py-3 rounded-full transition"
            >
              Submit All Guesses
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
