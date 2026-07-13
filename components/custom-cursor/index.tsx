'use client';

import { useEffect, useState } from "react";
import { useCursorState } from "./hooks/use-cursor-state";
import { CursorSvg } from "./components/cursor-svg";

export function CustomCursor() {
  const [mounted, setMounted] = useState(false);
  const state = useCursorState();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  if (window.matchMedia('(pointer: coarse)').matches) {
    return null;
  }

  return (
    <>
      <CursorSvg {...state} />
      <style dangerouslySetInnerHTML={{ __html: `
        @media (pointer: fine) {
          body, body * {
            cursor: none !important;
          }
        }
      `}} />
    </>
  );
}
