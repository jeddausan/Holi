/** An original cartoon Santa. He bends to open a gift; a rocket flies out, loops round and pops on his backside. */
export const Santa = () => (
  <svg className="santa-scene" viewBox="0 0 320 220" aria-hidden="true">
    <ellipse cx="165" cy="200" rx="140" ry="5" className="s-ground" />

    <g className="s-gift">
      <rect x="228" y="152" width="64" height="47" rx="3" className="s-box" />
      <rect x="255" y="152" width="10" height="47" className="s-ribbon" />
      <g className="s-lid">
        <rect x="223" y="140" width="74" height="14" rx="3" className="s-box" />
        <rect x="255" y="140" width="10" height="14" className="s-ribbon" />
        <path d="M260 140c-20-16-24 4-4 0M260 140c20-16 24 4 4 0" className="s-bow" />
      </g>
    </g>

    <g className="s-santa">
      <path d="M112 140l-4 48M140 142l12 46" className="s-leg" />
      <path d="M97 186h20v12H95zM146 186h22l6 12h-28z" className="s-boot" />
      {/* the rear sticks out to the left, where the rocket comes in */}
      <circle cx="108" cy="134" r="29" className="s-coat" />
      <ellipse cx="146" cy="121" rx="46" ry="31" transform="rotate(-24 146 121)" className="s-coat" />
      <path d="M128 104l22 50" className="s-belt" />
      <rect x="135" y="122" width="13" height="13" transform="rotate(-24 141 128)" className="s-buckle" />
      <g className="s-head">
        <circle cx="192" cy="90" r="21" className="s-skin" />
        <path d="M176 96c-4 22 12 36 28 30 14-6 18-20 12-32-8 10-28 12-40 2z" className="s-white" />
        <circle cx="213" cy="94" r="6" className="s-nose" />
        <path d="M194 85q5-4 9 0" className="s-eye s-calm" />
        <g className="s-shock">
          <circle cx="199" cy="83" r="5" className="s-white" />
          <circle cx="200" cy="83" r="2.4" className="s-pupil" />
          <ellipse cx="205" cy="107" rx="4.5" ry="6" className="s-mouth" />
        </g>
        <path d="M172 76c2-22 24-30 40-14-12-2-20 4-24 12z" className="s-coat" />
        <rect x="170" y="70" width="44" height="10" rx="5" transform="rotate(8 192 75)" className="s-white" />
        <circle cx="213" cy="62" r="7" className="s-white" />
      </g>
      <g className="s-arm">
        <path d="M168 114q28 14 56 26" className="s-sleeve" />
        <circle cx="228" cy="142" r="8" className="s-mitten" />
      </g>
      <circle cx="92" cy="136" r="9" className="s-soot" />
    </g>

    <g className="s-rocket">
      <path d="M-22 0h14M-18-6h8M-18 6h8" className="s-trail" />
      <path d="M-8-5H8l9 5-9 5H-8z" className="s-rocket-body" />
      <path d="M-2-5v10M4-5v10" className="s-rocket-band" />
    </g>

    <g transform="translate(80 135)">
      <g className="s-burst">
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 30})`}>
            <path d="M12 0h18" className={i % 2 ? 's-ray' : 's-ray red'} />
            <circle cx="38" cy="0" r="3.5" className={i % 2 ? 's-spark red' : 's-spark'} />
          </g>
        ))}
      </g>
    </g>

    <text x="66" y="62" className="s-ouch">OW!</text>
  </svg>
)
