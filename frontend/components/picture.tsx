import type { ReactNode } from 'react';
import type { Picture as Name } from '../lib/types';

const cream = '#fff1d6',
  gold = '#f2b22a',
  red = '#c4392b',
  blue = '#22357f',
  bark = '#7a4628',
  leaf = '#6d9c33',
  ink = '#171c3b';
/** Each drawing has a ground in the colour of a natural dye: indigo, madder, turmeric, catechu or henna. */
const drawings: Record<Name, [ground: string, drawing: ReactNode]> = {
  bag: [
    'indigo',
    <>
      <path d="M66 74C66 20 134 20 134 74" fill="none" stroke={red} strokeWidth="9" />
      <path d="M44 72h112l12 100H32z" fill={gold} />
      <path
        d="M41 98h118M38 122h124M35 146h130M64 72l-8 100M90 72l-3 100M112 72l3 100M138 72l7 100"
        stroke={bark}
        strokeWidth="2.5"
        opacity=".45"
      />
      <circle cx="100" cy="124" r="21" fill={red} />
      <path d="M100 138c-13-9-13-20 0-29 13 9 13 20 0 29z" fill={cream} />
    </>,
  ],
  bottle: [
    'turmeric',
    <>
      <path d="M82 22h36v20H82z" fill={ink} />
      <path
        d="M78 42h44c0 18 16 20 16 42v86a10 10 0 0 1-10 10H72a10 10 0 0 1-10-10V84c0-22 16-24 16-42z"
        fill={blue}
      />
      <path d="M74 88v72" stroke={cream} strokeWidth="7" strokeLinecap="round" opacity=".55" />
      <path d="M62 108h76v30H62z" fill={red} />
    </>,
  ],
  brush: [
    'madder',
    <>
      {[62, 92, 122].map((x, i) => (
        <g key={x} transform={`rotate(${(i - 1) * 9} 100 190)`}>
          <rect x={x - 2} y="26" width="19" height="34" rx="3" fill={cream} />
          <path
            d={`M${x + 3} 27v32M${x + 8} 27v32M${x + 13} 27v32`}
            stroke={ink}
            strokeWidth="1.5"
            opacity=".35"
          />
          <rect x={x} y="54" width="15" height="122" rx="7" fill={gold} />
          <rect x={x} y="142" width="15" height="9" fill={[blue, leaf, ink][i]} />
        </g>
      ))}
    </>,
  ],
  soap: [
    'henna',
    <>
      <ellipse cx="100" cy="152" rx="80" ry="15" fill={ink} opacity=".25" />
      <rect x="28" y="78" width="144" height="70" rx="22" fill={cream} />
      <path
        d="M28 112v14a22 22 0 0 0 22 22h100a22 22 0 0 0 22-22v-14a22 22 0 0 1-22 22H50a22 22 0 0 1-22-22z"
        fill={gold}
      />
      <path
        d="M76 114c10-24 34-28 50-20-6 20-28 30-50 20zM68 122l34-18"
        fill={leaf}
        stroke={leaf}
        strokeWidth="4"
      />
      <circle cx="58" cy="50" r="13" fill="none" stroke={cream} strokeWidth="5" />
      <circle cx="90" cy="34" r="8" fill="none" stroke={cream} strokeWidth="5" />
    </>,
  ],
  basket: [
    'madder',
    <>
      <path d="M46 88C46 14 154 14 154 88" fill="none" stroke={gold} strokeWidth="9" />
      <path d="M28 82h144l-18 88a10 10 0 0 1-10 8H56a10 10 0 0 1-10-8z" fill={gold} />
      <path
        d="M32 104h136M36 124h128M40 144h120M44 163h112"
        stroke={bark}
        strokeWidth="7"
        strokeDasharray="16 12"
      />
      <rect x="22" y="76" width="156" height="15" rx="7" fill={bark} />
    </>,
  ],
  cup: [
    'indigo',
    <>
      <path
        d="M72 52c-12-14 12-18 0-34M102 52c-12-14 12-18 0-34M132 52c-12-14 12-18 0-34"
        stroke={cream}
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M40 72h120l-24 102H64z" fill="#d9663a" />
      <path d="M45 94h110l-4 17H49z" fill={cream} opacity=".85" />
      <ellipse cx="100" cy="72" rx="60" ry="15" fill={bark} />
      <ellipse cx="100" cy="74" rx="47" ry="9" fill={gold} />
    </>,
  ],
  plate: [
    'henna',
    <>
      <circle cx="100" cy="102" r="80" fill={bark} />
      <circle cx="100" cy="98" r="80" fill="#e4b873" />
      <circle cx="100" cy="98" r="55" fill="#efcf96" />
      <path
        d="M100 18v160M100 98L52 34M100 98l48-64M100 98l-62 50M100 98l62 50"
        stroke={bark}
        strokeWidth="2.5"
        opacity=".4"
      />
    </>,
  ],
  notebook: [
    'turmeric',
    <>
      <path d="M56 30h96a8 8 0 0 1 8 8v132a8 8 0 0 1-8 8H56z" fill={cream} />
      <path d="M44 24h96a8 8 0 0 1 8 8v132a8 8 0 0 1-8 8H44z" fill={red} />
      <path d="M44 24h18v148H44z" fill={ink} />
      <path d="M53 40v18M53 72v18M53 104v18M53 136v18" stroke={gold} strokeWidth="5" />
      <rect x="80" y="52" width="50" height="32" rx="3" fill={cream} />
    </>,
  ],
  lamp: [
    'catechu',
    <>
      <path d="M100 0v44" stroke={gold} strokeWidth="6" />
      <path d="M100 150L30 200h140z" fill={gold} opacity=".35" />
      <path d="M36 118a64 74 0 0 1 128 0c0 24-28 36-64 36s-64-12-64-36z" fill={ink} />
      {[
        [70, 92, 6],
        [100, 72, 7],
        [130, 92, 6],
        [58, 120, 5],
        [86, 116, 8],
        [116, 116, 8],
        [143, 120, 5],
        [100, 140, 5],
      ].map(([x, y, r]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill={gold} />
      ))}
    </>,
  ],
  plant: [
    'indigo',
    <>
      <path
        d="M100 122C96 78 84 58 60 42M100 122c2-50 14-70 44-80M100 122c-20-22-38-26-60-22M100 122c18-26 40-30 62-22"
        fill="none"
        stroke={leaf}
        strokeWidth="6"
      />
      {[
        [58, 40, -40],
        [146, 40, 40],
        [38, 98, -80],
        [164, 98, 80],
        [100, 60, 0],
      ].map(([x, y, a]) => (
        <path
          key={a}
          transform={`translate(${x} ${y}) rotate(${a})`}
          d="M0 22C-30 8-26-24 0-32c26 8 30 40 0 54z"
          fill={a === 0 ? gold : leaf}
        />
      ))}
      <path d="M58 116h84l-10 62H68z" fill="#d9663a" />
      <path d="M52 108h96v17H52z" fill={red} />
    </>,
  ],
  cloth: [
    'turmeric',
    <>
      <path d="M20 40h160" stroke={bark} strokeWidth="8" strokeLinecap="round" />
      <path d="M44 38h112v118H44z" fill={cream} />
      <path d="M44 56h112M44 84h112M44 112h112M44 140h112" stroke={red} strokeWidth="11" />
      <path d="M62 38v118M100 38v118M138 38v118" stroke={red} strokeWidth="11" opacity=".55" />
      <path
        d="M50 156v16M66 156v16M82 156v16M98 156v16M114 156v16M130 156v16M146 156v16"
        stroke={red}
        strokeWidth="4"
      />
    </>,
  ],
  jar: [
    'madder',
    <>
      <path
        d="M58 48h84c0 14 16 16 16 34v82a14 14 0 0 1-14 14H56a14 14 0 0 1-14-14V82c0-18 16-20 16-34z"
        fill={cream}
        opacity=".55"
      />
      <path d="M42 108h116v56a14 14 0 0 1-14 14H56a14 14 0 0 1-14-14z" fill={gold} />
      <path
        d="M58 124h1M80 134h1M104 122h1M128 136h1M142 120h1M66 152h1M92 158h1M118 154h1M140 160h1"
        stroke={bark}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <rect x="50" y="26" width="100" height="24" rx="5" fill={ink} />
    </>,
  ],
};

/** Decoration: the name of the product always stands beside it. */
export function Picture({ name }: { name: Name }) {
  const [ground, drawing] = drawings[name] ?? drawings.bag;
  return (
    <span className={`tile ${ground}`}>
      <svg viewBox="0 0 200 200" aria-hidden="true">
        {drawing}
      </svg>
    </span>
  );
}
