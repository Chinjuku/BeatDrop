'use client';
/** Shared ways to show a room's settings: one text line, or a row of small chips. */
import React from 'react';
import { useTranslations } from 'next-intl';
import type { RoomSettings } from '../../shared/roomTypes';

/** "Everyone answers · 10 songs · 5s clips · Any artist · Different places". */
export function useSettingsSummary() {
  const t = useTranslations('Room');
  return (s: RoomSettings) =>
    t('lobby.summary', {
      mode: t(`mode.${s.mode}`),
      rounds: s.rounds,
      clip: s.clipSeconds,
      artist: s.artistName ?? t('lobby.anyArtist'),
      where: s.audio === 'host' ? t('create.audioHost') : t('create.audioEveryone'),
    });
}

export function SettingsChips({ settings }: { settings: RoomSettings }) {
  const t = useTranslations('Room');
  const chips = [
    t(`mode.${settings.mode}`),
    t('lobby.chipRounds', { rounds: settings.rounds }),
    t('lobby.chipClip', { clip: settings.clipSeconds }),
    settings.artistName ?? t('lobby.anyArtist'),
    settings.audio === 'host' ? t('create.audioHost') : t('create.audioEveryone'),
  ];
  return (
    <ul className="mt-2 flex flex-wrap justify-center gap-1.5">
      {chips.map((chip, i) => (
        <li
          key={i}
          className="rounded-full border px-2.5 py-1 text-xs font-bold"
          style={{ backgroundColor: 'var(--song-surface-soft)', borderColor: 'var(--song-border)', color: 'var(--song-text)' }}
        >
          {chip}
        </li>
      ))}
    </ul>
  );
}
