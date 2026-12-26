const catalog = {
  cipher: { url: new URL('../assets/cipher.mp3', import.meta.url).href, bpm: 150 },
  shiny: { url: new URL('../assets/shiny-tech.mp3', import.meta.url).href, bpm: 138 },
  sequel: { url: new URL('../assets/shiny-tech-ii.mp3', import.meta.url).href, bpm: 138 },
  realizer: { url: new URL('../assets/realizer.mp3', import.meta.url).href, bpm: 125 },
} as const;
export type RecordedTrack = keyof typeof catalog | 'personal';
const musicGain = .64;

export function recordingRate(beatSeconds: number, track: RecordedTrack) {
  if (track === 'personal') return 1;
  const sourceBpm = catalog[track].bpm;
  const lessonBpm = 60 / beatSeconds;
  const syncBpm = [lessonBpm, 1.25 * lessonBpm, 1.5 * lessonBpm, 2 * lessonBpm].reduce((best, bpm) =>
    Math.abs(bpm - sourceBpm) < Math.abs(best - sourceBpm) ? bpm : best,
  );
  return syncBpm / sourceBpm;
}

export class Recording {
  private loading?: Promise<AudioBuffer | undefined>;
  private buffer?: AudioBuffer;
  private source?: AudioBufferSourceNode;

  constructor(private track: RecordedTrack, private localUrl?: string) {}

  load(context: AudioContext) {
    const url = this.track === 'personal' ? this.localUrl : catalog[this.track].url;
    if (!url) return Promise.resolve(undefined);
    this.loading ??= fetch(url)
      .then(response => {
        if (!response.ok) throw new Error('Music asset unavailable');
        return response.arrayBuffer();
      })
      .then(bytes => context.decodeAudioData(bytes))
      .then(buffer => { this.buffer = buffer; return buffer; })
      .catch(() => undefined);
    return this.loading;
  }

  ensurePlaying(context: AudioContext, offset: number, rate: number, remaining: number) {
    if (this.source) return;
    void this.load(context);
    this.play(context, offset, rate, remaining);
  }

  play(context: AudioContext, offset: number, rate: number, seconds: number) {
    const buffer = this.buffer;
    if (!buffer) return false;
    const length = Math.min(seconds, (buffer.duration - offset) / rate);
    if (length < .05) return false;
    this.stop();

    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const gain = context.createGain();
    const now = context.currentTime;
    const end = now + length;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(musicGain, now + .025);
    gain.gain.setValueAtTime(musicGain, end - Math.min(.16, length / 2));
    gain.gain.linearRampToValueAtTime(0, end);
    source.connect(gain).connect(context.destination);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      if (this.source === source) this.source = undefined;
    };
    this.source = source;
    source.start(now, offset);
    source.stop(end);
    return true;
  }

  stop() {
    this.source?.stop();
    this.source = undefined;
  }
}
