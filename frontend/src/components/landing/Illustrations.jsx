/*
 * Flat line-art illustrations for the landing page: bold outlines, blue / teal /
 * orange fills, dotted connectors. All colours come from the --ill-* CSS tokens
 * (index.css), so each drawing adapts to the light and dark themes.
 */
import React from 'react';

function Svg({ viewBox, label, className = '', children }) {
  return (
    <svg viewBox={viewBox} role="img" aria-label={label} className={`block w-full h-auto ${className}`}>
      {children}
    </svg>
  );
}

function Check({ x, y, s = 1, cls = 'ill-on-line' }) {
  return <path className={cls} transform={`translate(${x} ${y}) scale(${s})`} d="M-8 0 L-2 6 L9 -6" />;
}

function Sparkle({ x, y, r = 26, cls = 'ill-blue' }) {
  const k = r * 0.18;
  return (
    <path
      className={cls}
      d={`M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r} Z`}
    />
  );
}

/** Match-score ring. */
function Ring({ x, y, r, pct, label, size = 22, stroke = 12 }) {
  const c = 2 * Math.PI * r;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="none" stroke="var(--ill-sky)" strokeWidth={stroke} />
      <circle
        cx={x} cy={y} r={r} fill="none" stroke="var(--ill-teal)" strokeWidth={stroke} strokeLinecap="round"
        strokeDasharray={`${(c * pct) / 100} ${c}`} transform={`rotate(-90 ${x} ${y})`}
      />
      <text className="ill-text" x={x} y={y + size * 0.36} fontSize={size} textAnchor="middle">{label}</text>
    </g>
  );
}

/* ─────────────────────────── How it works ─────────────────────────── */
export function UploadIllustration({ className }) {
  return (
    <Svg viewBox="0 0 240 160" label="Upload your resume" className={className}>
      <circle className="ill-sky" cx="120" cy="82" r="66" opacity="0.6" />
      <rect className="ill-box" x="70" y="18" width="88" height="114" rx="10" />
      <circle className="ill-blue" cx="94" cy="44" r="11" />
      <rect className="ill-ink" x="112" y="38" width="32" height="6" rx="3" />
      <rect className="ill-ink" x="112" y="49" width="20" height="6" rx="3" opacity="0.45" />
      {[70, 84, 98, 112].map((y, i) => (
        <rect key={y} className="ill-ink" x="84" y={y} width={[58, 46, 58, 36][i]} height="6" rx="3" opacity={i % 2 ? 0.45 : 0.8} />
      ))}
      <circle className="ill-blue" cx="166" cy="118" r="26" />
      <path className="ill-on-line" d="M166 131 V106 M155 116 L166 105 L177 116" />
      <Sparkle x={52} y={38} r={12} cls="ill-orange" />
    </Svg>
  );
}

export function AssessmentIllustration({ className }) {
  return (
    <Svg viewBox="0 0 240 160" label="Take an adaptive skill assessment" className={className}>
      <circle className="ill-sky" cx="120" cy="80" r="66" opacity="0.6" />
      <rect className="ill-box" x="32" y="22" width="166" height="104" rx="12" />
      <rect className="ill-ink" x="104" y="126" width="22" height="14" />
      <line className="ill-line" x1="84" y1="142" x2="146" y2="142" />
      <path className="ill-line" d="M70 58 L54 74 L70 90 M98 52 L84 96 M112 58 L128 74 L112 90" />
      {[50, 70, 90].map((y, i) => (
        <g key={y}>
          <rect className={i < 2 ? 'ill-teal' : 'ill-paper'} x="146" y={y - 6} width="14" height="14" rx="3" stroke="var(--ill-ink)" strokeWidth="2.5" />
          {i < 2 && <Check x={153} y={y + 1} s={0.5} />}
          <rect className="ill-ink" x="166" y={y - 2} width="20" height="5" rx="2.5" opacity="0.6" />
        </g>
      ))}
      <circle className="ill-orange" cx="198" cy="26" r="17" />
      <path className="ill-on-line" d="M198 17 V27 L205 31" style={{ strokeWidth: 3.5 }} />
    </Svg>
  );
}

export function SkillGapIllustration({ className }) {
  return (
    <Svg viewBox="0 0 240 160" label="See your skill gaps and a plan to close them" className={className}>
      <circle className="ill-sky" cx="120" cy="80" r="66" opacity="0.6" />
      <rect className="ill-box" x="28" y="20" width="184" height="122" rx="12" />
      <line className="ill-dash-orange" x1="44" y1="52" x2="196" y2="52" />
      {[[52, 62, 'ill-blue'], [84, 44, 'ill-teal'], [116, 76, 'ill-blue']].map(([x, h, c]) => (
        <rect key={x} className={c} x={x} y={124 - h} width="22" height={h} rx="4" />
      ))}
      <rect x="148" y="94" width="22" height="30" rx="4" fill="var(--ill-paper)" stroke="var(--ill-ink)" strokeWidth="3" strokeDasharray="5 5" />
      <path className="ill-line" d="M159 86 V60 M150 68 L159 58 L168 68" style={{ stroke: 'var(--ill-orange)' }} />
      <line className="ill-line" x1="42" y1="126" x2="198" y2="126" />
    </Svg>
  );
}

export function MatchIllustration({ className }) {
  return (
    <Svg viewBox="0 0 240 160" label="Get matched to jobs and apply" className={className}>
      <circle className="ill-sky" cx="120" cy="82" r="66" opacity="0.6" />
      <rect className="ill-box" x="22" y="32" width="152" height="104" rx="12" />
      <rect className="ill-blue" x="38" y="48" width="28" height="28" rx="7" />
      <rect className="ill-ink" x="76" y="52" width="70" height="7" rx="3.5" />
      <rect className="ill-ink" x="76" y="66" width="46" height="6" rx="3" opacity="0.45" />
      {[[38, 'ill-teal', 34], [78, 'ill-blue', 30], [114, 'ill-teal', 30]].map(([x, c, w]) => (
        <rect key={x} className={c} x={x} y="88" width={w} height="10" rx="5" opacity="0.85" />
      ))}
      <rect className="ill-orange" x="38" y="108" width="72" height="18" rx="9" />
      <text className="ill-text-on" x="74" y="121" fontSize="9" textAnchor="middle" letterSpacing="1">APPLY</text>
      <circle className="ill-paper" cx="184" cy="44" r="34" />
      <Ring x={184} y={44} r={26} pct={88} label="88" size={17} stroke={9} />
      <circle className="ill-teal" cx="196" cy="126" r="16" />
      <Check x={196} y={126} s={0.8} />
    </Svg>
  );
}
