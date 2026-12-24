import { MaxNumber } from '../data/mathCurriculum';
import { SpeechSpeed, VoiceEngine } from './speech';

export interface AppSettings {
  maxNumber: MaxNumber;
  showVisualHints: boolean;
  speechSpeed: SpeechSpeed;
  voiceEngine: VoiceEngine;
  voiceURI: string;
  muted: boolean;
}

export interface ProgressState {
  stars: number;
  masteredNumbers: number[];
  unlockedMilestones: string[];
  settings: AppSettings;
}

const STORAGE_KEY = 'peque-numeros-v1';

export const DEFAULT_STATE: ProgressState = {
  stars: 0,
  masteredNumbers: [],
  unlockedMilestones: [],
  settings: {
    maxNumber: 20,
    showVisualHints: true,
    speechSpeed: 'normal',
    voiceEngine: 'natural',
    voiceURI: '',
    muted: false,
  },
};

function isValidMaxNumber(v: unknown): v is MaxNumber {
  return v === 10 || v === 20 || v === 30 || v === 100;
}

export function loadState(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      stars: typeof parsed.stars === 'number' ? parsed.stars : 0,
      masteredNumbers: Array.isArray(parsed.masteredNumbers)
        ? parsed.masteredNumbers.filter((n): n is number => typeof n === 'number')
        : [],
      unlockedMilestones: Array.isArray(parsed.unlockedMilestones)
        ? parsed.unlockedMilestones.filter((m): m is string => typeof m === 'string')
        : [],
      settings: {
        ...DEFAULT_STATE.settings,
        ...(parsed.settings ?? {}),
        maxNumber: isValidMaxNumber(parsed.settings?.maxNumber)
          ? parsed.settings.maxNumber
          : DEFAULT_STATE.settings.maxNumber,
        showVisualHints:
          typeof parsed.settings?.showVisualHints === 'boolean'
            ? parsed.settings.showVisualHints
            : DEFAULT_STATE.settings.showVisualHints,
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: ProgressState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
