// @feature Map And List Browsing (browse-map-and-list)
// @feature City Note Analysis (city-note-analysis)
// The URL of a photo variant. `/img/{id}/{w}.webp` is cached as immutable, so the photo version
// (bumped when the Owner changes the photo) rides on it as `?v=` and a new photo is a new URL.
export const imgUrl = (id: string, width: 320 | 800 | 1600, version?: number | null) =>
  `/img/${id}/${width}.webp${version ? `?v=${version}` : ''}`;

export const imgSrcSet = (id: string, version?: number | null) =>
  ([320, 800, 1600] as const).map((w) => `${imgUrl(id, w, version)} ${w}w`).join(', ');
