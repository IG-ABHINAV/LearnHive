import React, { memo, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import './hive-fallback.css';

const useFrameEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Each camera destination is a real aperture in the same continuous atrium.
// The five home signs live in the accessible shell, not on this SVG.
const rooms = {
  catalog:  [1242, 196, 1.04, -11],
  lesson:   [1244, 552, 1.04, -2],
  learning: [902, 754, .78, -1],
  course:   [348, 574, .66, 7],
  teach:    [653, 742, .56, 4],
  account:  [215, 294, .72, 12],
  cart:     [126, 668, .56, 7],
  info:     [147, 492, .49, 9],
};
const range = (n) => Array.from({ length: n }, (_, i) => i);
const transform = (x, y, scale = 1) => 'translate(' + x + ' ' + y + ') scale(' + scale + ')';
const hex = 'M-176 0L-93-138H93L176 0L93 138H-93Z';
const random = (n) => {
  const v = Math.sin(n * 73.371 + 71.071) * 4131.672;
  return v - Math.floor(v);
};

// Group tiny details by pigment. A whole shelf is drawn in eight strokes
// and fills, rather than cloning a separate SVG subtree for every book.
function Books() {
  const colors = ['#994920','#ebc588','#7e6b3f','#63311d','#bd8751','#be7841'];
  const spines = colors.map(() => '');
  let gilding = '';
  for (let row = 0; row < 4; row++) {
    const y = 26 + row * 29;
    for (let i = 0; i < 9; i++) {
      const x = +(4 + i * 6.4).toFixed(1);
      const h = Math.round(13 + random(i + 7 * row) * 11);
      const lean = i === 5 ? 4 : 0;
      const index = (i + 2 * row) % colors.length;
      spines[index] += 'M'+x+' '+y+'l-'+lean+'-'+h+'h5.5l'+lean+' '+h+'Z';
      gilding += 'M'+(x-lean+.5).toFixed(1)+' '+(y-h+4)+'h4.5M'+x+' '+(y-3)+'h4.5';
    }
  }
  return (
    <>
      <rect width="64" height="119" fill="#341808" stroke="#96552c" strokeWidth="4"/>
      {spines.map((d, i) => <path key={i} d={d} fill={colors[i]}/>)}
      <path d={gilding} stroke="#ffe29c" strokeOpacity=".67" strokeWidth=".8"/>
      <path d="M-1 27.5H65M-1 56.5H65M-1 85.5H65M-1 114.5H65" stroke="#c47a3e" strokeWidth="3"/>
    </>
  );
}

function Ivy() {
  // Reuse a single path per leaf tint in all seven hanging planters.
  const colors = ['#343315','#626222','#818038','#3f4817','#baa047'];
  const leaves = colors.map(() => '');
  let vines = '';
  [60,89,124,95,53,77,38].forEach((height, i) => {
    const x = (i-3)*12;
    vines += 'M'+x+'-8Q'+(x+10)+' '+(height/2)+' '+(x-4)+' '+height;
    for (let j = 0; j < 10; j++) {
      const start = 'M'+Math.round(x+random(i+j)*10-5)+' '+Math.round(height*j/10);
      leaves[(j+i)%colors.length] += start + (j%2
        ? 'q9-1 12 12q-10 0-12-12Z'
        : 'q1 9-12 12q0-10 12-12Z');
    }
  });
  return (
    <>
      <path d={vines} stroke="#36320e" strokeWidth="1.9" fill="none"/>
      {leaves.map((d,i) => <path key={i} d={d} fill={colors[i]}/>)}
    </>
  );
}

function Plaster({ p, lite }) {
  return (
    <>
      {!lite && (
        <filter id={p+'noise'} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".245" numOctaves="3" seed="23" stitchTiles="stitch"/>
          <feColorMatrix type="saturate" values="0"/>
          <feComponentTransfer>
            <feFuncR type="linear" slope="2.4" intercept="-.7"/>
            <feFuncG type="linear" slope="2.4" intercept="-.7"/>
            <feFuncB type="linear" slope="2.4" intercept="-.7"/>
          </feComponentTransfer>
        </filter>
      )}
      <pattern id={p+'grain'} width="252" height="194" patternUnits="userSpaceOnUse">
        {!lite && <rect width="252" height="194" filter={'url(#'+p+'noise)'} opacity=".45"/>}
        {range(4).map(k => <path key={k} stroke={k===1 ? '#ffe8ba' : '#241409'}
          strokeWidth={k === 2 ? 2 : 1} strokeLinecap="round" strokeOpacity={lite ? .11 : .23}
          d={range(24).map(i => {
            const n = 4*i+k;
            return 'M'+Math.round(random(n)*252)+' '+Math.round(random(n+20)*194)+'h'+(n%3+.1);
          }).join('')}/>)}
        <path d="M43 34L55 33L63 28L72 30L76 26M185 109l8-2 6 4 7-7 13 5" stroke="#5c2b18" strokeWidth=".8" strokeOpacity={lite ? .17 : .38} fill="none"/>
      </pattern>
    </>
  );
}

const Materials = memo(function Materials({ p, lite }) {
  const url = (part) => 'url(#' + p + part + ')';
  return (
    <defs>
      <linearGradient id={p+'clay'} gradientUnits="userSpaceOnUse" x1="100" y1="50" x2="1250" y2="920">
        <stop stopColor="#843919"/><stop offset=".26" stopColor="#b9592c"/>
        <stop offset=".58" stopColor="#cc7143"/><stop offset=".8" stopColor="#b25a2c"/><stop offset="1" stopColor="#773111"/>
      </linearGradient>
      <linearGradient id={p+'rock'} x2=".9" y2=".6">
        <stop stopColor="#55230c"/><stop offset=".5" stopColor="#9c431c"/><stop offset=".84" stopColor="#733012"/><stop offset="1" stopColor="#47200f"/>
      </linearGradient>
      <linearGradient id={p+'rim'} x2="1" y2=".4">
        <stop stopColor="#ffb466"/><stop offset=".29" stopColor="#cc6731"/><stop offset=".62" stopColor="#87401d"/><stop offset="1" stopColor="#5b2109"/>
      </linearGradient>
      <linearGradient id={p+'timber'} x2=".15" y2="1">
        <stop stopColor="#643114"/><stop offset=".42" stopColor="#c88a52"/><stop offset=".92" stopColor="#efb266"/><stop offset="1" stopColor="#8d481a"/>
      </linearGradient>
      <linearGradient id={p+'rail'} x1="0" x2="1">
        <stop stopColor="#93451e"/><stop offset=".27" stopColor="#ffcb78"/><stop offset=".45" stopColor="#fff5c4"/>
        <stop offset=".68" stopColor="#da8647"/><stop offset="1" stopColor="#7a3515"/>
      </linearGradient>
      <linearGradient id={p+'step'} x1="0" x2="1">
        <stop stopColor="#673118"/><stop offset=".26" stopColor="#ae6944"/><stop offset=".52" stopColor="#ffc48b"/>
        <stop offset=".7" stopColor="#c98a60"/><stop offset="1" stopColor="#6b331b"/>
      </linearGradient>
      <linearGradient id={p+'glass'} x2=".18" y2="1">
        <stop stopColor="#e6effd"/><stop offset=".47" stopColor="#fff1c9"/><stop offset="1" stopColor="#b5b97f"/>
      </linearGradient>
      <linearGradient id={p+'shaft'} x2="0" y2="1">
        <stop stopColor="#fffbca" stopOpacity=".98"/><stop offset=".36" stopColor="#ffcd78" stopOpacity=".56"/>
        <stop offset=".84" stopColor="#ffb03e" stopOpacity=".31"/><stop offset="1" stopColor="#ffd877" stopOpacity="0"/>
      </linearGradient>
      <radialGradient id={p+'halo'}>
        <stop stopColor="#fffde7"/><stop offset=".18" stopColor="#ffe3a6" stopOpacity=".72"/>
        <stop offset=".47" stopColor="#ffb150" stopOpacity=".41"/><stop offset="1" stopColor="#ff8c12" stopOpacity="0"/>
      </radialGradient>
      <radialGradient id={p+'shadow'}>
        <stop stopColor="#1d0f06" stopOpacity=".9"/><stop offset=".55" stopColor="#29160c" stopOpacity=".56"/>
        <stop offset="1" stopColor="#3d1c08" stopOpacity="0"/>
      </radialGradient>
      <radialGradient id={p+'depth'}>
        <stop offset=".48" stopColor="#8b4711" stopOpacity="0"/><stop offset=".78" stopColor="#55220e" stopOpacity=".21"/>
        <stop offset="1" stopColor="#200d03" stopOpacity=".84"/>
      </radialGradient>
      <Plaster p={p} lite={lite}/>
      <clipPath id={p+'cell'}><path d={hex}/></clipPath>
      <g id={p+'books'}><Books/></g>
      <g id={p+'window'}>
        <rect width="100" height="141" fill={url('glass')}/>
        <path d="M0 110L15 88Q23 76 36 87L58 76Q78 60 100 72V141H0Z" fill="#c9b26f"/>
        <path d="M0 114L28 99L60 106L89 85L100 88V141H0Z" fill="#897540"/>
        {range(6).map(i => <path key={i} d="M0 0l10-27L20 0Z" fill="#6e6632" transform={transform(14*i,122-random(i)*12,.7+random(i+9)*.5)}/>)}
        <path d="M0 22L73 141H95L9 0H0ZM30 0L100 126V100L44 0Z" fill="#fffdf6" opacity=".31"/>
        <rect width="100" height="141" fill="#ffd697" fillOpacity=".14" stroke="#4b2c16" strokeWidth="5"/>
        <path d="M33 0V141M67 0V141M0 42H100M0 96H100" stroke="#624227" strokeWidth="3.5"/>
        <path d="M35 0V141M69 0V141M0 44H100M0 98H100" stroke="#ffdfaa" strokeOpacity=".66"/>
      </g>
      <g id={p+'light'}>
        <path d="M0-88V-9" stroke="#482007" strokeWidth="1.7"/>
        <circle r="44" fill={url('halo')} opacity=".8"/>
        <ellipse cy="2" rx="10" ry="5" fill="#ffecaf"/>
        <path d="M-16 1Q-10-10-5-10L-3-17H3L5-10Q11-10 16 1Z" fill="#3b1c09"/>
        <path d="M-16 1Q0-3 16 1" stroke="#ffdfa0" strokeWidth="2" fill="none"/>
      </g>
      <g id={p+'chair'}>
        <ellipse cy="21" rx="28" ry="7" fill={url('shadow')}/>
        <path d="M-16-9L-18 21M15-9L19 21M-12 3L-9 19M12 3L10 19" stroke="#3b1c0b" strokeWidth="3"/>
        <path d="M-17 4H17L13-5H-14Z" fill="#94522b"/>
        <rect x="-17" y="-18" width="34" height="18" rx="3" fill="#663117" stroke="#2c150b" strokeWidth="2"/>
        <path d="M-16-16H15" stroke="#cc8542" strokeWidth="2"/>
      </g>
      <g id={p+'table'}>
        <ellipse cy="45" rx="88" ry="12" fill={url('shadow')}/>
        <path d="M-59 0L-65 44M58 0L64 44M-47-2V37M47-2V37" stroke="#52270e" strokeWidth="5"/>
        <path d="M-71 3H71V10H-71Z" fill="#71310e"/>
        <path d="M-71 3L-60-6H60L71 3Z" fill="#e7a554" stroke="#ffd58a" strokeWidth="1.5"/>
        <rect x="-24" y="-12" width="44" height="6" fill="#7b3721"/>
        <rect x="-23" y="-11" width="41" height="4" fill="#e6c885"/>
      </g>
      <g id={p+'ivy'}><Ivy/></g>
      <g id={p+'classroom'}>
        <rect x="-180" y="-144" width="360" height="291" fill={url('timber')}/>
        <path d="M-180-145L-99-87H107L180-145Z" fill="#87512c"/>
        <path d="M-125-144L-80-87M-50-144L-32-87M50-144L32-87M125-144L80-87" stroke="#552911" strokeWidth="4"/>
        <path d="M-124-110H125M-108-89H108" stroke="#d68a49" strokeWidth="5"/>
        <path d="M-94-83H95" stroke="#ffd886" strokeWidth="3"/>
        <path d="M-94-83H95" stroke="#fff6bd" strokeWidth="1"/>
        <path d="M-179-141L-101-87V67L-176 132Z" fill="#643218"/>
        <path d="M180-141L102-87V67L177 132Z" fill="#ac6334"/>
        <path d="M-190 139L-102 59H104L188 139Z" fill="#984f24"/>
        <path d={range(12).map(i => 'M'+(-103+19*i)+' 59L'+(-192+i*35)+' 142').join('')} stroke="#572809" strokeOpacity=".62" strokeWidth="1.8"/>
        <path d="M-97 65L76 65L22 137H-147Z" fill="#ffcf76" opacity=".32"/>
        <use href={'#'+p+'books'} transform="translate(-160 -49) skewY(-15) scale(.95 1.25)"/>
        <use href={'#'+p+'window'} transform="translate(109 -80) skewY(-23) scale(.55 1.26)" />
      </g>
      <g id={p+'aperture'}>
        <path d={hex} transform="scale(1.22)" fill={url('rim')}/>
        <path d="M-214 0L-114-169H114L176-2H-176Z" fill="#742c0e" opacity=".66"/>
        <path d="M-214 0L-114-169L-93-138L-176 0L-93 138L-114 169Z" fill="#9e421b"/>
        <path d="M-114-169H114L93-138H-93Z" fill="#72300f"/>
        <path d="M214 0L114-169L93-138L176 0L93 138L114 169Z" fill="#803611"/>
        <path d="M-113 168H113L93 138H-93Z" fill="#e5964e"/>
        <path d="M-214 0L-114 169H114" stroke="#ffae5c" strokeWidth="2" opacity=".63" fill="none"/>
        <path d={hex} transform="scale(1.035)" fill="#4b2109"/>
      </g>
    </defs>
  );
});

function Classroom({ p, name }) {
  const url = (part) => 'url(#' + p + part + ')';
  const theater = name === 'lesson';
  const studio = name === 'catalog';
  const library = name === 'learning';
  const tutorial = name === 'course' || name === 'teach';
  return (
    <>
      <use href={'#'+p+'classroom'}/>
      {theater || tutorial ? (
        <g>
          <rect x="-93" y="-62" width="186" height="103" rx="2" fill="#49200f" stroke="#542b15" strokeWidth="9"/>
          <rect x="-90" y="-59" width="180" height="98" fill={theater ? '#a46559' : '#314436'} stroke="#cc935e" strokeWidth="3"/>
          {theater ? (
            <>
              <ellipse cy="-9" rx="89" ry="51" fill={url('halo')} opacity=".34"/>
              <path d="M-12-32L25-11L-12 11Z" fill="#fffce7"/>
              <rect x="-100" y="-70" width="200" height="6" rx="3" fill="#4d2a14"/>
              <path d="M-93-63H94" stroke="#ffdfa9" strokeWidth="2"/>
            </>
          ) : (
            <g fill="none" stroke="#f7e8c1" strokeWidth="2.2">
              <path d="M-74 19L-54-38L-25 19Z M-72 12L-65 15L-63 8 M-54-38V19" />
              <circle cx="36" cy="-8" r="33"/>
              <path d="M7-22L36-8L47-39M18 19L57-34M-78 30H-40" />
            </g>
          )}
        </g>
      ) : library ? (
        [-98,-31,36].map((x) => <use key={x} href={'#'+p+'books'} transform={'translate('+x+' -73) scale(1 1.1)'}/>)
      ) : (
        <>
          <use href={'#'+p+'window'} transform="translate(-22 -80) scale(1.23 1.02)" />
          <use href={'#'+p+'books'} transform="translate(-93 -71) scale(1 1.08)" />
        </>
      )}
      <use href={'#'+p+'light'} transform="translate(-67 -54) scale(.74)"/>
      <use href={'#'+p+'light'} transform={studio ? 'translate(28 -93) scale(.94)' : 'translate(80 -64) scale(.58)'} />
      {theater ? range(3).map(row => (
        <g key={row}>
          {range(6).map(i => <use key={i} href={'#'+p+'chair'} transform={transform((i-2.5)*(34+4*row),61+row*28,.78+row*.17)} />)}
        </g>
      )) : (
        <>
          <use href={'#'+p+'table'} transform={transform(studio ? -61 : 0,42,studio ? .88 : 1.25)}/>
          <use href={'#'+p+'chair'} transform={transform(studio? -82 : -42,84,1.3)}/>
          {studio && (
            <g transform="translate(47 37)">
              <path d="M-8-102L-45 71M-3-104L42 71M-3-91L8 58" stroke="#53260f" strokeWidth="8"/>
              <path d="M-6-103L-42 71M0-99L43 69M-54 4H58" stroke="#d78331" strokeWidth="4"/>
              <g transform="skewX(-6)">
                <rect x="-49" y="-80" width="94" height="83" fill="#fff1d1" stroke="#bd8544" strokeWidth="3"/>
                <path d="M-43-6L-26-33L-9-23L9-61L39-5Z" fill="#d6a55f"/>
                <path d="M-43-5L-16-23L-4-12L15-37L37-6Z" fill="#a3542d"/>
                <circle cx="-28" cy="-56" r="9" fill="#edb45b"/>
              </g>
            </g>
          )}
          {library && <use href={'#'+p+'chair'} transform="translate(44 92) scale(1.38)"/>}
          {name === 'cart' && [-60,-14,32].map((x,i) => <g key={x} transform={transform(x,33)}>
            <rect x="0" y={-27-i*7} width="39" height={27+i*7} fill={i===1 ? '#b95a2b' : '#d39a63'} stroke="#68331a" strokeWidth="2"/>
            <path d={'M21 0V'+(-27-i*7)} stroke="#ffe1a4" strokeWidth="6"/>
          </g>)}
          {name === 'account' && <g transform="translate(23 11)"><rect x="-32" y="-74" width="64" height="80" rx="3" fill="#cc935c" stroke="#4e2a17" strokeWidth="8"/>
            <circle cy="-49" r="15" fill="#71361c"/><path d="M-24-5Q0-57 24-5Z" fill="#71361c"/></g>}
          {name === 'info' && <g transform="translate(20 -3)"><circle r="42" fill="#c08745" stroke="#572b15" strokeWidth="8"/>
            <path d="M-34 0H34M0-33V33M0-37C32-37 32 37 0 37C-32 37-32-37 0-37" stroke="#714421" fill="none" strokeWidth="3"/>
            <path d="M0-29L11-2L0 29L-11 3Z" fill="#fff1ca"/></g>}
          {name === 'teach' && <g><path d="M20 44L74 46L68 108H23Z" fill="#774021"/><path d="M14 38H82V49H14Z" fill="#ad6026"/>
            <text x="46" y="86" fontFamily="Georgia,serif" fontWeight="bold" fontSize="25" fill="#50240c" textAnchor="middle">LH</text>
            <text x="45" y="84" fontFamily="Georgia,serif" fontWeight="bold" fontSize="25" fill="#e7b04d" textAnchor="middle">LH</text></g>}
        </>
      )}
      <rect x="-179" y="-142" width="358" height="284" fill={url('depth')}/>
      {['info','account','cart'].includes(name) && (
        <>
          <path d={hex} fill="#c9e6ef" opacity=".09"/>
          <path d="M-138-130L2 141H45L-99-138Z M-69-138L80 137H105L-49-138Z" fill="#fff2c8" opacity=".14"/>
          <path d="M-90-144V144M0-144V144M90-144V144M-188-45H188M-188 50H188" stroke="#392215" strokeWidth="5"/>
        </>
      )}
    </>
  );
}

function Opening({ name, p, onEnter }) {
  const [x,y,s,skew] = rooms[name];
  const url = (part) => 'url(#' + p + part + ')';
  return (
    <g transform={transform(x,y,s) + ' skewY('+skew+')'}>
      <use href={'#'+p+'aperture'}/>
      <g clipPath={url('cell')}><Classroom name={name} p={p} /></g>
      <path d="M-76-141H76" stroke="#fcaf51" strokeWidth="3"/>
      <path d="M-61-140H61" stroke="#ffe6a1" strokeWidth="2"/>
      <path d="M-82 141H82" stroke="#ffe5a2" strokeWidth="1.8" opacity=".78"/>
      {onEnter && <path className="lh-clay-opening" data-room={name} d={hex}
        fill="none" onClick={() => onEnter(name)}/>}
    </g>
  );
}

// Project the spiral once. Each tread shares its corners with the next riser;
// the posts, bronze handrail and masonry stringer follow the same helix.
function stairPoint(i, side, drop = 0) {
  const t = i / 48;
  const a = -Math.PI + 6.45*t;
  return [
    420 + Math.cos(a) * (238 + side*(61+30*t)),
    344 + 482*t + Math.sin(a)*(51+side*28) + drop,
  ].map(n => n.toFixed(1)).join(' ');
}

function Rail({ p, side, start, end, front }) {
  const posts = range(end - start + 1).map(i => i + start);
  const rim = posts.map(i => stairPoint(i,side)).join(' ');
  const handrail = posts.map(i => stairPoint(i,side,-48)).join(' ');
  const uprights = posts.map(i => 'M'+stairPoint(i,side)+'v-48').join('');
  return (
    <g>
      {front && <>
        <polygon points={rim+' '+[...posts].reverse().map(i=>stairPoint(i,side,31)).join(' ')} fill={'url(#'+p+'step)'}/>
        <polyline points={rim} fill="none" stroke="#fdd49a" strokeWidth="5"/>
      </>}
      <path d={uprights} stroke="#6b3815" strokeWidth="3.8"/>
      <path transform="translate(1 0)" d={uprights} stroke="#eabb70" strokeWidth="1.4"/>
      <polyline points={handrail} stroke="#5b270b" strokeWidth="8" strokeLinejoin="round" fill="none" />
      <polyline points={handrail} transform="translate(0 -2)" stroke={'url(#'+p+'rail)'} strokeWidth="5" fill="none" strokeLinejoin="round"/>
    </g>
  );
}

const Stairs = memo(function Stairs({ p }) {
  return (
    <g className="lh-clay-stairs">
      <ellipse cx="432" cy="775" rx="342" ry="110" fill={'url(#'+p+'shadow)'}/>
      {[0, 24].map(start => {
        const far = start ? -1 : 1;
        return (
          <g key={start}>
            <Rail p={p} start={start} end={start+24} side={far}/>
            {range(24).map(n => {
              const i=n+start;
              const edge = stairPoint(i+1,-1)+' '+stairPoint(i+1,1);
              return <React.Fragment key={i}>
                <polygon points={stairPoint(i,-1)+' '+stairPoint(i,1)+' '+stairPoint(i+1,1,-10)+' '+stairPoint(i+1,-1,-10)}
                  fill={i>28&&i<43 ? '#fcd199' : '#d7a272'}/>
                <polygon points={edge+' '+stairPoint(i+1,1,-10)+' '+stairPoint(i+1,-1,-10)}
                  fill={'url(#'+p+'step)'} stroke="#804524" strokeWidth=".75"/>
                <polyline points={edge} transform="translate(0 -10)" fill="none" stroke="#ffdb99" strokeWidth="1.8"/>
              </React.Fragment>;
            })}
            <Rail p={p} start={start} end={start+24} side={-far} front/>
          </g>
        );
      })}
      <path d="M192 692Q434 840 1060 874" stroke="#6a3517" strokeWidth="16" fill="none"/>
      <path d="M192 688Q434 836 1060 870" stroke={'url(#'+p+'rail)'} strokeWidth="8" fill="none"/>
      <path stroke="#a86527" strokeWidth="7" d={range(18).map(i => {
        const t=i/18, x=192+484*t+384*t*t, y=692+296*t-114*t*t;
        return 'M'+x.toFixed(1)+' '+y.toFixed(1)+'v90';
      }).join('')}/>
    </g>
  );
});

const Daylight = memo(function Daylight({ p, mobile }) {
  const url = part => 'url(#'+p+part+')';
  return (
    <g transform={mobile ? 'translate(192 -89)' : undefined}>
      <path d="M321 31L413-47L636-41L683 53L596 134L439 163L337 112Z" fill={url('rim')}/>
      <path d="M347 28L424-24L604-40L658 41L589 108L443 133L368 87Z" fill="#ffd2a6"/>
      <path d="M345 24L425-35L603-45L650 31L587 87L448 109L366 71Z" fill={url('glass')}/>
      <path d="M394 84L459-16L526 94M469 104L497-14L588 86M611 68L553-45L644 34M371 42L452 70L564 54L625 4" fill="none" stroke="#ac6337" strokeWidth="5"/>
      <ellipse cx="488" cy="94" rx="291" ry="134" fill={url('halo')} opacity=".77"/>
      <g className="lh-clay-rays">
        <path d="M437 91L585 77L420 919L84 831Z" fill={url('shaft')} opacity=".62"/>
        <path d="M472 89L522 89L343 862L171 833Z" fill={url('shaft')} opacity=".66"/>
        <path d="M530 90L556 82L388 844L319 844Z" fill={url('shaft')} opacity=".43"/>
        <path d="M408 98L419 102L171 736L107 729Z" fill={url('shaft')} opacity=".24"/>
        <ellipse cx="353" cy="679" rx="164" ry="86" fill={url('halo')} opacity=".46"/>
        {range(3).map(k => <path key={k} stroke="#fff5ae" strokeLinecap="round" strokeWidth={1.5+k}
          strokeOpacity={.77-k*.21} d={range(21).map(j => {
            const i=3*j+k, y = 119 + random(i*5)*571;
            return 'M'+Math.round(462+random(i*3)*142-y*.38)+' '+Math.round(y)+'h.01';
          }).join('')}/>)}
      </g>
    </g>
  );
});

const Atrium = memo(function Atrium({ p, mobile, onEnter, showFront }) {
  const url = part => 'url(#'+p+part+')';
  return (
    <>
      <rect x="-2400" y="-2000" width="6200" height="5300" fill={url('clay')}/>
      {/* Interlocking returns of the clay vault. */}
      <path d="M-1200-1000H2020L1396-17L1120 49L843-16L516 169L278 135L-1200 461Z" fill={url('rock')}/>
      <path d="M-350-75L274 104L385 236L327 370L500 723L-169 1160Z" fill="#793010" opacity=".7"/>
      <path d="M280 112L527 124L401 280L555 495L684 428L543 584L392 616L330 457L425 398Z" fill="#b25227"/>
      <path d="M356 276L430 239L608 304L679 392L629 490L393 420Z" fill="#6c2a0d"/>
      <path d="M371 278L435 253L595 312L421 266Z" fill="#ea8c40"/>
      <path d="M587 410L701 339L795 429L733 558L571 539Z" fill="#7b310e"/>
      <path d="M609 438L686 381L747 441L696 530H605Z" fill="#421707"/>
      <path d="M551 133L773 96L1005-59L1079 143L1013 240L751 282L675 393Z" fill="#ec9565" opacity=".36"/>
      <path d="M738 429L797 278L1004 228L1085 400L1009 549L827 583Z" fill="#dc7943" opacity=".44"/>
      <path d="M741 441L799 279L1016 229M790 579L1013 553L1094 414M500 660L712 580L784 676" fill="none" stroke="#ffbd76" strokeWidth="3" opacity=".31"/>
      <path d="M509 640L669 571L750 655L787 882L398 949Z" fill="#7a2d0a" opacity=".72"/>
      <path d="M1101 385L1376 344L1883-18L1843 748L1486 973L1208 862Z" fill="#723111" opacity=".56"/>
      {Object.keys(rooms).map(name => <Opening name={name} key={name} p={p} onEnter={onEnter}/>)}
      {showFront && <g className="lh-clay-front">
        <Stairs p={p}/>
        <path d="M-500-270L87-120L411-8L291 137L158 232L69 364L178 871H-520Z" fill={url('rock')}/>
        <path d="M-150-260L399-12L316 23L72 6L-69 215Z" fill="#6e2b0e"/>
        <path d="M69 364L144 198L276 132L395-35L136 53L-3 180Z" fill="#843718"/>
        <path d="M69 364L177 868L87 799L-47 383Z" fill="#783114"/>
        <path d="M86 867L1273 826L1493 1063L544 1536L42 1267Z" fill={url('rock')}/>
        <path d="M1643-483L1171-5L1517 48L1581 678L1866 803Z" fill={url('rock')}/>
        {[[1140,13,1.05],[1198,347,1.28],[1245,699,1.6],[222,335,1.28],[280,371,.81],[1046,798,1.63],[1338,713,.72]].map(([x,y,s]) =>
          <use key={x} href={'#'+p+'ivy'} transform={transform(x,y,s)}/>)}
        <Daylight p={p} mobile={mobile}/>
      </g>}
    </>
  );
});

export default function HiveFallback({ room = 'home', reducedMotion = false, onEnter, lite = false }) {
  const p = 'hive' + useId().replace(/[^a-zA-Z0-9]/g,'');
  const svg = useRef(null);
  // Start near the actual viewport so a phone doesn't build a desktop
  // framing, measure the SVG and then immediately rebuild for portrait.
  const [size,setSize] = useState(() => typeof window === 'undefined'
    ? { width: 1440, height: 810 }
    : { width: window.innerWidth, height: window.innerHeight });
  useFrameEffect(() => {
    const node = svg.current;
    const measure = () => {
      const {clientWidth: width, clientHeight: height} = node;
      if (width && height) setSize(previous =>
        previous.width === width && previous.height === height ? previous : { width, height });
    };
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const { width, height } = size;
  const mobile = width < 900;
  const focus = Object.hasOwn(rooms, room) ? rooms[room] : null;
  // A lighter illustration is a rendering choice, not a motion preference.
  const still = reducedMotion;
  const [x,y,scale] = focus ?? (mobile ? [852,378,1] : [858,393,1]);
  const wide = mobile ? Math.min(width/590, height/760) : Math.min(width/1380, height/750);
  const close = mobile ? Math.min(width/406, height/1052) : Math.min(width/990, height/514);
  const zoom = focus ? close/scale : wide;
  const cx = width * (focus ? (mobile ? .5 : .22) : (mobile ? .5 : .596));
  const cy = height * (focus ? (mobile ? .18 : .5) : .485);
  const camera = 'translate(' + cx + 'px,' + cy + 'px) scale(' + zoom + ') translate(' + -x + 'px,' + -y + 'px)';
  return (
    <svg ref={svg} className="lh-clay" aria-hidden="true" focusable="false"
      data-inside={focus ? 'true' : 'false'} data-still={still || undefined} data-lite={lite || undefined}
      viewBox={'0 0 ' + width + ' ' + height}>
      <Materials p={p} lite={lite}/>
      <g className="lh-clay-camera" style={{transform: camera}}>
        <Atrium p={p} mobile={mobile} showFront={!focus || !still}
          onEnter={room === 'home' ? onEnter : undefined}/>
      </g>
      {/* Keep texture sampling bounded to the viewport even on close-ups. */}
      <rect className="lh-clay-grain" width={width} height={height} fill={'url(#'+p+'grain)'}/>
    </svg>
  );
}
