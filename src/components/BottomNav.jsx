import { useNavigate, useLocation } from 'react-router-dom';

const NAV = [
  {
    label: 'Home',
    path: '/',
    match: p => p === '/',
    icon: (active) => (
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-6 h-6">
        <path d="M3 12L12 3L21 12V21H15V15H9V21H3V12Z"
          fill={active ? 'currentColor' : 'none'}
          stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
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
          fill={active ? 'currentColor' : 'none'}
          stroke="currentColor" strokeWidth="1.8" />
        <path d="M8 10V14M6 12H10" stroke={active ? 'white' : 'currentColor'} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="16" cy="11" r="1" fill={active ? 'white' : 'currentColor'} />
        <circle cx="16" cy="13" r="1" fill={active ? 'white' : 'currentColor'} />
        <path d="M7 4L12 2L17 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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
          fill={active ? 'currentColor' : 'none'}
          stroke="currentColor" strokeWidth="1.8" />
        <path d="M4 20C4 16.686 7.582 14 12 14C16.418 14 20 16.686 20 20"
          stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="18" cy="7" r="2.5" fill={active ? '#F0D08A' : 'none'} stroke="currentColor" strokeWidth="1.5" />
        <path d="M18 5.5V7L19 8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    ),
  },
];

export default function BottomNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur border-t border-sage-light/40"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="flex items-stretch">
        {NAV.map(({ label, path, match, icon }) => {
          const active = match(pathname);
          return (
            <button
              key={label}
              onClick={() => navigate(path)}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 transition-colors ${
                active ? 'text-sage' : 'text-wood-light hover:text-wood-mid'
              }`}
            >
              {icon(active)}
              <span className={`text-[10px] font-semibold tracking-wide ${active ? 'text-sage' : 'text-wood-light'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
