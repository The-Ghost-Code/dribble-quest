export type FinalLetter = 'prove' | 'retry' | 'straight';
export type ShotSpot = { x: number; y: number };
export type MarkedShot = { spot: ShotSpot; made: boolean };
export type ShotGame = {
  word: string;
  names: string[];
  letters: number[];
  rule: FinalLetter;
  setter: number;
  shooter: number;
  phase: 'set' | 'match' | 'prove' | 'retry';
  winner: number | null;
  spot?: ShotSpot;
  lastShot?: MarkedShot;
};

export function newShotGame(word: string, names: string[], rule: FinalLetter): ShotGame {
  return { word, names, letters: names.map(() => 0), rule, setter: 0, shooter: 0, phase: 'set', winner: null };
}

export function chooseSpot(game: ShotGame, spot?: ShotSpot): ShotGame {
  return game.phase === 'set' && game.winner === null ? { ...game, spot } : game;
}

export function recordShot(game: ShotGame, made: boolean): ShotGame {
  if (game.winner !== null) return game;
  const next = advanceTurn(game, made);
  return {
    ...next,
    spot: next.phase === 'set' || next.winner !== null ? undefined : game.spot,
    lastShot: game.spot ? { spot: game.spot, made } : undefined,
  };
}

function advanceTurn(game: ShotGame, made: boolean): ShotGame {
  const letters = [...game.letters];
  const nextAlive = (player: number) => {
    let next = player;
    do { next = (next + 1) % letters.length; } while (letters[next] >= game.word.length);
    return next;
  };
  const { phase, setter, shooter } = game;
  if (phase === 'set') {
    const next = nextAlive(setter);
    return made ? { ...game, phase: 'match', shooter: next }
      : { ...game, setter: next, shooter: next };
  }
  if (phase === 'match' && !made && letters[shooter] === game.word.length - 1 && game.rule !== 'straight') {
    return { ...game, phase: game.rule };
  }
  // The matching player stays in shooter while the setter proves the shot.
  if ((phase === 'match' && !made) || (phase === 'prove' && made) || (phase === 'retry' && !made)) {
    letters[shooter]++;
  }
  const remaining = letters.flatMap((count, i) => count < game.word.length ? [i] : []);
  const next = nextAlive(shooter);
  return { ...game, letters, shooter: next, phase: next === setter ? 'set' : 'match',
    winner: remaining.length === 1 ? remaining[0] : null };
}
