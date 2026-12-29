import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { HourglassIcon } from './Icons';

// There is one live game per type, so players go straight into it. If the host
// has not started it yet, show a waiting screen and move on as soon as it appears.
export default function GameSelectRedirect({ gameType, title, route, Icon, legacyUntyped = false }) {
  const { availableGames, playerName } = useGame();
  const navigate = useNavigate();

  const games = availableGames.filter(g => g.gameType === gameType || (legacyUntyped && !g.gameType));
  const current = games[games.length - 1];

  useEffect(() => {
    if (playerName && current) navigate(`${route}/${current.id}`, { replace: true });
  }, [playerName, current, navigate, route]);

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

  return (
    <div className="min-h-screen flex flex-col">
      <div className="bg-sage px-4 py-6 text-center">
        <div className="mb-1"><Icon className="w-10 h-10" /></div>
        <h1 className="text-xl font-semibold text-white">{title}</h1>
      </div>
      <div className="flex flex-col items-center px-4 py-6">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow border border-sage-light/30 p-10 text-center">
            <div className="mb-3"><HourglassIcon className="w-12 h-12" /></div>
            <p className="font-semibold text-wood mb-1">Waiting for the host</p>
            <p className="text-sage-mid text-sm">{title} will open here as soon as the host starts it.</p>
          </div>
          <button onClick={() => navigate('/')} className="mt-6 w-full text-sm text-wood-light hover:text-wood-mid transition text-center">
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
