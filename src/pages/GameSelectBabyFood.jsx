import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { BabyFoodIcon, LiveDot } from '../components/Icons';

export default function GameSelectBabyFood() {
  const { availableGames, playerName } = useGame();
  const navigate = useNavigate();

  const games = availableGames.filter(g => g.gameType === 'baby-food');

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-10">
      <div className="w-full bg-sage px-4 py-6 text-center -mx-4 -mt-10 mb-8 shadow-sm"
           style={{ marginLeft: '-1rem', marginRight: '-1rem', paddingLeft: '1rem', paddingRight: '1rem', width: 'calc(100% + 2rem)' }}>
        <div className=" mb-2"><BabyFoodIcon className="w-12 h-12" /></div>
        <h1 className="text-2xl font-semibold text-white">Baby Food</h1>
        <p className="text-sage-light text-sm mt-1">Guess the baby food</p>
      </div>

      <div className="w-full max-w-sm space-y-3">
        {games.length === 0 && (
          <div className="text-center text-sage-mid py-10 text-sm">No games available yet. Ask your host!</div>
        )}
        {games.map(g => (
          <button
            key={g.id}
            onClick={() => navigate(`/game/baby-food/${g.id}`)}
            className="w-full bg-white rounded-2xl shadow p-4 flex items-center gap-4 text-left hover:shadow-md hover:border-sage-mid border border-sage-light/30 transition"
          >
            <div className="flex-1">
              <div className="font-semibold text-wood">{g.name}</div>
              <div className="text-xs text-sage-mid mt-0.5 capitalize">{g.phase} · {g.participantCount} player{g.participantCount !== 1 ? 's' : ''}</div>
            </div>
            {g.phase === 'active' && (
              <span className="bg-sage-pale text-sage text-xs font-semibold px-2 py-0.5 rounded-full border border-sage-light"><LiveDot className="mr-1" />Live</span>
            )}
          </button>
        ))}
      </div>

      <button onClick={() => navigate('/')} className="mt-10 text-xs text-wood-light hover:text-wood-mid transition">← Back</button>
    </div>
  );
}
