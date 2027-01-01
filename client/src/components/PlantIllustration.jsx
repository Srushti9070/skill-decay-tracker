import { useTheme } from '../context/ThemeContext.jsx';

/**
 * Custom botanical SVG illustrations for the Skill Garden.
 * Each skill maps to a distinct species that visually blooms, steadies, wilts, or fades
 * based on `healthScore` (0..100) and `status` ('seed' | 'faded' | 'wilting' | 'steady' | 'thriving').
 */
function getPalette(status, health, theme) {
  const dark = theme === 'dark';
  if (status === 'seed') {
    return {
      stem: dark ? '#6e7e73' : '#7b806f',
      leafA: dark ? '#58665c' : '#8e927f',
      leafB: dark ? '#4b574f' : '#a4a693',
      bloom: dark ? '#7d8a81' : '#9ca18e',
      pot: dark ? '#9a6049' : '#c07152',
      potRim: dark ? '#b2745b' : '#d28363',
      soil: dark ? '#35261d' : '#573e2f',
      droop: 0,
      hasBloom: false,
      hasFallenLeaf: false,
    };
  }
  if (status === 'faded' || health < 25) {
    return {
      stem: dark ? '#8a6c4e' : '#7c5f42',
      leafA: dark ? '#b37a4e' : '#a46b3e',
      leafB: dark ? '#8f5d3c' : '#875130',
      bloom: dark ? '#c2695b' : '#a64b3b',
      pot: dark ? '#8c5541' : '#b36649',
      potRim: dark ? '#a16650' : '#c47657',
      soil: dark ? '#33241c' : '#4a3528',
      droop: 18,
      hasBloom: false,
      hasFallenLeaf: true,
    };
  }
  if (status === 'wilting' || health < 50) {
    return {
      stem: dark ? '#90a156' : '#758239',
      leafA: dark ? '#d2aa4e' : '#c6922c',
      leafB: dark ? '#b08b3b' : '#a57925',
      bloom: dark ? '#e3b85b' : '#d8a136',
      pot: dark ? '#995e47' : '#be6f50',
      potRim: dark ? '#b07259' : '#cf8162',
      soil: dark ? '#36271e' : '#533b2c',
      droop: 10,
      hasBloom: false,
      hasFallenLeaf: true,
    };
  }
  if (status === 'steady' || health < 75) {
    return {
      stem: dark ? '#5ba36d' : '#3d774a',
      leafA: dark ? '#79bf72' : '#4e9150',
      leafB: dark ? '#549c60' : '#356f3d',
      bloom: dark ? '#9bd48e' : '#72b068',
      pot: dark ? '#a2654c' : '#c37353',
      potRim: dark ? '#b8785d' : '#d58565',
      soil: dark ? '#3a291f' : '#593f2f',
      droop: 3,
      hasBloom: false,
      hasFallenLeaf: false,
    };
  }
  // Thriving
  return {
    stem: dark ? '#4ea86d' : '#26693a',
    leafA: dark ? '#65cc83' : '#2e8449',
    leafB: dark ? '#42a467' : '#1f6134',
    bloom: dark ? '#f4d36e' : '#e6b83c',
    pot: dark ? '#aa6a50' : '#c87756',
    potRim: dark ? '#c27f63' : '#dc8c6b',
    soil: dark ? '#3b291e' : '#573d2c',
    droop: 0,
    hasBloom: true,
    hasFallenLeaf: false,
  };
}

function Pot({ p }) {
  return (
    <g>
      <ellipse cx="64" cy="134" rx="34" ry="5" fill="rgba(0,0,0,0.12)" />
      {/* Pot body */}
      <path d="M36 98 L92 98 L84 132 Q64 137 44 132 Z" fill={p.pot} />
      <path d="M36 98 L54 98 L50 132 Q46 132 44 132 Z" fill="rgba(255,255,255,0.12)" />
      {/* Pot rim */}
      <rect x="30" y="90" width="68" height="10" rx="5" fill={p.potRim} />
      {/* Soil surface */}
      <ellipse cx="64" cy="91" rx="28" ry="4.5" fill={p.soil} />
      {/* Subtle fallen leaf when wilting/faded */}
      {p.hasFallenLeaf && (
        <ellipse
          cx="96"
          cy="132"
          rx="7"
          ry="3"
          transform="rotate(-14 96 132)"
          fill={p.leafA}
          opacity="0.85"
        />
      )}
    </g>
  );
}

function SeedMound({ p }) {
  return (
    <g>
      <ellipse cx="64" cy="89" rx="11" ry="6" fill={p.soil} />
      <path
        d="M64 89 Q64 78 58 74"
        fill="none"
        stroke={p.stem}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse cx="56" cy="73" rx="6" ry="3.5" transform="rotate(-24 56 73)" fill={p.leafA} />
      <ellipse cx="69" cy="79" rx="4.5" ry="2.6" transform="rotate(20 69 79)" fill={p.leafB} />
    </g>
  );
}

function SpiralFern({ p }) {
  const swayClass = `plant-sway ${p.droop > 6 ? 'wilted' : ''}`;
  return (
    <g className={swayClass} transform={`rotate(${p.droop * 0.45} 64 90)`}>
      {/* Left frond */}
      <path
        d="M62 90 Q46 70 40 44 Q38 30 48 28 Q54 28 53 35 Q52 40 47 39"
        fill="none"
        stroke={p.stem}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <ellipse cx="48" cy="72" rx="10" ry="4" transform="rotate(-38 48 72)" fill={p.leafB} />
      <ellipse cx="41" cy="59" rx="9.5" ry="3.8" transform="rotate(-28 41 59)" fill={p.leafA} />
      <ellipse cx="40" cy="46" rx="8" ry="3.2" transform="rotate(-15 40 46)" fill={p.leafB} />
      {/* Center tall frond */}
      <path
        d="M64 90 Q62 56 68 24 Q70 15 76 18 Q80 21 76 26 Q73 29 70 26"
        fill="none"
        stroke={p.stem}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <ellipse cx="57" cy="68" rx="11" ry="4.2" transform="rotate(-25 57 68)" fill={p.leafA} />
      <ellipse cx="72" cy="64" rx="11" ry="4.2" transform="rotate(25 72 64)" fill={p.leafB} />
      <ellipse cx="58" cy="51" rx="10" ry="3.8" transform="rotate(-22 58 51)" fill={p.leafB} />
      <ellipse cx="73" cy="47" rx="10" ry="3.8" transform="rotate(22 73 47)" fill={p.leafA} />
      <ellipse cx="61" cy="36" rx="8" ry="3.2" transform="rotate(-18 61 36)" fill={p.leafA} />
      <ellipse cx="74" cy="33" rx="7.5" ry="3" transform="rotate(18 74 33)" fill={p.leafB} />
      {/* Right frond */}
      <path
        d="M66 90 Q82 70 88 46 Q90 36 82 35"
        fill="none"
        stroke={p.stem}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse cx="82" cy="70" rx="9.5" ry="3.8" transform="rotate(34 82 70)" fill={p.leafA} />
      <ellipse cx="87" cy="56" rx="8.5" ry="3.4" transform="rotate(26 87 56)" fill={p.leafB} />
      {p.hasBloom && (
        <g>
          <circle cx="75" cy="19" r="5" fill={p.bloom} opacity="0.92" />
          <circle cx="75" cy="19" r="2" fill="#fffdf5" />
        </g>
      )}
    </g>
  );
}

function IndexedBamboo({ p }) {
  const swayClass = `plant-sway ${p.droop > 6 ? 'wilted' : ''}`;
  return (
    <g className={swayClass} transform={`rotate(${p.droop * 0.4} 64 90)`}>
      {/* Left culm */}
      <g transform={`rotate(${-4 + p.droop * 0.2} 50 90)`}>
        <rect x="46" y="42" width="8" height="48" rx="3" fill={p.stem} />
        <rect x="44" y="72" width="12" height="3" rx="1.5" fill={p.leafB} />
        <rect x="44" y="55" width="12" height="3" rx="1.5" fill={p.leafB} />
        <ellipse cx="36" cy="53" rx="12" ry="4" transform="rotate(-22 36 53)" fill={p.leafA} />
        <ellipse cx="39" cy="40" rx="11" ry="3.6" transform="rotate(-34 39 40)" fill={p.leafB} />
      </g>
      {/* Center tall culm */}
      <rect x="60" y="18" width="9" height="72" rx="3.5" fill={p.stem} />
      <rect x="58" y="70" width="13" height="3.2" rx="1.5" fill={p.leafB} />
      <rect x="58" y="50" width="13" height="3.2" rx="1.5" fill={p.leafB} />
      <rect x="58" y="31" width="13" height="3.2" rx="1.5" fill={p.leafB} />
      <ellipse cx="79" cy="48" rx="13" ry="4.2" transform="rotate(-16 79 48)" fill={p.leafA} />
      <ellipse cx="51" cy="30" rx="12" ry="4" transform="rotate(-24 51 30)" fill={p.leafA} />
      <ellipse cx="78" cy="24" rx="13" ry="4.2" transform="rotate(-20 78 24)" fill={p.leafB} />
      {/* Right short culm */}
      <g transform={`rotate(${6 + p.droop * 0.28} 78 90)`}>
        <rect x="74" y="54" width="7.5" height="36" rx="3" fill={p.stem} />
        <rect x="72" y="71" width="11.5" height="2.8" rx="1.4" fill={p.leafB} />
        <ellipse cx="90" cy="56" rx="11" ry="3.8" transform="rotate(14 90 56)" fill={p.leafA} />
      </g>
      {p.hasBloom && (
        <g>
          <circle cx="65" cy="14" r="4.5" fill={p.bloom} />
          <circle cx="71" cy="17" r="3" fill="#fffdf5" opacity="0.9" />
        </g>
      )}
    </g>
  );
}

function BranchingBonsai({ p }) {
  const swayClass = `plant-sway ${p.droop > 6 ? 'wilted' : ''}`;
  return (
    <g className={swayClass} transform={`rotate(${p.droop * 0.32} 64 90)`}>
      {/* Trunk */}
      <path
        d="M64 91 Q58 76 62 63 Q66 50 58 40"
        fill="none"
        stroke={p.soil}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M61 65 Q48 61 41 53"
        fill="none"
        stroke={p.soil}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M62 56 Q76 52 84 44"
        fill="none"
        stroke={p.soil}
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* Leaf canopies (nested object pads) */}
      <g transform={`translate(0 ${p.droop * 0.25})`}>
        <ellipse cx="39" cy="49" rx="16" ry="9" fill={p.leafB} />
        <ellipse cx="42" cy="45" rx="12" ry="6.5" fill={p.leafA} />

        <ellipse cx="86" cy="41" rx="16" ry="8.5" fill={p.leafB} />
        <ellipse cx="83" cy="37" rx="11.5" ry="6" fill={p.leafA} />

        <ellipse cx="60" cy="32" rx="22" ry="12" fill={p.leafB} />
        <ellipse cx="58" cy="27" rx="17" ry="9" fill={p.leafA} />
      </g>
      {p.hasBloom && (
        <g>
          <circle cx="48" cy="24" r="4" fill={p.bloom} />
          <circle cx="71" cy="26" r="3.5" fill={p.bloom} />
          <circle cx="34" cy="44" r="3" fill={p.bloom} />
          <circle cx="88" cy="35" r="3.2" fill={p.bloom} />
        </g>
      )}
    </g>
  );
}

function TideLotus({ p }) {
  const swayClass = `plant-sway ${p.droop > 6 ? 'wilted' : ''}`;
  const petalSpread = p.droop > 10 ? 0.55 : p.droop > 4 ? 0.78 : 1;
  return (
    <g className={swayClass} transform={`rotate(${p.droop * 0.42} 64 90)`}>
      {/* Lily pads */}
      <ellipse cx="44" cy="83" rx="18" ry="6" fill={p.leafB} />
      <ellipse cx="84" cy="84" rx="17" ry="5.5" fill={p.leafA} />
      {/* Stems */}
      <path d="M64 90 Q62 66 64 46" fill="none" stroke={p.stem} strokeWidth="4" strokeLinecap="round" />
      <path d="M64 90 Q52 72 44 62" fill="none" stroke={p.stem} strokeWidth="2.8" strokeLinecap="round" />
      {/* Lotus bud left */}
      <ellipse cx="44" cy="56" rx="5" ry="9" transform="rotate(-24 44 56)" fill={p.leafA} />
      <ellipse cx="44" cy="54" rx="3.2" ry="6.5" transform="rotate(-24 44 54)" fill={p.bloom} opacity="0.88" />
      {/* Main lotus bloom */}
      <g transform={`translate(64 45) scale(${petalSpread} 1)`}>
        <ellipse cx="-16" cy="-2" rx="12" ry="6" transform="rotate(18 -16 -2)" fill={p.bloom} opacity="0.72" />
        <ellipse cx="16" cy="-2" rx="12" ry="6" transform="rotate(-18 16 -2)" fill={p.bloom} opacity="0.72" />
        <ellipse cx="-9" cy="-8" rx="7" ry="15" transform="rotate(-24 -9 -8)" fill={p.leafA} opacity="0.92" />
        <ellipse cx="9" cy="-8" rx="7" ry="15" transform="rotate(24 9 -8)" fill={p.leafA} opacity="0.92" />
        <ellipse cx="0" cy="-11" rx="7.5" ry="17" fill={p.hasBloom ? '#c9b8fb' : p.bloom} />
        <ellipse cx="0" cy="-10" rx="4.2" ry="11" fill="#fffdf7" opacity="0.55" />
      </g>
      {p.hasBloom && (
        <g>
          <circle cx="64" cy="39" r="3.5" fill="#f4d36e" />
          <circle cx="90" cy="34" r="2.2" fill="#c9b8fb" opacity="0.85" />
          <circle cx="36" cy="38" r="2" fill="#f4d36e" opacity="0.8" />
        </g>
      )}
    </g>
  );
}

function RibbonVine({ p }) {
  const swayClass = `plant-sway ${p.droop > 6 ? 'wilted' : ''}`;
  return (
    <g className={swayClass} transform={`rotate(${p.droop * 0.4} 64 90)`}>
      <path d="M64 90 Q46 70 68 50 Q86 34 62 18" fill="none" stroke={p.stem} strokeWidth="3.2" strokeLinecap="round" />
      <ellipse cx="48" cy="70" rx="10" ry="5" transform="rotate(-32 48 70)" fill={p.leafA} />
      <ellipse cx="76" cy="54" rx="10" ry="5" transform="rotate(28 76 54)" fill={p.leafB} />
      <ellipse cx="55" cy="40" rx="9" ry="4.5" transform="rotate(-24 55 40)" fill={p.leafA} />
      <ellipse cx="74" cy="27" rx="8.5" ry="4.2" transform="rotate(22 74 27)" fill={p.leafB} />
      {p.hasBloom && (
        <g>
          <circle cx="62" cy="18" r="5.5" fill="#e88da8" />
          <circle cx="62" cy="18" r="2.2" fill="#fffdf7" />
        </g>
      )}
    </g>
  );
}

function FractalMoss({ p }) {
  const swayClass = `plant-sway ${p.droop > 6 ? 'wilted' : ''}`;
  return (
    <g className={swayClass} transform={`rotate(${p.droop * 0.3} 64 90)`}>
      <path d="M64 90 L64 56" stroke={p.stem} strokeWidth="4" strokeLinecap="round" />
      <path d="M64 62 L46 44 M64 62 L82 44" stroke={p.stem} strokeWidth="3" strokeLinecap="round" />
      <path d="M46 44 L36 30 M46 44 L54 28 M82 44 L74 28 M82 44 L92 30" stroke={p.leafB} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="36" cy="28" r="6" fill={p.leafA} />
      <circle cx="54" cy="26" r="7" fill={p.leafB} />
      <circle cx="74" cy="26" r="7" fill={p.leafA} />
      <circle cx="92" cy="28" r="6" fill={p.leafB} />
      <circle cx="64" cy="46" r="9" fill={p.leafA} opacity="0.88" />
      {p.hasBloom && <circle cx="64" cy="22" r="4" fill={p.bloom} />}
    </g>
  );
}

function LatticeClover({ p }) {
  const swayClass = `plant-sway ${p.droop > 6 ? 'wilted' : ''}`;
  return (
    <g className={swayClass} transform={`rotate(${p.droop * 0.38} 64 90)`}>
      <path d="M64 90 Q60 66 64 46" fill="none" stroke={p.stem} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M64 88 Q46 72 40 60" fill="none" stroke={p.stem} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M64 88 Q82 72 88 60" fill="none" stroke={p.stem} strokeWidth="2.5" strokeLinecap="round" />
      {/* 4-leaf clover cluster */}
      <g transform="translate(64 40)">
        <circle cx="0" cy="-12" r="10" fill={p.leafA} />
        <circle cx="12" cy="0" r="10" fill={p.leafB} />
        <circle cx="0" cy="12" r="10" fill={p.leafB} />
        <circle cx="-12" cy="0" r="10" fill={p.leafA} />
        <circle cx="0" cy="0" r="4" fill={p.hasBloom ? p.bloom : p.stem} />
      </g>
      <circle cx="40" cy="57" r="7" fill={p.leafB} />
      <circle cx="88" cy="57" r="7" fill={p.leafA} />
    </g>
  );
}

function CompassPine({ p }) {
  const swayClass = `plant-sway ${p.droop > 6 ? 'wilted' : ''}`;
  return (
    <g className={swayClass} transform={`rotate(${p.droop * 0.28} 64 90)`}>
      <rect x="60" y="64" width="8" height="28" rx="2" fill={p.soil} />
      <polygon points="64,14 40,48 88,48" fill={p.leafB} />
      <polygon points="64,28 34,62 94,62" fill={p.leafA} />
      <polygon points="64,44 28,76 100,76" fill={p.leafB} />
      {p.hasBloom && <circle cx="64" cy="14" r="4.5" fill={p.bloom} />}
    </g>
  );
}

function CanopyOak({ p }) {
  const swayClass = `plant-sway ${p.droop > 6 ? 'wilted' : ''}`;
  return (
    <g className={swayClass} transform={`rotate(${p.droop * 0.25} 64 90)`}>
      <path d="M58 92 L60 56 L68 56 L70 92 Z" fill={p.soil} />
      <path d="M62 66 L44 52 M66 64 L84 52" stroke={p.soil} strokeWidth="4" strokeLinecap="round" />
      <circle cx="44" cy="48" r="18" fill={p.leafB} />
      <circle cx="84" cy="48" r="17" fill={p.leafB} />
      <circle cx="64" cy="34" r="22" fill={p.leafA} />
      {p.hasBloom && (
        <g>
          <circle cx="54" cy="28" r="3" fill={p.bloom} />
          <circle cx="76" cy="34" r="3" fill={p.bloom} />
        </g>
      )}
    </g>
  );
}

function SteppingSucculent({ p }) {
  const swayClass = `plant-sway ${p.droop > 6 ? 'wilted' : ''}`;
  return (
    <g className={swayClass} transform={`rotate(${p.droop * 0.22} 64 90)`}>
      <ellipse cx="64" cy="82" rx="30" ry="11" fill={p.leafB} />
      <ellipse cx="64" cy="70" rx="23" ry="9" fill={p.leafA} />
      <ellipse cx="64" cy="58" rx="16" ry="7.5" fill={p.leafB} />
      <ellipse cx="64" cy="47" rx="10" ry="6" fill={p.leafA} />
      <ellipse cx="64" cy="38" rx="5.5" ry="4" fill={p.hasBloom ? p.bloom : p.leafB} />
    </g>
  );
}

function StrataReed({ p }) {
  const swayClass = `plant-sway ${p.droop > 6 ? 'wilted' : ''}`;
  return (
    <g className={swayClass} transform={`rotate(${p.droop * 0.35} 64 90)`}>
      {/* Horizontal database layer motif + cattail reeds */}
      <path d="M46 90 Q44 58 46 28" fill="none" stroke={p.stem} strokeWidth="3" strokeLinecap="round" />
      <rect x="41.5" y="24" width="9" height="22" rx="4.5" fill={p.soil} />
      <path d="M64 90 Q64 52 64 16" fill="none" stroke={p.stem} strokeWidth="3.4" strokeLinecap="round" />
      <rect x="59" y="14" width="10" height="25" rx="5" fill={p.hasBloom ? '#3b5e8c' : p.leafB} />
      <path d="M82 90 Q84 62 82 36" fill="none" stroke={p.stem} strokeWidth="3" strokeLinecap="round" />
      <rect x="78" y="34" width="8" height="19" rx="4" fill={p.soil} />
      <ellipse cx="52" cy="72" rx="12" ry="3.2" transform="rotate(-22 52 72)" fill={p.leafA} />
      <ellipse cx="76" cy="68" rx="12" ry="3.2" transform="rotate(24 76 68)" fill={p.leafA} />
    </g>
  );
}

function SundialAloe({ p }) {
  const swayClass = `plant-sway ${p.droop > 6 ? 'wilted' : ''}`;
  return (
    <g className={swayClass} transform={`rotate(${p.droop * 0.3} 64 90)`}>
      <path d="M64 90 Q40 62 28 46 Q46 56 64 80" fill={p.leafB} />
      <path d="M64 90 Q88 62 100 46 Q82 56 64 80" fill={p.leafB} />
      <path d="M64 90 Q48 52 44 26 Q56 46 64 78" fill={p.leafA} />
      <path d="M64 90 Q80 52 84 26 Q72 46 64 78" fill={p.leafA} />
      <path d="M64 90 Q60 44 64 16 Q68 44 64 90" fill={p.stem} />
      {p.hasBloom && <circle cx="64" cy="14" r="4.5" fill={p.bloom} />}
    </g>
  );
}

export function PlantIllustration({ skill, healthScore = 0, status = 'seed', size = 128 }) {
  const { theme } = useTheme();
  const p = getPalette(status, healthScore, theme);

  const label = `${skill} plant (${status}, health ${healthScore}%)`;

  const renderPlant = () => {
    if (status === 'seed') return <SeedMound p={p} />;
    switch (skill) {
      case 'loops':
        return <SpiralFern p={p} />;
      case 'arrays':
        return <IndexedBamboo p={p} />;
      case 'objects':
        return <BranchingBonsai p={p} />;
      case 'async':
        return <TideLotus p={p} />;
      case 'strings':
        return <RibbonVine p={p} />;
      case 'recursion':
        return <FractalMoss p={p} />;
      case 'hashmaps':
        return <LatticeClover p={p} />;
      case 'sorting_search':
        return <CompassPine p={p} />;
      case 'trees_graphs':
        return <CanopyOak p={p} />;
      case 'dp_greedy':
        return <SteppingSucculent p={p} />;
      case 'sql':
        return <StrataReed p={p} />;
      case 'complexity':
        return <SundialAloe p={p} />;
      default:
        return <SpiralFern p={p} />;
    }
  };

  return (
    <svg
      viewBox="0 0 128 146"
      className="plant-svg"
      style={{ width: size, height: Math.round(size * 1.14) }}
      role="img"
      aria-label={label}
    >
      {renderPlant()}
      <Pot p={p} />
    </svg>
  );
}
