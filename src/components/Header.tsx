import React, { useEffect, useState } from 'react';
import { ArrowLeft, Maximize, Minimize, Settings, Star, Volume2, VolumeX } from 'lucide-react';
import { AppSettings } from '../utils/storage';

type FullscreenDocument = Document & {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

type FullscreenElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

function getFullscreenActive(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as FullscreenDocument;
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

function isFullscreenSupported(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as FullscreenDocument;
  const root = doc.documentElement as FullscreenElement;
  return (
    Boolean(doc.fullscreenEnabled || doc.webkitFullscreenEnabled) &&
    (typeof root.requestFullscreen === 'function' ||
      typeof root.webkitRequestFullscreen === 'function')
  );
}

interface HeaderProps {
  title?: string;
  showBack: boolean;
  onBack: () => void;
  stars: number;
  settings: AppSettings;
  onToggleMute: () => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  showBack,
  onBack,
  stars,
  settings,
  onToggleMute,
  onOpenSettings,
}) => {
  const [canFullscreen] = useState<boolean>(() => isFullscreenSupported());
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => getFullscreenActive());

  useEffect(() => {
    const sync = () => setIsFullscreen(getFullscreenActive());
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
    };
  }, []);

  const handleToggleFullscreen = async () => {
    const doc = document as FullscreenDocument;
    const root = doc.documentElement as FullscreenElement;
    try {
      if (getFullscreenActive()) {
        if (typeof doc.exitFullscreen === 'function') {
          await doc.exitFullscreen();
        } else if (typeof doc.webkitExitFullscreen === 'function') {
          await doc.webkitExitFullscreen();
        }
      } else if (typeof root.requestFullscreen === 'function') {
        try {
          await root.requestFullscreen({ navigationUI: 'hide' });
        } catch {
          await root.requestFullscreen();
        }
      } else if (typeof root.webkitRequestFullscreen === 'function') {
        await root.webkitRequestFullscreen();
      }
    } catch {
      /* ignore */
    }
  };

  return (
    <header className="top-bar" aria-label="Barra superior">
      <div className="top-bar-group">
        {showBack ? (
          <button
            type="button"
            className="pill-btn primary top-bar-back"
            onClick={onBack}
            aria-label="Volver al inicio"
          >
            <ArrowLeft size={19} aria-hidden="true" />
            <span className="back-btn-label">Inicio</span>
          </button>
        ) : (
          <button
            type="button"
            className="pill-btn"
            onClick={onOpenSettings}
            aria-label="Cambiar rango de números"
            title="Pulsa para cambiar el rango de números"
          >
            <span>
              Números<span className="letters-btn-detail">: 0–{settings.maxNumber}</span> ✎
            </span>
          </button>
        )}
        {title && <h1 className="top-bar-title">{title}</h1>}
      </div>

      <div className="top-bar-group">
        <span className="star-badge" aria-label={`${stars} ${stars === 1 ? 'estrella' : 'estrellas'}`}>
          <Star size={19} fill="#FFB800" color="#D48800" aria-hidden="true" />
          <span>{stars}</span>
        </span>
        <button
          type="button"
          className="pill-btn icon-only"
          onClick={onToggleMute}
          aria-pressed={settings.muted}
          aria-label={settings.muted ? 'Activar sonido' : 'Silenciar sonido'}
          title={settings.muted ? 'Activar sonido' : 'Silenciar'}
        >
          {settings.muted ? (
            <VolumeX size={20} aria-hidden="true" />
          ) : (
            <Volume2 size={20} aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          className="pill-btn icon-only"
          onClick={onOpenSettings}
          aria-label="Ajustes para adultos"
          title="Ajustes para papá y mamá"
        >
          <Settings size={20} aria-hidden="true" />
        </button>
        {canFullscreen && (
          <button
            type="button"
            className={`pill-btn icon-only ${isFullscreen ? 'active' : ''}`}
            onClick={handleToggleFullscreen}
            aria-pressed={isFullscreen}
            aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
            title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
          >
            {isFullscreen ? (
              <Minimize size={20} aria-hidden="true" />
            ) : (
              <Maximize size={20} aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    </header>
  );
};
