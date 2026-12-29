import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import PlayerAvatar from '../components/PlayerAvatar';
import AvatarPicker from '../components/AvatarPicker';


export default function Home() {
  const { playerName, joinGame, availableGames, avatar, setAvatar, showerConfig, allPlayers } = useGame();
  const [nameInput, setNameInput] = useState(playerName || '');
  const [joined, setJoined] = useState(!!playerName);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editName, setEditName] = useState(playerName || '');
  const navigate = useNavigate();

  const handleJoin = e => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    joinGame(nameInput.trim());
    setJoined(true);
  };

  const handleSaveProfile = e => {
    e.preventDefault();
    if (!editName.trim()) return;
    joinGame(editName.trim());
    setShowProfileModal(false);
  };

  const openProfileModal = () => {
    setEditName(playerName || '');
    setShowProfileModal(true);
  };

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-10">
      {/* Header */}
      <div className="w-full bg-sage flex items-center justify-between px-4 py-3 -mx-4 -mt-10 mb-8"
           style={{ marginLeft: '-1rem', marginRight: '-1rem', paddingLeft: '1rem', paddingRight: '1rem', width: 'calc(100% + 2rem)' }}>
        {/* Logo left */}
        <img src="/logo.webp" alt="binkk" className="h-9 w-auto" />

        {/* Shower name center */}
        {showerConfig.name && (
          <p className="text-oat/80 text-xs font-medium absolute left-1/2 -translate-x-1/2">{showerConfig.name}</p>
        )}

        {/* Profile avatar right */}
        {joined ? (
          <button onClick={openProfileModal} className="flex-shrink-0 focus:outline-none">
            <div className="w-10 h-10 rounded-full ring-2 ring-oat/60 overflow-hidden flex items-center justify-center bg-sage-mid">
              <PlayerAvatar avatar={avatar} size="md" />
            </div>
          </button>
        ) : (
          <button
            onClick={() => {}}
            className="w-10 h-10 rounded-full ring-2 ring-oat/40 bg-sage-mid flex items-center justify-center text-oat/60 text-lg flex-shrink-0"
          >
            👤
          </button>
        )}
      </div>

      {/* Profile edit modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 px-4 pb-6 sm:pb-0"
             onClick={e => e.target === e.currentTarget && setShowProfileModal(false)}>
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-wood text-lg">Your Profile</h2>
              <button onClick={() => setShowProfileModal(false)} className="text-wood-light hover:text-wood text-xl leading-none">✕</button>
            </div>
            <form onSubmit={handleSaveProfile}>
              <label className="block text-xs font-semibold text-wood-mid uppercase tracking-wide mb-2">Name</label>
              <input
                type="text"
                value={editName}
                onChange={e => setEditName(e.target.value)}
                className="w-full bg-sage-pale border border-sage-light rounded-xl px-4 py-3 text-base text-wood focus:outline-none focus:ring-2 focus:ring-sage-light mb-4 placeholder-sage-mid"
                autoFocus
              />
              <label className="block text-xs font-semibold text-wood-mid uppercase tracking-wide mb-2">Photo / Icon</label>
              <AvatarPicker
                avatar={avatar}
                onChange={val => setAvatar(val)}
              />
              <button
                type="submit"
                className="w-full bg-sage hover:bg-sage-mid text-white font-semibold py-3 rounded-full text-base transition mt-4"
              >
                Save
              </button>
            </form>
          </div>
        </div>
      )}

      {!joined && (
        <form onSubmit={handleJoin} className="bg-white rounded-2xl shadow p-6 w-full max-w-sm mb-8 border border-sage-light/30">
          <label className="block text-xs font-semibold text-wood-mid uppercase tracking-wide mb-2">What's your name?</label>
          <input
            type="text"
            value={nameInput}
            onChange={e => setNameInput(e.target.value)}
            placeholder="Enter your name"
            className="w-full bg-sage-pale border border-sage-light rounded-xl px-4 py-3 text-lg text-wood focus:outline-none focus:ring-2 focus:ring-sage-light mb-4 placeholder-sage-mid"
            autoFocus
          />
          <button
            type="submit"
            className="w-full bg-sage hover:bg-sage-mid text-white font-semibold py-3 rounded-full text-base transition"
          >
            Join the Party
          </button>
        </form>
      )}

      <div className="w-full max-w-md space-y-3">
        <h2 className="text-xs font-semibold text-wood-mid uppercase tracking-wide mb-3">Choose a Game</h2>

        {/* Price Is Right */}
        {(() => {
          const pirGames = availableGames.filter(g => !g.gameType || g.gameType === 'price-is-right');
          return (
            <button
              onClick={() => joined && navigate('/game/price-is-right')}
              className={`w-full bg-white rounded-2xl shadow p-4 flex items-center gap-4 text-left transition border border-sage-light/30 ${!joined ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md hover:border-sage-mid cursor-pointer'}`}
            >
              <div className="w-12 h-12 rounded-xl bg-sage-pale flex items-center justify-center text-2xl flex-shrink-0">💰</div>
              <div>
                <div className="font-semibold text-wood text-base">Price Is Right</div>
                <div className="text-sm text-sage-mid">Guess the price of baby items!</div>
                {pirGames.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {pirGames.some(g => g.phase === 'active') && (
                      <span className="inline-block bg-sage-pale text-sage text-xs font-semibold px-2 py-0.5 rounded-full border border-sage-light">🟢 Live now</span>
                    )}
                    <span className="inline-block bg-wood-pale text-wood-mid text-xs font-semibold px-2 py-0.5 rounded-full border border-wood-light/40">
                      {pirGames.length} game{pirGames.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                )}
              </div>
            </button>
          );
        })()}

        {/* Mom or Dad */}
        {(() => {
          const modGames = availableGames.filter(g => g.gameType === 'mom-or-dad');
          return (
            <button
              onClick={() => joined && navigate('/game/mom-or-dad')}
              className={`w-full bg-white rounded-2xl shadow p-4 flex items-center gap-4 text-left transition border border-sage-light/30 ${!joined ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md hover:border-sage-mid cursor-pointer'}`}
            >
              <div className="w-12 h-12 rounded-xl bg-sage-pale flex items-center justify-center text-2xl flex-shrink-0">👨‍👩‍👦</div>
              <div>
                <div className="font-semibold text-wood text-base">Mommy or Daddy?</div>
                <div className="text-sm text-sage-mid">Guess who</div>
                {modGames.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {modGames.some(g => g.phase === 'active') && (
                      <span className="inline-block bg-sage-pale text-sage text-xs font-semibold px-2 py-0.5 rounded-full border border-sage-light">🟢 Live now</span>
                    )}
                    <span className="inline-block bg-wood-pale text-wood-mid text-xs font-semibold px-2 py-0.5 rounded-full border border-wood-light/40">
                      {modGames.length} game{modGames.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                )}
              </div>
            </button>
          );
        })()}

        {/* Baby Food */}
        {(() => {
          const bfGames = availableGames.filter(g => g.gameType === 'baby-food');
          return (
            <button
              onClick={() => joined && navigate('/game/baby-food')}
              className={`w-full bg-white rounded-2xl shadow p-4 flex items-center gap-4 text-left transition border border-sage-light/30 ${!joined ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md hover:border-sage-mid cursor-pointer'}`}
            >
              <div className="w-12 h-12 rounded-xl bg-sage-pale flex items-center justify-center text-2xl flex-shrink-0">🍼</div>
              <div>
                <div className="font-semibold text-wood text-base">Baby Food</div>
                <div className="text-sm text-sage-mid">Guess the baby food</div>
                {bfGames.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {bfGames.some(g => g.phase === 'active') && (
                      <span className="inline-block bg-sage-pale text-sage text-xs font-semibold px-2 py-0.5 rounded-full border border-sage-light">🟢 Live now</span>
                    )}
                    <span className="inline-block bg-wood-pale text-wood-mid text-xs font-semibold px-2 py-0.5 rounded-full border border-wood-light/40">
                      {bfGames.length} game{bfGames.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                )}
              </div>
            </button>
          );
        })()}
      </div>

      {/* Players */}
      {allPlayers.length > 0 && (
        <div className="w-full max-w-md mt-8">
          <h2 className="text-xs font-semibold text-wood-mid uppercase tracking-wide mb-3">
            Players ({allPlayers.length})
          </h2>
          <div className="bg-white rounded-2xl shadow border border-sage-light/30 p-4">
            <div className="flex flex-wrap gap-4">
              {allPlayers.map(p => (
                <div key={p.name} className="flex flex-col items-center gap-1.5 w-14">
                  <PlayerAvatar avatar={p.avatar} size="lg" className={p.name === playerName ? 'ring-2 ring-sage ring-offset-1' : ''} />
                  <span className={`text-xs text-center leading-tight w-full truncate ${p.name === playerName ? 'font-semibold text-sage' : 'text-wood'}`}>
                    {p.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => navigate('/admin')}
        className="mt-10 text-xs text-wood-light hover:text-wood-mid transition"
      >
        Admin ⚙️
      </button>
    </div>
  );
}
