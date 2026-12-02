// @feature City Note Capture (city-note-capture)
// exifr ships types for its main entry only; the lite build has the same API.
declare module 'exifr/dist/lite.esm.mjs' {
  const exifr: typeof import('exifr').default;
  export default exifr;
}
