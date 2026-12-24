import React, { useState } from 'react';
import { CountObject } from '../data/mathCurriculum';

const INK = '#141E30';
const CHEEK = '#FF9EB8';

const KidBoySvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
    <path d="M24 58 C18 32 38 14 64 16 C90 18 100 36 96 60 Z" fill="#8C5835" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    <path d="M26 42 L20 26 L38 30 L48 16 L60 28 L76 18 L82 32 L98 28 L92 48" fill="#8C5835" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    <circle cx="24" cy="64" r="9" fill="#FFCFB3" stroke={INK} strokeWidth="4" />
    <circle cx="96" cy="64" r="9" fill="#FFCFB3" stroke={INK} strokeWidth="4" />
    <ellipse cx="60" cy="63" rx="34" ry="30" fill="#FFD9C0" stroke={INK} strokeWidth="4" />
    <path d="M40 58 Q46 50 52 58" fill="none" stroke={INK} strokeWidth="4.2" strokeLinecap="round" />
    <path d="M68 58 Q74 50 80 58" fill="none" stroke={INK} strokeWidth="4.2" strokeLinecap="round" />
    <ellipse cx="38" cy="69" rx="6" ry="3.8" fill={CHEEK} opacity="0.7" />
    <ellipse cx="82" cy="69" rx="6" ry="3.8" fill={CHEEK} opacity="0.7" />
    <path d="M46 70 Q60 88 74 70 Z" fill="#E85A71" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M51 77 Q60 72 69 77 Q60 84 51 77 Z" fill="#FF8FA3" />
    <path d="M28 96 Q60 86 92 96 L96 116 L24 116 Z" fill="#2A9DF4" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    <rect x="26" y="88" width="22" height="16" rx="8" fill="#FFD9C0" stroke={INK} strokeWidth="3.5" />
    <rect x="72" y="88" width="22" height="16" rx="8" fill="#FFD9C0" stroke={INK} strokeWidth="3.5" />
  </svg>
);

const KidGirlSvg: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
    <ellipse cx="96" cy="46" rx="18" ry="22" fill="#8C5835" stroke={INK} strokeWidth="4" transform="rotate(20 96 46)" />
    <ellipse cx="78" cy="24" rx="11" ry="7" fill="#FFE052" stroke={INK} strokeWidth="3.5" transform="rotate(-22 78 24)" />
    <ellipse cx="94" cy="30" rx="11" ry="7" fill="#FFE052" stroke={INK} strokeWidth="3.5" transform="rotate(25 94 30)" />
    <circle cx="85" cy="28" r="5" fill="#FFC400" stroke={INK} strokeWidth="3" />
    <path d="M20 62 C18 30 38 14 60 16 C82 18 96 34 94 62 Z" fill="#8C5835" stroke={INK} strokeWidth="4" />
    <circle cx="22" cy="64" r="9" fill="#FFCFB3" stroke={INK} strokeWidth="4" />
    <circle cx="94" cy="64" r="9" fill="#FFCFB3" stroke={INK} strokeWidth="4" />
    <ellipse cx="58" cy="64" rx="34" ry="30" fill="#FFD9C0" stroke={INK} strokeWidth="4" />
    <path d="M25 56 Q34 32 54 44 Q64 28 90 50 L88 30 Q60 14 26 32 Z" fill="#8C5835" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M38 59 Q44 51 50 59" fill="none" stroke={INK} strokeWidth="4.2" strokeLinecap="round" />
    <path d="M66 59 Q72 51 78 59" fill="none" stroke={INK} strokeWidth="4.2" strokeLinecap="round" />
    <ellipse cx="36" cy="70" rx="6" ry="3.8" fill={CHEEK} opacity="0.7" />
    <ellipse cx="80" cy="70" rx="6" ry="3.8" fill={CHEEK} opacity="0.7" />
    <path d="M44 71 Q58 88 72 71 Z" fill="#E85A71" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
    <path d="M49 77 Q58 73 67 77 Q58 84 49 77 Z" fill="#FF8FA3" />
    <path d="M26 96 Q58 86 90 96 L94 116 L22 116 Z" fill="#FF7FB6" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    <rect x="24" y="88" width="22" height="16" rx="8" fill="#FFD9C0" stroke={INK} strokeWidth="3.5" />
    <rect x="70" y="88" width="22" height="16" rx="8" fill="#FFD9C0" stroke={INK} strokeWidth="3.5" />
  </svg>
);

export const KidBoy: React.FC<{ className?: string }> = ({ className }) => {
  const [failed, setFailed] = useState(false);
  if (failed) return <KidBoySvg className={className} />;
  const src = `${import.meta.env.BASE_URL || './'}illustrations/kid-boy.webp`;
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className={className}
      width={118}
      height={118}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
};

export const KidGirl: React.FC<{ className?: string }> = ({ className }) => {
  const [failed, setFailed] = useState(false);
  if (failed) return <KidGirlSvg className={className} />;
  const src = `${import.meta.env.BASE_URL || './'}illustrations/kid-girl.webp`;
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className={className}
      width={118}
      height={118}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
};

export const TrainEngineSvg: React.FC = () => {
  const [failed, setFailed] = useState(false);
  if (!failed) {
    const src = `${import.meta.env.BASE_URL || './'}illustrations/train-engine.webp`;
    return (
      <img
        src={src}
        alt=""
        aria-hidden="true"
        width={96}
        height={76}
        decoding="async"
        onError={() => setFailed(true)}
        style={{ width: 96, height: 76, objectFit: 'contain', display: 'block' }}
      />
    );
  }
  return (
    <svg viewBox="0 0 110 90" width="92" height="76" aria-hidden="true">
      <circle cx="24" cy="14" r="8" fill="#E8F6FF" stroke={INK} strokeWidth="2.5" />
      <circle cx="38" cy="10" r="6" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
      <rect x="20" y="24" width="14" height="22" rx="4" fill="#FF6B6B" stroke={INK} strokeWidth="3.5" />
      <rect x="16" y="22" width="22" height="7" rx="3" fill="#FFD43B" stroke={INK} strokeWidth="3" />
      <rect x="14" y="40" width="54" height="32" rx="10" fill="#3AA0FF" stroke={INK} strokeWidth="4" />
      <rect x="58" y="20" width="40" height="52" rx="8" fill="#FF7FB6" stroke={INK} strokeWidth="4" />
      <rect x="53" y="15" width="49" height="9" rx="4.5" fill="#FFE052" stroke={INK} strokeWidth="3.5" />
      <rect x="66" y="28" width="24" height="18" rx="5" fill="#C9F0FF" stroke={INK} strokeWidth="3" />
      <path d="M14 58 L6 72 L18 72 Z" fill="#FFD43B" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <circle cx="28" cy="74" r="11" fill="#1C2C4C" stroke="#FFD43B" strokeWidth="4" />
      <circle cx="58" cy="74" r="11" fill="#1C2C4C" stroke="#FFD43B" strokeWidth="4" />
      <circle cx="84" cy="74" r="11" fill="#1C2C4C" stroke="#FFD43B" strokeWidth="4" />
    </svg>
  );
};

export const CountObjectArt: React.FC<{
  item: CountObject;
  size?: number | string;
  alt?: string;
}> = ({ item, size = '100%', alt = '' }) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={!alt}
        style={{
          fontSize: typeof size === 'number' ? Math.round(size * 0.72) : '2rem',
          lineHeight: 1,
          display: 'grid',
          placeItems: 'center',
        }}
      >
        {item.fallbackEmoji}
      </span>
    );
  }
  const src = `${import.meta.env.BASE_URL || './'}${item.image}`;
  return (
    <img
      src={src}
      alt={alt}
      aria-hidden={!alt}
      width={typeof size === 'number' ? size : undefined}
      height={typeof size === 'number' ? size : undefined}
      decoding="async"
      onError={() => setFailed(true)}
      style={{
        width: size,
        height: size,
        maxWidth: '100%',
        maxHeight: '100%',
        objectFit: 'contain',
        display: 'block',
        pointerEvents: 'none',
      }}
    />
  );
};

const DIE_PIPS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 25], [72, 25], [28, 50], [72, 50], [28, 75], [72, 75]],
};

export const DieFace: React.FC<{ value: number; size?: number; color?: string }> = ({
  value,
  size = 112,
  color = '#E25891',
}) => {
  const [failed, setFailed] = useState(false);
  const safeVal = Math.max(1, Math.min(6, Math.round(value)));
  if (!failed) {
    const src = `${import.meta.env.BASE_URL || './'}illustrations/die-${safeVal}.webp`;
    return (
      <img
        src={src}
        alt={`Dado con ${safeVal} puntos`}
        width={size}
        height={size}
        decoding="async"
        onError={() => setFailed(true)}
        style={{
          width: size,
          height: size,
          objectFit: 'contain',
          display: 'block',
          filter: 'drop-shadow(0 5px 0 rgba(13,32,71,0.16))',
        }}
      />
    );
  }
  const pips = DIE_PIPS[safeVal];
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role="img"
      aria-label={`Dado con ${safeVal} puntos`}
      style={{ filter: 'drop-shadow(0 5px 0 rgba(13,32,71,0.16))' }}
    >
      <rect x="6" y="6" width="88" height="88" rx="20" fill="#FFFFFF" stroke={INK} strokeWidth="5" />
      <rect x="12" y="12" width="76" height="76" rx="14" fill="#FFFDF6" />
      {pips.map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="9.5" fill={color} stroke={INK} strokeWidth="2.5" />
      ))}
    </svg>
  );
};

interface SingleHandProps {
  raised: number; // 0..5
  crossed?: number; // number of raised fingers marked faded/crossed
  mirror?: boolean;
  size?: number;
}

const SingleHandSvg: React.FC<SingleHandProps> = ({
  raised,
  crossed = 0,
  mirror = false,
  size = 118,
}) => {
  // Show fingers raised in natural order: index(1), middle(2), ring(3), pinky(4), thumb(5)
  const order = [1, 2, 3, 4, 0]; // indices: 0=thumb, 1=index, 2=middle, 3=ring, 4=pinky
  const upSet = new Set(order.slice(0, Math.max(0, Math.min(5, raised))));
  const crossedSet = new Set(
    order
      .slice(Math.max(0, raised - crossed), Math.max(0, raised))
      .slice(0, crossed),
  );

  const fingerFill = (idx: number) => {
    if (!upSet.has(idx)) return '#F4C5A6';
    if (crossedSet.has(idx)) return '#FFCCB8';
    return '#FFD9C0';
  };

  const fingerOpacity = (idx: number) => (crossedSet.has(idx) ? 0.52 : 1);

  return (
    <svg
      viewBox="0 0 110 124"
      width={size}
      height={Math.round(size * 1.12)}
      aria-hidden="true"
      style={mirror ? { transform: 'scaleX(-1)' } : undefined}
    >
      {/* Index (1) */}
      {upSet.has(1) ? (
        <g opacity={fingerOpacity(1)}>
          <rect x="33" y="16" width="14" height="48" rx="7" fill={fingerFill(1)} stroke={INK} strokeWidth="3.5" />
          {crossedSet.has(1) && <line x1="35" y1="22" x2="45" y2="44" stroke="#C93B2B" strokeWidth="3.5" strokeLinecap="round" />}
        </g>
      ) : (
        <rect x="33" y="54" width="14" height="16" rx="7" fill="#E8B494" stroke={INK} strokeWidth="3" />
      )}
      {/* Middle (2) */}
      {upSet.has(2) ? (
        <g opacity={fingerOpacity(2)}>
          <rect x="49" y="8" width="14" height="56" rx="7" fill={fingerFill(2)} stroke={INK} strokeWidth="3.5" />
          {crossedSet.has(2) && <line x1="51" y1="16" x2="61" y2="40" stroke="#C93B2B" strokeWidth="3.5" strokeLinecap="round" />}
        </g>
      ) : (
        <rect x="49" y="52" width="14" height="18" rx="7" fill="#E8B494" stroke={INK} strokeWidth="3" />
      )}
      {/* Ring (3) */}
      {upSet.has(3) ? (
        <g opacity={fingerOpacity(3)}>
          <rect x="65" y="15" width="14" height="49" rx="7" fill={fingerFill(3)} stroke={INK} strokeWidth="3.5" />
          {crossedSet.has(3) && <line x1="67" y1="22" x2="77" y2="44" stroke="#C93B2B" strokeWidth="3.5" strokeLinecap="round" />}
        </g>
      ) : (
        <rect x="65" y="54" width="14" height="16" rx="7" fill="#E8B494" stroke={INK} strokeWidth="3" />
      )}
      {/* Pinky (4) */}
      {upSet.has(4) ? (
        <g opacity={fingerOpacity(4)}>
          <rect x="81" y="28" width="13" height="38" rx="6.5" fill={fingerFill(4)} stroke={INK} strokeWidth="3.5" />
          {crossedSet.has(4) && <line x1="83" y1="34" x2="92" y2="52" stroke="#C93B2B" strokeWidth="3.5" strokeLinecap="round" />}
        </g>
      ) : (
        <rect x="81" y="57" width="13" height="14" rx="6.5" fill="#E8B494" stroke={INK} strokeWidth="3" />
      )}
      {/* Palm */}
      <path
        d="M30 60 C30 52 94 52 94 64 L92 94 C91 108 78 114 60 114 C42 114 31 106 30 92 Z"
        fill="#FFD9C0"
        stroke={INK}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Thumb (0) */}
      {upSet.has(0) ? (
        <g transform="rotate(-38 28 78)" opacity={fingerOpacity(0)}>
          <rect x="14" y="46" width="15" height="38" rx="7.5" fill={fingerFill(0)} stroke={INK} strokeWidth="3.5" />
          {crossedSet.has(0) && <line x1="16" y1="54" x2="27" y2="74" stroke="#C93B2B" strokeWidth="3.5" strokeLinecap="round" />}
        </g>
      ) : (
        <path
          d="M32 72 Q52 68 58 80 Q54 90 36 86 Z"
          fill="#E8B494"
          stroke={INK}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      )}
      {/* Cuff */}
      <rect x="38" y="106" width="44" height="12" rx="6" fill="#70C6FF" stroke={INK} strokeWidth="3.5" />
    </svg>
  );
};

const HandImageOrFallback: React.FC<SingleHandProps> = ({
  raised,
  crossed = 0,
  mirror = false,
  size = 118,
}) => {
  const [failed, setFailed] = useState(false);
  const safeRaised = Math.max(0, Math.min(5, Math.round(raised)));

  if (!failed && crossed === 0) {
    const src = `${import.meta.env.BASE_URL || './'}illustrations/hand-${safeRaised}.webp`;
    return (
      <img
        src={src}
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        decoding="async"
        onError={() => setFailed(true)}
        style={{
          width: size,
          height: size,
          objectFit: 'contain',
          display: 'block',
          transform: mirror ? 'scaleX(-1)' : undefined,
        }}
      />
    );
  }

  return <SingleHandSvg raised={safeRaised} crossed={crossed} mirror={mirror} size={size} />;
};

export const FingerHands: React.FC<{
  count: number; // 0..10
  crossed?: number; // optional fingers crossed from total
  forceTwoHands?: boolean;
  size?: number;
}> = ({ count, crossed = 0, forceTwoHands = false, size = 112 }) => {
  const safeCount = Math.max(0, Math.min(10, Math.round(count)));
  const safeCrossed = Math.max(0, Math.min(safeCount, Math.round(crossed)));
  const showTwo = forceTwoHands || safeCount > 5;

  const leftRaised = showTwo ? Math.min(5, safeCount) : safeCount;
  const rightRaised = showTwo ? Math.max(0, safeCount - 5) : 0;

  // Cross starting from right hand first, then left hand
  const rightCrossed = Math.min(rightRaised, safeCrossed);
  const leftCrossed = Math.max(0, safeCrossed - rightCrossed);

  return (
    <div
      role="img"
      aria-label={`${safeCount} dedos${safeCrossed > 0 ? `, menos ${safeCrossed}` : ''}`}
      style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}
    >
      <HandImageOrFallback raised={leftRaised} crossed={leftCrossed} size={size} />
      {showTwo && (
        <HandImageOrFallback raised={rightRaised} crossed={rightCrossed} mirror size={size} />
      )}
    </div>
  );
};

interface TenFrameProps {
  filled: number; // 0..10
  preview?: number; // extra highlighted slots
  item?: CountObject;
  dotColor?: string;
  tone?: 'coral' | 'teal' | 'indigo';
  compact?: boolean;
  interactive?: boolean;
  onTogglePreviewSlot?: (slotIndex: number) => void;
  previewSlots?: Set<number>;
}

export const TenFrame: React.FC<TenFrameProps> = ({
  filled,
  preview = 0,
  item,
  dotColor,
  tone = 'coral',
  compact = false,
  interactive = false,
  onTogglePreviewSlot,
  previewSlots,
}) => {
  const cells = Array.from({ length: 10 }, (_, idx) => idx);
  return (
    <div
      className={`ten-frame ${tone === 'coral' ? '' : tone} ${compact ? 'compact' : ''}`}
      role={interactive ? 'group' : 'img'}
      aria-label={`Caja de diez con ${filled} elementos${preview > 0 ? ` y ${preview} añadidos` : ''}`}
    >
      {cells.map((idx) => {
        const isFilled = idx < filled;
        const isPreview =
          previewSlots ? previewSlots.has(idx) : idx >= filled && idx < filled + preview;

        if (interactive && !isFilled && onTogglePreviewSlot) {
          return (
            <button
              key={idx}
              type="button"
              className={`ten-frame-cell ${isPreview ? 'preview' : ''}`}
              onClick={() => onTogglePreviewSlot(idx)}
              aria-label={isPreview ? 'Quitar ficha' : 'Poner ficha'}
              aria-pressed={isPreview}
            >
              {isPreview && <span className="ten-frame-dot preview-dot" />}
            </button>
          );
        }

        return (
          <div
            key={idx}
            className={`ten-frame-cell ${isFilled ? 'filled' : isPreview ? 'preview' : ''}`}
          >
            {isFilled &&
              (item ? (
                <CountObjectArt item={item} size={compact ? 22 : 42} />
              ) : (
                <span
                  className="ten-frame-dot"
                  style={dotColor ? ({ '--dot-bg': dotColor } as React.CSSProperties) : undefined}
                />
              ))}
            {!isFilled && isPreview && <span className="ten-frame-dot preview-dot" />}
          </div>
        );
      })}
    </div>
  );
};
