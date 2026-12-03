'use client';

import { useEffect } from 'react';

export function MobileKeyboardHelper() {
  useEffect(() => {
    const scrollFocusedIntoView = () => {
      if (window.innerWidth > 768) return;
      const el = document.activeElement as HTMLElement | null;
      if (!el) return;
      const tag = el.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    };

    const handleFocusIn = (e: FocusEvent) => {
      if (window.innerWidth > 768) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 250);
      }
    };

    window.addEventListener('focusin', handleFocusIn);
    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('resize', scrollFocusedIntoView);
    }

    return () => {
      window.removeEventListener('focusin', handleFocusIn);
      if (vv) {
        vv.removeEventListener('resize', scrollFocusedIntoView);
      }
    };
  }, []);

  return null;
}
