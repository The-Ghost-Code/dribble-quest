export class SessionClock {
  private elapsed = 0;
  private startedAt: number | null = null;

  reset(elapsed = 0) {
    this.elapsed = elapsed;
    this.startedAt = null;
  }

  time(now: number) {
    return this.elapsed + (this.startedAt === null ? 0 : Math.max(0, now - this.startedAt) / 1000);
  }

  resume(now: number) {
    this.startedAt ??= now;
  }

  pause(now: number) {
    this.elapsed = this.time(now);
    this.startedAt = null;
  }
}
