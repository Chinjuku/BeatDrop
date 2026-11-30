'use client';
/**
 * Compact single-choice chip row, 40px tall. Scrolls sideways on narrow screens instead of
 * wrapping. Shared by the Daily setup and the Daily archive filters.
 */
import React from 'react';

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
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-black uppercase tracking-wider mb-1.5" style={{ color: 'var(--song-muted)' }}>{label}</p>
      <div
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
