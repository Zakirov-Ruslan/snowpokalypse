import { useEffect } from 'react';

const CURSOR_CLASS = 'tree-cursor';

export function useCursorStyle(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return undefined;

    const root = document.documentElement;
    const cursorUrl = `${import.meta.env.BASE_URL}tree-cursor.svg`;

    root.style.setProperty('--tree-cursor', `url("${cursorUrl}") 16 2, auto`);
    root.classList.add(CURSOR_CLASS);

    return () => {
      root.classList.remove(CURSOR_CLASS);
      root.style.removeProperty('--tree-cursor');
    };
  }, [enabled]);
}
