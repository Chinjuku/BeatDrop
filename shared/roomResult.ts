import type { RoomPlayerView } from './roomTypes';

/**
 * Who won a finished room game. Players who left forfeit, so only players still in the room
 * count. Equal top scores are a tie, and a game nobody scored in has no winner.
 */
export type RoomResult =
  | { kind: 'winner' | 'tie'; leaders: RoomPlayerView[] }
  | { kind: 'nobody' | 'none'; leaders: [] };

export function getRoomResult(players: readonly RoomPlayerView[]): RoomResult {
  const active = players.filter((p) => !p.left);
  if (active.length === 0) {
    // Everyone left: show whoever is listed first, as the scoreboard does.
    return players[0] ? { kind: 'winner', leaders: [players[0]] } : { kind: 'none', leaders: [] };
  }
  const top = Math.max(...active.map((p) => p.score));
  if (active.length > 1 && top === 0) return { kind: 'nobody', leaders: [] };
  const leaders = active.filter((p) => p.score === top);
  return { kind: leaders.length > 1 ? 'tie' : 'winner', leaders };
}

/**
 * The rank number shown next to a player. Once anyone has scored, equal scores share a rank
 * (1, 1, 3); before that the list order is shown (a lobby of zeros must not read "1, 1, 1").
 */
export function displayRank(players: readonly RoomPlayerView[], player: RoomPlayerView, index: number): number {
  if (!players.some((p) => p.score > 0)) return index + 1;
  return players.filter((p) => p.score > player.score).length + 1;
}

/**
 * "A and B" / "A, B and C" for player names. Intl.ListFormat is right for English, but its Thai
 * output glues the word "และ" to the names with no spaces, which is unreadable next to Latin names.
 */
export function joinNames(locale: string, names: readonly string[]): string {
  if (locale === 'th') {
    if (names.length < 3) return names.join(' และ ');
    return `${names.slice(0, -1).join(', ')} และ ${names[names.length - 1]}`;
  }
  return new Intl.ListFormat(locale, { style: 'long', type: 'conjunction' }).format(names);
}
