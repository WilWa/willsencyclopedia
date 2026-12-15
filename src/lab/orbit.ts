/** Where an electron is on a tilted elliptical orbit at a given time, in a frame centred on the nucleus. */
export interface Orbit {
  radiusX: number
  radiusY: number
  tilt: number
  secondsPerTurn: number
  phase: number
}

export function electronAt(orbit: Orbit, seconds: number): { x: number; y: number } {
  const angle = (seconds / orbit.secondsPerTurn) * Math.PI * 2 + orbit.phase
  const x = Math.cos(angle) * orbit.radiusX
  const y = Math.sin(angle) * orbit.radiusY
  return {
    x: x * Math.cos(orbit.tilt) - y * Math.sin(orbit.tilt),
    y: x * Math.sin(orbit.tilt) + y * Math.cos(orbit.tilt),
  }
}

/** Calls draw with the elapsed seconds on every frame until stopped; draws once, still, when motion is turned off. */
export function animate(draw: (seconds: number) => void): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    draw(0)
    return () => undefined
  }
  const start = performance.now()
  let frame = requestAnimationFrame(function tick(now) {
    // The first frame's timestamp can come from just before start; time never runs backwards from zero.
    draw(Math.max(0, (now - start) / 1000))
    frame = requestAnimationFrame(tick)
  })
  return () => cancelAnimationFrame(frame)
}

export const ORBITS: Orbit[] = [
  { radiusX: 150, radiusY: 55, tilt: 0.5, secondsPerTurn: 3.2, phase: 0 },
  { radiusX: 150, radiusY: 55, tilt: -0.5, secondsPerTurn: 4.1, phase: 2 },
  { radiusX: 150, radiusY: 55, tilt: Math.PI / 2, secondsPerTurn: 3.7, phase: 4 },
]
