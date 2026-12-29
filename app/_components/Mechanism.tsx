import { gearPath } from './gears'

export type MechanismKind = 'probe' | 'gauge' | 'gears' | 'frame'

const GEAR_A = gearPath(24, 6, 88, 100)
const GEAR_B = gearPath(16, 6, 208, 100, { offset: 11.25 })
const GEAR_C = gearPath(12, 6, 292, 100)
const BARS = [58, 74, 66, 82, 30, 78, 70]

/**
 * One small machine per service. Each acts out what the service does, and scroll is the crank
 * (see ScrollDirector). They rest in their finished pose, so they also read without motion.
 */
export default function Mechanism({ kind }: { kind: MechanismKind }) {
  return (
    <svg className="mechanism" data-mechanism={kind} viewBox="0 0 360 200" fill="none" aria-hidden="true" focusable="false">
      {kind === 'probe' && (
        <>
          <path d="M20 160H340" />
          {BARS.map((height, i) => <path key={i} className={i === 4 ? 'm-fault' : undefined} d={`M${48 + i * 44} 160v-${height}`} strokeWidth="9" />)}
          <g className="m-probe"><circle cx="224" cy="130" r="38" /><path d="M224 80v12M224 168v12M174 130h12M262 130h12" /></g>
        </>
      )}
      {kind === 'gauge' && (
        <>
          {[40, 100, 160].map((y, i) => (
            <g key={y}>
              <path d={`M34 ${y}H96C140 ${y} 140 100 186 100`} />
              <path className="m-flow" d={`M34 ${y}H96C140 ${y} 140 100 186 100`} pathLength="1" />
              <circle className="m-node" cx="34" cy={y} r={7 + i * 2} />
            </g>
          ))}
          <circle cx="258" cy="100" r="72" />
          <path d="M207 151A72 72 0 1 1 309 151" strokeWidth="6" />
          <g className="m-hand"><circle cx="258" cy="100" r="56" stroke="none" /><path className="m-signal" d="M258 44 266 100 258 92 250 100Z" /></g>
          <circle className="m-node" cx="258" cy="100" r="6" />
        </>
      )}
      {kind === 'gears' && (
        <>
          <g className="m-gear-a"><path d={GEAR_A} /><circle cx="88" cy="100" r="44" /><circle cx="88" cy="100" r="10" /><path className="m-signal" d="M88 58 94 74H82Z" /></g>
          <g className="m-gear-b"><path d={GEAR_B} /><circle cx="208" cy="100" r="26" /><circle cx="208" cy="100" r="8" /><path className="m-signal" d="M208 77 213 90H203Z" /></g>
          <g className="m-gear-c"><path d={GEAR_C} /><circle cx="292" cy="100" r="16" /><circle cx="292" cy="100" r="6" /></g>
        </>
      )}
      {kind === 'frame' && (
        <>
          <path d="M20 176H340" />
          <g className="m-tier" data-from="-56"><path d="M92 176 116 128H244L268 176ZM116 128 140 176 164 128 180 176 196 128 220 176 244 128" /></g>
          <g className="m-tier" data-from="64"><path d="M116 128 140 80H220L244 128ZM140 80 160 128 180 80 200 128 220 80" /></g>
          <g className="m-tier" data-from="-44"><path d="M140 80 180 22 220 80ZM180 22V80" /></g>
          <path className="m-signal m-flag" d="M180 2 187 20 180 16 173 20Z" />
        </>
      )}
    </svg>
  )
}
