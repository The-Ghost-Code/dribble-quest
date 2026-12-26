import { jerseys } from '../content/jerseys.ts';
import { coaches } from '../content/coaches.ts';
import type { Jersey } from '../content/jerseys.ts';
import type { Coach } from '../content/coaches.ts';
import { gear, gemsPerFinish, challengePrizes } from '../content/shop.ts';
import { gameStorage } from '../game-storage.ts';
import type { Gear, GearSelection, GearSlot } from '../content/shop.ts';

const finishPrefix = 'dribblequest.finish.';
const jerseyKey = 'dribblequest.jersey';
const coachKey = 'dribblequest.coach';
const purchasePrefix = 'dribblequest.purchase.';
const gearPrefix = 'dribblequest.gear.';
const slots: readonly GearSlot[] = ['hat', 'jersey', 'shoes', 'shorts', 'outfit', 'character'];

export type Reward = { kind: 'jersey'; item: Jersey } | { kind: 'coach'; item: Coach };
export const collection: Reward[] = [
  ...jerseys.map((item): Reward => ({ kind: 'jersey', item })),
  ...coaches.map((item): Reward => ({ kind: 'coach', item })),
];

export class Rewards {
  private namespace: string;
  constructor(player = 'rookie') {
    this.namespace = player === 'rookie' ? '' : 'dq.player.' + player + '.';
  }
  private finishes = new Map<string, number>();
  private equipped: string = jerseys[0].id;
  private coach: string = coaches[0].id;
  private owned = new Set<string>();
  private selections: Partial<Record<GearSlot, string>> = {};

  private sync() {
    try {
      const storage = gameStorage();
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (key?.startsWith(this.namespace + finishPrefix)) this.finishes.set(key, storage.getItem(key) === '1' ? 10 : gemsPerFinish);
        if (key?.startsWith(this.namespace + purchasePrefix)) this.owned.add(key.slice((this.namespace + purchasePrefix).length));
      }
      this.equipped = storage.getItem(this.namespace + jerseyKey) ?? this.equipped;
      this.coach = storage.getItem(this.namespace + coachKey) ?? this.coach;
      for (const slot of slots) {
        this.selections[slot] = storage.getItem(this.namespace + gearPrefix + slot) ?? this.selections[slot];
      }
    } catch {
      // Current-tab progress stays usable when storage is unavailable.
    }
  }

  snapshot() {
    this.sync();
    const count = this.finishes.size;
    const equipped = jerseys.find(item => item.id === this.equipped && item.finishes <= count) ?? jerseys[0];
    const coach = coaches.find(item => item.id === this.coach && item.finishes <= count) ?? coaches[0];
    const next = collection.filter(({ item }) => item.finishes > count).sort((a, b) => a.item.finishes - b.item.finishes)[0];
    const items = gear.filter(item => this.owned.has(item.id));
    const selectedGear: GearSelection = {};
    for (const item of items) if (this.selections[item.kind] === item.id) selectedGear[item.kind] = item;
    const earned = [...this.finishes.values()].reduce((sum, value) => sum + value, 0);
    const gems = Math.max(0, earned - items.reduce((sum, item) => sum + item.price, 0));
    return { count, equipped, coach, next, gems, items, gear: selectedGear };
  }

  finish() {
    const before = this.snapshot();
    const key = this.namespace + finishPrefix + Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
    this.finishes.set(key, gemsPerFinish);
    try { gameStorage().setItem(key, 'v2'); } catch { /* Keep the in-memory marker. */ }
    const progress = this.snapshot();
    const unlocked = collection.filter(({ item }) => item.finishes > before.count && item.finishes <= progress.count)
      .sort((a, b) => a.item.finishes - b.item.finishes).at(-1);
    return { progress, unlocked };
  }

  equip(id: string) {
    const { count } = this.snapshot();
    const reward = collection.find(({ item }) => item.id === id && item.finishes <= count);
    if (reward) {
      if (reward.kind === 'jersey') {
        this.equipped = id;
        this.saveGear('jersey', '');
        this.saveGear('outfit', '');
      } else {
        this.coach = id;
        this.saveGear('character', '');
      }
      try { gameStorage().setItem(reward.kind === 'jersey' ? this.namespace + jerseyKey : this.namespace + coachKey, id); } catch { /* Keep the in-memory choice. */ }
    }
    return this.snapshot();
  }

  private saveGear(slot: GearSlot, id: string) {
    this.selections[slot] = id;
    try { gameStorage().setItem(this.namespace + gearPrefix + slot, id); } catch { /* Keep the in-memory choice. */ }
  }

  private selectGear(item: Gear) {
    if (item.kind === 'outfit') {
      this.saveGear('jersey', '');
      this.saveGear('shorts', '');
    }
    this.saveGear(item.kind, item.id);
  }

  equipGear(item: Gear) {
    if (this.snapshot().items.some(owned => owned.id === item.id)) {
      if (this.selections[item.kind] === item.id) this.saveGear(item.kind, '');
      else this.selectGear(item);
    }
    return this.snapshot();
  }

  finishChallenge(levelId: string) {
    const prize = challengePrizes.find(challenge => challenge.level === levelId)?.item;
    if (!prize) return false;
    if (this.snapshot().items.includes(prize)) return false;
    this.owned.add(prize.id);
    try { gameStorage().setItem(this.namespace + purchasePrefix + prize.id, '1'); } catch { /* Session only. */ }
    return true;
  }

  buy(item: Gear) {
    const purchase = () => {
      const { gems, items } = this.snapshot();
      if (challengePrizes.some(challenge => challenge.item === item) || items.some(owned => owned.id === item.id) || gems < item.price) return false;
      this.owned.add(item.id);
      try { gameStorage().setItem(this.namespace + purchasePrefix + item.id, '1'); } catch { /* Keep the in-memory purchase. */ }
      this.selectGear(item);
      return true;
    };
    return window.navigator?.locks ? window.navigator.locks.request('dribblequest.shop', purchase) : Promise.resolve(purchase());
  }
}
