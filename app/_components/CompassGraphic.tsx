import { MARK_DASH, MARK_PEAKS, MARK_RING, MARK_RIVER } from './Brand'
import { tickPath } from './gears'

const TICKS = tickPath(72, 208, 217, 300, 300, (i) => i % 6 === 0)
const MAJOR_TICKS = tickPath(12, 201, 217, 300, 300)
const SCALE_TICKS = tickPath(36, 179, 188, 300, 300)
const CARDINALS = [['N', 0], ['L', 90], ['S', 180], ['O', 270]] as const

/**
 * The compass: a graduated dial, an inner scale and the rose, each free to turn, with the needle
 * on top. All three carry an index at the top, and they line up when the compass has its bearing.
 * `state="mark"` is its resting form in the footer: the Northeia symbol.
 * Invisible circles keep each group's bounding box centred, so everything pivots on (300, 300).
 */
export default function CompassGraphic({ className = '', state = 'compass' }: { className?: string; state?: 'compass' | 'mark' }) {
  return (
    <svg className={`compass-graphic ${className}`} data-state={state} viewBox="0 0 600 600" fill="none" aria-hidden="true" focusable="false">
      <g className="c-works">
        <g className="c-dial">
          <circle cx="300" cy="300" r="217" stroke="none" />
          <path d={TICKS} /><path d={MAJOR_TICKS} />
        </g>
        <g className="c-scale">
          <circle cx="300" cy="300" r="190" />
          <path d={SCALE_TICKS} />
          <path className="c-index" d="M300 126 290 110H310Z" />
        </g>
        <g className="c-rose">
          <circle cx="300" cy="300" r="176" stroke="none" />
          <circle cx="300" cy="300" r="136" />
          {[45, 135, 225, 315].map((angle) => <path key={angle} transform={`rotate(${angle} 300 300)`} d="M300 216 313 268 300 300 287 268Z" />)}
          {CARDINALS.map(([letter, angle]) => (
            <g key={letter} transform={`rotate(${angle} 300 300)`}>
              <path d="M300 176 322 278 300 300 278 278Z" /><path className="c-shade" d="M300 176 322 278 300 300Z" />
              <text x="300" y="156" textAnchor="middle">{letter}</text>
            </g>
          ))}
        </g>
      </g>
      <g transform="translate(300 300) scale(.87) translate(-766 -411)">
        <path className="c-ring" d={MARK_RING} />
        <path className="c-peaks" d={MARK_PEAKS} pathLength="1" />
        <path className="c-river" d={`${MARK_RIVER}${MARK_DASH}`} />
      </g>
      <g className="c-needle">
        <circle cx="300" cy="300" r="185" />
        <path className="c-needle-south" d="M300 430 279 300 321 300Z" />
        <path className="c-needle-north" d="M300 164 329 300 300 263 271 300Z" />
        <circle className="c-hub" cx="300" cy="300" r="15" />
      </g>
    </svg>
  )
}
