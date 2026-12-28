declare module 'virtual:scene-art/*' {
  // Built from the scene's published art file (src/draw/publishedArt.ts) by the scene-art plugin.
  const parts: import('./draw/bake').BakedPart[]
  export default parts
}
