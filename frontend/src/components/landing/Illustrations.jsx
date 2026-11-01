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

/** Arrowhead centred at (x, y), pointing in `dir` degrees (0 = right). */
function Arrow({ x, y, dir = 0, cls = 'ill-ink' }) {
  return <path className={cls} transform={`translate(${x} ${y}) rotate(${dir})`} d="M-9 -8 L5 0 L-9 8 Z" />;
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

/* ─────────────────────────────── Hero ─────────────────────────────── */
export function HeroIllustration({ className }) {
  return (
    <Svg viewBox="0 0 600 470" label="Your resume and skills flow into HireMe's AI, which matches you to jobs and leads to an offer" className={className}>
      <circle className="ill-sky" cx="305" cy="240" r="200" opacity="0.55" />

      {/* Resume */}
      <g>
        <rect className="ill-box" x="28" y="34" width="112" height="142" rx="12" />
        <circle className="ill-blue" cx="62" cy="70" r="16" />
        <rect className="ill-ink" x="88" y="60" width="38" height="7" rx="3.5" />
        <rect className="ill-ink" x="88" y="74" width="26" height="7" rx="3.5" opacity="0.5" />
        {[104, 120, 136, 152].map((y, i) => (
          <rect key={y} className="ill-ink" x="46" y={y} width={[78, 64, 78, 50][i]} height="7" rx="3.5" opacity={i % 2 ? 0.45 : 0.8} />
        ))}
      </g>
      <path className="ill-dash" d="M84 186 C84 246 108 262 140 262" />
      <Arrow x={146} y={262} />

      {/* AI engine */}
      <circle className="ill-dots" cx="512" cy="78" r="46" />
      <Sparkle x={512} y={78} r={28} />
      <path className="ill-dash" d="M512 132 C512 170 492 186 466 186" />
      <Arrow x={460} y={186} dir={180} />

      {/* App window */}
      <g>
        <rect className="ill-box" x="160" y="98" width="290" height="226" rx="18" />
        <line className="ill-line" x1="160" y1="136" x2="450" y2="136" />
        {[184, 202, 220].map((x) => <circle key={x} className="ill-ink" cx={x} cy="117" r="5.5" />)}
        <Ring x={232} y={218} r={44} pct={92} label="92%" />
        <text className="ill-text" x="232" y="290" fontSize="12" textAnchor="middle" letterSpacing="2">MATCH</text>
        {[166, 204, 242].map((y, i) => (
          <g key={y}>
            <rect className={i === 0 ? 'ill-teal' : 'ill-blue'} x="296" y={y} width="24" height="24" rx="6" />
            <rect className="ill-ink" x="330" y={y + 3} width={i === 1 ? 64 : 84} height="7" rx="3.5" />
            <rect className="ill-ink" x="330" y={y + 15} width={i === 2 ? 40 : 54} height="6" rx="3" opacity="0.4" />
          </g>
        ))}
        <rect className="ill-orange" x="296" y="282" width="134" height="28" rx="14" />
        <text className="ill-text-on" x="363" y="301" fontSize="13" textAnchor="middle" letterSpacing="1.5">APPLY</text>
      </g>

      {/* Skills chart */}
      <g>
        <rect className="ill-box" x="30" y="300" width="160" height="124" rx="14" />
        <line className="ill-dash-orange" x1="48" y1="334" x2="172" y2="334" />
        {[[52, 50, 'ill-blue'], [84, 72, 'ill-teal'], [116, 38, 'ill-blue'], [148, 82, 'ill-teal']].map(([x, h, c]) => (
          <rect key={x} className={c} x={x} y={404 - h} width="20" height={h} rx="4" />
        ))}
        <line className="ill-line" x1="44" y1="406" x2="176" y2="406" />
      </g>

      {/* Offer */}
      <path className="ill-dash" d="M372 330 C372 372 386 396 412 396" />
      <Arrow x={418} y={396} />
      <g>
        <rect className="ill-box" x="428" y="350" width="146" height="96" rx="12" />
        <path className="ill-line" d="M430 356 L501 404 L572 356" />
        <circle className="ill-teal" cx="570" cy="352" r="24" />
        <Check x={570} y={352} />
      </g>

      <circle className="ill-orange" cx="128" cy="232" r="7" />
      <circle className="ill-teal" cx="472" cy="290" r="6" />
      <circle className="ill-blue" cx="560" cy="210" r="8" />
    </Svg>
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

/* ───────────────────────────── Audiences ───────────────────────────── */
export function JobSeekerIllustration({ className }) {
  return (
    <Svg viewBox="0 0 420 310" label="A job seeker's verified skill profile on a laptop" className={className}>
      <circle className="ill-sky" cx="210" cy="160" r="135" opacity="0.6" />
      <path className="ill-line" d="M52 58 L36 72 L52 86 M82 50 L68 94 M96 58 L112 72 L96 86" />

      <rect className="ill-box" x="88" y="58" width="244" height="156" rx="14" />
      <path className="ill-box" d="M56 222 H364 L346 246 H74 Z" />
      <circle className="ill-blue" cx="144" cy="110" r="24" />
      <circle className="ill-on" cx="144" cy="103" r="8" />
      <path className="ill-on" d="M128 124 Q144 108 160 124 Z" />
      <rect className="ill-ink" x="180" y="96" width="92" height="9" rx="4.5" />
      <rect className="ill-ink" x="180" y="113" width="62" height="7" rx="3.5" opacity="0.45" />
      {[[116, 'ill-teal', 54], [178, 'ill-orange', 62], [248, 'ill-blue', 54]].map(([x, c, w]) => (
        <rect key={x} className={c} x={x} y="150" width={w} height="18" rx="9" />
      ))}
      <rect className="ill-ink" x="116" y="182" width="190" height="7" rx="3.5" opacity="0.3" />
      <circle className="ill-teal" cx="316" cy="70" r="20" />
      <Check x={316} y={70} s={0.85} />

      <g transform="translate(372 66) rotate(45)">
        <path className="ill-blue" stroke="var(--ill-ink)" strokeWidth="4" strokeLinejoin="round"
          d="M0 -42 C16 -28 16 10 11 22 H-11 C-16 10 -16 -28 0 -42 Z" />
        <circle className="ill-teal" cx="0" cy="-12" r="7" />
        <path className="ill-ink" d="M-11 8 L-23 24 L-11 22 Z M11 8 L23 24 L11 22 Z" />
        <path className="ill-orange" d="M-7 24 Q0 46 7 24 Z" />
      </g>
    </Svg>
  );
}

export function EmployerIllustration({ className }) {
  return (
    <Svg viewBox="0 0 420 310" label="An employer's hiring pipeline with candidates ranked by skill" className={className}>
      <circle className="ill-sky" cx="210" cy="160" r="135" opacity="0.6" />
      <rect className="ill-box" x="40" y="42" width="300" height="208" rx="16" />
      <line className="ill-line" x1="40" y1="80" x2="340" y2="80" />
      {[62, 80, 98].map((x) => <circle key={x} className="ill-ink" cx={x} cy="61" r="5" />)}

      {[60, 154, 248].map((x, col) => (
        <g key={x}>
          <rect className="ill-ink" x={x} y="96" width="44" height="7" rx="3.5" opacity="0.7" />
          {[0, 1, 2].slice(0, 3 - col).map((row) => {
            const y = 114 + row * 42;
            const hired = col === 2;
            return (
              <g key={row}>
                <rect className={hired ? 'ill-teal' : 'ill-card'} x={x} y={y} width="76" height="32" rx="7"
                  stroke="var(--ill-ink)" strokeWidth="3" />
                {hired ? (
                  <Check x={x + 38} y={y + 16} s={0.8} />
                ) : (
                  <>
                    <circle className={row === 0 ? 'ill-orange' : 'ill-blue'} cx={x + 16} cy={y + 16} r="8" />
                    <rect className="ill-ink" x={x + 30} y={y + 10} width="36" height="5" rx="2.5" />
                    <rect className="ill-ink" x={x + 30} y={y + 19} width="24" height="5" rx="2.5" opacity="0.4" />
                  </>
                )}
              </g>
            );
          })}
        </g>
      ))}
      <path className="ill-dash" d="M140 130 H150" />
      <path className="ill-dash" d="M234 130 H244" />

      <circle className="ill-box" cx="342" cy="226" r="34" />
      <line className="ill-line" x1="366" y1="250" x2="392" y2="276" style={{ strokeWidth: 10 }} />
      <rect className="ill-blue" x="326" y="226" width="8" height="14" rx="2" />
      <rect className="ill-teal" x="338" y="214" width="8" height="26" rx="2" />
      <rect className="ill-orange" x="350" y="220" width="8" height="20" rx="2" />
    </Svg>
  );
}
