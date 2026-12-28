import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';

export default function GameMomOrDad() {
  const { gameId } = useParams();
  const { state, playerName, joinGameRoom, submitGuess } = useGame();
  const navigate = useNavigate();
  const joinedRef = useRef(false);
  const [timeLeft, setTimeLeft] = useState(null);

  const gameState = state?.gameId === gameId ? state : null;
  const phase = gameState?.phase || 'lobby';
  const currentQ = gameState?.currentQuestion;

  useEffect(() => {
    if (!playerName) return;
    if (!joinedRef.current) {
      joinedRef.current = true;
      joinGameRoom(gameId, playerName);
    }
  }, [gameId, playerName, joinGameRoom]);

  // Timer countdown
  useEffect(() => {
    if (!currentQ?.endTime) { setTimeLeft(null); return; }
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((currentQ.endTime - Date.now()) / 1000));
      setTimeLeft(remaining);
    };
    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [currentQ?.endTime]);

  if (!playerName) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas">
        <div className="text-center p-8">
          <p className="text-wood mb-4">Enter your name on the home screen first.</p>
          <button onClick={() => navigate('/')} className="bg-sage text-white px-6 py-2 rounded-full font-semibold">Go Home</button>
        </div>
      </div>
    );
  }

  const myGuess = currentQ
    ? sessionStorage.getItem(`bs_mod_guess_${gameId}_${currentQ.id}`)
    : null;

  const handleGuess = (choice) => {
    if (!currentQ || phase !== 'active' || myGuess) return;
    sessionStorage.setItem(`bs_mod_guess_${gameId}_${currentQ.id}`, choice);
    submitGuess(choice);
  };

  const participants = gameState?.participants || [];
  const sortedPlayers = [...participants].sort((a, b) => b.totalScore - a.totalScore);
  const questionResults = gameState?.questionResults || [];
  const totalQuestions = gameState?.totalQuestions || 0;
  const currentQIndex = gameState?.currentQuestionIndex ?? -1;

  // --- Lobby ---
  if (phase === 'lobby') {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center px-4">
        <div className="text-5xl mb-4">👨‍👩‍👦</div>
        <h1 className="text-2xl font-semibold text-wood mb-2">{gameState?.gameName || 'Mom or Dad?'}</h1>
        <p className="text-sage-mid text-center mb-6">Waiting for the host to start…</p>
        <div className="bg-white rounded-2xl shadow border border-sage-light/30 px-6 py-4 w-full max-w-sm">
          <p className="text-sm text-sage-mid mb-3 text-center">{participants.length} player{participants.length !== 1 ? 's' : ''} joined</p>
          {participants.map(p => (
            <div key={p.name} className={`text-sm py-1 ${p.name === playerName ? 'font-semibold text-sage' : 'text-wood'}`}>
              {p.name === playerName ? '→ ' : ''}{p.name}
            </div>
          ))}
        </div>
        <button onClick={() => navigate('/')} className="mt-8 text-sm text-wood-light hover:text-wood-mid transition">← Home</button>
      </div>
    );
  }

  // --- Active ---
  if (phase === 'active' && currentQ) {
    const timer = currentQ.timer;
    const timerPct = timer && timeLeft !== null ? Math.max(0, (timeLeft / timer) * 100) : null;
    const timerColor = timerPct !== null
      ? timerPct > 50 ? 'bg-sage' : timerPct > 20 ? 'bg-yellow-400' : 'bg-red-400'
      : 'bg-sage';

    return (
      <div className="min-h-screen bg-canvas flex flex-col px-4 py-6">
        {/* Header */}
        <div className="text-center mb-2">
          <span className="text-xs text-sage-mid font-semibold uppercase tracking-wide">
            Question {currentQIndex + 1}{totalQuestions > 0 ? ` of ${totalQuestions}` : ''}
          </span>
        </div>

        {/* Timer bar */}
        {timerPct !== null && (
          <div className="w-full bg-sage-light/30 rounded-full h-2 mb-6">
            <div
              className={`h-2 rounded-full transition-all duration-250 ${timerColor}`}
              style={{ width: `${timerPct}%` }}
            />
          </div>
        )}

        {/* Question */}
        <div className="bg-white rounded-2xl shadow border border-sage-light/30 p-6 mb-6 flex-shrink-0">
          <p className="text-xl font-semibold text-wood text-center leading-snug">{currentQ.text}</p>
          {timeLeft !== null && (
            <p className={`text-center mt-3 font-mono font-bold text-lg ${timeLeft <= 10 ? 'text-red-400' : 'text-sage-mid'}`}>
              {timeLeft}s
            </p>
          )}
        </div>

        {/* Mom / Dad buttons */}
        {myGuess ? (
          <div className="text-center space-y-3">
            <div className={`inline-block px-6 py-4 rounded-2xl font-bold text-xl ${myGuess === 'mom' ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'}`}>
              You picked {myGuess === 'mom' ? '👩 Mom' : '👨 Dad'}
            </div>
            <p className="text-sage-mid text-sm">Waiting for others…</p>
            <div className="text-xs text-sage-mid">
              {participants.filter(p => p.hasGuessed).length} / {participants.length} guessed
            </div>
          </div>
        ) : (
          <div className="flex gap-4">
            <button
              onClick={() => handleGuess('mom')}
              className="flex-1 bg-pink-100 hover:bg-pink-200 active:scale-95 text-pink-700 font-bold text-2xl py-10 rounded-2xl border-2 border-pink-300 transition"
            >
              👩<br /><span className="text-lg">Mom</span>
            </button>
            <button
              onClick={() => handleGuess('dad')}
              className="flex-1 bg-blue-100 hover:bg-blue-200 active:scale-95 text-blue-700 font-bold text-2xl py-10 rounded-2xl border-2 border-blue-300 transition"
            >
              👨<br /><span className="text-lg">Dad</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  // --- Leaderboard / Reveal ---
  if (phase === 'leaderboard') {
    const lastResult = questionResults[questionResults.length - 1];
    const isGameOver = totalQuestions > 0 && currentQIndex + 1 >= totalQuestions;
    const winner = sortedPlayers[0];
    const isWinner = winner?.name === playerName;

    // Final winner screen after last question
    if (isGameOver) {
      return (
        <div className="min-h-screen bg-canvas px-4 py-10 flex flex-col items-center">
          <div className="text-center mb-6">
            <div className="text-6xl mb-3">🏆</div>
            <h1 className="text-2xl font-bold text-wood">Game Over!</h1>
            <p className="text-sage-mid mt-1">{gameState?.gameName}</p>
          </div>

          {/* Winner spotlight */}
          {winner && (
            <div className="w-full max-w-sm mb-6">
              <div className={`rounded-2xl shadow-lg p-6 text-center border-2 ${isWinner ? 'bg-sage text-white border-sage-mid' : 'bg-white border-sage-light'}`}>
                <div className="text-4xl mb-2">👑</div>
                <div className={`text-2xl font-bold mb-1 ${isWinner ? 'text-white' : 'text-wood'}`}>{winner.name}</div>
                <div className={`text-lg font-semibold ${isWinner ? 'text-sage-light' : 'text-sage'}`}>
                  {winner.totalScore} / {totalQuestions} correct
                </div>
                {isWinner && <div className="text-white/80 text-sm mt-2">That's you! 🎉</div>}
              </div>
            </div>
          )}

          {/* Final standings */}
          <div className="w-full max-w-sm bg-white rounded-2xl shadow border border-sage-light/30 p-5">
            <div className="text-xs font-semibold text-sage-mid uppercase tracking-wide mb-3">Final Standings</div>
            <div className="space-y-3">
              {sortedPlayers.map((p, i) => (
                <div key={p.name} className="flex items-center gap-3">
                  <span className={`text-base w-6 text-center ${i === 0 ? 'text-xl' : 'text-sm text-sage-mid font-bold'}`}>
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                  </span>
                  <span className={`flex-1 ${p.name === playerName ? 'font-semibold text-sage' : 'text-wood'}`}>{p.name}</span>
                  <span className="font-semibold text-sage text-sm">{p.totalScore} / {totalQuestions}</span>
                </div>
              ))}
            </div>
          </div>

          <button onClick={() => navigate('/')} className="mt-8 text-sm text-wood-light hover:text-wood-mid transition">← Back to Home</button>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-canvas px-4 py-6 space-y-5">
        <div className="text-center">
          <div className="text-3xl mb-1">🎉</div>
          <h2 className="text-xl font-semibold text-wood">{gameState?.gameName}</h2>
          {totalQuestions > 0 && (
            <p className="text-xs text-sage-mid mt-1">Question {currentQIndex + 1} of {totalQuestions}</p>
          )}
        </div>

        {/* Last question result */}
        {lastResult && (
          <div className="bg-white rounded-2xl shadow border border-sage-light/30 p-5 space-y-3">
            <div className="text-xs font-semibold text-sage-mid uppercase tracking-wide">Answer</div>
            <p className="font-semibold text-wood">{lastResult.text}</p>
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-lg ${lastResult.answer === 'mom' ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'}`}>
              {lastResult.answer === 'mom' ? '👩 Mom' : '👨 Dad'}
              <span className="text-sm font-normal ml-1">was correct!</span>
            </div>
            <div className="space-y-2 mt-2">
              {lastResult.guesses.map(g => (
                <div key={g.name} className="flex items-center gap-3 text-sm">
                  <span className={`text-base ${g.correct ? '' : 'opacity-40'}`}>
                    {g.guess === 'mom' ? '👩' : '👨'}
                  </span>
                  <span className={`flex-1 ${g.name === playerName ? 'font-semibold text-sage' : 'text-wood'}`}>{g.name}</span>
                  {g.correct
                    ? <span className="text-sage font-semibold">+1 pt ✓</span>
                    : <span className="text-wood-light">0 pts</span>
                  }
                </div>
              ))}
              {participants.filter(p => !lastResult.guesses.find(g => g.name === p.name)).map(p => (
                <div key={p.name} className="flex items-center gap-3 text-sm opacity-40">
                  <span>—</span>
                  <span className="flex-1 text-wood">{p.name}</span>
                  <span className="text-wood-light">no guess</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Standings */}
        <div className="bg-white rounded-2xl shadow border border-sage-light/30 p-5">
          <div className="text-xs font-semibold text-sage-mid uppercase tracking-wide mb-3">Standings</div>
          <div className="space-y-2">
            {sortedPlayers.map((p, i) => (
              <div key={p.name} className="flex items-center gap-3">
                <span className="text-sm font-bold text-sage-mid w-5">{i + 1}</span>
                <span className={`flex-1 text-sm ${p.name === playerName ? 'font-semibold text-sage' : 'text-wood'}`}>{p.name}</span>
                <span className="font-semibold text-sage text-sm">{p.totalScore} pts</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-center text-sage-mid text-sm">Waiting for host to continue…</p>
        <button onClick={() => navigate('/')} className="w-full text-sm text-wood-light hover:text-wood-mid transition text-center">← Home</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas">
      <div className="text-sage-mid">Connecting…</div>
    </div>
  );
}
