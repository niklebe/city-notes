'use client';
// @feature Place Search (place-search)
// @feature City Note Capture (city-note-capture)
// @feature Owner Interface Language (owner-interface-language)
// @feature City Configuration (city-configuration)
// The search box above a pin map: an ARIA combobox that asks a Photon server for streets and places
// (3+ characters, after a pause, one request at a time) and hands the chosen point to the map. A
// "lat, lon" pair moves the pin without any request. The search never blocks the pin or saving.
import { Label } from 'radix-ui';
import { useEffect, useId, useRef, useState } from 'react';
import { city } from '@/lib/city';
import type { Locale } from '@/lib/i18n/locales';
import { ownerMessages } from '@/lib/i18n/owner';
import {
  coordinatePair,
  DEBOUNCE_MS,
  MIN_QUERY_LENGTH,
  search,
  type Suggestion,
} from '@/lib/place-search';
import ui from '@/components/ui/ui.module.css';
import styles from './capture.module.css';

type Point = { lat: number; lon: number };
type State = 'idle' | 'loading' | 'results' | 'empty' | 'unavailable';

export type PlaceSearchProps = {
  locale: Locale;
  url: string;
  lang?: string;
  /** The map's current view, for biasing results; read when a search starts. */
  getView: () => { lat: number; lon: number; zoom: number } | undefined;
  onChoose: (p: Point) => void;
};

export function PlaceSearch({ locale, url, lang, getView, onChoose }: PlaceSearchProps) {
  const t = ownerMessages(locale).placeSearch;
  const id = useId();
  const [text, setText] = useState('');
  const [state, setState] = useState<State>('idle');
  const [items, setItems] = useState<Suggestion[]>([]);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      controller.current?.abort();
    },
    [],
  );

  const onInput = (value: string) => {
    setText(value);
    clearTimeout(timer.current);
    controller.current?.abort();
    setActive(-1);
    const query = value.trim();
    const pair = coordinatePair(query);
    if (pair) {
      setState('idle');
      setOpen(false);
      onChoose(pair);
      return;
    }
    if (query.length < MIN_QUERY_LENGTH) {
      setState('idle');
      setOpen(false);
      return;
    }
    setState('loading');
    setOpen(true);
    timer.current = setTimeout(async () => {
      const abort = new AbortController();
      controller.current = abort;
      try {
        const found = await search(
          query,
          { url, lang, bbox: city.area.bbox, bias: getView() },
          abort.signal,
        );
        setItems(found);
        setState(found.length ? 'results' : 'empty');
      } catch {
        if (!abort.signal.aborted) setState('unavailable');
      }
    }, DEBOUNCE_MS);
  };

  const choose = (s: Suggestion) => {
    setText(s.context ? `${s.label}, ${s.context}` : s.label);
    setOpen(false);
    setState('idle');
    onChoose({ lat: s.lat, lon: s.lon });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'ArrowDown' && state === 'results') {
      e.preventDefault();
      setOpen(true);
      setActive((a) => (a + 1) % items.length);
    } else if (e.key === 'ArrowUp' && state === 'results') {
      e.preventDefault();
      setActive((a) => (a <= 0 ? items.length - 1 : a - 1));
    } else if (e.key === 'Enter') {
      // Never submit the capture form from the search box.
      e.preventDefault();
      const s = open && state === 'results' ? items[active >= 0 ? active : 0] : undefined;
      if (s) choose(s);
    }
  };

  const listOpen = open && state === 'results';
  const message =
    open && state === 'empty' ? t.noResults : state === 'unavailable' ? t.unavailable : '';

  return (
    <div className={styles.placeSearch}>
      {/* No visible label (the placeholder says it); the name is for assistive technology. */}
      <Label.Root className="visually-hidden" htmlFor={`${id}-input`}>
        {t.label}
      </Label.Root>
      <input
        id={`${id}-input`}
        className={ui.field}
        type="text"
        role="combobox"
        aria-expanded={listOpen}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={listOpen && active >= 0 ? `${id}-${active}` : undefined}
        autoComplete="off"
        placeholder={t.placeholder}
        value={text}
        onChange={(e) => onInput(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      />
      <ul
        id={`${id}-list`}
        role="listbox"
        aria-label={t.label}
        hidden={!listOpen}
        className={styles.suggestions}
      >
        {listOpen &&
          items.map((s, i) => (
            <li
              key={s.id}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === active}
              className={styles.suggestion}
              // mousedown, before the input's blur closes the list
              onMouseDown={(e) => {
                e.preventDefault();
                choose(s);
              }}
            >
              <span>{s.label}</span>
              {s.context && <span className={styles.suggestionContext}>{s.context}</span>}
            </li>
          ))}
      </ul>
      <p role="status" className={state === 'unavailable' ? styles.warning : styles.hint}>
        {message}
      </p>
      {(listOpen || message) && <p className={styles.hint}>{t.credit}</p>}
    </div>
  );
}
