import type { Bounce } from '../animation/dribble.ts';
import type { Level } from '../content/levels.ts';
import { Recording, recordingRate } from './recording.ts';
import type { RecordedTrack } from './recording.ts';

export type Track = RecordedTrack | 'trail';
type Settings = { music: boolean; effects: boolean; track: Track };
type SoundEvent = { beat: number; kind: 'music' | 'bounce' | 'ready' | 'gate' | 'land' | 'release' | 'shot' };

export class Sound {
  private context?: AudioContext;
  private noise?: AudioBuffer;
  private scheduled = new Set<AudioScheduledSourceNode>();
  private anchor?: number;
  private cursor = 0;
  private events: SoundEvent[] = [];
  private beatSeconds = 0;
  private lessonDuration = 0;
  private generation = 0;
  private recordings = { cipher: new Recording('cipher'), shiny: new Recording('shiny'),
    personal: new Recording('personal'), sequel: new Recording('sequel'), realizer: new Recording('realizer') };

  private fileUrl?: string;
  async chooseFile(file: File) {
    if (!await this.unlock()) return false;
    const url = URL.createObjectURL(file);
    const recording = new Recording('personal', url);
    if (!await recording.load(this.context!)) { URL.revokeObjectURL(url); return false; }
    this.recordings.personal.stop();
    if (this.fileUrl) URL.revokeObjectURL(this.fileUrl);
    this.fileUrl = url;
    this.recordings.personal = recording;
    return true;
  }

  private stopRecordings() {
    for (const recording of Object.values(this.recordings)) recording.stop();
  }

  setLesson(level: Level, bounces: Bounce[], landings: number[], shots: number[], releases: number[], passImpacts: number[]) {
    this.stop();
    this.beatSeconds = level.beatSeconds;
    this.lessonDuration = level.duration;
    this.events = [
      ...Array.from({ length: level.totalBeats * 2 }, (_, pulse): SoundEvent => ({ beat: pulse / 2, kind: 'music' })),
      ...bounces.map(({ contactBeat }): SoundEvent => ({ beat: contactBeat, kind: 'bounce' })),
      ...passImpacts.map((beat): SoundEvent => ({ beat, kind: 'bounce' })),
      ...landings.map((beat): SoundEvent => ({ beat, kind: 'land' })),
      ...releases.map((beat): SoundEvent => ({ beat, kind: 'release' })),
      ...shots.map((beat): SoundEvent => ({ beat, kind: 'shot' })),
      ...[0, 1, 2, 3].map((beat): SoundEvent => ({ beat, kind: 'ready' })),
      { beat: level.segments.at(-1)!.start, kind: 'gate' as const },
    ].sort((a, b) => a.beat - b.beat);
  }

  async unlock() {
    try {
      this.context ??= new AudioContext();
      if (!this.noise) {
        this.noise = this.context.createBuffer(1, Math.ceil(this.context.sampleRate * .22), this.context.sampleRate);
        const data = this.noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      await this.context.resume();
      return this.context.state === 'running';
    } catch {
      // Visual cues also run when Web Audio is unavailable or denied.
      return false;
    }
  }

  async preview(track: Track) {
    this.stop();
    const generation = this.generation;
    if (!await this.unlock() || generation !== this.generation) return 0;
    const context = this.context!;
    if (track !== 'trail') {
      const recording = this.recordings[track];
      const buffer = await recording.load(context);
      if (!buffer || generation !== this.generation) return 0;
      return recording.play(context, 0, recordingRate(this.beatSeconds, track), 8) ? 8000 : 0;
    }
    const at = context.currentTime + .03;
    const pulses = 16;
    for (let i = 0; i < pulses; i++) {
      this.playTrail(at + i * this.beatSeconds / 2, 8 + i / 2);
    }
    return (pulses * this.beatSeconds / 2 + .2) * 1000;
  }

  reward() {
    if (this.context?.state !== 'running') return;
    const now = this.context.currentTime;
    [659.25, 880, 987.77, 1318.51].forEach((note, i) => this.tone(now + i * .09, .30, note, note, .085, 'triangle'));
  }

  start(current: number) {
    this.stop();
    this.cursor = this.events.findIndex(event => event.beat * this.beatSeconds >= current - .001);
    if (this.cursor < 0) this.cursor = this.events.length;
  }

  stop() {
    this.generation++;
    this.anchor = undefined;
    this.stopRecordings();
    for (const source of this.scheduled) source.stop();
    this.scheduled.clear();
  }

  update(current: number, settings: Settings) {
    const context = this.context;
    if (!context || context.state !== 'running') return;
    const now = context.currentTime;
    if (this.anchor === undefined || Math.abs(now - (this.anchor + current)) > .15) {
      this.anchor = now - current;
      this.stopRecordings();
    }
    if (settings.music && settings.track !== 'trail') {
      const rate = recordingRate(this.beatSeconds, settings.track);
      this.recordings[settings.track].ensurePlaying(context, current * rate, rate, this.lessonDuration - current);
    }
    while (this.cursor < this.events.length) {
      const event = this.events[this.cursor];
      const time = this.anchor + event.beat * this.beatSeconds;
      if (time > now + .14) break;
      this.cursor++;
      if (time < now - .09) continue;
      const at = Math.max(now, time);
      switch (event.kind) {
        case 'music': if (settings.music && settings.track === 'trail') this.playTrail(at, event.beat); break;
        case 'bounce':
          if (settings.effects) {
            this.tone(at, .15, 222, 76, .14, 'sine');
            this.tone(at + .018, .15, 784, 880, .035, 'sine');
          }
          break;
        case 'ready':
          if (settings.effects) this.tone(at, .20, 523.25 + 42 * event.beat, 523.25 + 42 * event.beat, .060, 'sine');
          break;
        case 'land':
          if (settings.effects) this.tone(at, .13, 146, 62, .16, 'sine');
          break;
        case 'release':
          if (settings.effects) this.tone(at, .13, 660, 880, .060, 'triangle');
          break;
        case 'shot':
          if (settings.effects) {
            this.percussion(at, .17, .09, 3500);
            this.tone(at + .04, .17, 659, 784, .027, 'sine');
          }
          break;
        case 'gate':
          if (settings.effects) [523.25, 659.25, 783.99, 1046.50].forEach((note, i) => this.tone(at + i * .110, .40, note, note, .07, 'triangle'));
          break;
      }
    }
  }

  private playTrail(at: number, beat: number) {
    if (beat % 1 === 0) {
      this.playBeat(at, beat);
    } else {
      this.percussion(at, .049, .014, 5700);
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
