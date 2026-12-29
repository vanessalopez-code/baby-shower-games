import { AvatarSvg, getIconAvatar } from './AvatarIcons';

const SIZES = {
  sm: 'w-7 h-7 text-base',
  md: 'w-10 h-10 text-xl',
  lg: 'w-14 h-14 text-3xl',
};

export default function PlayerAvatar({ avatar, size = 'md', className = '' }) {
  const base = `${SIZES[size] ?? SIZES.md} rounded-full bg-sage-pale flex items-center justify-center overflow-hidden flex-shrink-0 border border-sage-light/40 ${className}`;
  if (!avatar) {
    return <div className={base}><span className="text-sage-mid" style={{ fontSize: '0.65em' }}>?</span></div>;
  }
  const icon = getIconAvatar(avatar);
  if (icon) {
    return (
      <div className={base} style={{ backgroundColor: icon.bg }}>
        <AvatarSvg avatar={icon} className="w-[84%] h-[84%]" />
      </div>
    );
  }
  if (avatar.startsWith('data:')) {
    return <div className={base}><img src={avatar} alt="" className="w-full h-full object-cover" /></div>;
  }
  return <div className={base}><span>{avatar}</span></div>;
}
