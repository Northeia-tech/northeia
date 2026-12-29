// The Northeia symbol, redrawn from the logo artwork (same coordinate system, 1536 × 1024).
// The compass uses these same shapes, so it can assemble into the brand mark.
export const MARK_ARROW = 'M767 65 802 165 767 138 734 165Z'
export const MARK_RING = 'M813.5 145.2A270 270 0 1 1 718.5 145.2'
export const MARK_PEAKS = 'M522 502 626 364 668 420M664 428 767 273 858 418M838 460 907 364 1012 503'
export const MARK_RIVER =
  'M773 472 833 458 851 424 863 430 843 461 808 471C860 475 884 484 882 500 880 520 845 528 800 538 700 560 640 570 607 614L584 595C640 535 740 535 830 515 860 508 858 492 835 484 815 478 795 475 773 472ZM660 422 672 432 625 503Z'
export const MARK_DASH = 'M764 172h8v50h-8z'

export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="476 56 580 640" fill="none" aria-hidden="true" focusable="false">
      <path d={MARK_RING} stroke="var(--mint)" strokeWidth="17" />
      <path d={MARK_PEAKS} stroke="var(--mint)" strokeWidth="15" />
      <path d={MARK_RIVER} fill="var(--mint)" />
      <path d={`${MARK_ARROW}${MARK_DASH}`} fill="var(--signal)" />
    </svg>
  )
}

export default function Brand() {
  return (
    <span className="brand">
      <BrandMark className="brand-mark" />
      <span className="brand-name">Northeia</span>
    </span>
  )
}
