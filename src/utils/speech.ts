import { AUDIO_MANIFEST } from '../data/audioManifest';
import { numberToSpanish } from '../data/mathCurriculum';

export type SpeechSpeed = 'slow' | 'normal';
export type VoiceEngine = 'natural' | 'device';

export interface SpeechOptions {
  speed?: SpeechSpeed;
  voiceEngine?: VoiceEngine;
  voiceURI?: string;
  muted?: boolean;
}

export interface SpeechResult {
  ok: boolean;
  reason?: 'muted' | 'unsupported' | 'error' | 'no-voices';
}

let audioCtx: AudioContext | null = null;
let sharedAudio: HTMLAudioElement | null = null;
let audioPlayToken = 0;
let activeUtterance: SpeechSynthesisUtterance | null = null;

function getAudioElement(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
  }
  return sharedAudio;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

if (typeof window !== 'undefined') {
  const unlockAudio = () => {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    window.removeEventListener('pointerdown', unlockAudio);
    window.removeEventListener('touchstart', unlockAudio);
  };
  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('touchstart', unlockAudio, { passive: true });
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.14,
  delay = 0,
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playPop(muted?: boolean): void {
  if (muted) return;
  playTone(540, 0.1, 'triangle', 0.2);
  playTone(720, 0.09, 'sine', 0.14, 0.04);
}

export function playCorrect(muted?: boolean): void {
  if (muted) return;
  playTone(523.25, 0.18, 'triangle', 0.28, 0);
  playTone(659.25, 0.18, 'triangle', 0.28, 0.1);
  playTone(783.99, 0.2, 'triangle', 0.3, 0.2);
  playTone(1046.5, 0.42, 'triangle', 0.32, 0.3);
  playTone(1046.5, 0.42, 'sine', 0.16, 0.3);
}

export function playGentleTryAgain(muted?: boolean): void {
  if (muted) return;
  playTone(320, 0.14, 'sine', 0.1, 0);
  playTone(260, 0.18, 'sine', 0.09, 0.1);
}

export function playCelebration(muted?: boolean): void {
  if (muted) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, 0.22, 'triangle', 0.15, idx * 0.09);
  });
}

function normalizeAudioKey(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

function resolveAssetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || './';
  return `${base}${path.replace(/^\/+/, '')}`;
}

function stopSharedAudio(): void {
  audioPlayToken++;
  if (sharedAudio) {
    try {
      sharedAudio.pause();
      sharedAudio.currentTime = 0;
    } catch {
      // ignore
    }
  }
}

function playClipUrl(url: string, opts: SpeechOptions, token: number): Promise<boolean> {
  const audio = getAudioElement();
  if (!audio) return Promise.resolve(false);

  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      audio.onended = null;
      audio.onerror = null;
      clearTimeout(timeout);
      resolve(ok);
    };

    const timeout = setTimeout(() => finish(false), 6000);
    audio.onended = () => finish(true);
    audio.onerror = () => finish(false);

    if (token !== audioPlayToken) {
      finish(true);
      return;
    }

    try {
      audio.src = resolveAssetUrl(url);
      audio.playbackRate = opts.speed === 'slow' ? 0.8 : 1.0;
      audio.volume = 1;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => finish(false));
      }
    } catch {
      finish(false);
    }
  });
}

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance === 'function'
  );
}

export function getSpanishVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  const all = window.speechSynthesis.getVoices();
  const es = all.filter((v) => v.lang.toLowerCase().startsWith('es'));
  return es.sort((a, b) => {
    const aLocal = a.localService ? 0 : 1;
    const bLocal = b.localService ? 0 : 1;
    if (aLocal !== bLocal) return aLocal - bLocal;
    const aES = a.lang.toLowerCase().startsWith('es-es') ? 0 : 1;
    const bES = b.lang.toLowerCase().startsWith('es-es') ? 0 : 1;
    if (aES !== bES) return aES - bES;
    return a.name.localeCompare(b.name);
  });
}

async function waitForVoices(timeoutMs = 350): Promise<SpeechSynthesisVoice[]> {
  if (!isSpeechSupported()) return [];
  const initial = window.speechSynthesis.getVoices();
  if (initial.length > 0) return initial;

  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', finish);
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', finish);
    setTimeout(finish, timeoutMs);
  });
}

function pickVoice(voiceURI?: string): SpeechSynthesisVoice | null {
  const voices = getSpanishVoices();
  if (voiceURI) {
    const found = voices.find((v) => v.voiceURI === voiceURI);
    if (found) return found;
  }
  return voices[0] ?? null;
}

async function cancelIfBusy(): Promise<void> {
  if (!isSpeechSupported()) return;
  const synth = window.speechSynthesis;
  try {
    synth.resume();
    if (synth.speaking || synth.pending) {
      synth.cancel();
      await new Promise((r) => setTimeout(r, 50));
    }
  } catch {
    // ignore
  }
}

function speakSingleUtterance(text: string, opts: SpeechOptions): Promise<SpeechResult> {
  return new Promise((resolve) => {
    if (!isSpeechSupported()) {
      resolve({ ok: false, reason: 'unsupported' });
      return;
    }
    const synth = window.speechSynthesis;
    let settled = false;
    let started = false;

    const finish = (res: SpeechResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(watchdog);
      if (activeUtterance === utter) activeUtterance = null;
      resolve(res);
    };

    const utter = new SpeechSynthesisUtterance(text);
    activeUtterance = utter;
    utter.lang = 'es-ES';
    const voice = pickVoice(opts.voiceURI);
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang;
    }
    utter.rate = opts.speed === 'slow' ? 0.68 : 0.92;
    utter.pitch = 1.05;
    utter.volume = 1;

    utter.onstart = () => {
      started = true;
    };
    utter.onend = () => {
      finish({ ok: true });
    };
    utter.onerror = (ev) => {
      if (ev.error === 'interrupted' || ev.error === 'canceled') {
        finish({ ok: true });
        return;
      }
      finish({ ok: false, reason: 'error' });
    };

    const watchdog = setTimeout(() => {
      if (!started && !synth.speaking) {
        const hasEsVoices = getSpanishVoices().length > 0;
        const hasAnyVoices = synth.getVoices().length > 0;
        finish({
          ok: false,
          reason: !hasAnyVoices || !hasEsVoices ? 'no-voices' : 'error',
        });
      }
    }, 1200);

    try {
      synth.resume();
      synth.speak(utter);
    } catch {
      finish({ ok: false, reason: 'error' });
    }
  });
}

async function speakTextWithDevice(text: string, opts: SpeechOptions): Promise<SpeechResult> {
  if (!isSpeechSupported()) return { ok: false, reason: 'unsupported' };
  if (window.speechSynthesis.getVoices().length === 0) {
    await waitForVoices(250);
  }
  await cancelIfBusy();
  return speakSingleUtterance(text, opts);
}

export async function speakText(text: string, opts: SpeechOptions = {}): Promise<SpeechResult> {
  if (opts.muted) return { ok: false, reason: 'muted' };

  stopSharedAudio();
  const useNatural = (opts.voiceEngine ?? 'natural') === 'natural';
  const key = normalizeAudioKey(text);
  const clipUrl = useNatural ? AUDIO_MANIFEST[key] : undefined;

  if (clipUrl) {
    if (isSpeechSupported() && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    const token = audioPlayToken;
    const played = await playClipUrl(clipUrl, opts, token);
    if (played) return { ok: true };
    if (token !== audioPlayToken) return { ok: true };
  }

  return speakTextWithDevice(text, opts);
}

export async function speakSequence(
  items: string[],
  pauseMs = 240,
  opts: SpeechOptions = {},
): Promise<SpeechResult> {
  if (opts.muted) return { ok: false, reason: 'muted' };

  stopSharedAudio();
  const token = audioPlayToken;
  const useNatural = (opts.voiceEngine ?? 'natural') === 'natural';

  let lastResult: SpeechResult = { ok: true };
  for (let i = 0; i < items.length; i++) {
    if (token !== audioPlayToken) return { ok: true };
    const text = items[i];
    const clipUrl = useNatural ? AUDIO_MANIFEST[normalizeAudioKey(text)] : undefined;

    if (clipUrl) {
      const ok = await playClipUrl(clipUrl, opts, token);
      if (!ok && token === audioPlayToken) {
        lastResult = await speakTextWithDevice(text, opts);
      } else {
        lastResult = { ok: true };
      }
    } else {
      lastResult = await speakTextWithDevice(text, opts);
    }

    if (!lastResult.ok) return lastResult;
    if (i < items.length - 1 && token === audioPlayToken) {
      await new Promise((r) => setTimeout(r, pauseMs));
    }
  }
  return lastResult;
}

export function speakNumber(n: number, opts: SpeechOptions = {}): Promise<SpeechResult> {
  return speakText(numberToSpanish(n), opts);
}
