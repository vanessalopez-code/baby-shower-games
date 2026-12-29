// binkk soft-edge icon system
// Rules: thick softly-rounded strokes, solid flat shapes, sage primary fill,
// strict Sage / Oat / Honey / Olive palette.

const INK = '#2D362C'; // olive (stroke)
const SAGE = '#8CA88E';
const HONEY = '#F0D08A';
const OAT = '#F9F6F0';

function Svg({ className = 'w-8 h-8', children, ...rest }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`inline-block flex-shrink-0 ${className}`}
      fill="none"
      stroke={INK}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function PriceIsRightIcon(props) {
  return (
    <Svg {...props}>
      {/* bottle */}
      <path d="M29 7q3-3 6 0v4h-6z" fill={SAGE} />
      <rect x="27" y="10" width="10" height="5" rx="2" fill={SAGE} />
      <rect x="25" y="15" width="14" height="16" rx="5" fill={OAT} />
      {/* price tag */}
      <g transform="rotate(25 50 14)">
        <rect x="43" y="8" width="14" height="10" rx="2.5" fill={HONEY} />
        <circle cx="46.5" cy="13" r="1.2" fill={INK} stroke="none" />
      </g>
      {/* cart */}
      <path d="M5 13h8l6 31" />
      <path d="M14 28h37l-5 16H19z" fill={SAGE} />
      <circle cx="24" cy="53" r="3.5" fill={SAGE} />
      <circle cx="42" cy="53" r="3.5" fill={SAGE} />
    </Svg>
  );
}

export function BabyFoodIcon(props) {
  return (
    <Svg {...props}>
      {/* jar */}
      <rect x="8" y="20" width="30" height="36" rx="9" fill={SAGE} />
      <rect x="10" y="11" width="26" height="9" rx="3.5" fill={SAGE} />
      <rect x="8" y="32" width="30" height="14" fill={HONEY} />
      {/* question mark */}
      <path d="M45 11q0-6 6-6t6 5q0 3-4 5-2 1-2 4" />
      <circle cx="51" cy="26" r="1.6" fill={INK} />
      {/* spoon */}
      <path d="M49 45L40 58" strokeWidth="7" />
      <path d="M49 45L40 58" stroke={OAT} strokeWidth="2.5" />
      <ellipse cx="52" cy="39" rx="5.5" ry="7" transform="rotate(30 52 39)" fill={OAT} />
    </Svg>
  );
}

export function MomOrDadIcon(props) {
  return (
    <Svg {...props}>
      {/* speech bubble */}
      <path
        d="M6 17a9 9 0 0 1 9-9h34a9 9 0 0 1 9 9v20a9 9 0 0 1-9 9H25L14 57l2-11h-1a9 9 0 0 1-9-9z"
        fill={SAGE}
      />
      {/* mom */}
      <circle cx="20" cy="15" r="3" fill={OAT} strokeWidth="2" />
      <circle cx="20" cy="23" r="5.5" fill={OAT} strokeWidth="2" />
      <path d="M11 39a9 7 0 0 1 18 0z" fill={OAT} strokeWidth="2" />
      {/* dad */}
      <circle cx="35" cy="23" r="5.5" fill={OAT} strokeWidth="2" />
      <path d="M31.5 26.5q3.5-2.5 7 0q-3.5 1.5-7 0z" fill={INK} strokeWidth="1" />
      <path d="M26 39a9 7 0 0 1 18 0z" fill={OAT} strokeWidth="2" />
      {/* ? */}
      <path d="M48 19q0-4 3.5-4t3.5 3q0 2-2.2 3-1.3.7-1.3 2.5" stroke={HONEY} strokeWidth="3" />
      <circle cx="51.5" cy="27.5" r="1.4" fill={HONEY} stroke="none" />
    </Svg>
  );
}

export function PhotoUploadIcon(props) {
  return (
    <Svg {...props}>
      <path d="M19 19l3-6h20l3 6" fill={SAGE} />
      <rect x="6" y="19" width="52" height="34" rx="9" fill={SAGE} />
      <circle cx="32" cy="36" r="12" fill={OAT} />
      <path d="M32 27l8 8h-5v8h-6v-8h-5z" fill={HONEY} strokeWidth="2.5" />
    </Svg>
  );
}

export function LeaderboardIcon(props) {
  return (
    <Svg {...props}>
      {/* trophy */}
      <path d="M24 8H17q0 9 7 10M40 8h7q0 9-7 10" />
      <path d="M24 6h16v10a8 8 0 0 1-16 0z" fill={HONEY} />
      <rect x="29.5" y="23" width="5" height="6" fill={HONEY} />
      <rect x="25" y="28" width="14" height="5" rx="2" fill={HONEY} />
      <polygon
        points="32,9 33.2,12 36.3,12.3 34,14.4 34.7,17.5 32,15.9 29.3,17.5 30,14.4 27.7,12.3 30.8,12"
        fill={INK}
        strokeWidth="1"
      />
      {/* podium */}
      <rect x="5" y="42" width="17" height="14" rx="2" fill={SAGE} />
      <rect x="42" y="44" width="17" height="12" rx="2" fill={SAGE} />
      <rect x="22" y="35" width="20" height="21" rx="2" fill={SAGE} />
      <text x="32" y="52" textAnchor="middle" fontSize="14" fontWeight="800" fill={INK} stroke="none">1</text>
      <text x="13.5" y="53" textAnchor="middle" fontSize="10" fontWeight="800" fill={INK} stroke="none">2</text>
      <text x="50.5" y="53" textAnchor="middle" fontSize="10" fontWeight="800" fill={INK} stroke="none">3</text>
    </Svg>
  );
}

export function AddItemIcon(props) {
  return (
    <Svg {...props}>
      {/* bottle */}
      <path d="M44 7q4-3 8 0v5h-8z" fill={HONEY} />
      <rect x="41" y="11" width="14" height="6" rx="2.5" fill={HONEY} />
      <rect x="38" y="17" width="20" height="39" rx="8" fill={HONEY} />
      {/* plus */}
      <path
        d="M17.5 26H26.5V34.5H35V43.5H26.5V52H17.5V43.5H9V34.5H17.5Z"
        fill={SAGE}
      />
    </Svg>
  );
}

const SAGE_LIGHT = '#BCCFBD';

export function UserIcon(props) {
  return (
    <Svg {...props}>
      <circle cx="32" cy="21" r="11" fill={SAGE} />
      <path d="M9 57a23 19 0 0 1 46 0z" fill={SAGE} />
    </Svg>
  );
}

export function UsersIcon(props) {
  return (
    <Svg {...props}>
      <circle cx="43" cy="19" r="8" fill={OAT} />
      <path d="M31 46a12 12 0 0 1 24 0z" fill={OAT} />
      <circle cx="24" cy="23" r="10" fill={SAGE} />
      <path d="M4 56a20 17 0 0 1 40 0z" fill={SAGE} />
    </Svg>
  );
}

export function SettingsIcon(props) {
  return (
    <Svg {...props}>
      {[0, 45, 90, 135].map(a => (
        <rect key={a} x="26.5" y="6" width="11" height="52" rx="3.5" fill={SAGE} transform={`rotate(${a} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="18" fill={SAGE} />
      <circle cx="32" cy="32" r="7" fill={OAT} />
    </Svg>
  );
}

export function MomIcon(props) {
  return (
    <Svg {...props}>
      <path d="M9 58a23 16 0 0 1 46 0z" fill={SAGE} />
      <circle cx="32" cy="10" r="6" fill={SAGE} />
      <circle cx="32" cy="29" r="14" fill={OAT} />
      <path d="M27 31q1 3 0 0M37 31q-1 3 0 0" strokeWidth="3.5" />
      <path d="M18 24q14-12 28 0" stroke="none" />
    </Svg>
  );
}

export function DadIcon(props) {
  return (
    <Svg {...props}>
      <path d="M9 58a23 16 0 0 1 46 0z" fill={SAGE} />
      <circle cx="32" cy="26" r="14" fill={OAT} />
      <path d="M25 34q7-4 14 0q-7 3-14 0z" fill={HONEY} strokeWidth="2" />
      <path d="M26 21q0 2 0 0M38 21q0 2 0 0" strokeWidth="3.5" />
    </Svg>
  );
}

export function MedalIcon({ rank = 1, ...props }) {
  const fill = [HONEY, OAT, SAGE_LIGHT][rank - 1] || SAGE_LIGHT;
  return (
    <Svg {...props}>
      <path d="M17 5h11l7 20-9 4z" fill={SAGE} />
      <path d="M47 5H36l-7 20 9 4z" fill={SAGE} />
      <circle cx="32" cy="42" r="17" fill={fill} />
      <text x="32" y="49" textAnchor="middle" fontSize="20" fontWeight="800" fill={INK} stroke="none">{rank}</text>
    </Svg>
  );
}

export function PartyIcon(props) {
  return (
    <Svg {...props}>
      <path d="M32 5Q35 29 59 32Q35 35 32 59Q29 35 5 32Q29 29 32 5z" fill={HONEY} />
      <circle cx="51" cy="12" r="4.5" fill={SAGE} />
      <circle cx="12" cy="51" r="4.5" fill={SAGE} />
    </Svg>
  );
}

export function CheckCircleIcon(props) {
  return (
    <Svg {...props}>
      <circle cx="32" cy="32" r="25" fill={SAGE} />
      <path d="M20 33l8 8 17-18" strokeWidth="9" />
      <path d="M20 33l8 8 17-18" stroke={OAT} strokeWidth="4" />
    </Svg>
  );
}

export function HourglassIcon(props) {
  return (
    <Svg {...props}>
      <path d="M18 12h28c0 14-8 16-8 20s8 6 8 20H18c0-14 8-16 8-20s-8-6-8-20z" fill={OAT} />
      <path d="M23 50h18c-1-6-5-9-6-12h-6c-1 3-5 6-6 12z" fill={HONEY} stroke="none" />
      <rect x="12" y="6" width="40" height="7" rx="3.5" fill={SAGE} />
      <rect x="12" y="51" width="40" height="7" rx="3.5" fill={SAGE} />
    </Svg>
  );
}

export function CartIcon(props) {
  return (
    <Svg {...props}>
      <path d="M5 13h8l6 31" />
      <path d="M14 22h42l-6 22H19z" fill={SAGE} />
      <circle cx="24" cy="53" r="3.5" fill={SAGE} />
      <circle cx="44" cy="53" r="3.5" fill={SAGE} />
    </Svg>
  );
}

export function CrownIcon(props) {
  return (
    <Svg {...props}>
      <path d="M8 46V20l15 13 9-19 9 19 15-13v26z" fill={HONEY} />
      <rect x="8" y="46" width="48" height="9" rx="3.5" fill={SAGE} />
    </Svg>
  );
}

export function LockIcon(props) {
  return (
    <Svg {...props}>
      <path d="M20 29v-8a12 12 0 0 1 24 0v8" />
      <rect x="11" y="28" width="42" height="28" rx="9" fill={SAGE} />
      <circle cx="32" cy="40" r="3.5" fill={OAT} strokeWidth="2.5" />
    </Svg>
  );
}

export function TrashIcon(props) {
  return (
    <Svg {...props}>
      <path d="M25 12V7h14v5" />
      <path d="M15 20h34l-3 35a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4z" fill={SAGE} />
      <rect x="9" y="12" width="46" height="8" rx="4" fill={SAGE} />
      <path d="M26 29v22M38 29v22" strokeWidth="2.5" />
    </Svg>
  );
}

export function LibraryIcon(props) {
  return (
    <Svg {...props}>
      <rect x="7" y="14" width="15" height="42" rx="3.5" fill={SAGE} />
      <rect x="24" y="7" width="15" height="49" rx="3.5" fill={HONEY} />
      <rect x="41" y="18" width="16" height="38" rx="3.5" fill={OAT} />
      <path d="M7 24h15M24 17h15M41 28h16" strokeWidth="2.5" />
    </Svg>
  );
}

export function EmptyBoxIcon(props) {
  return (
    <Svg {...props}>
      <path d="M7 32L17 12h30l10 20v20a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4z" fill={SAGE} />
      <path d="M7 32h16a4 4 0 0 0 4 4h10a4 4 0 0 0 4-4h16" fill={OAT} />
    </Svg>
  );
}

export function BookmarkIcon(props) {
  return (
    <Svg {...props}>
      <path d="M15 7h34v50L32 44 15 57z" fill={SAGE} />
    </Svg>
  );
}

export function EditIcon(props) {
  return (
    <Svg {...props}>
      <g transform="rotate(45 32 32)">
        <rect x="25" y="4" width="14" height="10" rx="3.5" fill={HONEY} />
        <rect x="25" y="14" width="14" height="32" fill={SAGE} />
        <path d="M25 46h14l-7 13z" fill={OAT} />
      </g>
    </Svg>
  );
}

export function GameIcon(props) {
  return (
    <Svg {...props}>
      <rect x="4" y="17" width="56" height="32" rx="16" fill={SAGE} />
      <path d="M17 26h6v5h5v6h-5v5h-6v-5h-5v-6h5z" fill={OAT} strokeWidth="2" />
      <circle cx="43" cy="30" r="3.5" fill={HONEY} strokeWidth="2.5" />
      <circle cx="50" cy="37" r="3.5" fill={HONEY} strokeWidth="2.5" />
    </Svg>
  );
}

export function TimerIcon(props) {
  return (
    <Svg {...props}>
      <rect x="26" y="5" width="12" height="7" rx="3" fill={SAGE} />
      <circle cx="32" cy="36" r="22" fill={OAT} />
      <path d="M32 36V22M32 36l9 6" />
    </Svg>
  );
}

export function PointerIcon(props) {
  return (
    <Svg {...props}>
      <path d="M16 7v42l10-8 7 16 8-3-7-16h13z" fill={SAGE} />
    </Svg>
  );
}

export function RibbonIcon(props) {
  return (
    <Svg {...props}>
      <path d="M30 34L12 20q-8 8-1 20 8 8 19-6z" fill={SAGE} />
      <path d="M34 34l18-14q8 8 1 20-8 8-19-6z" fill={SAGE} />
      <path d="M28 40L18 58M36 40l10 18" />
      <circle cx="32" cy="34" r="7" fill={HONEY} />
    </Svg>
  );
}

export function FlagIcon(props) {
  return (
    <Svg {...props}>
      <path d="M14 6v52" />
      <path d="M14 10h38l-9 12 9 12H14z" fill={SAGE} />
      <rect x="24" y="16" width="9" height="9" fill={HONEY} strokeWidth="2" />
    </Svg>
  );
}

export function FolderIcon(props) {
  return (
    <Svg {...props}>
      <path d="M6 18a4 4 0 0 1 4-4h16l6 7h22a4 4 0 0 1 4 4v25a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill={SAGE} />
    </Svg>
  );
}

export function SmileIcon(props) {
  return (
    <Svg {...props}>
      <circle cx="32" cy="32" r="25" fill={HONEY} />
      <path d="M23 26v3M41 26v3" strokeWidth="4" />
      <path d="M21 38q11 11 22 0" />
    </Svg>
  );
}

export function CameraIcon(props) {
  return (
    <Svg {...props}>
      <path d="M19 19l3-6h20l3 6" fill={SAGE} />
      <rect x="6" y="19" width="52" height="34" rx="9" fill={SAGE} />
      <circle cx="32" cy="36" r="11" fill={OAT} />
      <circle cx="32" cy="36" r="4" fill={SAGE} strokeWidth="2.5" />
    </Svg>
  );
}

// "Live" status dot (flat sage, olive outline)
export function LiveDot({ className = '' }) {
  return <span className={`inline-block w-2.5 h-2.5 rounded-full bg-sage border-2 border-wood align-baseline ${className}`} aria-hidden="true" />;
}
