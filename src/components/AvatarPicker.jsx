import { useRef, useState } from 'react';
import PlayerAvatar from './PlayerAvatar';
import { CameraIcon, FolderIcon, SmileIcon } from './Icons';
import { AVATARS, AvatarSvg, avatarValue } from './AvatarIcons';


function compressImage(file, size = 80) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      // crop to square from center
      const s = Math.min(img.width, img.height);
      const sx = (img.width - s) / 2;
      const sy = (img.height - s) / 2;
      ctx.drawImage(img, sx, sy, s, s, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.src = url;
  });
}

export default function AvatarPicker({ avatar, onChange }) {
  const [tab, setTab] = useState('emoji');
  const uploadRef = useRef(null);
  const cameraRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImage(file);
    onChange(compressed);
    e.target.value = '';
  };

  return (
    <div className="bg-white rounded-2xl border border-sage-light/40 shadow-sm p-3 mt-2">
      {/* Tab bar */}
      <div className="flex gap-1 mb-3">
        {[['emoji', <SmileIcon className="w-5 h-5 mr-1 align-text-bottom" />, 'Icons'], ['camera', <CameraIcon className="w-5 h-5 mr-1 align-text-bottom" />, 'Selfie'], ['upload', <FolderIcon className="w-5 h-5 mr-1 align-text-bottom" />, 'Upload']].map(([key, icon, label]) => (
          <button
            type="button"
            key={key}
            onClick={() => setTab(key)}
            className={`flex-1 text-xs font-semibold py-1.5 rounded-lg transition ${
              tab === key ? 'bg-sage text-white' : 'bg-sage-pale text-sage-mid hover:bg-sage-light/40'
            }`}
          >
            {icon}{label}
          </button>
        ))}
      </div>

      {/* Icon grid */}
      {tab === 'emoji' && (
        <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5 max-h-64 overflow-y-auto pr-1">
          {AVATARS.map(a => {
            const value = avatarValue(a.id);
            return (
              <button
                type="button"
                key={a.id}
                onClick={() => onChange(value)}
                title={a.label}
                aria-label={a.label}
                className={`rounded-full p-1 transition aspect-square flex items-center justify-center ${
                  avatar === value ? 'ring-2 ring-sage ring-offset-1' : 'hover:scale-105'
                }`}
                style={{ backgroundColor: a.bg }}
              >
                <AvatarSvg avatar={a} className="w-full h-full" />
              </button>
            );
          })}
        </div>
      )}

      {/* Camera / Upload */}
      {(tab === 'camera' || tab === 'upload') && (
        <div className="flex flex-col items-center gap-3 py-3">
          {avatar?.startsWith('data:') && (
            <PlayerAvatar avatar={avatar} size="lg" />
          )}
          <input
            ref={tab === 'camera' ? cameraRef : uploadRef}
            type="file"
            accept="image/*"
            capture={tab === 'camera' ? 'user' : undefined}
            className="hidden"
            onChange={handleFile}
          />
          <button
            type="button"
            onClick={() => (tab === 'camera' ? cameraRef : uploadRef).current?.click()}
            className="bg-sage hover:bg-sage-mid text-white text-sm font-semibold px-5 py-2 rounded-full transition"
          >
            {tab === 'camera' ? <><CameraIcon className="w-5 h-5 mr-1 align-text-bottom" />Take a selfie</> : <><FolderIcon className="w-5 h-5 mr-1 align-text-bottom" />Choose photo</>}
          </button>
          <p className="text-xs text-wood-light">Your photo is resized and shown to other players at the party</p>
        </div>
      )}
    </div>
  );
}
