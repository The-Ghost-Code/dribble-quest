export type CourtGameKind = 'world' | 'bump';
export type WorldRules = {
  distance: '2' | '3';
  layIns: boolean;
  returnTrip: boolean;
  retry: boolean;
};
export const defaultWorldRules: WorldRules = { distance: '2', layIns: false, returnTrip: false, retry: false };
export type CourtGame = {
  kind: CourtGameKind;
  names: string[];
  makes: number[];
  order: number[];
  turn: number;
  winner: number | null;
  // Older saves use the original five-spot, one-shot rules.
  rules?: WorldRules;
  secondTry?: boolean;
};
export const worldSpots = ['Left corner', 'Left diagonal', 'Middle', 'Right diagonal', 'Right corner'];

export function worldRoute(rules = defaultWorldRules) {
  const spots = rules.layIns ? ['Left lay-in', ...worldSpots, 'Right lay-in'] : [...worldSpots];
  return rules.returnTrip ? [...spots, ...spots.slice(0, -1).reverse()] : spots;
}

export function newCourtGame(kind: CourtGameKind, names: string[], rules = defaultWorldRules): CourtGame {
  return { kind, names, makes: names.map(() => 0), order: names.map((_, i) => i), turn: 0, winner: null,
    ...(kind === 'world' ? { rules, secondTry: false } : {}) };
}

export function recordCourtShot(game: CourtGame, made: boolean, lane = 0): CourtGame {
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
