/** His head, drawn facing right around (192, 90). */
const Head = () => (
  <>
    <circle cx="192" cy="90" r="21" className="s-skin" />
    <path d="M176 96c-4 22 12 36 28 30 14-6 18-20 12-32-8 10-28 12-40 2z" className="s-white" />
    <circle cx="213" cy="94" r="6" className="s-nose" />
    <path d="M194 85q5-4 9 0" className="s-eye s-calm" />
    <g className="s-watch"><circle cx="199" cy="84" r="4.5" className="s-white" /><circle cx="201" cy="83" r="2.4" className="s-pupil" /></g>
    <ellipse cx="205" cy="107" rx="4.5" ry="6" className="s-mouth s-shock" />
    <path d="M172 76c2-22 24-30 40-14-12-2-20 4-24 12z" className="s-coat" />
    <rect x="170" y="70" width="44" height="10" rx="5" transform="rotate(8 192 75)" className="s-white" />
    <circle cx="213" cy="62" r="7" className="s-white" />
  </>
)

/**
 * An original cartoon Santa. He walks to a gift and opens it, watches the rocket fly round him,
 * and gets it on the backside.
 */
export const Santa = () => (
  <svg className="santa-scene" viewBox="0 0 320 210" aria-hidden="true">
    <ellipse cx="160" cy="192" rx="140" ry="5" className="s-ground" />
    {/* everything is drawn large and shrunk here, which leaves the rocket room to loop */}
    <g transform="translate(40 42) scale(.75)">
      <g className="s-gift">
        <rect x="228" y="152" width="64" height="47" rx="3" className="s-box" />
        <rect x="255" y="152" width="10" height="47" className="s-ribbon" />
        <g className="s-lid">
          <rect x="223" y="140" width="74" height="14" rx="3" className="s-box" />
          <rect x="255" y="140" width="10" height="14" className="s-ribbon" />
          <path d="M260 140c-20-16-24 4-4 0M260 140c20-16 24 4 4 0" className="s-bow" />
        </g>
      </g>

      {/* bent over the gift, only while he opens it */}
      <g className="s-bent">
        <path d="M112 140l-4 48M140 142l12 46" className="s-leg" />
        <path d="M97 186h20v12H95zM146 186h22l6 12h-28z" className="s-boot" />
        <circle cx="108" cy="134" r="29" className="s-coat" />
        <ellipse cx="146" cy="121" rx="46" ry="31" transform="rotate(-24 146 121)" className="s-coat" />
        <path d="M128 104l22 50" className="s-belt" />
        <Head />
        <path d="M168 114q28 14 56 26" className="s-sleeve" />
        <circle cx="228" cy="142" r="8" className="s-mitten" />
      </g>

      {/* upright: walking in, then watching */}
      <g className="s-stand">
        <g className="s-walk">
          <g className="s-jump">
            <g className="s-step back"><path d="M126 160l-3 30" className="s-leg" /><path d="M112 186h20l6 12h-26z" className="s-boot" /></g>
            <g className="s-step"><path d="M145 160l3 30" className="s-leg" /><path d="M138 186h20l6 12h-26z" className="s-boot" /></g>
            <circle cx="116" cy="150" r="23" className="s-coat" />
            <ellipse cx="136" cy="134" rx="33" ry="42" className="s-coat" />
            <path d="M106 142q30 8 63 0" className="s-belt" />
            <rect x="145" y="139" width="12" height="13" className="s-buckle" />
            <g className="s-look"><g transform="translate(-54 -5)"><Head /></g></g>
            <g className="s-arm">
              <path d="M136 116q8 18 20 34" className="s-sleeve" />
              <circle cx="158" cy="154" r="8" className="s-mitten" />
            </g>
            <circle cx="106" cy="150" r="9" className="s-soot" />
          </g>
        </g>
      </g>

      <g className="s-rocket">
        <path d="M-22 0h14M-18-6h8M-18 6h8" className="s-trail" />
        <path d="M-8-5H8l9 5-9 5H-8z" className="s-rocket-body" />
        <path d="M-2-5v10M4-5v10" className="s-rocket-band" />
      </g>

      <g transform="translate(106 150)">
        <g className="s-burst">
          {Array.from({ length: 12 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 30})`}>
              <path d="M12 0h18" className={i % 2 ? 's-ray' : 's-ray red'} />
              <circle cx="38" cy="0" r="3.5" className={i % 2 ? 's-spark red' : 's-spark'} />
            </g>
          ))}
        </g>
      </g>

      <text x="52" y="62" className="s-ouch">OW!</text>
    </g>
  </svg>
)
