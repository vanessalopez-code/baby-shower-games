import PlayerAvatar from './PlayerAvatar';
import { LeaderboardIcon, MedalIcon } from './Icons';

const MEDALS = [<MedalIcon rank={1} className="w-6 h-6" />, <MedalIcon rank={2} className="w-6 h-6" />, <MedalIcon rank={3} className="w-6 h-6" />];

export default function Leaderboard({ participants, playerName }) {
  const sorted = [...participants].sort((a, b) => b.totalScore - a.totalScore);

  return (
    <div className="bg-white rounded-2xl shadow p-5 border border-sage-light/30">
      <div className="text-center mb-5">
        <div className=" mb-1"><LeaderboardIcon className="w-12 h-12" /></div>
        <h2 className="text-xl font-semibold text-wood">Leaderboard</h2>
      </div>
      {sorted.length === 0 ? (
        <p className="text-center text-sage-mid">No scores yet.</p>
      ) : (
        <div className="space-y-2">
          {sorted.map((p, i) => (
            <div
              key={p.name}
              className={`flex items-center gap-3 p-3 rounded-xl ${
                p.name === playerName
                  ? 'bg-honey-pale border border-honey-light'
                  : i === 0
                  ? 'bg-wood-pale border border-wood-light/40'
                  : 'bg-canvas border border-sage-light/20'
              }`}
            >
              <span className="text-xl w-6 text-center flex-shrink-0">{MEDALS[i] || `${i + 1}`}</span>
              <PlayerAvatar avatar={p.avatar} size="sm" />
              <span className="flex-1 font-semibold text-wood min-w-0 truncate">
                {p.name}{' '}
                {p.name === playerName && <span className="text-xs text-honey font-normal">(you)</span>}
              </span>
              <div className="text-right flex-shrink-0">
                <span className={`text-lg font-bold ${i === 0 ? 'text-wood-mid' : p.name === playerName ? 'text-honey' : 'text-sage'}`}>
                  {p.totalScore}
                </span>
                <span className="text-xs text-sage-mid ml-1">pts</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
