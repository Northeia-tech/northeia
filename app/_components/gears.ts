// Gear geometry shared by every mechanism on the page. Values are rounded so the
// server and the browser always produce the same markup.
const r2 = (n: number) => Math.round(n * 100) / 100

/**
 * SVG path for a gear centred on (cx, cy) with a tooth centred on angle 0 (3 o'clock).
 * Gears mesh when they share the same `module` and their centres are (teethA + teethB) * module / 2 apart.
 */
export function gearPath(teeth: number, module: number, cx: number, cy: number, { offset = 0 } = {}) {
  const pitch = (teeth * module) / 2
  const tip = pitch + module * 0.8
  const root = pitch - module * 1.05
  const step = (Math.PI * 2) / teeth
  const at = (radius: number, angle: number) => `${r2(cx + Math.cos(angle) * radius)} ${r2(cy + Math.sin(angle) * radius)}`
  let d = ''
  for (let i = 0; i < teeth; i++) {
    const a = i * step + (offset * Math.PI) / 180
    d += `${i ? 'L' : 'M'}${at(root, a - step * 0.3)}L${at(tip, a - step * 0.1)}L${at(tip, a + step * 0.1)}L${at(root, a + step * 0.3)}`
  }
  return `${d}Z`
}

/** Radial tick marks, like the graduated edge of an instrument. */
export function tickPath(count: number, inner: number, outer: number, cx: number, cy: number, skip?: (i: number) => boolean) {
  let d = ''
  for (let i = 0; i < count; i++) {
    if (skip?.(i)) continue
    const a = (i / count) * Math.PI * 2
    d += `M${r2(cx + Math.cos(a) * inner)} ${r2(cy + Math.sin(a) * inner)}L${r2(cx + Math.cos(a) * outer)} ${r2(cy + Math.sin(a) * outer)}`
  }
  return d
}
