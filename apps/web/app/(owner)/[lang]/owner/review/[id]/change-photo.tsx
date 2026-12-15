'use client';
// @feature City Note Analysis (city-note-analysis)
// @feature Owner Dashboard (owner-dashboard)
// "Change photo" on the review item's photo: choosing a file submits it, and the page reloads with
// the City Note analysing again. A plain form to a Server Action, so the file input is the only
// client part.
import { ImageUp } from 'lucide-react';
import { useRef } from 'react';
import ui from '@/components/ui/ui.module.css';
import s from '../review.module.css';

export function ChangePhoto({
  action,
  label,
}: {
  action: (form: FormData) => void | Promise<void>;
  label: string;
}) {
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  return (
    <form ref={form} action={action} className={s.changePhoto}>
      <input
        ref={input}
        type="file"
        name="photo"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        hidden
        onChange={() => input.current?.files?.length && form.current?.requestSubmit()}
      />
      <button type="button" className={ui.button} onClick={() => input.current?.click()}>
        <ImageUp size={18} aria-hidden strokeWidth={1.75} />
        {label}
      </button>
    </form>
  );
}
