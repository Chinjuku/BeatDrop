'use client';
/**
 * How a host gets friends into a room: the code (tap to copy), a copy-link button and, on touch
 * devices that have one, the system share sheet. Used by the lobby and the finished screen.
 */
import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Check, Copy, Share2 } from 'lucide-react';
import { copyToClipboard } from '../../lib/shareUtils';
import { SecondaryButton } from './RoomControls';

export function RoomCodeDisplay({ code, size = 'lg' }: { code: string; size?: 'lg' | 'md' }) {
  const t = useTranslations('Room');
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    // Shared helper: the Clipboard API first, then the legacy fallback for blocked contexts.
    if (await copyToClipboard(code)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };
  return (
    <div className="text-center">
      <p className="text-[11px] font-black uppercase tracking-wider" style={{ color: 'var(--song-muted)' }}>{t('lobby.code')}</p>
      <button
        type="button"
        onClick={() => void copy()}
        aria-label={`${t('lobby.code')} ${code.split('').join(' ')}. ${t('lobby.tapCopy')}`}
        className={`${size === 'lg' ? 'text-4xl' : 'text-2xl'} mt-0.5 rounded-lg px-2 py-0.5 font-black tracking-[0.3em] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--song-accent)]`}
        style={{ color: 'var(--song-accent-text)' }}
      >
        {code}
      </button>
      <p className="min-h-4 text-[11px] font-bold" aria-live="polite" style={{ color: 'var(--song-muted)' }}>
        {copied ? t('lobby.codeCopied') : t('lobby.tapCopy')}
      </p>
    </div>
  );
}

function CopyLinkButton() {
  const t = useTranslations('Room');
  const [copied, setCopied] = useState(false);
  const copyLink = async () => {
    if (await copyToClipboard(window.location.href)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };
  return (
    <SecondaryButton onClick={copyLink}>
      <span className="flex items-center gap-2">
        {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
        <span aria-live="polite">{copied ? t('lobby.copied') : t('lobby.copyLink')}</span>
      </span>
    </SecondaryButton>
  );
}

export function InviteButtons({ code }: { code: string }) {
  const t = useTranslations('Room');
  // Decided after mount so server and client markup match. Desktop browsers keep just "copy".
  const [canShare, setCanShare] = useState(false);
  useEffect(() => {
    try {
      setCanShare(typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches);
    } catch {}
  }, []);
  const share = async () => {
    try {
      await navigator.share({ title: t('title'), text: t('lobby.shareText', { code }), url: window.location.href });
    } catch {
      /* dismissed the sheet */
    }
  };
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {canShare && (
        <SecondaryButton onClick={share}>
          <span className="flex items-center gap-2"><Share2 className="w-4 h-4" aria-hidden="true" /> {t('lobby.share')}</span>
        </SecondaryButton>
      )}
      <CopyLinkButton />
    </div>
  );
}
