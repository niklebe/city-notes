'use client';
// @feature City Note Analysis (city-note-analysis)
// @feature Owner Dashboard (owner-dashboard)
// A queue thumbnail that shows a plain "No photo" box when the image cannot be loaded, instead of
// the browser's broken-image icon.
import { useEffect, useRef, useState } from 'react';
import s from './review.module.css';

export function ReviewThumb({ src, noPhoto }: { src: string; noPhoto: string }) {
  const [failed, setFailed] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  // An error that fired before hydration never reaches onError: check the finished image.
  useEffect(() => {
    const el = img.current;
    if (el?.complete && el.naturalWidth === 0) setFailed(true);
  }, []);
  if (failed)
    return (
      <span className={`${s.thumb} ${s.noPhoto}`} role="img" aria-label={noPhoto}>
        {noPhoto}
      </span>
    );
  return (
    // eslint-disable-next-line @next/next/no-img-element -- immutable /img route, already sized
    <img
      ref={img}
      className={s.thumb}
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
