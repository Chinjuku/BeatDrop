'use client';
/**
 * "Next challenge in 05:12:33" for the Daily finished screen. When it reaches zero the new
 * Daily is live, so it offers a reload that loads it. Rendered after mount only, so the server
 * and the first client render never disagree about the time.
 */
import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Clock } from 'lucide-react';
import { formatCountdown, msUntilNextBangkokDay } from '../../shared/dailyTime';

export function NextDailyCountdown() {
  const t = useTranslations('Daily.finished');
  const [remaining, setRemaining] = useState<number | null>(null);
  // The Daily this screen belongs to ends at the first Bangkok midnight after it was shown.
  const [endsAt, setEndsAt] = useState<number | null>(null);

  useEffect(() => {
    const target = Date.now() + msUntilNextBangkokDay(Date.now());
    setEndsAt(target);
    setRemaining(target - Date.now());
  }, []);

  useEffect(() => {
    if (endsAt === null) return;
    const id = window.setInterval(() => setRemaining(endsAt - Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [endsAt]);

  if (remaining === null) return <div className="h-10" aria-hidden="true" />;

  const ready = remaining <= 0;
  return (
    <div className="flex flex-col items-center gap-2">
      <p
        role="timer"
        className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-bold"
        style={{ backgroundColor: 'var(--song-surface-soft)', borderColor: 'var(--song-border)', color: 'var(--song-text)' }}
      >
        <Clock className="w-4 h-4 shrink-0" style={{ color: 'var(--song-accent-text)' }} aria-hidden="true" />
        {ready ? (
          <span>{t('nextReady')}</span>
        ) : (
          <span>
            {t('nextInLabel')} <span className="font-mono tabular-nums" style={{ color: 'var(--song-accent-text)' }}>{formatCountdown(remaining)}</span>
          </span>
        )}
      </p>
      {ready && (
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="min-h-11 rounded-xl px-5 text-sm font-extrabold transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--song-accent)]"
          style={{ backgroundColor: 'var(--song-accent)', color: 'var(--song-accent-on)' }}
        >
          {t('playNext')}
        </button>
      )}
    </div>
  );
}
