import React from 'react';
import {
  Award,
  Blocks,
  Grid2x2Plus,
  Hash,
  PencilLine,
  PlusCircle,
  Scale,
  Sparkles,
  TrainFront,
  Users,
} from 'lucide-react';
import { MaxNumber } from '../data/mathCurriculum';
import { KidBoy, KidGirl } from './MathVisuals';

export type AppMode =
  | 'home'
  | 'learn'
  | 'count'
  | 'compare'
  | 'train'
  | 'ops'
  | 'ten'
  | 'tensUnits'
  | 'together'
  | 'stickers';

interface HomeScreenProps {
  onSelectMode: (mode: AppMode) => void;
  onOpenSettings: () => void;
  maxNumber: MaxNumber;
  masteredNumbers: number[];
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onSelectMode,
  onOpenSettings,
  maxNumber,
  masteredNumbers,
}) => {
  const mastered0to20 = masteredNumbers.filter((n) => n >= 0 && n <= 20);
  const preview = mastered0to20.slice(-3);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', width: '100%' }}>
      {/* Poster-inspired Hero */}
      <section className="poster-hero" aria-label="Bienvenida">
        <div className="hero-characters">
          <KidBoy className="hero-kid" />
          <div className="hero-cloud-card">
            <span className="hero-sparkle hero-sparkle-l" aria-hidden="true">✦</span>
            <span className="hero-sparkle hero-sparkle-r" aria-hidden="true">✦</span>
            <h1 className="hero-title">PequeNúmeros</h1>
            <p
              style={{
                margin: '0.2rem 0 0',
                fontFamily: 'var(--font-display)',
                fontWeight: 600,
                fontSize: 'var(--text-base)',
                color: 'var(--ink-muted)',
              }}
            >
              Aprendemos a contar y calcular
            </p>
            <button
              type="button"
              className="hero-subtitle-pill"
              onClick={onOpenSettings}
              aria-label="Cambiar rango de números"
              style={{ cursor: 'pointer' }}
            >
              <Sparkles size={15} color="#7A48C7" aria-hidden="true" style={{ flexShrink: 0 }} />
              <span>Números del 0 al {maxNumber}</span>
              <span style={{ fontSize: '0.82em', opacity: 0.78, whiteSpace: 'nowrap' }}>
                {'·\u00A0Cambiar'}
              </span>
            </button>
          </div>
          <KidGirl className="hero-kid" />
        </div>
      </section>

      {/* 8 Main Interactive Modes */}
      <section className="mode-grid-wrap" aria-label="Modos de juego">
        <div className="mode-grid">
          <button
            type="button"
            className="mode-card"
            style={
              {
                '--card-border': '#70C6FF',
                '--card-bg': '#D6F0FF',
                '--card-shadow': 'rgba(43, 139, 230, 0.25)',
              } as React.CSSProperties
            }
            onClick={() => onSelectMode('learn')}
          >
            <div className="mode-card-icon">
              <PencilLine size={38} color="#2B8BE6" aria-hidden="true" />
            </div>
            <div className="mode-card-copy">
              <span className="mode-card-title">Conoce y traza</span>
              <span className="mode-card-desc">Póster sonoro, dictado y trazar del 0 al 9</span>
              <span className="mode-card-tag">Solo + pizarra</span>
            </div>
          </button>

          <button
            type="button"
            className="mode-card"
            style={
              {
                '--card-border': '#FFA1C6',
                '--card-bg': '#FFE0EC',
                '--card-shadow': 'rgba(226, 88, 145, 0.24)',
              } as React.CSSProperties
            }
            onClick={() => onSelectMode('count')}
          >
            <div className="mode-card-icon">
              <Hash size={38} color="#C93B78" aria-hidden="true" />
            </div>
            <div className="mode-card-copy">
              <span className="mode-card-title">A contar</span>
              <span className="mode-card-desc">Elige cuántos hay o reconócelo de un vistazo</span>
              <span className="mode-card-tag">Objetos, dados y dedos</span>
            </div>
          </button>

          <button
            type="button"
            className="mode-card"
            style={
              {
                '--card-border': '#C6A0F7',
                '--card-bg': '#EFE4FF',
                '--card-shadow': 'rgba(122, 72, 199, 0.24)',
              } as React.CSSProperties
            }
            onClick={() => onSelectMode('compare')}
          >
            <div className="mode-card-icon">
              <Scale size={38} color="#6934B5" aria-hidden="true" />
            </div>
            <div className="mode-card-copy">
              <span className="mode-card-title">Más, menos o igual</span>
              <span className="mode-card-desc">Compara dos grupos de objetos o números</span>
              <span className="mode-card-tag">Juega solo</span>
            </div>
          </button>

          <button
            type="button"
            className="mode-card"
            style={
              {
                '--card-border': '#FFCF5C',
                '--card-bg': '#FFF2C2',
                '--card-shadow': 'rgba(217, 130, 0, 0.24)',
              } as React.CSSProperties
            }
            onClick={() => onSelectMode('train')}
          >
            <div className="mode-card-icon">
              <TrainFront size={38} color="#C46B00" aria-hidden="true" />
            </div>
            <div className="mode-card-copy">
              <span className="mode-card-title">Tren de números</span>
              <span className="mode-card-desc">Ordena, antes y después y el vagón que falta</span>
              <span className="mode-card-tag">Juega solo</span>
            </div>
          </button>

          <button
            type="button"
            className="mode-card"
            style={
              {
                '--card-border': '#55D4C2',
                '--card-bg': '#D5FAF3',
                '--card-shadow': 'rgba(21, 143, 126, 0.24)',
              } as React.CSSProperties
            }
            onClick={() => onSelectMode('ops')}
          >
            <div className="mode-card-icon">
              <PlusCircle size={38} color="#158F7E" aria-hidden="true" />
            </div>
            <div className="mode-card-copy">
              <span className="mode-card-title">Juntar y quitar</span>
              <span className="mode-card-desc">Sumas y restas hasta 10 con objetos y dedos</span>
              <span className="mode-card-tag">Sumar y restar</span>
            </div>
          </button>

          <button
            type="button"
            className="mode-card"
            style={
              {
                '--card-border': '#FF9F7A',
                '--card-bg': '#FFE6DC',
                '--card-shadow': 'rgba(217, 90, 43, 0.24)',
              } as React.CSSProperties
            }
            onClick={() => onSelectMode('ten')}
          >
            <div className="mode-card-icon">
              <Grid2x2Plus size={38} color="#D95A2B" aria-hidden="true" />
            </div>
            <div className="mode-card-copy">
              <span className="mode-card-title">Completa el 10</span>
              <span className="mode-card-desc">Descubre cuántos faltan para llenar la caja de 10</span>
              <span className="mode-card-tag">La decena</span>
            </div>
          </button>

          <button
            type="button"
            className="mode-card"
            style={
              {
                '--card-border': '#8CB6FF',
                '--card-bg': '#E2EEFF',
                '--card-shadow': 'rgba(54, 104, 204, 0.24)',
              } as React.CSSProperties
            }
            onClick={() => onSelectMode('tensUnits')}
          >
            <div className="mode-card-icon">
              <Blocks size={38} color="#3668CC" aria-hidden="true" />
            </div>
            <div className="mode-card-copy">
              <span className="mode-card-title">Diez y algo más</span>
              <span className="mode-card-desc">Ve el 14 como diez y cuatro más</span>
              <span className="mode-card-tag">Decenas y unidades</span>
            </div>
          </button>

          <button
            type="button"
            className="mode-card mode-card-wide"
            style={
              {
                '--card-border': '#8DE08B',
                '--card-bg': '#DCF8D6',
                '--card-shadow': 'rgba(45, 164, 78, 0.24)',
              } as React.CSSProperties
            }
            onClick={() => onSelectMode('together')}
          >
            <div className="mode-card-icon">
              <Users size={38} color="#1E873F" aria-hidden="true" />
            </div>
            <div className="mode-card-copy">
              <span className="mode-card-title">Jugar juntos</span>
              <span className="mode-card-desc">
                Di el número en voz alta, retos orales y pizarra libre con validación del adulto
              </span>
              <span className="mode-card-tag">Con papá o mamá</span>
            </div>
          </button>
        </div>
      </section>

      {/* Sticker Album shortcut */}
      <button
        type="button"
        className="stage-card amber"
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          padding: '0.85rem 1.1rem',
          textAlign: 'left',
        }}
        onClick={() => onSelectMode('stickers')}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 16,
              background: '#FFF2C2',
              border: '3px solid #FFCF5C',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Award size={26} color="#C46B00" aria-hidden="true" />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'var(--text-lg)' }}>
              Álbum de pegatinas
            </div>
            <div style={{ fontSize: 'var(--text-sm)', fontWeight: 700, color: 'var(--ink-muted)' }}>
              {mastered0to20.length} de 21 números conseguidos
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
          {preview.length > 0 ? (
            preview.map((num) => (
              <span
                key={num}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: '#FFFDF0',
                  border: '2px solid #FFD43B',
                  display: 'grid',
                  placeItems: 'center',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: '1.15rem',
                  color: 'var(--ink)',
                }}
              >
                {num}
              </span>
            ))
          ) : (
            <span className="pill-btn active">Ver álbum</span>
          )}
        </div>
      </button>
    </div>
  );
};
