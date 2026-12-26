type GameStorage = Pick<Storage, 'getItem' | 'setItem' | 'key' | 'length'>;
type HostedPlayer = { name: string; storage: GameStorage };

export const hostedPlayer = (globalThis as typeof globalThis & {
  homeHubGame?: HostedPlayer;
}).homeHubGame;

export function gameStorage(): GameStorage {
  return hostedPlayer?.storage ?? window.localStorage;
}
