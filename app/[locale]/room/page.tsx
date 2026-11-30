'use client';
import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Users } from 'lucide-react';
import { useRouter } from '../../../i18n/navigation';
import { PageHero } from '../../../components/PageHero';
import {
  ErrorText,
  FieldLabel,
  PrimaryButton,
  RoomCard,
  textInputClass,
  textInputStyle,
} from '../../../components/room/RoomControls';
import { RoomCodeInput } from '../../../components/room/RoomCodeInput';
import { RoomSettingsFields } from '../../../components/room/RoomSettingsFields';
import { useSettingsSummary } from '../../../components/room/RoomSettingsSummary';
import { SetupDisclosure } from '../../../components/SetupDisclosure';
import { errorKeyFor, saveRoomCredentials, type RoomErrorKey } from '../../../hooks/useRoom';
import { DEFAULT_ROOM_SETTINGS, ROOM_LIMITS, type RoomSettings } from '../../../shared/roomTypes';

export default function RoomHomePage() {
  const t = useTranslations('Room');
  const router = useRouter();
  const summarize = useSettingsSummary();
  // One name for both forms: typing it in either place fills the other.
  const [name, setName] = useState('');
  const [settings, setSettings] = useState<RoomSettings>(DEFAULT_ROOM_SETTINGS);
  const [joinCode, setJoinCode] = useState('');
  const [busy, setBusy] = useState<'create' | 'join' | null>(null);
  const [createError, setCreateError] = useState<RoomErrorKey | null>(null);
  const [joinError, setJoinError] = useState<RoomErrorKey | 'code' | null>(null);

  const createRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setCreateError('name');
    setBusy('create');
    setCreateError(null);
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, settings }),
      });
      const json = await res.json().catch(() => null);
      const code = json?.data?.room?.code;
      if (!res.ok || typeof code !== 'string' || typeof json?.data?.playerToken !== 'string') {
        setCreateError(errorKeyFor(res.status, json?.message));
        return;
      }
      saveRoomCredentials(code, { token: json.data.playerToken, name: name.trim() });
      router.push(`/room/${code}`);
    } catch {
      setCreateError('network');
    } finally {
      setBusy(null);
    }
  };

  const joinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (!/^[A-HJ-NP-Z2-9]{5}$/.test(code)) return setJoinError('code');
    if (!name.trim()) return setJoinError('name');
    setBusy('join');
    setJoinError(null);
    try {
      const res = await fetch(`/api/rooms/${code}/join`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || typeof json?.data?.playerToken !== 'string') {
        setJoinError(errorKeyFor(res.status, json?.message));
        return;
      }
      saveRoomCredentials(code, { token: json.data.playerToken, name: name.trim() });
      router.push(`/room/${code}`);
    } catch {
      setJoinError('network');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center gap-4 pb-10">
      <PageHero
        title={t('title')}
        tagline={t('tagline')}
        gradient="from-cyan-200 via-teal-300 to-emerald-400"
      />

      <RoomCard>
        <form onSubmit={joinRoom} className="flex flex-col gap-3" noValidate>
          <h2 className="text-lg font-extrabold" style={{ color: 'var(--song-text)' }}>{t('join.heading')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel htmlFor="join-code">{t('join.code')}</FieldLabel>
              <RoomCodeInput
                id="join-code"
                value={joinCode}
                onChange={setJoinCode}
                length={ROOM_LIMITS.codeLength}
                invalid={joinError === 'code'}
              />
            </div>
            <div>
              <FieldLabel htmlFor="join-name">{t('create.name')}</FieldLabel>
              <input
                id="join-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={ROOM_LIMITS.nameMaxLength}
                placeholder={t('create.namePlaceholder')}
                autoComplete="nickname"
                className={textInputClass}
                style={textInputStyle}
              />
            </div>
          </div>
          {joinError && <ErrorText>{t(`errors.${joinError}`)}</ErrorText>}
          <PrimaryButton type="submit" disabled={busy !== null}>
            {busy === 'join' ? t('join.joining') : t('join.submit')}
          </PrimaryButton>
        </form>
      </RoomCard>

      <RoomCard>
        <form onSubmit={createRoom} className="flex flex-col gap-4" noValidate>
          <h2 className="text-lg font-extrabold flex items-center gap-2" style={{ color: 'var(--song-text)' }}>
            <Users className="w-5 h-5" style={{ color: 'var(--song-accent-text)' }} aria-hidden="true" />
            {t('create.heading')}
          </h2>
          <div>
            <FieldLabel htmlFor="host-name">{t('create.name')}</FieldLabel>
            <input
              id="host-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={ROOM_LIMITS.nameMaxLength}
              placeholder={t('create.namePlaceholder')}
              autoComplete="nickname"
              className={textInputClass}
              style={textInputStyle}
            />
          </div>
          <SetupDisclosure label={t('create.options')} summary={summarize(settings)}>
            <div className="flex flex-col gap-4">
              <RoomSettingsFields settings={settings} onChange={setSettings} />
            </div>
          </SetupDisclosure>
          {createError && <ErrorText>{t(`errors.${createError}`)}</ErrorText>}
          <PrimaryButton type="submit" disabled={busy !== null}>
            {busy === 'create' ? t('create.creating') : t('create.submit')}
          </PrimaryButton>
        </form>
      </RoomCard>
    </div>
  );
}
