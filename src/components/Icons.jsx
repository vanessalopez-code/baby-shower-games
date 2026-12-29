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
