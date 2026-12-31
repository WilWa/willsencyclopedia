export function outlinePath(outline: number[][]): string {
  if (outline.length === 0) return ''
  const [first, ...rest] = outline.map(([x = 0, y = 0]) => `${x.toFixed(2)} ${y.toFixed(2)}`)
  return `M ${first} L ${rest.join(' ')} Z`
}
