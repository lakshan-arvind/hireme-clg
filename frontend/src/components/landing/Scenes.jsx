/*
 * Flat character scenes for the landing page (hero, job seekers, employers).
 * Every colour is a CSS variable (--sc-* and --ill-* in index.css) with light
 * and dark values, so the people, robot and icons stay readable in both themes.
 */
import React from 'react';

const c = (name) => `var(--sc-${name})`;
const ill = (name) => `var(--ill-${name})`;
const fill = (name) => ({ fill: c(name) });

function Svg({ viewBox, label, className = '', children }) {
  return (
    <svg viewBox={viewBox} role="img" aria-label={label} className={`block h-auto w-full ${className}`}>
      {children}
    </svg>
  );
}

/* ─────────────────────────── building blocks ─────────────────────────── */

/** Small person glyph (head + shoulders), for avatars and team icons. */
function Person({ x, y, s = 1, color = 'navy', head }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="-9" r="6" style={fill(head || color)} />
      <path d="M-11 6 C-11 -3 11 -3 11 6 Z" style={fill(color)} />
    </g>
  );
}

function CheckBadge({ x, y, r = 14 }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} style={fill('green')} />
      <path
        d={`M${x - r * 0.45} ${y} l${r * 0.3} ${r * 0.32} l${r * 0.55} ${-r * 0.6}`}
        fill="none" stroke="#fff" strokeWidth={r * 0.24} strokeLinecap="round" strokeLinejoin="round"
      />
    </g>
  );
}

const ICONS = {
  team: (
    <g>
      <Person x={-11} y={6} s={0.75} />
      <Person x={11} y={6} s={0.75} />
      <Person x={0} y={2} s={0.95} color="shirt" />
    </g>
  ),
  award: (
    <g>
      <path d="M-9 2 L-14 20 L-8 17 L-4 22 L-1 6 Z M9 2 L14 20 L8 17 L4 22 L1 6 Z" style={fill('green')} />
      <circle cx="0" cy="-5" r="13" style={fill('navy')} />
      <path d="M0 -13 L2.4 -8 L7.6 -7.4 L3.7 -3.8 L4.8 1.4 L0 -1.2 L-4.8 1.4 L-3.7 -3.8 L-7.6 -7.4 L-2.4 -8 Z" fill="#fff" />
    </g>
  ),
  briefcase: (
    <g>
      <path d="M-6 -9 V-14 H6 V-9" fill="none" style={{ stroke: c('navy') }} strokeWidth="3.5" strokeLinejoin="round" />
      <rect x="-17" y="-9" width="34" height="24" rx="4" style={fill('navy')} />
      <rect x="-3.5" y="-1" width="7" height="6" rx="1.5" fill="#fff" />
    </g>
  ),
  checklist: (
    <g>
      <rect x="-15" y="-17" width="24" height="32" rx="3" style={{ fill: ill('paper'), stroke: c('navy') }} strokeWidth="3" />
      {[-9, -1, 7].map((y) => (
        <g key={y}>
          <path d={`M-11 ${y} l2 2 l4 -4`} fill="none" style={{ stroke: c('navy') }} strokeWidth="2" strokeLinecap="round" />
          <rect x="-3" y={y - 1.5} width="8" height="3" rx="1.5" style={fill('navy')} />
        </g>
      ))}
      <circle cx="10" cy="10" r="9" style={fill('green')} />
      <path d="M10 5 V10 L13.5 12" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  growth: (
    <g>
      {[[-14, 10], [-4, 16], [6, 23]].map(([x, h]) => (
        <rect key={x} x={x} y={15 - h} width="7" height={h} rx="1.5" style={fill('navy')} />
      ))}
      <path d="M-16 -4 L-5 -11 L3 -7 L15 -17" fill="none" style={{ stroke: c('green') }} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 -18 L16 -18 L15 -11" fill="none" style={{ stroke: c('green') }} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
};

function IconBubble({ x, y, r = 34, icon }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} style={{ fill: ill('paper'), stroke: c('ring') }} strokeWidth="3" />
      <g transform={`translate(${x} ${y}) scale(${r / 34})`}>{ICONS[icon]}</g>
    </g>
  );
}

function Leaves({ x, y, s = 1, flip = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} style={fill('leaf')}>
      <ellipse cx="0" cy="-60" rx="22" ry="62" transform="rotate(-24 0 -60)" />
      <ellipse cx="28" cy="-48" rx="18" ry="50" transform="rotate(14 28 -48)" />
      <ellipse cx="-20" cy="-22" rx="16" ry="38" transform="rotate(-58 -20 -22)" />
    </g>
  );
}

/** Job seeker sitting cross-legged with a laptop. Origin: ground, centre. */
function Seeker({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="96" ry="9" style={fill('ground')} />
      {/* legs */}
      <path d="M-82 -6 C-72 -42 -22 -46 0 -32 C22 -46 72 -42 82 -6 C60 8 -60 8 -82 -6 Z" style={fill('navy')} />
      <ellipse cx="-84" cy="-8" rx="16" ry="10" style={{ fill: ill('paper'), stroke: c('navy') }} strokeWidth="3" />
      <ellipse cx="84" cy="-8" rx="16" ry="10" style={{ fill: ill('paper'), stroke: c('navy') }} strokeWidth="3" />
      {/* hoodie */}
      <ellipse cx="0" cy="-110" rx="27" ry="10" style={fill('shirt-dark')} />
      <path d="M-46 -30 C-52 -86 -36 -112 0 -114 C36 -112 52 -86 46 -30 Z" style={fill('shirt')} />
      <path d="M-6 -106 L-7 -88 M6 -106 L7 -88" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      {/* head */}
      <rect x="-7" y="-124" width="14" height="14" style={fill('skin')} />
      <circle cx="0" cy="-142" r="24" style={fill('skin')} />
      <circle cx="-22" cy="-140" r="5" style={fill('skin-shade')} />
      <g style={fill('hair')}>
        <path d="M-25 -144 C-31 -172 -5 -180 12 -172 C29 -170 31 -152 24 -142 C18 -154 6 -160 -6 -156 C-14 -154 -20 -150 -25 -144 Z" />
        <circle cx="-19" cy="-164" r="8" />
        <circle cx="-5" cy="-172" r="9" />
        <circle cx="11" cy="-170" r="8" />
        <circle cx="22" cy="-158" r="7" />
      </g>
      <circle cx="-5" cy="-142" r="2.3" style={fill('face')} />
      <circle cx="11" cy="-142" r="2.3" style={fill('face')} />
      <path d="M-3 -132 Q4 -126 11 -132" fill="none" style={{ stroke: c('face') }} strokeWidth="2.2" strokeLinecap="round" />
      {/* laptop + arm */}
      <path d="M8 -98 L72 -104 L82 -50 L16 -44 Z" style={fill('navy')} />
      <circle cx="46" cy="-74" r="4.5" style={fill('ring')} />
      <path d="M-18 -42 L82 -50 L86 -43 L-14 -35 Z" style={fill('face')} />
      <path d="M-38 -84 C-42 -58 -22 -46 0 -46" fill="none" style={{ stroke: c('shirt') }} strokeWidth="15" strokeLinecap="round" />
      <circle cx="3" cy="-46" r="7.5" style={fill('skin')} />
    </g>
  );
}

/** Recruiter seated at a desk, gesturing to her right (viewer's left). Origin: ground, centre. */
function Recruiter({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="112" ry="8" style={fill('ground')} />
      <rect x="32" y="-178" width="28" height="100" rx="10" style={fill('navy')} />
      {/* hair (back) */}
      <path d="M-31 -150 C-36 -198 32 -202 32 -150 L36 -104 C20 -96 -22 -96 -34 -108 Z" style={fill('hair')} />
      {/* blazer */}
      <path d="M-40 -60 C-44 -112 -26 -128 0 -130 C26 -128 44 -112 40 -60 Z" style={fill('navy')} />
      <path d="M-11 -129 L0 -102 L11 -129 Z" style={{ fill: ill('paper') }} />
      {/* head */}
      <rect x="-6" y="-140" width="12" height="13" style={fill('skin')} />
      <circle cx="0" cy="-157" r="22" style={fill('skin')} />
      <path d="M-23 -158 C-22 -184 21 -186 23 -162 C12 -173 -8 -171 -23 -158 Z" style={fill('hair')} />
      <circle cx="-8" cy="-156" r="2.2" style={fill('face')} />
      <circle cx="6" cy="-156" r="2.2" style={fill('face')} />
      <path d="M-6 -147 Q-1 -142 5 -147" fill="none" style={{ stroke: c('face') }} strokeWidth="2.2" strokeLinecap="round" />
      {/* gesturing arm */}
      <path d="M-28 -112 C-54 -110 -70 -118 -84 -134" fill="none" style={{ stroke: c('navy') }} strokeWidth="14" strokeLinecap="round" />
      <ellipse cx="-93" cy="-140" rx="10" ry="6.5" transform="rotate(-35 -93 -140)" style={fill('skin')} />
      <path d="M-98 -147 L-106 -156" style={{ stroke: c('skin') }} strokeWidth="4.5" strokeLinecap="round" />
      {/* laptop on desk */}
      <path d="M-78 -104 L-22 -104 L-14 -62 L-70 -62 Z" style={fill('desk-dark')} />
      <circle cx="-46" cy="-83" r="4.5" fill="#fff" opacity="0.6" />
      {/* desk */}
      <rect x="-104" y="-64" width="208" height="11" rx="3" style={fill('navy')} />
      <rect x="-96" y="-53" width="192" height="53" style={fill('desk')} />
      {/* plant */}
      <ellipse cx="66" cy="-104" rx="7" ry="16" transform="rotate(-30 66 -104)" style={fill('green')} />
      <ellipse cx="82" cy="-106" rx="7" ry="16" transform="rotate(28 82 -106)" style={fill('green')} />
      <ellipse cx="74" cy="-112" rx="6" ry="15" style={fill('green')} />
      <rect x="62" y="-90" width="24" height="26" rx="4" style={{ fill: ill('paper'), stroke: c('ring') }} strokeWidth="2.5" />
    </g>
  );
}

/** Friendly AI robot peeking over a screen, pointing up. Origin: bottom centre. */
function Robot({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-58 -96 L-70 -104 M-60 -82 L-74 -82 M-50 -110 L-56 -122" style={{ stroke: ill('teal') }} strokeWidth="4" strokeLinecap="round" />
      <rect x="-36" y="-32" width="72" height="44" rx="14" style={{ fill: ill('paper'), stroke: c('navy') }} strokeWidth="4" />
      <rect x="-16" y="-20" width="32" height="10" rx="5" style={fill('ring')} />
      <path d="M34 -14 C54 -18 60 -40 62 -56" fill="none" style={{ stroke: c('navy') }} strokeWidth="11" strokeLinecap="round" />
      <path d="M34 -14 C54 -18 60 -40 62 -56" fill="none" style={{ stroke: ill('paper') }} strokeWidth="5" strokeLinecap="round" />
      <circle cx="62" cy="-60" r="9" style={{ fill: ill('paper'), stroke: c('navy') }} strokeWidth="3" />
      <path d="M64 -68 L67 -84" style={{ stroke: c('navy') }} strokeWidth="5" strokeLinecap="round" />
      <rect x="-54" y="-80" width="14" height="30" rx="7" style={fill('shirt')} />
      <rect x="40" y="-80" width="14" height="30" rx="7" style={fill('shirt')} />
      <rect x="-45" y="-104" width="90" height="74" rx="32" style={{ fill: ill('paper'), stroke: c('navy') }} strokeWidth="5" />
      <rect x="-33" y="-91" width="66" height="46" rx="20" style={fill('face')} />
      <path d="M-20 -64 q7 -9 14 0 M6 -64 q7 -9 14 0" fill="none" style={{ stroke: ill('teal') }} strokeWidth="4.5" strokeLinecap="round" />
    </g>
  );
}

/** Profile card shown on screens: avatar, details, verified tick. */
function ProfileCard({ x, y, w = 196, h = 76 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} rx="10" style={{ fill: ill('paper'), stroke: c('ring') }} strokeWidth="2" />
      <circle cx="38" cy={h / 2} r="26" style={fill('ring')} />
      <g>
        <circle cx="38" cy={h / 2 - 6} r="10" style={fill('skin')} />
        <path d={`M28 ${h / 2 - 9} C28 ${h / 2 - 22} 48 ${h / 2 - 22} 48 ${h / 2 - 9} C44 ${h / 2 - 15} 32 ${h / 2 - 15} 28 ${h / 2 - 9} Z`} style={fill('hair')} />
        <path d={`M20 ${h / 2 + 22} C20 ${h / 2 + 6} 56 ${h / 2 + 6} 56 ${h / 2 + 22} Z`} style={fill('shirt')} />
      </g>
      <rect x="76" y="18" width="70" height="8" rx="4" style={fill('desk')} />
      <rect x="76" y="34" width="82" height="7" rx="3.5" style={fill('ring')} />
      <rect x="76" y="49" width="58" height="7" rx="3.5" style={fill('ring')} />
      <CheckBadge x={w - 22} y={24} r={13} />
    </g>
  );
}

/* ─────────────────────────────── scenes ─────────────────────────────── */

export function HeroScene({ className }) {
  return (
    <Svg viewBox="0 0 640 470" className={className}
      label="A job seeker and a recruiter connected through HireMe's AI, which shows a verified candidate profile">
      <ellipse cx="320" cy="300" rx="310" ry="160" style={fill('backdrop')} />
      <Leaves x={42} y={410} s={1.1} />
      <Leaves x={612} y={404} s={0.9} flip />

      <path d="M100 170 Q320 -60 540 170" fill="none" style={{ stroke: c('shirt') }} strokeWidth="3" strokeDasharray="7 9" strokeLinecap="round" />
      <IconBubble x={100} y={170} icon="team" />
      <IconBubble x={210} y={84} icon="award" />
      <IconBubble x={320} y={55} icon="briefcase" />
      <IconBubble x={430} y={84} icon="checklist" />
      <IconBubble x={540} y={170} icon="growth" />

      <ellipse cx="320" cy="447" rx="300" ry="11" style={fill('ground')} />
      <Robot x={320} y={252} />

      {/* laptop */}
      <rect x="205" y="248" width="230" height="150" rx="10" style={{ fill: ill('paper'), stroke: c('navy') }} strokeWidth="7" />
      <ProfileCard x={218} y={260} w={204} />
      {[226, 292, 358].map((x, i) => (
        <g key={x}>
          <rect x={x} y="344" width="56" height="42" rx="6" style={fill('backdrop')} />
          {i === 1 && <path d={`M${x + 20} 368 C${x + 17} 350 ${x + 39} 350 ${x + 36} 368 Z`} style={fill('hair')} />}
          <Person x={x + 28} y={378} s={0.95} color="navy" />

        </g>
      ))}
      <path d="M182 398 H458 L444 414 H196 Z" style={fill('navy')} />

      <Seeker x={118} y={445} s={1.08} />
      <Recruiter x={528} y={445} s={1.06} />
    </Svg>
  );
}

export function JobSeekerScene({ className }) {
  return (
    <Svg viewBox="0 0 440 320" className={className}
      label="A job seeker with a laptop next to their verified skill profile and match score">
      <ellipse cx="220" cy="190" rx="210" ry="125" style={fill('backdrop')} />
      <Leaves x={30} y={300} s={0.95} />

      <path d="M200 205 C230 205 236 150 262 140" fill="none" style={{ stroke: c('shirt') }} strokeWidth="3" strokeDasharray="6 8" strokeLinecap="round" />
      <g>
        <rect x="236" y="48" width="186" height="138" rx="14" style={{ fill: ill('paper'), stroke: c('navy') }} strokeWidth="4" />
        <ProfileCard x={246} y={60} w={166} h={70} />
        {[['shirt', 252, 46], ['green', 304, 54], ['desk-dark', 364, 44]].map(([col, x, w]) => (
          <rect key={x} x={x} y="146" width={w} height="16" rx="8" style={fill(col)} />
        ))}
        <rect x="252" y="170" width="120" height="6" rx="3" style={fill('ring')} />
      </g>
      <IconBubble x={250} y={252} r={30} icon="award" />
      <g>
        <circle cx="352" cy="252" r="38" style={{ fill: ill('paper'), stroke: c('ring') }} strokeWidth="3" />
        <circle cx="352" cy="252" r="26" fill="none" style={{ stroke: c('ring') }} strokeWidth="8" />
        <circle cx="352" cy="252" r="26" fill="none" style={{ stroke: c('green') }} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={`${2 * Math.PI * 26 * 0.92} 999`} transform="rotate(-90 352 252)" />
        <text x="352" y="258" textAnchor="middle" fontSize="16" fontWeight="700" style={{ fill: c('navy'), fontFamily: 'var(--font-poppins), Poppins, sans-serif' }}>92%</text>
      </g>
      <Seeker x={120} y={300} s={1.12} />
    </Svg>
  );
}

export function EmployerScene({ className }) {
  const rows = [
    { score: '94', best: true },
    { score: '86' },
    { score: '78' },
  ];
  return (
    <Svg viewBox="0 0 440 320" className={className}
      label="A recruiter reviewing candidates ranked by their assessed skills">
      <ellipse cx="220" cy="190" rx="210" ry="125" style={fill('backdrop')} />
      <Leaves x={418} y={296} s={0.85} flip />

      <g>
        <rect x="18" y="56" width="196" height="176" rx="14" style={{ fill: ill('paper'), stroke: c('navy') }} strokeWidth="4" />
        <rect x="34" y="72" width="80" height="8" rx="4" style={fill('desk')} />
        {rows.map(({ score, best }, i) => {
          const y = 92 + i * 44;
          return (
            <g key={score}>
              <rect x="30" y={y} width="172" height="36" rx="8"
                style={{ fill: best ? c('backdrop') : ill('paper'), stroke: best ? c('green') : c('ring') }} strokeWidth="2" />
              <circle cx="50" cy={y + 18} r="11" style={fill('ring')} />
              <Person x={50} y={y + 22} s={0.62} color={i === 1 ? 'shirt' : 'navy'} />
              <rect x="68" y={y + 10} width="62" height="6" rx="3" style={fill('desk')} />
              <rect x="68" y={y + 21} width="42" height="5" rx="2.5" style={fill('ring')} />
              {best ? (
                <CheckBadge x={183} y={y + 18} r={11} />
              ) : (
                <text x="184" y={y + 23} textAnchor="middle" fontSize="12" fontWeight="700"
                  style={{ fill: c('navy'), fontFamily: 'var(--font-poppins), Poppins, sans-serif' }}>{score}</text>
              )}
            </g>
          );
        })}
      </g>
      <IconBubble x={248} y={44} r={30} icon="briefcase" />
      <IconBubble x={392} y={66} r={28} icon="growth" />
      <Recruiter x={318} y={300} s={1.08} />
    </Svg>
  );
}
