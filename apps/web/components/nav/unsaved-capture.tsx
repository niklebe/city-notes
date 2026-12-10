'use client';
// @feature Site Navigation (site-navigation)
// @feature City Note Capture (city-note-capture)
// Whether the capture screen holds a photo that is not saved yet. Leaving the screen would lose it,
// so the header and the Owner row are unavailable meanwhile. Without a provider nothing is held.
import { createContext, useContext, useEffect, useState } from 'react';

const Held = createContext(false);
const SetHeld = createContext<(held: boolean) => void>(() => {});

export function UnsavedCaptureProvider({ children }: { children: React.ReactNode }) {
  const [held, setHeld] = useState(false);
  return (
    <SetHeld.Provider value={setHeld}>
      <Held.Provider value={held}>{children}</Held.Provider>
    </SetHeld.Provider>
  );
}

export const useUnsavedCapture = () => useContext(Held);

/** Holds the flag while `holding`. The cleanup also runs when the screen is hidden, not unmounted. */
export function useHoldUnsavedCapture(holding: boolean) {
  const setHeld = useContext(SetHeld);
  useEffect(() => {
    if (!holding) return;
    setHeld(true);
    return () => setHeld(false);
  }, [holding, setHeld]);
}
