import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Volume2, X } from 'lucide-react';
import { RANGE_PRESETS } from '../data/mathCurriculum';
import { getSpanishVoices, speakText } from '../utils/speech';
import { AppSettings } from '../utils/storage';

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (next: Partial<AppSettings>) => void;
  onResetProgress: () => void;
  masteredCount: number;
  stars: number;
}

export const SettingsDialog: React.FC<SettingsDialogProps> = ({
  open,
  onClose,
  settings,
  onUpdateSettings,
  onResetProgress,
  masteredCount,
  stars,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);
  const [voiceTestStatus, setVoiceTestStatus] = useState<string | null>(null);

  useEffect(() => {
    const refreshVoices = () => setVoices(getSpanishVoices());
    refreshVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
      return () => window.speechSynthesis.removeEventListener?.('voiceschanged', refreshVoices);
    }
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      setConfirmReset(false);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    let cleanupFallback = () => {};
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) dialog.close();
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      cleanupFallback();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      id="settings-dialog"
      aria-labelledby="settings-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="dialog-header">
        <h1 id="settings-title" style={{ fontSize: 'var(--text-xl)' }}>
          Ajustes para adultos
        </h1>
        <form method="dialog">
          <button
            type="submit"
            className="pill-btn icon-only"
            aria-label="Cerrar ajustes"
            autoFocus
          >
            <X size={20} aria-hidden="true" />
          </button>
        </form>
      </div>

      <section className="settings-section">
        <span className="settings-label">Rango de números</span>
        <div className="btn-row" style={{ justifyContent: 'flex-start' }}>
          {RANGE_PRESETS.map((preset) => {
            const active = settings.maxNumber === preset.max;
            return (
              <button
                key={preset.id}
                type="button"
                className={`pill-btn ${active ? 'active' : ''}`}
                aria-pressed={active}
                onClick={() => onUpdateSettings({ maxNumber: preset.max })}
              >
                {preset.label}
                {preset.hint ? ` (${preset.hint})` : ''}
              </button>
            );
          })}
        </div>
        <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--ink-muted)', fontWeight: 700 }}>
          Las sumas, restas y cajas de 10 se mantienen siempre hasta 10 para 5 años.
        </p>
      </section>

      <section className="settings-section">
        <span className="settings-label">Ayudas visuales</span>
        <div className="btn-row" style={{ justifyContent: 'flex-start' }}>
          <button
            type="button"
            className={`pill-btn ${settings.showVisualHints ? 'active' : ''}`}
            aria-pressed={settings.showVisualHints}
            onClick={() => onUpdateSettings({ showVisualHints: !settings.showVisualHints })}
          >
            {settings.showVisualHints ? 'Ayudas visuales activas' : 'Ayudas visuales ocultas'}
          </button>
        </div>
      </section>

      <section className="settings-section">
        <span className="settings-label">Voz en español</span>
        <div className="btn-row" style={{ justifyContent: 'flex-start' }}>
          <button
            type="button"
            className={`pill-btn ${settings.voiceEngine !== 'device' ? 'active' : ''}`}
            aria-pressed={settings.voiceEngine !== 'device'}
            onClick={() => onUpdateSettings({ voiceEngine: 'natural' })}
          >
            Voz natural (HD)
          </button>
          <button
            type="button"
            className={`pill-btn ${settings.voiceEngine === 'device' ? 'active' : ''}`}
            aria-pressed={settings.voiceEngine === 'device'}
            onClick={() => onUpdateSettings({ voiceEngine: 'device' })}
          >
            Voz del dispositivo
          </button>
        </div>
        <div className="btn-row" style={{ justifyContent: 'flex-start' }}>
          <button
            type="button"
            className={`pill-btn ${settings.speechSpeed === 'slow' ? 'active' : ''}`}
            aria-pressed={settings.speechSpeed === 'slow'}
            onClick={() => onUpdateSettings({ speechSpeed: 'slow' })}
          >
            Despacio
          </button>
          <button
            type="button"
            className={`pill-btn ${settings.speechSpeed === 'normal' ? 'active' : ''}`}
            aria-pressed={settings.speechSpeed === 'normal'}
            onClick={() => onUpdateSettings({ speechSpeed: 'normal' })}
          >
            Normal
          </button>
          <button
            type="button"
            className="pill-btn primary"
            onClick={async () => {
              setVoiceTestStatus('Probando voz…');
              const res = await speakText('Hola, vamos a jugar con los números: uno, dos, tres', {
                speed: settings.speechSpeed,
                voiceEngine: settings.voiceEngine,
                voiceURI: settings.voiceURI,
                muted: settings.muted,
              });
              if (res.ok) {
                setVoiceTestStatus('Voz funcionando correctamente.');
              } else if (res.reason === 'muted') {
                setVoiceTestStatus('El sonido está silenciado.');
              } else if (res.reason === 'no-voices' || res.reason === 'unsupported') {
                setVoiceTestStatus('Este navegador no tiene voz en español. Prueba en Chrome, Edge o Safari.');
              } else {
                setVoiceTestStatus('No se pudo reproducir el audio. Revisa el volumen del dispositivo.');
              }
            }}
          >
            <Volume2 size={16} aria-hidden="true" />
            <span>Probar voz</span>
          </button>
        </div>
        {voiceTestStatus && (
          <p style={{ margin: 0, fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--ink-muted)' }} role="status">
            {voiceTestStatus}
          </p>
        )}
        {settings.voiceEngine === 'device' && voices.length > 0 && (
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <span style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--ink-muted)' }}>
              Voz del dispositivo
            </span>
            <select
              className="settings-select"
              value={settings.voiceURI}
              onChange={(e) => onUpdateSettings({ voiceURI: e.target.value })}
            >
              <option value="">Automática (Español)</option>
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </label>
        )}
      </section>

      <section className="settings-section">
        <span className="settings-label">Progreso</span>
        <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--ink-muted)', fontWeight: 700 }}>
          Estrellas: {stars} — Números conseguidos (0–20): {masteredCount} / 21
        </p>
        <div className="btn-row" style={{ justifyContent: 'flex-start' }}>
          {!confirmReset ? (
            <button
              type="button"
              className="pill-btn"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={16} aria-hidden="true" />
              <span>Reiniciar progreso</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                className="pill-btn"
                style={{ background: '#ffe4e4', borderColor: '#e45858', color: '#8a1c1c' }}
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
              >
                Sí, borrar todo
              </button>
              <button
                type="button"
                className="pill-btn"
                onClick={() => setConfirmReset(false)}
              >
                Cancelar
              </button>
            </>
          )}
        </div>
      </section>

      <form method="dialog" style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="submit" className="big-btn blue">
          Listo
        </button>
      </form>
    </dialog>
  );
};
