// binkk profile avatars: same soft-edge style as Icons.jsx (thick rounded olive
// strokes, flat fills) but with a wider muted-pastel palette. Each avatar is
// stored as the string "icon:<id>" so older emoji / photo avatars still work.

const K = '#2D362C'; // olive ink
const SAGE = '#8CA88E';
const HONEY = '#F0D08A';
const OAT = '#F9F6F0';
const BLUSH = '#E9B7AB';
const SKY = '#A9C7DD';
const LAV = '#BDB0D6';
const PEACH = '#F2BE95';
const MINT = '#A9D3C2';
const BUTTER = '#F6E4A6';
const ROSE = '#D9A3B4';
const CLAY = '#D98B86';
const TAN = '#D8BE98';
const GREY = '#C9CCC4';
const SLATE = '#7F93A3';
const MOSS = '#6F8A6C';
const COCOA = '#8A6B55';

// pastel backgrounds
const BG = {
  mint: '#DCEBE3', blush: '#F8E3DE', sky: '#DFEBF3', lav: '#E8E3F2',
  peach: '#FBE8D6', butter: '#FAF0CF', sage: '#E4EBDA', rose: '#F4E1E7',
};

const Eyes = ({ x1 = 25, x2 = 39, y = 32 }) => (
  <>
    <circle cx={x1} cy={y} r="2.2" fill={K} stroke="none" />
    <circle cx={x2} cy={y} r="2.2" fill={K} stroke="none" />
  </>
);
const Smile = ({ x = 32, y = 40, w = 4 }) => <path d={`M${x - w} ${y}q${w} ${w} ${w * 2} 0`} strokeWidth="2.5" />;
const Cheeks = ({ x1 = 20, x2 = 44, y = 38 }) => (
  <>
    <circle cx={x1} cy={y} r="2.6" fill={BLUSH} stroke="none" />
    <circle cx={x2} cy={y} r="2.6" fill={BLUSH} stroke="none" />
  </>
);
const Star = ({ cx, cy, s = 1, fill = HONEY }) => (
  <polygon
    transform={`translate(${cx} ${cy}) scale(${s})`}
    points="0,-8 2.4,-2.6 8,-2.3 3.7,1.4 5,7 0,4 -5,7 -3.7,1.4 -8,-2.3 -2.4,-2.6"
    fill={fill}
    strokeWidth={3 / s}
  />
);

export const AVATARS = [
  // ---------- baby things ----------
  { id: 'bottle', label: 'Bottle', bg: BG.mint, el: (
    <>
      <path d="M28 8q4-4 8 0v6h-8z" fill={HONEY} />
      <rect x="25" y="13" width="14" height="6" rx="2.5" fill={SAGE} />
      <rect x="21" y="19" width="22" height="37" rx="9" fill={OAT} />
      <path d="M21 36h22v11a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9z" fill={SKY} stroke="none" />
      <rect x="21" y="19" width="22" height="37" rx="9" />
      <path d="M21 36h22" strokeWidth="2.5" />
    </>) },
  { id: 'pacifier', label: 'Pacifier', bg: BG.blush, el: (
    <>
      <circle cx="32" cy="15" r="8" />
      <ellipse cx="32" cy="34" rx="19" ry="10" fill={ROSE} />
      <path d="M26 41v8a6 6 0 0 0 12 0v-8z" fill={BUTTER} />
      <circle cx="32" cy="34" r="4" fill={OAT} strokeWidth="2.5" />
    </>) },
  { id: 'rattle', label: 'Rattle', bg: BG.butter, el: (
    <g transform="rotate(40 32 32)">
      <rect x="29" y="30" width="6" height="22" rx="3" fill={HONEY} />
      <circle cx="32" cy="55" r="4" fill={SAGE} />
      <circle cx="32" cy="20" r="13" fill={LAV} />
      <path d="M25 20h14M32 13v14" strokeWidth="2.5" />
    </g>) },
  { id: 'teddy', label: 'Teddy', bg: BG.peach, el: (
    <>
      <circle cx="18" cy="17" r="7" fill={TAN} />
      <circle cx="46" cy="17" r="7" fill={TAN} />
      <circle cx="32" cy="35" r="20" fill={TAN} />
      <ellipse cx="32" cy="42" rx="9" ry="7" fill={OAT} />
      <ellipse cx="32" cy="39" rx="3.2" ry="2.2" fill={K} stroke="none" />
      <Eyes x1={24} x2={40} y={30} />
      <path d="M32 41v3M28 46q4 3 8 0" strokeWidth="2.5" />
    </>) },
  { id: 'duck', label: 'Duck', bg: BG.sky, el: (
    <>
      <ellipse cx="29" cy="43" rx="21" ry="13" fill={HONEY} />
      <circle cx="39" cy="24" r="11" fill={HONEY} />
      <path d="M48 23h9q0 6-9 5z" fill={PEACH} />
      <path d="M15 42q8 9 17 0" strokeWidth="2.5" />
      <circle cx="41" cy="21" r="2" fill={K} stroke="none" />
    </>) },
  { id: 'onesie', label: 'Onesie', bg: BG.lav, el: (
    <>
      <path d="M20 9h8q4 5 8 0h8l11 11-7 7-4-3v27a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V24l-4 3-7-7z" fill={OAT} />
      <path d="M32 44l-5-5a3 3 0 0 1 5-3 3 3 0 0 1 5 3z" fill={BLUSH} strokeWidth="2" />
    </>) },
  { id: 'block', label: 'Block', bg: BG.butter, el: (
    <g transform="rotate(-8 32 32)">
      <rect x="12" y="13" width="40" height="40" rx="7" fill={SKY} />
      <text x="32" y="43" textAnchor="middle" fontSize="26" fontWeight="800" fill={K} stroke="none">B</text>
    </g>) },
  { id: 'bootie', label: 'Bootie', bg: BG.blush, el: (
    <>
      <path d="M22 10h17v22l14 9a7 7 0 0 1-4 13H23A10 10 0 0 1 13 44q0-8 9-9z" fill={SKY} />
      <rect x="19" y="8" width="23" height="9" rx="3.5" fill={OAT} />
    </>) },
  { id: 'moon', label: 'Moon', bg: BG.lav, el: (
    <>
      <path d="M40 8a24 24 0 1 0 15 34A20 20 0 0 1 40 8z" fill={BUTTER} />
      <Star cx={47} cy={20} s={0.9} />
      <Star cx={52} cy={48} s={0.55} fill={OAT} />
    </>) },
  { id: 'cloud', label: 'Cloud', bg: BG.sky, el: (
    <>
      <path d="M18 50a10 10 0 0 1 0-20 14 14 0 0 1 27-4 11 11 0 0 1 1 24z" fill={OAT} />
      <Eyes x1={26} x2={38} y={39} />
      <Smile x={32} y={44} w={3} />
      <Cheeks x1={21} x2={43} y={44} />
    </>) },
  { id: 'rainbow', label: 'Rainbow', bg: BG.butter, el: (
    <>
      <path d="M7 48a25 25 0 0 1 50 0h-8a17 17 0 0 0-34 0z" fill={ROSE} />
      <path d="M15 48a17 17 0 0 1 34 0h-8a9 9 0 0 0-18 0z" fill={HONEY} />
      <path d="M23 48a9 9 0 0 1 18 0z" fill={MINT} />
    </>) },
  { id: 'balloon', label: 'Balloon', bg: BG.rose, el: (
    <>
      <path d="M32 51q-6 4 0 8t0 5" />
      <path d="M29 45h6l-3 6z" fill={ROSE} />
      <ellipse cx="32" cy="26" rx="17" ry="20" fill={ROSE} />
      <path d="M22 18q2-5 7-6" stroke={OAT} strokeWidth="3" />
    </>) },
  { id: 'gift', label: 'Gift', bg: BG.sage, el: (
    <>
      <rect x="11" y="29" width="42" height="26" rx="4" fill={SKY} />
      <rect x="8" y="21" width="48" height="10" rx="3.5" fill={LAV} />
      <rect x="29" y="21" width="6" height="34" fill={HONEY} />
      <path d="M32 21q-12-2-10-9t10 9zM32 21q12-2 10-9t-10 9z" fill={HONEY} />
    </>) },
  { id: 'cupcake', label: 'Cupcake', bg: BG.rose, el: (
    <>
      <path d="M15 37h34l-4 19H19z" fill={SKY} />
      <path d="M26 40l1 13M32 40v13M38 40l-1 13" strokeWidth="2" />
      <path d="M13 37a8 8 0 0 1 6-12 12 12 0 0 1 26 0 8 8 0 0 1 6 12z" fill={BLUSH} />
      <circle cx="32" cy="12" r="4.5" fill={CLAY} />
    </>) },
  { id: 'partyhat', label: 'Party hat', bg: BG.butter, el: (
    <>
      <path d="M32 10L50 52H14z" fill={LAV} />
      <circle cx="30" cy="36" r="3" fill={HONEY} strokeWidth="2" />
      <circle cx="38" cy="44" r="3" fill={HONEY} strokeWidth="2" />
      <circle cx="26" cy="46" r="3" fill={ROSE} strokeWidth="2" />
      <circle cx="32" cy="9" r="5" fill={BLUSH} />
    </>) },
  { id: 'heart', label: 'Heart', bg: BG.blush, el: (
    <path d="M32 55C9 39 7 22 19 14c6-4 13 0 13 7 0-7 7-11 13-7 12 8 10 25-13 41z" fill={ROSE} />) },
  { id: 'star', label: 'Star', bg: BG.butter, el: (
    <>
      <polygon points="32,8 39,23 56,25 43,36 47,53 32,44 17,53 21,36 8,25 25,23" fill={HONEY} />
      <Eyes x1={27} x2={37} y={30} />
      <Smile x={32} y={35} w={3} />
    </>) },
  { id: 'sparkle', label: 'Sparkle', bg: BG.sky, el: (
    <>
      <path d="M32 6Q35 29 58 32Q35 35 32 58Q29 35 6 32Q29 29 32 6z" fill={BUTTER} />
      <circle cx="51" cy="12" r="4.5" fill={LAV} />
      <circle cx="12" cy="52" r="4.5" fill={MINT} />
    </>) },

  // ---------- animals ----------
  { id: 'bunny', label: 'Bunny', bg: BG.blush, el: (
    <>
      <ellipse cx="23" cy="17" rx="6" ry="13" fill={OAT} />
      <ellipse cx="41" cy="17" rx="6" ry="13" fill={OAT} />
      <ellipse cx="23" cy="18" rx="2.2" ry="8" fill={ROSE} stroke="none" />
      <ellipse cx="41" cy="18" rx="2.2" ry="8" fill={ROSE} stroke="none" />
      <circle cx="32" cy="41" r="16" fill={OAT} />
      <Eyes x1={26} x2={38} y={39} />
      <path d="M30 44h4l-2 3z" fill={ROSE} strokeWidth="2" />
      <Cheeks x1={21} x2={43} y={45} />
    </>) },
  { id: 'cat', label: 'Cat', bg: BG.butter, el: (
    <>
      <path d="M13 28V8l15 9z" fill={PEACH} />
      <path d="M51 28V8L36 17z" fill={PEACH} />
      <circle cx="32" cy="37" r="19" fill={PEACH} />
      <Eyes x1={25} x2={39} y={34} />
      <path d="M30 41h4l-2 3z" fill={ROSE} strokeWidth="2" />
      <path d="M12 38l9 2M12 45l9-2M52 38l-9 2M52 45l-9-2" strokeWidth="2" />
    </>) },
  { id: 'dog', label: 'Puppy', bg: BG.sky, el: (
    <>
      <ellipse cx="14" cy="32" rx="7" ry="14" fill={COCOA} />
      <ellipse cx="50" cy="32" rx="7" ry="14" fill={COCOA} />
      <circle cx="32" cy="34" r="17" fill={TAN} />
      <ellipse cx="32" cy="42" rx="9" ry="7" fill={OAT} />
      <ellipse cx="32" cy="38" rx="3.5" ry="2.6" fill={K} stroke="none" />
      <Eyes x1={25} x2={39} y={30} />
      <path d="M32 41v4M27 45q5 3 10 0" strokeWidth="2.5" />
    </>) },
  { id: 'fox', label: 'Fox', bg: BG.peach, el: (
    <>
      <path d="M32 55L9 31 12 8l15 11h10L52 8l3 23z" fill="#E9A57E" />
      <path d="M32 55L17 37q15 7 30 0z" fill={OAT} />
      <circle cx="32" cy="51" r="3" fill={K} stroke="none" />
      <Eyes x1={24} x2={40} y={33} />
    </>) },
  { id: 'koala', label: 'Koala', bg: BG.mint, el: (
    <>
      <circle cx="13" cy="24" r="10" fill={GREY} />
      <circle cx="51" cy="24" r="10" fill={GREY} />
      <circle cx="13" cy="24" r="4" fill={ROSE} stroke="none" />
      <circle cx="51" cy="24" r="4" fill={ROSE} stroke="none" />
      <circle cx="32" cy="36" r="19" fill={GREY} />
      <ellipse cx="32" cy="37" rx="5" ry="7" fill={SLATE} />
      <Eyes x1={23} x2={41} y={31} />
    </>) },
  { id: 'panda', label: 'Panda', bg: BG.sage, el: (
    <>
      <circle cx="16" cy="16" r="8" fill={K} />
      <circle cx="48" cy="16" r="8" fill={K} />
      <circle cx="32" cy="36" r="20" fill={OAT} />
      <ellipse cx="23" cy="32" rx="5.5" ry="7" fill={K} transform="rotate(20 23 32)" />
      <ellipse cx="41" cy="32" rx="5.5" ry="7" fill={K} transform="rotate(-20 41 32)" />
      <circle cx="23" cy="32" r="1.8" fill={OAT} stroke="none" />
      <circle cx="41" cy="32" r="1.8" fill={OAT} stroke="none" />
      <ellipse cx="32" cy="42" rx="3.5" ry="2.5" fill={K} stroke="none" />
    </>) },
  { id: 'lamb', label: 'Lamb', bg: BG.lav, el: (
    <>
      <circle cx="20" cy="26" r="10" fill={OAT} />
      <circle cx="32" cy="19" r="10" fill={OAT} />
      <circle cx="44" cy="26" r="10" fill={OAT} />
      <circle cx="21" cy="38" r="9" fill={OAT} />
      <circle cx="43" cy="38" r="9" fill={OAT} />
      <ellipse cx="32" cy="38" rx="11" ry="14" fill={MOSS} />
      <Eyes x1={27} x2={37} y={36} />
      <Smile x={32} y={43} w={2.5} />
    </>) },
  { id: 'elephant', label: 'Elephant', bg: BG.lav, el: (
    <>
      <circle cx="12" cy="30" r="11" fill={SKY} />
      <circle cx="52" cy="30" r="11" fill={SKY} />
      <circle cx="32" cy="30" r="17" fill={SKY} />
      <path d="M27 38h10v14a5 5 0 0 1-10 0z" fill={SKY} />
      <Eyes x1={25} x2={39} y={27} />
    </>) },
  { id: 'frog', label: 'Frog', bg: BG.mint, el: (
    <>
      <ellipse cx="32" cy="39" rx="23" ry="16" fill="#9CC49A" />
      <circle cx="19" cy="22" r="9" fill="#9CC49A" />
      <circle cx="45" cy="22" r="9" fill="#9CC49A" />
      <circle cx="19" cy="22" r="5" fill={OAT} strokeWidth="2.5" />
      <circle cx="45" cy="22" r="5" fill={OAT} strokeWidth="2.5" />
      <circle cx="19" cy="22" r="2" fill={K} stroke="none" />
      <circle cx="45" cy="22" r="2" fill={K} stroke="none" />
      <path d="M20 42q12 9 24 0" strokeWidth="2.5" />
      <Cheeks x1={15} x2={49} y={42} />
    </>) },
  { id: 'owl', label: 'Owl', bg: BG.butter, el: (
    <>
      <path d="M13 23V8l13 8h12l13-8v15" fill={TAN} />
      <ellipse cx="32" cy="36" rx="19" ry="21" fill={TAN} />
      <circle cx="24" cy="30" r="8" fill={OAT} />
      <circle cx="40" cy="30" r="8" fill={OAT} />
      <circle cx="24" cy="30" r="3" fill={K} stroke="none" />
      <circle cx="40" cy="30" r="3" fill={K} stroke="none" />
      <path d="M29 38h6l-3 6z" fill={HONEY} strokeWidth="2" />
      <path d="M24 50q4 3 8 0 4 3 8 0" strokeWidth="2" />
    </>) },
  { id: 'chick', label: 'Chick', bg: BG.sky, el: (
    <>
      <path d="M29 16q3-9 7 0" />
      <circle cx="32" cy="36" r="21" fill={HONEY} />
      <path d="M27 38h10l-5 7z" fill={CLAY} strokeWidth="2.5" />
      <Eyes x1={23} x2={41} y={31} />
      <Cheeks x1={17} x2={47} y={39} />
    </>) },
  { id: 'penguin', label: 'Penguin', bg: BG.sky, el: (
    <>
      <ellipse cx="22" cy="56" rx="7" ry="3.5" fill={PEACH} />
      <ellipse cx="42" cy="56" rx="7" ry="3.5" fill={PEACH} />
      <ellipse cx="32" cy="33" rx="19" ry="23" fill={SLATE} />
      <ellipse cx="32" cy="38" rx="12" ry="16" fill={OAT} />
      <path d="M28 30h8l-4 6z" fill={PEACH} strokeWidth="2.5" />
      <Eyes x1={25} x2={39} y={25} />
    </>) },
  { id: 'butterfly', label: 'Butterfly', bg: BG.lav, el: (
    <>
      <ellipse cx="19" cy="25" rx="13" ry="15" fill={ROSE} transform="rotate(-20 19 25)" />
      <ellipse cx="45" cy="25" rx="13" ry="15" fill={ROSE} transform="rotate(20 45 25)" />
      <ellipse cx="22" cy="45" rx="9" ry="10" fill={SKY} />
      <ellipse cx="42" cy="45" rx="9" ry="10" fill={SKY} />
      <rect x="29.5" y="14" width="5" height="40" rx="2.5" fill={HONEY} />
      <path d="M31 14q-3-6-6-7M33 14q3-6 6-7" strokeWidth="2.5" />
    </>) },
  { id: 'ladybug', label: 'Ladybug', bg: BG.sage, el: (
    <>
      <circle cx="32" cy="37" r="21" fill={CLAY} />
      <path d="M32 16v42" strokeWidth="2.5" />
      <path d="M19 24a15 12 0 0 1 26 0z" fill={K} />
      <circle cx="22" cy="40" r="3.5" fill={K} stroke="none" />
      <circle cx="42" cy="40" r="3.5" fill={K} stroke="none" />
      <circle cx="26" cy="51" r="3" fill={K} stroke="none" />
      <circle cx="38" cy="51" r="3" fill={K} stroke="none" />
    </>) },
  { id: 'bee', label: 'Bee', bg: BG.butter, el: (
    <>
      <ellipse cx="22" cy="20" rx="8" ry="11" fill={OAT} transform="rotate(-25 22 20)" />
      <ellipse cx="42" cy="20" rx="8" ry="11" fill={OAT} transform="rotate(25 42 20)" />
      <ellipse cx="32" cy="38" rx="17" ry="19" fill={HONEY} />
      <path d="M17 33h30M16 44h32" strokeWidth="4.5" />
      <Eyes x1={26} x2={38} y={27} />
      <path d="M32 57v4" />
    </>) },
  { id: 'whale', label: 'Whale', bg: BG.sky, el: (
    <>
      <path d="M44 22q4-10 12-10-1 8-6 11z" fill={SLATE} />
      <path d="M8 40a22 18 0 0 1 44 0 22 14 0 0 1-44 0z" fill="#8FB3CF" />
      <path d="M14 44q18 8 34 0" fill={OAT} />
      <circle cx="21" cy="36" r="2.2" fill={K} stroke="none" />
      <path d="M30 18v-8M26 12l4 3 4-3" strokeWidth="2.5" />
    </>) },
  { id: 'turtle', label: 'Turtle', bg: BG.mint, el: (
    <>
      <circle cx="53" cy="38" r="7" fill={MOSS} />
      <rect x="16" y="46" width="8" height="9" rx="3.5" fill={MOSS} />
      <rect x="38" y="46" width="8" height="9" rx="3.5" fill={MOSS} />
      <path d="M9 47a22 22 0 0 1 44 0z" fill={SAGE} />
      <path d="M22 47l5-15M42 47l-5-15M24 32h16" strokeWidth="2.5" />
      <circle cx="55" cy="36" r="1.5" fill={K} stroke="none" />
    </>) },
  { id: 'mouse', label: 'Mouse', bg: BG.rose, el: (
    <>
      <circle cx="17" cy="18" r="10" fill={GREY} />
      <circle cx="47" cy="18" r="10" fill={GREY} />
      <circle cx="17" cy="18" r="4.5" fill={ROSE} stroke="none" />
      <circle cx="47" cy="18" r="4.5" fill={ROSE} stroke="none" />
      <ellipse cx="32" cy="38" rx="18" ry="16" fill={GREY} />
      <circle cx="32" cy="42" r="3" fill={ROSE} strokeWidth="2" />
      <Eyes x1={25} x2={39} y={34} />
      <path d="M8 40l9 1M8 47l9-3M56 40l-9 1M56 47l-9-3" strokeWidth="2" />
    </>) },

  // ---------- nature & treats ----------
  { id: 'daisy', label: 'Daisy', bg: BG.butter, el: (
    <>
      {[0, 45, 90, 135, 180, 225, 270, 315].map(a => (
        <ellipse key={a} cx="32" cy="15" rx="6" ry="10" fill={OAT} transform={`rotate(${a} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="9" fill={HONEY} />
    </>) },
  { id: 'tulip', label: 'Tulip', bg: BG.blush, el: (
    <>
      <path d="M32 56V34" />
      <path d="M32 50q-10 0-12-10 8 0 12 10z" fill={SAGE} />
      <path d="M19 12q-1 24 13 24t13-24l-7 8-6-10-6 10z" fill={ROSE} />
    </>) },
  { id: 'sunflower', label: 'Sunflower', bg: BG.sky, el: (
    <>
      {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map(a => (
        <ellipse key={a} cx="32" cy="14" rx="5.5" ry="9" fill={HONEY} transform={`rotate(${a} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="10" fill={COCOA} />
    </>) },
  { id: 'sprout', label: 'Sprout', bg: BG.peach, el: (
    <>
      <path d="M32 46V30" />
      <path d="M32 34Q28 16 10 18q0 16 22 16z" fill={SAGE} />
      <path d="M32 30q4-16 22-14 0 16-22 14z" fill={MINT} />
      <path d="M17 46h30l-3 12H20z" fill={CLAY} />
    </>) },
  { id: 'sun', label: 'Sun', bg: BG.sky, el: (
    <>
      {[0, 45, 90, 135, 180, 225, 270, 315].map(a => (
        <path key={a} d="M32 5v8" transform={`rotate(${a} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="14" fill={HONEY} />
      <Eyes x1={27} x2={37} y={30} />
      <Smile x={32} y={35} w={3} />
    </>) },
  { id: 'strawberry', label: 'Strawberry', bg: BG.mint, el: (
    <>
      <path d="M32 57C14 47 9 27 17 20q15-4 15 2 0-6 15-2 8 7 0 27-8 8-15 10z" fill={CLAY} />
      <path d="M21 20l11-7 11 7-11 3z" fill={SAGE} />
      <circle cx="25" cy="34" r="1.6" fill={BUTTER} stroke="none" />
      <circle cx="38" cy="33" r="1.6" fill={BUTTER} stroke="none" />
      <circle cx="31" cy="43" r="1.6" fill={BUTTER} stroke="none" />
      <circle cx="40" cy="44" r="1.6" fill={BUTTER} stroke="none" />
    </>) },
  { id: 'cherry', label: 'Cherries', bg: BG.lav, el: (
    <>
      <path d="M21 38Q26 18 36 8M42 37Q41 20 36 8" />
      <ellipse cx="42" cy="12" rx="9" ry="5" fill={SAGE} transform="rotate(-20 42 12)" />
      <circle cx="21" cy="47" r="10" fill={CLAY} />
      <circle cx="43" cy="46" r="10" fill={CLAY} />
    </>) },
  { id: 'carrot', label: 'Carrot', bg: BG.butter, el: (
    <g transform="rotate(40 32 34)">
      <path d="M32 24q-10 0-10 8l10 30 10-30q0-8-10-8z" fill={PEACH} />
      <path d="M26 36h5M33 44h5" strokeWidth="2.5" />
      <path d="M32 24Q24 14 30 6q3 9 2 18zM32 24q0-12 9-15-1 9-9 15z" fill={SAGE} />
    </g>) },
  { id: 'avocado', label: 'Avocado', bg: BG.mint, el: (
    <>
      <path d="M32 6c-10 0-17 15-17 29a17 17 0 0 0 34 0C49 21 42 6 32 6z" fill={SAGE} />
      <ellipse cx="32" cy="38" rx="11" ry="14" fill="#E8E7A9" />
      <circle cx="32" cy="42" r="6.5" fill={COCOA} />
    </>) },
  { id: 'icecream', label: 'Ice cream', bg: BG.blush, el: (
    <>
      <path d="M20 31l12 28 12-28z" fill={TAN} />
      <path d="M26 39l9 13M38 39l-9 13" strokeWidth="2" />
      <circle cx="32" cy="23" r="14" fill={ROSE} />
      <path d="M19 30q3 6 6 0 3 6 6 0 3 6 6 0 3 6 6 0" strokeWidth="2.5" />
      <circle cx="27" cy="19" r="1.5" fill={HONEY} stroke="none" />
      <circle cx="36" cy="16" r="1.5" fill={MINT} stroke="none" />
      <circle cx="38" cy="25" r="1.5" fill={OAT} stroke="none" />
    </>) },
  { id: 'cookie', label: 'Cookie', bg: BG.peach, el: (
    <>
      <circle cx="32" cy="32" r="22" fill={TAN} />
      <ellipse cx="24" cy="25" rx="3.5" ry="3" fill={COCOA} stroke="none" />
      <ellipse cx="39" cy="22" rx="3" ry="3.5" fill={COCOA} stroke="none" />
      <ellipse cx="42" cy="37" rx="3.5" ry="3" fill={COCOA} stroke="none" />
      <ellipse cx="27" cy="41" rx="3" ry="3.5" fill={COCOA} stroke="none" />
      <ellipse cx="33" cy="32" rx="2.5" ry="2.2" fill={COCOA} stroke="none" />
    </>) },
  { id: 'mushroom', label: 'Mushroom', bg: BG.sage, el: (
    <>
      <rect x="23" y="32" width="18" height="22" rx="8" fill={OAT} />
      <path d="M7 36a25 24 0 0 1 50 0z" fill={CLAY} />
      <circle cx="21" cy="27" r="4" fill={OAT} strokeWidth="2.5" />
      <circle cx="36" cy="20" r="4.5" fill={OAT} strokeWidth="2.5" />
      <circle cx="46" cy="30" r="3" fill={OAT} strokeWidth="2.5" />
    </>) },
  { id: 'cactus', label: 'Cactus', bg: BG.peach, el: (
    <>
      <path d="M23 38h-6a4 4 0 0 1-4-4V26a4 4 0 0 1 8 0z" fill={SAGE} />
      <path d="M41 32h6a4 4 0 0 0 4-4V20a4 4 0 0 0-8 0z" fill={SAGE} />
      <rect x="23" y="12" width="18" height="42" rx="9" fill={SAGE} />
      <rect x="17" y="49" width="30" height="10" rx="3.5" fill={CLAY} />
      <circle cx="32" cy="12" r="4" fill={ROSE} strokeWidth="2.5" />
    </>) },
  { id: 'kite', label: 'Kite', bg: BG.sky, el: (
    <>
      <path d="M32 46q-8 5 0 9t0 7" />
      <path d="M32 6l19 22-19 20-19-20z" fill={ROSE} />
      <path d="M32 6v42M13 28h38" strokeWidth="2.5" />
      <path d="M32 6l19 22H32z" fill={BUTTER} strokeWidth="2.5" />
    </>) },
  // ---------- more ----------
  { id: 'pig', label: 'Piglet', bg: BG.blush, el: (
    <>
      <path d="M15 24L13 8l15 7z" fill={ROSE} />
      <path d="M49 24l2-16-15 7z" fill={ROSE} />
      <circle cx="32" cy="36" r="20" fill="#F0BDC0" />
      <ellipse cx="32" cy="42" rx="10" ry="7.5" fill={ROSE} />
      <circle cx="28.5" cy="42" r="1.8" fill={K} stroke="none" />
      <circle cx="35.5" cy="42" r="1.8" fill={K} stroke="none" />
      <Eyes x1={23} x2={41} y={30} />
    </>) },
  { id: 'unicorn', label: 'Unicorn', bg: BG.lav, el: (
    <>
      <circle cx="14" cy="28" r="7" fill={ROSE} />
      <circle cx="13" cy="42" r="7" fill={SKY} />
      <path d="M32 4l-6 17h12z" fill={HONEY} />
      <path d="M20 24l-1-10 9 6zM44 24l1-10-9 6z" fill={OAT} />
      <circle cx="32" cy="40" r="18" fill={OAT} />
      <path d="M22 37q3 3 6 0M36 37q3 3 6 0" strokeWidth="2.5" />
      <Cheeks x1={21} x2={43} y={44} />
      <Smile x={32} y={46} w={3} />
    </>) },
  { id: 'fish', label: 'Goldfish', bg: BG.sky, el: (
    <>
      <path d="M44 32l14-11v22z" fill={PEACH} />
      <path d="M24 20q6-9 13 0z" fill={PEACH} />
      <ellipse cx="28" cy="32" rx="20" ry="13" fill={PEACH} />
      <path d="M30 25q5 7 0 14M38 27q4 5 0 10" strokeWidth="2" />
      <circle cx="17" cy="29" r="2.4" fill={K} stroke="none" />
      <path d="M9 35q2 2 4 0" strokeWidth="2" />
      <circle cx="50" cy="12" r="3.5" fill={OAT} strokeWidth="2.5" />
      <circle cx="42" cy="8" r="2.5" fill={OAT} strokeWidth="2" />
    </>) },
  { id: 'snail', label: 'Snail', bg: BG.sage, el: (
    <>
      <path d="M46 30V19M52 30V21" strokeWidth="2.5" />
      <circle cx="46" cy="18" r="2.5" fill={K} stroke="none" />
      <circle cx="52" cy="20" r="2.5" fill={K} stroke="none" />
      <rect x="5" y="42" width="50" height="12" rx="6" fill={MINT} />
      <rect x="43" y="28" width="12" height="25" rx="6" fill={MINT} />
      <circle cx="26" cy="31" r="16" fill={HONEY} />
      <path d="M26 31m-8 0a8 8 0 1 1 8 8a4 4 0 1 1-4-4" strokeWidth="2.5" />
      <circle cx="49" cy="38" r="1.6" fill={K} stroke="none" />
    </>) },
  { id: 'hedgehog', label: 'Hedgehog', bg: BG.peach, el: (
    <>
      <path d="M8 38l3-14 6 7 3-14 7 9 5-13 6 11 7-11 3 13 6-5-1 20z" fill={COCOA} />
      <ellipse cx="36" cy="42" rx="26" ry="13" fill={COCOA} />
      <path d="M36 54q8-22 22-10l-1 10z" fill={TAN} />
      <circle cx="58" cy="46" r="3" fill={K} stroke="none" />
      <circle cx="49" cy="43" r="2.2" fill={K} stroke="none" />
      <rect x="22" y="52" width="8" height="6" rx="3" fill={TAN} />
    </>) },
  { id: 'stroller', label: 'Stroller', bg: BG.butter, el: (
    <>
      <path d="M13 30a19 17 0 0 1 19-17v17z" fill={LAV} />
      <path d="M11 30h36q0 14-12 18H22a11 11 0 0 1-11-11z" fill={SKY} />
      <path d="M47 30l7-14h5" />
      <circle cx="21" cy="54" r="5" fill={OAT} />
      <circle cx="43" cy="54" r="5" fill={OAT} />
    </>) },
  { id: 'watermelon', label: 'Watermelon', bg: BG.mint, el: (
    <g transform="translate(0 -6)">
      <path d="M6 26a26 26 0 0 0 52 0z" fill={SAGE} />
      <path d="M10 26a22 22 0 0 0 44 0z" fill={OAT} stroke="none" />
      <path d="M13 26a19 19 0 0 0 38 0z" fill="#E7A0A5" stroke="none" />
      <path d="M6 26h52" />
      <ellipse cx="24" cy="35" rx="1.8" ry="2.8" fill={K} stroke="none" />
      <ellipse cx="32" cy="41" rx="1.8" ry="2.8" fill={K} stroke="none" />
      <ellipse cx="40" cy="35" rx="1.8" ry="2.8" fill={K} stroke="none" />
    </g>) },
  { id: 'donut', label: 'Donut', bg: BG.rose, el: (
    <>
      <circle cx="32" cy="32" r="23" fill={TAN} />
      <circle cx="32" cy="32" r="19" fill={ROSE} />
      <circle cx="32" cy="32" r="7" fill={BG.rose} />
      <path d="M22 22l3 -2M40 20l3 2M44 34l1 3M22 42l3-2M36 45l3 1M24 31l-1 3" stroke={HONEY} strokeWidth="3.5" />
      <path d="M30 18l3 0M45 28l-1-3M33 24l2 2" stroke={MINT} strokeWidth="3.5" />
    </>) },
  { id: 'lemon', label: 'Lemon', bg: BG.butter, el: (
    <>
      <g transform="rotate(-30 32 34)">
        <ellipse cx="32" cy="34" rx="22" ry="16" fill={HONEY} />
        <circle cx="9" cy="34" r="3.5" fill={HONEY} />
        <circle cx="55" cy="34" r="3.5" fill={HONEY} />
      </g>
      <path d="M40 14q8-9 17-3-6 8-17 3z" fill={SAGE} />
      <path d="M22 36q3-6 8-7" stroke={OAT} strokeWidth="3" />
    </>) },
  { id: 'crown', label: 'Crown', bg: BG.sage, el: (
    <>
      <path d="M8 46V20l15 13 9-19 9 19 15-13v26z" fill={HONEY} />
      <rect x="8" y="46" width="48" height="9" rx="3.5" fill={ROSE} />
      <circle cx="32" cy="38" r="3.5" fill={SKY} strokeWidth="2.5" />
      <circle cx="19" cy="40" r="2.5" fill={MINT} strokeWidth="2" />
      <circle cx="45" cy="40" r="2.5" fill={MINT} strokeWidth="2" />
    </>) },
];

const BY_ID = Object.fromEntries(AVATARS.map(a => [a.id, a]));

export const avatarValue = id => `icon:${id}`;
export const isIconAvatar = v => typeof v === 'string' && v.startsWith('icon:');
export const getIconAvatar = v => (isIconAvatar(v) ? BY_ID[v.slice(5)] : null);

export function AvatarSvg({ avatar, className = 'w-full h-full' }) {
  if (!avatar) return null;
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      stroke={K}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label={avatar.label}
      role="img"
    >
      {avatar.el}
    </svg>
  );
}
