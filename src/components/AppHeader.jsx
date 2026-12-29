import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import PlayerAvatar from './PlayerAvatar';
import AvatarPicker from './AvatarPicker';
import { UserIcon } from './Icons';

export default function AppHeader() {
  const { playerName, joinGame, avatar, setAvatar, showerConfig } = useGame();
  const joined = !!playerName;
  const { pathname } = useLocation();

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editName, setEditName] = useState('');

  const openProfileModal = () => {
    setEditName(playerName || '');
    setShowProfileModal(true);
  };

  const handleSaveProfile = e => {
    e.preventDefault();
    if (!editName.trim()) return;
    joinGame(editName.trim());
    setShowProfileModal(false);
  };

  return (
    <>
      <div className="w-full flex items-center justify-between px-4 pt-4 pb-2 relative">
        <img src="/logo.webp" alt="binkk" className="h-14 w-auto" />

        {showerConfig.name && pathname !== '/' && (
          <p className="text-sage text-xs font-medium absolute left-1/2 -translate-x-1/2">{showerConfig.name}</p>
        )}

        {joined ? (
          <button onClick={openProfileModal} className="flex-shrink-0 focus:outline-none">
            <div className="w-10 h-10 rounded-full ring-2 ring-sage-light overflow-hidden flex items-center justify-center bg-sage-mid">
              <PlayerAvatar avatar={avatar} size="md" />
            </div>
          </button>
        ) : (
          <div className="w-10 h-10 rounded-full ring-2 ring-oat bg-sage-pale flex items-center justify-center text-sage-mid  flex-shrink-0"><UserIcon className="w-6 h-6" /></div>
        )}
      </div>

      {showProfileModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 px-4 pb-6 sm:pb-0"
          onClick={e => e.target === e.currentTarget && setShowProfileModal(false)}
        >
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
              <AvatarPicker avatar={avatar} onChange={val => setAvatar(val)} />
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
    </>
  );
}
