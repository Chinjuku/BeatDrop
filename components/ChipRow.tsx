'use client';
/**
 * Compact single-choice chip row, 40px tall. Scrolls sideways on narrow screens instead of
 * wrapping. Shared by the Daily setup and the Daily archive filters.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';

export function ChipRow<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
}) {
  const rowRef = useRef<HTMLDivElement>(null);
  // Which edges have more chips hidden past them: those edges fade out, so a clipped chip
  // reads as "scroll for more" instead of looking cut off by mistake.
  const [more, setMore] = useState({ left: false, right: false });
  const measure = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    setMore({ left: el.scrollLeft > 2, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 2 });
  }, []);
  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    // Start with the chosen chip visible (e.g. "International" on a narrow screen).
    const active = el.querySelector<HTMLElement>('[aria-checked="true"]');
    if (active && active.offsetLeft + active.offsetWidth > el.clientWidth) el.scrollLeft = Math.max(0, active.offsetLeft - 8);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure, options.length]);
  const fade = `linear-gradient(to right, ${more.left ? 'transparent 0, #000 28px' : '#000 0'}, ${more.right ? '#000 calc(100% - 28px), transparent 100%' : '#000 100%'})`;

  return (
    <div className="min-w-0">
      <p className="text-[11px] font-black uppercase tracking-wider mb-1.5" style={{ color: 'var(--song-muted)' }}>{label}</p>
      <div
        ref={rowRef}
        onScroll={measure}
        style={more.left || more.right ? { maskImage: fade, WebkitMaskImage: fade } : undefined}
        role="radiogroup"
        aria-label={label}
        className="flex gap-1.5 overflow-x-auto -mx-1 px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.value)}
              className="shrink-0 min-h-10 whitespace-nowrap rounded-full border px-3.5 text-sm font-bold transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--song-accent)]"
              style={
                active
                  ? { backgroundColor: 'var(--song-accent)', borderColor: 'var(--song-accent)', color: 'var(--song-accent-on)' }
                  : { backgroundColor: 'var(--song-surface-soft)', borderColor: 'var(--song-border)', color: 'var(--song-text)' }
              }
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
