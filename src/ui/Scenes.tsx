// The launch animations for the holidays that are not Santa's. Each is drawn in its finished state and
// animated *from* the start, so with motion turned off the finished picture is what shows.
const heart = 'M0 30C-50 -5 -35 -45 -12 -38C-4 -36 0 -28 0 -24C0 -28 4 -36 12 -38C35 -45 50 -5 0 30Z'
const star = 'M0 -20L6 -6L21 -5L9 5L13 20L0 11L-13 20L-9 5L-21 -5L-6 -6Z'

const King = ({ x, robe, delay }: { x: number; robe: string; delay: number }) => (
  <g transform={`translate(${x} 130)`}>
    <g className="o-walk" style={{ animationDelay: `${delay}s` }}>
      <path d="M-24 62L-12 4H12L24 62Z" fill={robe} />
      <circle cy="-8" r="13" fill="#d9a678" />
      <path d="M-13 -5q13 24 26 0q-13 8-26 0z" fill="#fff" />
      <path d="M-14 -18L-14 -34L-6 -26L0 -38L6 -26L14 -34L14 -18Z" fill="var(--gold)" />
      <rect x="16" y="16" width="14" height="14" rx="3" fill="var(--gold)" />
    </g>
  </g>
)

const SCENES: Record<string, () => React.ReactNode> = {
  kings: () => (
    <>
      <g transform="translate(262 42)"><g className="o-rise"><path d={star} transform="scale(1.6)" fill="var(--gold)" /><path d="M-30 22L-90 52" stroke="var(--gold)" strokeWidth="4" strokeLinecap="round" /></g></g>
      <King x={70} robe="var(--main)" delay={0.6} />
      <King x={140} robe="var(--pine)" delay={0.9} />
      <King x={210} robe="#8a5a2b" delay={1.2} />
    </>
  ),
  rizal: () => (
    <>
      <circle className="o-sun" cx="160" cy="92" r="62" fill="var(--gold)" opacity=".35" />
      <path d="M160 96C125 76 85 76 58 90V176C85 162 125 162 160 182C195 162 235 162 262 176V90C235 76 195 76 160 96Z" fill="#fffdf6" stroke="var(--main)" strokeWidth="5" strokeLinejoin="round" />
      <path d="M160 96V182" stroke="var(--main)" strokeWidth="4" />
      {[108, 124, 140].map((y, i) => <path key={y} className="o-write" pathLength="1" style={{ animationDelay: `${0.8 + i * 0.5}s` }} d={`M76 ${y}q17 -8 34 0t34 0`} fill="none" stroke="var(--text)" strokeWidth="3" strokeLinecap="round" />)}
      <g transform="translate(206 124)"><g className="o-quill"><path d="M0 26C6 -14 34 -52 56 -60C52 -30 32 6 6 18Z" fill="var(--pine)" /><path d="M-4 34L46 -50" stroke="var(--text)" strokeWidth="2.5" strokeLinecap="round" /></g></g>
    </>
  ),
  valentine: () => (
    <>
      <g transform="translate(160 108)"><g className="o-beat"><path d={heart} transform="scale(2.1)" fill="var(--main)" /></g></g>
      {[[48, 150, .8, 0], [86, 70, .5, .5], [250, 96, .65, .3], [274, 164, .45, .9], [112, 178, .4, 1.3], [224, 36, .4, 1.1]].map(([x, y, s, d], i) => (
        <g key={i} transform={`translate(${x} ${y})`}><g className="o-float" style={{ animationDelay: `${d}s` }}><path d={heart} transform={`scale(${s})`} fill="var(--pine)" /></g></g>
      ))}
    </>
  ),
  freedom: () => (
    <>
      <g transform="translate(160 108)">
        <g className="o-sunburst">
          {Array.from({ length: 8 }, (_, i) => <path key={i} d="M-9 -44L0 -88L9 -44Z" transform={`rotate(${i * 45})`} fill="var(--gold)" />)}
          <circle r="38" fill="var(--gold)" />
        </g>
      </g>
      {[[52, 60, 'var(--main)', .9], [268, 60, 'var(--pine)', 1.3], [160, 190, 'var(--main)', 1.7]].map(([x, y, fill, d], i) => (
        <g key={i} transform={`translate(${x} ${y})`}><g className="o-pop" style={{ animationDelay: `${d}s` }}><path d={star} fill={fill as string} /></g></g>
      ))}
      {Array.from({ length: 18 }, (_, i) => (
        <g key={i} transform={`translate(${16 + i * 17} ${150 + (i % 4) * 14})`}><rect className="o-fall" style={{ animationDelay: `${1.6 + (i % 6) * .18}s` }} width="6" height="11" rx="2" fill={['var(--main)', 'var(--pine)', 'var(--gold)'][i % 3]} /></g>
      ))}
    </>
  ),
  undas: () => (
    <>
      <ellipse cx="160" cy="184" rx="130" ry="8" fill="var(--raise)" />
      {[[96, 108, .6], [160, 82, 1.3], [224, 120, 2]].map(([x, top, d], i) => (
        <g key={i}>
          <circle className="o-glow" style={{ animationDelay: `${d}s` }} cx={x} cy={top - 18} r="34" fill="var(--gold)" opacity=".22" />
          <rect x={x - 14} y={top} width="28" height={182 - top} rx="5" fill="#fffdf6" stroke="var(--pine)" strokeWidth="3" />
          <path d={`M${x} ${top}v-7`} stroke="var(--text)" strokeWidth="2.5" />
          <g transform={`translate(${x} ${top - 8})`}><g className="o-flame" style={{ animationDelay: `${d}s, ${Number(d) + .5}s` }}><path d="M0 -28C12 -12 12 0 0 2C-12 0 -12 -12 0 -28Z" fill="var(--main)" /><path d="M0 -14C5 -7 5 -1 0 0C-5 -1 -5 -7 0 -14Z" fill="var(--gold)" /></g></g>
        </g>
      ))}
    </>
  ),
  everyday: () => (
    <>
      {[[112, 58, 'var(--main)', 1.1], [164, 36, 'var(--gold)', 1.4], [214, 62, 'var(--pine)', 1.7]].map(([x, y, fill, d], i) => (
        <g key={i} transform={`translate(${x} ${y})`}><g className="o-balloon" style={{ animationDelay: `${d}s` }}><ellipse rx="22" ry="27" fill={fill as string} /><path d="M0 27q-8 22 4 46" fill="none" stroke="var(--dim)" strokeWidth="1.5" /></g></g>
      ))}
      <rect x="108" y="142" width="104" height="54" rx="5" fill="var(--pine)" />
      <rect x="152" y="142" width="16" height="54" fill="var(--gold)" />
      <g className="o-lid"><rect x="100" y="126" width="120" height="18" rx="4" fill="var(--pine)" /><rect x="152" y="126" width="16" height="18" fill="var(--gold)" /></g>
    </>
  ),
}

export function Scene({ name }: { name: string }) {
  const Drawing = SCENES[name] ?? SCENES.everyday
  return <svg className="santa-scene scene" viewBox="0 0 320 210" aria-hidden="true">{Drawing()}</svg>
}
