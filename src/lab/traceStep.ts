/** Which step a page address asks for, as an index into the steps; the first when it asks for none or one that isn't there. */
export function stepIndexFrom(search: string, stepCount: number): number {
  const asked = Number(new URLSearchParams(search).get('step'))
  return Number.isInteger(asked) && asked >= 1 && asked <= stepCount ? asked - 1 : 0
}
