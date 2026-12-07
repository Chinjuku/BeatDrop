import { NextResponse } from 'next/server';
import type { CategoryType, DifficultyLevel } from '../../../../types';
import { ensureDailySongs } from '../../../../lib/engine/dailyEngine';
import { getBangkokDateKey } from '../../../../lib/token';
import { isSupabaseConfigured } from '../../../../lib/supabase';

export async function GET(req: Request) {
  const cronSecret = process.env.CRON_SECRET || process.env.ADMIN_API_KEY;
  if (!cronSecret) {
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { code: -503, message: 'CRON_SECRET is not configured on the server' },
        { status: 503 }
      );
    }
  } else {
    const authHeader = req.headers.get('authorization');
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ code: -401, message: 'Unauthorized cron invocation' }, { status: 401 });
    }
  }

  const dateKey = getBangkokDateKey();

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      code: 0,
      message: 'Supabase not configured; deterministic daily challenge fallback is active.',
      data: { dateKey, source: 'deterministic-fallback' },
    });
  }

  try {
    const categories: CategoryType[] = ['all', 'thai', 'international'];
    const difficulties: DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert', 'impossible'];
    const combos = categories.flatMap((category) => difficulties.map((difficulty) => ({ category, difficulty })));
    // Independent and idempotent: run in parallel (function limit is 10s) and report each failure.
    const settled = await Promise.allSettled(
      combos.map(({ category, difficulty }) => ensureDailySongs(dateKey, category, difficulty))
    );
    const generated: Record<string, string[]> = {};
    const failed: string[] = [];
    settled.forEach((result, i) => {
      const key = `${combos[i].category}:${combos[i].difficulty}`;
      if (result.status === 'fulfilled' && result.value.length > 0) generated[key] = result.value;
      else failed.push(key);
    });
    if (failed.length === combos.length) throw new Error('all combinations failed');

    return NextResponse.json({
      code: 0,
      message: `Daily challenges generated for ${dateKey} (UTC+7)`,
      data: {
        dateKey,
        timezone: 'Asia/Bangkok (UTC+7)',
        generated,
        failed,
      },
    });
  } catch (err) {
    console.error('[Daily Cron] Challenge generation failed', {
      dateKey,
      errorType: err instanceof Error ? err.name : 'unknown',
    });
    return NextResponse.json(
      { code: -500, message: 'Failed to generate daily challenge.' },
      { status: 500 }
    );
  }
}

