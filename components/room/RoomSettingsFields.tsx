'use client';
/**
 * The room settings controls (mode, where, songs, difficulty, artist, rounds, clip length).
 * One component for both places a host sets them: creating a room and, between games, the
 * finished screen. Renders a fragment so the parent controls spacing.
 */
import React from 'react';
import { useTranslations } from 'next-intl';
import { Segmented } from './RoomControls';
import { ClipLengthPicker } from './ClipLengthPicker';
import { RoomArtistPicker } from './RoomArtistPicker';
import { ROOM_LIMITS, type RoomAudio, type RoomMode, type RoomSettings } from '../../shared/roomTypes';
import type { CategoryType, DifficultyLevel } from '../../shared/types';

const DIFFICULTIES: DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert', 'impossible'];
const DIFFICULTY_LABEL: Record<DifficultyLevel, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  expert: 'Expert',
  impossible: 'Impossible',
};

export function RoomSettingsFields({
  settings,
  onChange,
}: {
  settings: RoomSettings;
  onChange: (settings: RoomSettings) => void;
}) {
  const t = useTranslations('Room');
  const update = <K extends keyof RoomSettings>(key: K, value: RoomSettings[K]) =>
    onChange({ ...settings, [key]: value });

  const audioOptions: Array<{ value: RoomAudio; label: string; hint: string }> = [
    { value: 'host', label: t('create.audioHost'), hint: t('create.audioHostHint') },
    { value: 'everyone', label: t('create.audioEveryone'), hint: t('create.audioEveryoneHint') },
  ];
  const modeOptions: Array<{ value: RoomMode; label: string; hint: string }> = [
    { value: 'answer', label: t('create.modeAnswer'), hint: t('create.modeAnswerHint') },
    { value: 'buzzer', label: t('create.modeBuzzer'), hint: t('create.modeBuzzerHint') },
  ];
  const categoryOptions: Array<{ value: CategoryType; label: string }> = (['all', 'thai', 'international'] as const).map(
    (c) => ({ value: c, label: t(`categories.${c}`) })
  );

  return (
    <>
      <Segmented label={t('create.mode')} value={settings.mode} options={modeOptions} onChange={(v) => update('mode', v)} />
      <Segmented label={t('create.where')} value={settings.audio} options={audioOptions} onChange={(v) => update('audio', v)} />
      <Segmented label={t('create.songs')} value={settings.category} options={categoryOptions} onChange={(v) => update('category', v)} />
      <Segmented
        label={t('create.difficulty')}
        value={settings.difficulty}
        options={DIFFICULTIES.map((d) => ({ value: d, label: DIFFICULTY_LABEL[d] }))}
        onChange={(v) => update('difficulty', v)}
      />
      <RoomArtistPicker value={settings.artistName} onChange={(a) => update('artistName', a)} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
        <Segmented
          label={t('create.rounds')}
          value={settings.rounds}
          options={ROOM_LIMITS.rounds.map((r) => ({ value: r, label: String(r) }))}
          onChange={(v) => update('rounds', v)}
        />
        <ClipLengthPicker value={settings.clipSeconds} onChange={(v) => update('clipSeconds', v)} />
      </div>
    </>
  );
}
