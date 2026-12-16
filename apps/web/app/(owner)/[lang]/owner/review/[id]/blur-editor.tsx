'use client';
// @feature City Note Analysis (city-note-analysis)
// @feature Owner Interface Language (owner-interface-language)
// Blur (ADR 0033): the Owner drags rectangles over the photo (faces, number plates) and saves; the
// server pixelates them into every copy of the photo. Rectangles travel as fractions of the shown,
// already-oriented photo. Each box is a button: arrows move it, Shift+arrows resize it, Delete
// removes it; "Add area" gives keyboard users a box to start from.
import { EyeOff, Plus, X } from 'lucide-react';
import { Dialog } from 'radix-ui';
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { IconButton } from '@/components/ui/icon-button';
import ui from '@/components/ui/ui.module.css';
import s from '../review.module.css';

type Rect = { x: number; y: number; w: number; h: number };
export type BlurText = {
  open: string;
  title: string;
  hint: string;
  warning: string;
  add: string;
  /** `{n}` stands for the box's number. */
  area: string;
  remove: string;
  save: string;
  cancel: string;
  close: string;
};

const MAX = 20;
const STEP = 0.01;
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

function normalise(a: { x: number; y: number }, b: { x: number; y: number }): Rect {
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    w: Math.abs(a.x - b.x),
    h: Math.abs(a.y - b.y),
  };
}

export function BlurEditor({
  src,
  alt,
  action,
  text,
}: {
  src: string;
  alt: string;
  action: (form: FormData) => void | Promise<void>;
  text: BlurText;
}) {
  const [rects, setRects] = useState<Rect[]>([]);
  const [draft, setDraft] = useState<Rect | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const surface = useRef<HTMLDivElement>(null);

  const point = (e: PointerEvent) => {
    const box = surface.current!.getBoundingClientRect();
    return {
      x: clamp((e.clientX - box.left) / box.width),
      y: clamp((e.clientY - box.top) / box.height),
    };
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.target !== surface.current && !(e.target as HTMLElement).dataset.surface) return;
    if (rects.length >= MAX) return;
    surface.current!.setPointerCapture(e.pointerId);
    start.current = point(e);
    setDraft({ ...start.current, w: 0, h: 0 });
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (start.current) setDraft(normalise(start.current, point(e)));
  };
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    const r = normalise(start.current, point(e));
    start.current = null;
    setDraft(null);
    // A tap is not a box: ignore anything smaller than 1% of the photo on either side.
    if (r.w >= 0.01 && r.h >= 0.01) setRects((all) => [...all, r]);
  };

  const onKey = (i: number) => (e: KeyboardEvent<HTMLButtonElement>) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      e.key
    ];
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      setRects((all) => all.filter((_, j) => j !== i));
      return;
    }
    if (!d) return;
    e.preventDefault();
    setRects((all) =>
      all.map((r, j) => {
        if (j !== i) return r;
        if (e.shiftKey) {
          const w = clamp(r.w + d[0]! * STEP, 0.01, 1 - r.x);
          const h = clamp(r.h + d[1]! * STEP, 0.01, 1 - r.y);
          return { ...r, w, h };
        }
        return {
          ...r,
          x: clamp(r.x + d[0]! * STEP, 0, 1 - r.w),
          y: clamp(r.y + d[1]! * STEP, 0, 1 - r.h),
        };
      }),
    );
  };

  const shown = draft ? [...rects, draft] : rects;
  return (
    <Dialog.Root onOpenChange={(open) => !open && setRects([])}>
      <Dialog.Trigger asChild>
        <button type="button" className={ui.button}>
          <EyeOff size={18} aria-hidden strokeWidth={1.75} />
          {text.open}
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={s.blurOverlay} />
        <Dialog.Content className={s.blurDialog}>
          <form action={action} className="flow">
            <div className={s.blurHead}>
              <Dialog.Title>{text.title}</Dialog.Title>
              <Dialog.Close asChild>
                <IconButton label={text.close} icon={X} />
              </Dialog.Close>
            </div>
            <Dialog.Description className={s.blurHint}>{text.hint}</Dialog.Description>
            <div
              ref={surface}
              className={s.blurSurface}
              data-surface="1"
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={() => {
                start.current = null;
                setDraft(null);
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- immutable /img route */}
              <img src={src} alt={alt} className={s.blurImage} draggable={false} data-surface="1" />
              {shown.map((r, i) => (
                <button
                  key={i}
                  type="button"
                  className={s.blurBox}
                  style={{
                    left: `${r.x * 100}%`,
                    top: `${r.y * 100}%`,
                    width: `${r.w * 100}%`,
                    height: `${r.h * 100}%`,
                  }}
                  aria-label={text.area.replace('{n}', String(i + 1))}
                  title={text.remove}
                  onKeyDown={onKey(i)}
                  tabIndex={r === draft ? -1 : 0}
                />
              ))}
            </div>
            <p className={s.warning}>{text.warning}</p>
            <input type="hidden" name="rects" value={JSON.stringify(rects)} />
            <div className={s.blurFoot}>
              <button
                type="button"
                className={ui.button}
                disabled={rects.length >= MAX}
                onClick={() => setRects((all) => [...all, { x: 0.4, y: 0.4, w: 0.2, h: 0.1 }])}
              >
                <Plus size={18} aria-hidden strokeWidth={1.75} />
                {text.add}
              </button>
              <Dialog.Close asChild>
                <button type="button" className={ui.button}>
                  {text.cancel}
                </button>
              </Dialog.Close>
              <button type="submit" className={ui.primary} disabled={!rects.length}>
                {text.save}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
