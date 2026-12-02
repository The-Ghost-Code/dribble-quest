import { bounces } from '../animation/dribble.ts';
import { BEAT_SECONDS, TOTAL_BEATS } from '../content/rookie-forest.ts';

type Settings = { music: boolean; effects: boolean };
type SoundEvent = { beat: number; kind: 'music' | 'hat' | 'bounce' | 'ready' | 'gate' };

const events: SoundEvent[] = [
  ...Array.from({ length: TOTAL_BEATS }, (_, beat): SoundEvent[] => [
    { beat, kind: 'music' }, { beat: beat + .5, kind: 'hat' },
  ]).flat(),
  ...bounces.map(({ contactBeat }): SoundEvent => ({ beat: contactBeat, kind: 'bounce' })),
  ...[0, 1, 2, 3].map((beat): SoundEvent => ({ beat, kind: 'ready' })),
  { beat: TOTAL_BEATS - 4, kind: 'gate' as const },
].sort((a, b) => a.beat - b.beat);

export class Sound {
  private context?: AudioContext;
  private noise?: AudioBuffer;
  private scheduled = new Set<AudioScheduledSourceNode>();
  private anchor?: number;
  private cursor = 0;

  unlock() {
    try {
      this.context ??= new AudioContext();
      if (!this.noise) {
        this.noise = this.context.createBuffer(1, Math.ceil(this.context.sampleRate * .22), this.context.sampleRate);
        const data = this.noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      void this.context.resume().catch(() => {});
    } catch {
      // Visual cues also run when Web Audio is unavailable or denied.
    }
  }

  start(current: number) {
    this.stop();
    this.cursor = events.findIndex(event => event.beat * BEAT_SECONDS >= current - .001);
    if (this.cursor < 0) this.cursor = events.length;
  }

  stop() {
    this.anchor = undefined;
    for (const source of this.scheduled) source.stop();
    this.scheduled.clear();
  }

  update(current: number, settings: Settings) {
    const context = this.context;
    if (!context || context.state !== 'running') return;
    const now = context.currentTime;
    if (this.anchor === undefined || Math.abs(now - (this.anchor + current)) > .15) {
      this.anchor = now - current;
    }
    while (this.cursor < events.length) {
      const event = events[this.cursor];
      const time = this.anchor + event.beat * BEAT_SECONDS;
      if (time > now + .14) break;
      this.cursor++;
      if (time < now - .09) continue;
      const at = Math.max(now, time);
      switch (event.kind) {
        case 'music': if (settings.music) this.playBeat(at, event.beat); break;
        case 'hat': if (settings.music) this.percussion(at, .049, .014, 5700); break;
        case 'bounce':
          if (settings.effects) {
            this.tone(at, .15, 222, 76, .14, 'sine');
            this.tone(at + .018, .15, 784, 880, .035, 'sine');
          }
          break;
        case 'ready':
          if (settings.effects) this.tone(at, .20, 523.25 + 42 * event.beat, 523.25 + 42 * event.beat, .060, 'sine');
          break;
        case 'gate':
          if (settings.effects) [523.25, 659.25, 783.99, 1046.50].forEach((note, i) => this.tone(at + i * .110, .40, note, note, .07, 'triangle'));
          break;
      }
    }
  }

  private playBeat(at: number, beat: number) {
    const chord = [
      [130.81, 329.63, 392, 493.88],
      [110.00, 261.63, 329.63, 392],
      [87.31, 261.63, 349.23, 440],
      [98.00, 293.66, 392, 493.88],
    ][Math.floor(beat / 4) % 4];
    const pulse = beat % 4;
    if (pulse === 0 || pulse === 2) this.tone(at, .21, 142, 48, .22, 'sine');
    if (pulse === 1 || pulse === 3) this.percussion(at, .13, .056, 1450);
    this.tone(at, pulse === 0 ? .46 : .27, chord[0] * (pulse === 3 ? 1 : .5), chord[0] * (pulse === 3 ? 1 : .5), .085, 'triangle');
    if (pulse === 0 || pulse === 3) {
      chord.slice(1).forEach((note, i) => this.tone(at + i * .021, .55 - i * .038, note, note, .032, 'triangle'));
    }
    if (pulse === 2) this.tone(at + .12, .22, chord[2] * 2, chord[2] * 2, .023, 'sine');
  }

  private play(source: AudioScheduledSourceNode, at: number, length: number, volume: number, filter?: BiquadFilterNode) {
    const context = this.context!;
    const gain = context.createGain();
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + .008);
    gain.gain.exponentialRampToValueAtTime(.0001, at + length);
    if (filter) source.connect(filter).connect(gain);
    else source.connect(gain);
    gain.connect(context.destination);
    this.scheduled.add(source);
    source.onended = () => {
      source.disconnect();
      filter?.disconnect();
      gain.disconnect();
      this.scheduled.delete(source);
    };
    source.start(at);
    source.stop(at + length);
  }

  private tone(at: number, length: number, pitch: number, end: number, volume: number, type: OscillatorType) {
    const oscillator = this.context!.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(pitch, at);
    oscillator.frequency.exponentialRampToValueAtTime(end, at + length);
    this.play(oscillator, at, length, volume);
  }

  private percussion(at: number, length: number, volume: number, frequency: number) {
    if (!this.noise) return;
    const context = this.context!;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    source.buffer = this.noise;
    filter.type = 'highpass';
    filter.frequency.value = frequency;
    this.play(source, at, length, volume, filter);
  }
}

export function localVoice() {
  if (!('speechSynthesis' in window)) return undefined;
  return window.speechSynthesis.getVoices().find(voice => voice.localService && /^en(-|$)/i.test(voice.lang));
}

export function speak(text: string, voice: SpeechSynthesisVoice | undefined) {
  if (!voice) return;
  stopSpeaking();
  const cue = new SpeechSynthesisUtterance(text);
  cue.voice = voice;
  cue.rate = .92;
  window.speechSynthesis.speak(cue);
}

export function stopSpeaking() {
  window.speechSynthesis?.cancel();
}
