import { useNavigate, useLocation } from 'react-router-dom';

const NAV = [
  {
    label: 'Home',
    path: '/',
    match: p => p === '/',
    icon: (active) => (
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6">
        <path d="M3 12L12 3L21 12V21H15V15H9V21H3V12Z"
          fill={active ? 'white' : 'none'}
          stroke="white" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    label: 'Games',
    path: '/game/price-is-right',
    match: p => p.startsWith('/game'),
    icon: (active) => (
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6">
        <rect x="2" y="6" width="20" height="14" rx="3"
          fill={active ? 'white' : 'none'}
          stroke="white" strokeWidth="1.8" />
        <path d="M8 10V14M6 12H10" stroke={active ? '#2D362C' : 'white'} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="16" cy="11" r="1" fill={active ? '#2D362C' : 'white'} />
        <circle cx="16" cy="13" r="1" fill={active ? '#2D362C' : 'white'} />
        <path d="M7 4L12 2L17 4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    label: 'Admin',
    path: '/admin',
    match: p => p.startsWith('/admin'),
    icon: (active) => (
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6">
        <circle cx="12" cy="8" r="3.5"
          fill={active ? 'white' : 'none'}
          stroke="white" strokeWidth="1.8" />
        <path d="M4 20C4 16.686 7.582 14 12 14C16.418 14 20 16.686 20 20"
          stroke="white" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
];

export default function BottomNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 flex justify-center pointer-events-none"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)' }}
    >
      <nav
        className="pointer-events-auto flex items-center gap-1 px-2 py-2 rounded-full"
        style={{
          background: 'rgba(45, 54, 44, 0.45)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: '0 4px 32px rgba(45,54,44,0.18), 0 1.5px 6px rgba(45,54,44,0.10)',
        }}
      >
        {NAV.map(({ label, path, match, icon }) => {
          const active = match(pathname);
          return (
            <button
              key={label}
              onClick={() => navigate(path)}
              className={`flex flex-col items-center justify-center gap-1 px-5 py-2 rounded-full transition-all duration-200 ${
                active
                  ? 'bg-white/20'
                  : 'hover:bg-white/10'
              }`}
            >
              {icon(active)}
              <span className={`text-[10px] font-semibold tracking-wide ${active ? 'text-white' : 'text-white/60'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
