import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppMode, HomeScreen } from './components/HomeScreen';
import { Header } from './components/Header';
import { LearnTraceMode } from './components/LearnTraceMode';
import { CountMode } from './components/CountMode';
import { CompareMode } from './components/CompareMode';
import { NumberTrainMode } from './components/NumberTrainMode';
import { AddSubtractMode } from './components/AddSubtractMode';
import { MakeTenMode } from './components/MakeTenMode';
import { TensUnitsMode } from './components/TensUnitsMode';
import { PlayTogetherMode } from './components/PlayTogetherMode';
import { StickerAlbum } from './components/StickerAlbum';
import { SettingsDialog } from './components/SettingsDialog';
import { CelebrationOverlay } from './components/CelebrationOverlay';
import { AppSettings, DEFAULT_STATE, loadState, ProgressState, saveState } from './utils/storage';
import { playCelebration } from './utils/speech';

const MODE_TITLES: Record<AppMode, string | undefined> = {
  home: undefined,
  learn: 'Conoce y traza',
  count: 'A contar',
  compare: 'Más, menos o igual',
  train: 'Tren de números',
  ops: 'Juntar y quitar',
  ten: 'Completa el 10',
  tensUnits: 'Diez y algo más',
  together: 'Jugar juntos',
  stickers: 'Pegatinas',
};

export default function App(): React.ReactElement {
  const [state, setState] = useState<ProgressState>(() => loadState());
  const [mode, setMode] = useState<AppMode>('home');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [celebration, setCelebration] = useState<string | null>(null);
  const celebTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const handleReward = useCallback(
    (opts?: { number?: number; milestone?: string; message?: string }) => {
      setState((prev) => {
        const nextStars = prev.stars + 1;
        const masteredNumbers =
          typeof opts?.number === 'number' && !prev.masteredNumbers.includes(opts.number)
            ? [...prev.masteredNumbers, opts.number].sort((a, b) => a - b)
            : prev.masteredNumbers;
        const unlockedMilestones =
          opts?.milestone && !prev.unlockedMilestones.includes(opts.milestone)
            ? [...prev.unlockedMilestones, opts.milestone]
            : prev.unlockedMilestones;

        if (nextStars % 5 === 0) {
          playCelebration(prev.settings.muted);
        }
        return {
          ...prev,
          stars: nextStars,
          masteredNumbers,
          unlockedMilestones,
        };
      });

      if (opts?.message) {
        if (celebTimerRef.current !== null) {
          window.clearTimeout(celebTimerRef.current);
        }
        setCelebration(opts.message);
        celebTimerRef.current = window.setTimeout(() => {
          setCelebration(null);
          celebTimerRef.current = null;
        }, 1600);
      }
    },
    [],
  );

  const handleResetProgress = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      settings: prev.settings,
    }));
  }, []);

  const mastered0to20Count = state.masteredNumbers.filter((n) => n >= 0 && n <= 20).length;

  return (
    <div className="app-shell">
      <main className="app-main">
        <Header
          title={MODE_TITLES[mode]}
          showBack={mode !== 'home'}
          onBack={() => setMode('home')}
          stars={state.stars}
          settings={state.settings}
          onToggleMute={() => updateSettings({ muted: !state.settings.muted })}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        {mode === 'home' && (
          <HomeScreen
            onSelectMode={setMode}
            onOpenSettings={() => setSettingsOpen(true)}
            maxNumber={state.settings.maxNumber}
            masteredNumbers={state.masteredNumbers}
          />
        )}

        {mode === 'learn' && (
          <LearnTraceMode
            settings={state.settings}
            masteredNumbers={state.masteredNumbers}
            onReward={handleReward}
          />
        )}

        {mode === 'count' && (
          <CountMode settings={state.settings} onReward={handleReward} />
        )}

        {mode === 'compare' && (
          <CompareMode settings={state.settings} onReward={handleReward} />
        )}

        {mode === 'train' && (
          <NumberTrainMode settings={state.settings} onReward={handleReward} />
        )}

        {mode === 'ops' && (
          <AddSubtractMode settings={state.settings} onReward={handleReward} />
        )}

        {mode === 'ten' && (
          <MakeTenMode settings={state.settings} onReward={handleReward} />
        )}

        {mode === 'tensUnits' && (
          <TensUnitsMode settings={state.settings} onReward={handleReward} />
        )}

        {mode === 'together' && (
          <PlayTogetherMode settings={state.settings} onReward={handleReward} />
        )}

        {mode === 'stickers' && (
          <StickerAlbum
            settings={state.settings}
            masteredNumbers={state.masteredNumbers}
            unlockedMilestones={state.unlockedMilestones}
          />
        )}
      </main>

      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={state.settings}
        onUpdateSettings={updateSettings}
        onResetProgress={handleResetProgress}
        masteredCount={mastered0to20Count}
        stars={state.stars}
      />

      <CelebrationOverlay message={celebration} />
    </div>
  );
}
