export type CourtGameKind = 'world' | 'bump' | 'free';
export type WorldRules = {
  distance: '2' | '3';
  layIns: boolean;
  returnTrip: boolean;
  retry: boolean;
};
export const defaultWorldRules: WorldRules = { distance: '2', layIns: false, returnTrip: false, retry: false };
type Scoreboard = {
  names: string[];
  makes: number[];
  turn: number;
};
export type FreeThrowGame = Scoreboard & {
  kind: 'free';
  limit: number;
  attempts: number;
};
export type CourtGame = FreeThrowGame | (Scoreboard & {
  kind: 'world' | 'bump';
  order: number[];
  winner: number | null;
  // Older saves use the original five-spot, one-shot rules.
  rules?: WorldRules;
  secondTry?: boolean;
});
export const worldSpots = ['Left corner', 'Left diagonal', 'Middle', 'Right diagonal', 'Right corner'];

export function worldRoute(rules = defaultWorldRules) {
  const spots = rules.layIns ? ['Left lay-in', ...worldSpots, 'Right lay-in'] : [...worldSpots];
  return rules.returnTrip ? [...spots, ...spots.slice(0, -1).reverse()] : spots;
}

export function newCourtGame(kind: 'world' | 'bump', names: string[], rules = defaultWorldRules): CourtGame {
  return { kind, names, makes: names.map(() => 0), order: names.map((_, i) => i), turn: 0, winner: null,
    ...(kind === 'world' ? { rules, secondTry: false } : {}) };
}

export function newFreeThrowGame(names: string[], limit: number): FreeThrowGame {
  return { kind: 'free', names, limit, attempts: 0, turn: 0, makes: names.map(() => 0) };
}

export function freeThrowWinners(game: FreeThrowGame) {
  if (game.attempts < game.limit) return [];
  const best = Math.max(...game.makes);
  return game.makes.flatMap((score, i) => score === best ? [i] : []);
}

export function recordCourtShot(game: CourtGame, made: boolean, lane = 0): CourtGame {
  if (game.kind === 'free') {
    if (game.attempts === game.limit) return game;
    const makes = [...game.makes];
    if (made) makes[game.turn]++;
    const attempts = game.attempts + 1;
    if (attempts === game.limit && game.turn < game.names.length - 1) {
      return { ...game, makes, attempts: 0, turn: game.turn + 1 };
    }
    return { ...game, makes, attempts };
  }
  if (game.winner !== null) return game;
  const makes = [...game.makes];
  if (game.kind === 'world') {
    const { turn, rules = defaultWorldRules } = game;
    if (!made && rules.retry && !game.secondTry) return { ...game, secondTry: true };
    if (made) makes[game.turn]++;
    else if (rules.retry) makes[turn] = 0;
    return { ...game, makes, secondTry: false, turn: made ? turn : (turn + 1) % makes.length,
      winner: makes[turn] === worldRoute(rules).length ? turn : null };
  }
  if (!made || (lane !== 0 && lane !== 1)) return game;
  const [first, second, ...waiting] = game.order;
  const scorer = lane === 0 ? first : second;
  makes[scorer]++;
  // The scorer goes to the back. A trailing scorer also knocks out the lead shooter.
  const order = lane === 0 ? [second, ...waiting, first] : [...waiting, second];
  return { ...game, makes, order, winner: order.length === 1 ? order[0] : null };
}
