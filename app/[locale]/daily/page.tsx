'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '../../../i18n/navigation';
import { useGame } from '../../../context/GameContext';
import { PageHero, HeroPill } from '../../../components/PageHero';
import { ChipRow } from '../../../components/ChipRow';
import { AudioPlayer } from '../../../components/AudioPlayer';
import { GuessAutocomplete } from '../../../components/GuessAutocomplete';
import { DailyFinishedCard, DailyResultDots } from '../../../components/daily/DailyResults';
import { NextDailyCountdown } from '../../../components/daily/NextDailyCountdown';
import { SpinningAlbumArt } from '../../../components/SpinningAlbumArt';
import { SetupDisclosure, describeSetup } from '../../../components/SetupDisclosure';
import {
  CalendarDays,
  Trophy,
  Loader2,
  Share2,
  Check,
  Clock,
  History,
} from 'lucide-react';
import { StatusMark } from '../../../components/StatusMark';
import { CategoryType, DAILY_TIME_STAGES, DIFFICULTY_PRESETS, DifficultyLevel } from '../../../types';
import { buildShareGrid, difficultyName, shareLink, shareOrCopy } from '../../../lib/shareUtils';
import { getPreference } from '../../../lib/preferenceStorage';

const DailyChallengePage: React.FC = () => {
  const router = useRouter(); const navigate = (p: string) => router.push(p);
  const t = useTranslations('Daily');
  const ta = useTranslations('Archive');
  const tc = useTranslations('Common');
  const tgame = useTranslations('Game');
  const tshare = useTranslations('Share');
  const [copiedShareText, setCopiedShareText] = useState(false);
  const {
    config,
    handleConfigChange,
    handleDailyDifficultySelect,
    round,
    loadingRound,
    submittingGuess,
    outcome,
    revealSong,
    history,
    stages,
    currentStage,
    activeClipSeconds,
    nextStageSeconds,
    streak,
    dailyInfo,
    dailyLoadError,
    retryDailyChallenge,
    dailyIndex,
    dailyResults,
    dailyScore,
    dailyCorrectCount,
    dailySkipCount,
    dailyTotalAnswerTimeMs,
    dailyFeedback,
    dailyReveals,
    volume,
    setVolume,
    audioState,
    handleToggleSnippetPlay,
    handleToggleFullPreview,
    onSeek,
    handleSelectGuess,
    handleSkip,
    handleNextRoundOrDaily,
    setTicketModalOpen,
    setLeaderboardOpen,
  } = useGame();
  const handleConfigChangeRef = useRef(handleConfigChange);
  handleConfigChangeRef.current = handleConfigChange;

  // Normalize only configuration on page entry. Missing challenge data is handled as a load error below,
  // so a failed request cannot trigger an automatic request loop.
  useEffect(() => {
    if (config.mode !== 'daily') {
      let targetCat = config.category;
      let targetDiff = config.difficulty;
      try {
        const savedCat = getPreference('songspot:daily-category') as any;
        const savedDiff = getPreference('songspot:daily-difficulty') as any;
        if (['thai', 'international', 'all'].includes(savedCat)) targetCat = savedCat;
        if (['easy', 'medium', 'hard', 'expert', 'impossible'].includes(savedDiff)) targetDiff = savedDiff;
      } catch {}

      handleConfigChangeRef.current(
        {
          ...config,
          mode: 'daily',
          category: targetCat,
          difficulty: targetDiff,
          timeRangePreset: config.timeRangePreset || 'standard',
          artistName: undefined,
          yearFilter: 'any',
          genreFilter: 'any',
        },
        true
      );
    } else if (
      Boolean(config.artistName) ||
      (config.yearFilter || 'any') !== 'any' ||
      (config.genreFilter || 'any') !== 'any'
    ) {
      handleConfigChangeRef.current(
        {
          ...config,
          artistName: undefined,
          yearFilter: 'any',
          genreFilter: 'any',
        },
        false
      );
    }
  }, [config.mode, config.artistName, config.yearFilter, config.genreFilter]);

  // Check if all 5 daily songs have been finished
  const isDailyFinished =
    dailyResults.length === 5 &&
    dailyResults.every((r) => r !== 'pending') &&
    (!outcome || dailyIndex >= 5);

  const catLabel =
    config.category === 'thai' ? tc('category.thai') : config.category === 'international' ? tc('category.international') : tc('category.mixed');

  const handleShareDailyResult = async () => {
    const shareText = [
      dailyInfo?.dateKey ? tshare('result.dailyHeader', { date: dailyInfo.dateKey }) : 'BeatDrop Daily',
      tshare('result.modeLine', { category: catLabel, difficulty: difficultyName(config.difficulty) }),
      buildShareGrid(dailyResults),
      tshare('daily.scoreLine', { score: dailyScore, correct: dailyCorrectCount, total: 5 }),
      tshare('result.tag'),
    ].join('\n');

    const result = await shareOrCopy({
      title: tshare('daily.title'),
      text: shareText,
      url: shareLink('/daily'),
    });
    if (result === 'copied') {
      setCopiedShareText(true);
      setTimeout(() => setCopiedShareText(false), 2500);
    }
  };

  return (
    <div className="w-full flex flex-col items-center my-auto">
      <PageHero
        title={tc('dailyName')}
        tagline={t('tagline')}
        gradient="from-amber-200 via-yellow-300 to-amber-500"
      >
          <HeroPill>
            <CalendarDays className="w-3.5 h-3.5" style={{ color: 'var(--song-accent-text)' }} />
            <span>{dailyInfo?.dateKey || tc('dailyName')}</span>
          </HeroPill>

          <HeroPill>
            <span style={{ color: 'var(--song-muted)' }}>{t('score')}</span>
            <strong className="font-mono text-amber-400">{t('points', { points: dailyScore })}</strong>
          </HeroPill>
      </PageHero>

      {/* Primary actions: real 44px buttons, not hero badges. */}
      <div className="w-full max-w-xl grid grid-cols-2 gap-2 mb-3">
        <button
          type="button"
          onClick={() => setLeaderboardOpen(true)}
          title={t('rankingsTitle')}
          className="min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border px-3 text-sm font-bold transition hover:brightness-110 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--song-accent)]"
          style={{
            backgroundColor: 'color-mix(in srgb, #f59e0b 16%, var(--song-surface))',
            borderColor: 'rgba(245, 158, 11, 0.4)',
            color: '#fbbf24',
          }}
        >
          <Trophy className="w-4 h-4" aria-hidden="true" />
          <span>{t('rankings')}</span>
        </button>
        <button
          type="button"
          onClick={() => navigate('/daily/archive')}
          title={ta('openTitle')}
          className="min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border px-3 text-sm font-bold transition hover:brightness-110 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--song-accent)]"
          style={{ backgroundColor: 'var(--song-surface)', borderColor: 'var(--song-border)', color: 'var(--song-text)' }}
        >
          <History className="w-4 h-4" aria-hidden="true" />
          <span>{ta('open')}</span>
        </button>
      </div>

      {/* 2. Controls Card: 5-Song Progress + Difficulty + Time Range */}
      <div
        className="w-full max-w-xl p-3 rounded-2xl border flex flex-col items-center justify-center gap-2.5 mb-3"
        style={{
          backgroundColor: 'var(--song-surface)',
          borderColor: 'var(--song-border)',
        }}
      >
        {/* Row 1: 5-Song Progress Dots */}
        {dailyInfo && (
          <div className="w-full flex items-center justify-between px-2 text-xs font-bold">
            <span className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--song-muted)' }}>
              {t('progress', { total: 5 })}
            </span>
            <DailyResultDots results={dailyResults} activeIndex={dailyIndex} />
          </div>
        )}

        <div className="w-full h-px opacity-30 my-0.5" style={{ backgroundColor: 'var(--song-border)' }} />

        <SetupDisclosure summary={describeSetup({ difficulty: config.difficulty, extras: [catLabel, t('clipRangeShort', { min: DAILY_TIME_STAGES[0], max: DAILY_TIME_STAGES[DAILY_TIME_STAGES.length - 1] })] })}>
        <div className="w-full flex flex-col items-center gap-2.5">
        {/* Songs: the category used to be a hero badge that cycled on tap; it is a setup choice. */}
        <div className="w-full">
          <ChipRow<CategoryType>
            label={t('songs')}
            value={config.category}
            options={[
              { value: 'all', label: tc('category.mixed') },
              { value: 'thai', label: tc('category.thai') },
              { value: 'international', label: tc('category.international') },
            ]}
            onChange={(category) => handleConfigChange({ ...config, category }, true)}
          />
        </div>

        <div className="w-full h-px opacity-30 my-0.5" style={{ backgroundColor: 'var(--song-border)' }} />

        {/* Row 2: Difficulty Tabs */}
        <div className="songspot-difficulty-tabs w-full justify-center">
          {(['easy', 'medium', 'hard', 'expert', 'impossible'] as DifficultyLevel[]).map(
            (lvl) => {
              const preset = DIFFICULTY_PRESETS[lvl];
              const isSelected = config.difficulty === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  className="songspot-difficulty-tab"
                  aria-pressed={isSelected}
                  style={
                    {
                      '--tab-color': preset.accent,
                      '--tab-text': preset.accentText,
                      '--tab-on': preset.accentOn,
                    } as React.CSSProperties
                  }
                  onClick={() => handleDailyDifficultySelect(lvl)}
                  title={tc(`difficulty.${lvl}.description`)}
                >
                  {preset.label}
                </button>
              );
            }
          )}
        </div>

        <div className="w-full h-px opacity-30 my-0.5" style={{ backgroundColor: 'var(--song-border)' }} />

        {/* Row 3: Fixed Daily timing (same for every player, set by the server) */}
        <p
          className="w-full flex items-center justify-center gap-1.5 text-[11px] font-bold"
          style={{ color: 'var(--song-muted)' }}
        >
          <Clock className="w-3.5 h-3.5" style={{ color: 'var(--song-accent-text)' }} aria-hidden="true" />
          <span>
            {t('clipRangeFixed', { min: DAILY_TIME_STAGES[0], max: DAILY_TIME_STAGES[DAILY_TIME_STAGES.length - 1] })}
          </span>
        </p>
        </div>
        </SetupDisclosure>
      </div>

      {/* 3. Game Arena Card (Identical structure to PlayPage) */}
      <div
        className="w-full max-w-xl rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 border shadow-2xl relative transition-colors duration-200"
        style={{
          backgroundColor: 'var(--song-surface)',
          borderColor: 'var(--song-border)',
        }}
      >
        {isDailyFinished ? (
          <DailyFinishedCard
            kicker={t('finished.kicker')}
            heading={t('finished.heading', { total: 5 })}
            subheading={t('finished.subheading')}
            scoreLabel={t('points', { points: dailyScore })}
            breakdown={t('finished.breakdown', {
              correct: dailyCorrectCount,
              wrong: dailyResults.filter((result) => result === 'wrong').length,
              skipped: dailySkipCount,
              expired: dailyResults.filter((result) => result === 'expired').length,
              seconds: Math.round(dailyTotalAnswerTimeMs / 1000),
            })}
            rows={dailyResults.map((result, i) => ({ song: dailyReveals[i] ?? null, result }))}
            extra={<NextDailyCountdown />}
          >
            {/* Share Result Button (Wordle-style Emoji Scorecard) */}
            <button
              type="button"
              onClick={handleShareDailyResult}
              className="w-full min-h-12 py-3 px-4 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition hover:brightness-110 active:scale-98 shadow-md"
              style={{ backgroundColor: 'var(--song-accent)', color: 'var(--song-accent-on)' }}
              aria-live="polite"
            >
              {copiedShareText ? <Check className="w-4 h-4" aria-hidden="true" /> : <Share2 className="w-4 h-4" aria-hidden="true" />}
              <span>{copiedShareText ? t('finished.copied') : t('finished.share')}</span>
            </button>
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setLeaderboardOpen(true)}
                className="min-h-11 py-3 px-4 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition hover:brightness-110"
                style={{
                  backgroundColor: 'color-mix(in srgb, #f59e0b 18%, var(--song-surface))',
                  borderColor: 'rgba(245, 158, 11, 0.4)',
                  color: '#fbbf24',
                }}
              >
                <Trophy className="w-4 h-4" aria-hidden="true" />
                <span>{t('finished.viewRankings')}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/daily/archive')}
                className="min-h-11 py-3 px-4 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition hover:brightness-110"
                style={{ backgroundColor: 'var(--song-surface-soft)', borderColor: 'var(--song-border)', color: 'var(--song-text)' }}
              >
                <History className="w-4 h-4" aria-hidden="true" />
                <span>{ta('open')}</span>
              </button>
            </div>
          </DailyFinishedCard>
        ) : dailyLoadError ? (
          <div className="py-12 px-4 flex flex-col items-center text-center gap-3">
            <p className="text-sm font-bold" role="alert">{dailyLoadError}</p>
            <button
              type="button"
              onClick={() => void retryDailyChallenge()}
              disabled={loadingRound}
              className="min-h-11 rounded-xl px-5 font-extrabold transition hover:brightness-110 disabled:opacity-50"
              style={{ backgroundColor: 'var(--song-accent)', color: 'var(--song-accent-on)' }}
            >
              {loadingRound ? t('retrying') : t('retry')}
            </button>
          </div>
        ) : loadingRound || !dailyInfo || config.mode !== 'daily' || !round ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3">
            <Loader2
              className="w-10 h-10 animate-spin"
              style={{ color: 'var(--song-accent-text)' }}
            />
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--song-muted)' }}>
              {t('loading', { total: 5 })}
            </p>
          </div>
        ) : outcome && revealSong ? (
          <>
          <div className="text-center text-sm font-bold mb-2 flex items-center justify-center gap-2 flex-wrap" role="status" aria-live="polite">
            {dailyFeedback?.dailyResult === 'correct' && (
              <span className="text-emerald-400">
                ✓ {t('feedback.correct', { points: dailyFeedback.scoreDelta ?? 0 })}
                {Boolean(dailyFeedback.speedBonus) && ` ${t('feedback.speedBonus', { bonus: dailyFeedback.speedBonus ?? 0 })}`}
                {typeof dailyFeedback.elapsedTimeMs === 'number' && ` · ${(dailyFeedback.elapsedTimeMs / 1000).toFixed(1)}s`}
              </span>
            )}
            {dailyFeedback?.dailyResult === 'wrong' && (
              <span className="text-red-400">✕ {t('feedback.wrong')}</span>
            )}
            {dailyFeedback?.dailyResult === 'skipped' && (
              <span className="text-amber-400">− {t('feedback.skipped')}</span>
            )}
            {dailyFeedback?.dailyResult === 'expired' && (
              <span className="text-neutral-400">{t('feedback.expired')}</span>
            )}
          </div>
          <SpinningAlbumArt
            song={revealSong}
            outcome={outcome}
            guessedAtSeconds={activeClipSeconds}
            difficulty={config.difficulty}
            stages={stages}
            history={history}
            streak={streak}
            audioState={audioState}
            onToggleFullPlay={handleToggleFullPreview}
            onSeek={onSeek}
            volume={volume}
            onVolumeChange={setVolume}
            onNextSong={handleNextRoundOrDaily}
            onOpenTicket={() => setTicketModalOpen(true)}
          />
          </>
        ) : (
          <div className="flex flex-col items-center">
            {dailyFeedback?.dailyResult === 'wrong' && (
              <div className="w-full text-center text-sm font-bold text-red-400 mb-2" role="status" aria-live="polite">
                {t('feedback.wrongKeepListening')}
              </div>
            )}
            {/* Audio Snippet Controller */}
            <AudioPlayer
              stages={stages}
              currentStage={currentStage}
              audioState={audioState}
              onTogglePlay={handleToggleSnippetPlay}
              volume={volume}
              onVolumeChange={setVolume}
              disabled={Boolean(outcome)}
            />

            {/* Guess Attempts History */}
            {history.length > 0 && (
              <div className="w-full mt-4 space-y-1.5">
                <div
                  className="text-[10px] font-extrabold uppercase tracking-wider px-1"
                  style={{ color: 'var(--song-muted)' }}
                >
                  {t('historyHeading', { used: history.length, total: stages.length })}
                </div>
                {history.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl border flex items-center justify-between text-xs font-semibold"
                    style={{
                      backgroundColor:
                        item.status === 'correct'
                          ? 'rgba(34, 197, 94, 0.15)'
                          : item.status === 'wrong'
                            ? 'rgba(239, 68, 68, 0.12)'
                            : 'var(--song-surface-soft)',
                      borderColor:
                        item.status === 'correct'
                          ? '#22c55e'
                          : item.status === 'wrong'
                            ? 'rgba(239, 68, 68, 0.35)'
                            : 'var(--song-border)',
                    }}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <StatusMark status={item.status} />
                      <span className="truncate">{item.trackId === 'skipped' ? tgame('history.skipped') : item.title}</span>
                      {item.artistName && item.artistName !== '—' && (
                        <span className="opacity-60 text-[11px] truncate">• {item.artistName}</span>
                      )}
                    </div>
                    <span
                      className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-xl shrink-0 ml-2"
                      style={{
                        backgroundColor: 'var(--song-surface)',
                        color: 'var(--song-muted)',
                      }}
                    >
                      {item.clipSeconds}s
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Autocomplete Input & Skip/Give Up buttons */}
            <div className="w-full mt-5">
              <GuessAutocomplete
                category={config.category}
                mode="daily"
                onSelectGuess={handleSelectGuess}
                onSkip={() => handleSkip(false)}
                onGiveUp={() => handleSkip(true)}
                nextStageSeconds={nextStageSeconds}
                disabled={loadingRound || !round}
                submitting={submittingGuess}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DailyChallengePage;
