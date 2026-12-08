import React, { useCallback, useEffect, useRef } from 'react';
import {
  CARD_FINISH_MAP,
  CENTER_SLOT,
  GiftCardState,
  SlotConfig,
} from '../types/card';
import { cardFoley } from '../utils/cardFoley';
import {
  BackCurvesSvg,
  CrystalMeshSvg,
  FrontCurvesSvg,
  HoloFourPointStar,
} from './CardArtwork';

interface GiftCardItemProps {
  card: GiftCardState;
  index: number;
  totalCards: number;
  scatterSlot: SlotConfig;
  isStacked: boolean;
  isActive: boolean;
  isEntering: boolean;
  isDragging: boolean;
  isGliding: boolean;
  customZIndex?: number;
  isGlinting: boolean;
  glintTick: number;
  onCardClick: (cardId: number) => void;
  onCardPointerDown: (cardId: number, e: React.PointerEvent<HTMLButtonElement>) => void;
  onHoverChange: (cardId: number, hovered: boolean) => void;
  registerCardRef: (cardId: number, el: HTMLDivElement | null) => void;
  registerTiltRef: (cardId: number, el: HTMLDivElement | null) => void;
  registerFlipRef: (cardId: number, el: HTMLDivElement | null) => void;
  registerSheenRef: (cardId: number, el: HTMLDivElement | null) => void;
}

interface CachedSparkleNode {
  el: SVGPolygonElement;
  cx: number;
  cy: number;
  idx: number;
  lastOpacity: number;
}

const GiftCardItemComponent: React.FC<GiftCardItemProps> = ({
  card,
  index,
  totalCards,
  scatterSlot,
  isStacked,
  isActive,
  isEntering,
  isDragging,
  isGliding,
  customZIndex,
  isGlinting,
  glintTick,
  onCardClick,
  onCardPointerDown,
  onHoverChange,
  registerCardRef,
  registerTiltRef,
  registerFlipRef,
  registerSheenRef,
}) => {
  const slot = isActive ? CENTER_SLOT : scatterSlot;
  const finishCfg = CARD_FINISH_MAP[card.finish];
  const isTopOfStack = isStacked && card.scatterSlotIndex === 0;
  const showEdges = isActive || isDragging || isGliding || card.isFlipped || isTopOfStack;
  const showFoil = isActive || isDragging || isTopOfStack;

  const frontFaceRef = useRef<HTMLDivElement | null>(null);
  const backFaceRef = useRef<HTMLDivElement | null>(null);
  const sparkleCacheRef = useRef<{
    front: CachedSparkleNode[];
    back: CachedSparkleNode[];
  }>({ front: [], back: [] });
  const lastFacetRef = useRef<{ index: number; time: number }>({ index: -1, time: 0 });
  const crystalRafPendingRef = useRef<number | null>(null);

  const rebuildSparkleCache = useCallback(() => {
    const collect = (faceEl: HTMLDivElement | null): CachedSparkleNode[] => {
      if (!faceEl) return [];
      const nodes: CachedSparkleNode[] = [];
      faceEl.querySelectorAll<SVGPolygonElement>('.crystal-facet-sparkle').forEach((el) => {
        nodes.push({
          el,
          cx: Number(el.dataset.cx ?? 0),
          cy: Number(el.dataset.cy ?? 0),
          idx: Number(el.dataset.facetIndex ?? -1),
          lastOpacity: 0,
        });
      });
      return nodes;
    };
    sparkleCacheRef.current = {
      front: collect(frontFaceRef.current),
      back: collect(backFaceRef.current),
    };
  }, []);

  const clearFacetSparkles = useCallback(() => {
    if (crystalRafPendingRef.current !== null) {
      window.cancelAnimationFrame(crystalRafPendingRef.current);
      crystalRafPendingRef.current = null;
    }
    const { front, back } = sparkleCacheRef.current;
    [...front, ...back].forEach((node) => {
      if (node.lastOpacity !== 0) {
        node.el.style.opacity = '0';
        node.lastOpacity = 0;
      }
    });
    lastFacetRef.current.index = -1;
  }, []);

  useEffect(() => {
    if (card.isLiked) {
      rebuildSparkleCache();
    } else {
      sparkleCacheRef.current = { front: [], back: [] };
    }
    if (!isActive || !card.isLiked) {
      clearFacetSparkles();
    }
  }, [isActive, card.isLiked, card.isFlipped, rebuildSparkleCache, clearFacetSparkles]);

  useEffect(() => {
    return () => {
      if (crystalRafPendingRef.current !== null) {
        window.cancelAnimationFrame(crystalRafPendingRef.current);
      }
    };
  }, []);

  const handleCrystalPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isActive || !card.isLiked) return;

    const btn = e.currentTarget;
    const clientX = e.clientX;
    const clientY = e.clientY;
    const isFlipped = card.isFlipped;

    if (crystalRafPendingRef.current !== null) {
      window.cancelAnimationFrame(crystalRafPendingRef.current);
    }

    crystalRafPendingRef.current = window.requestAnimationFrame(() => {
      crystalRafPendingRef.current = null;
      const rect = btn.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      const svgX = (isFlipped ? 1 - nx : nx) * 440;
      const svgY = ny * 272;

      const nodes = isFlipped
        ? sparkleCacheRef.current.back
        : sparkleCacheRef.current.front;
      if (nodes.length === 0) return;

      let closestIdx = -1;
      let closestDist = Infinity;

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        const dist = Math.hypot(svgX - node.cx, svgY - node.cy);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = node.idx;
        }
        const glow = dist < 94 ? Math.round(((1 - dist / 94) * 0.92) * 50) / 50 : 0;
        if (Math.abs(glow - node.lastOpacity) >= 0.02 || (glow === 0 && node.lastOpacity !== 0)) {
          node.el.style.opacity = glow.toString();
          node.lastOpacity = glow;
        }
      }

      const now = performance.now();
      if (
        closestIdx !== -1 &&
        closestDist < 68 &&
        closestIdx !== lastFacetRef.current.index &&
        now - lastFacetRef.current.time > 95
      ) {
        lastFacetRef.current = { index: closestIdx, time: now };
        cardFoley.playCrystalFacetChime(closestIdx);
      }
    });
  };

  const driftDur = `${(5.4 + (index % 5) * 0.7).toFixed(1)}s`;
  const driftDelay = `${(-1.1 * (index % 4)).toFixed(1)}s`;
  const driftX = `${index % 2 === 0 ? 6 : -6}px`;
  const driftY = `${index % 3 === 0 ? -11 : 9}px`;

  const resolvedZ = isStacked
    ? totalCards - card.scatterSlotIndex + 10
    : isActive
      ? slot.z
      : customZIndex ?? slot.z;

  const wrapStyle = {
    zIndex: resolvedZ,
    '--drift-dur': driftDur,
    '--drift-delay': driftDelay,
    '--drift-x': driftX,
    '--drift-y': driftY,
    '--stack-index': card.scatterSlotIndex,
  } as React.CSSProperties;

  return (
    <div
      ref={(el) => registerCardRef(card.id, el)}
      className={`scene-card${isActive ? ' is-active' : ''}${isEntering ? ' is-entering' : ''}${isDragging ? ' is-dragging' : ''}${isGliding ? ' is-gliding' : ''}${isGlinting ? ' is-glinting' : ''}${card.isLiked ? ' is-crystallized' : ''}`}
      data-card-id={card.id}
      data-finish={card.finish}
      data-tier={isStacked ? 'center' : slot.tier}
      data-stack-top={isTopOfStack ? 'true' : undefined}
      data-stack-bottom={card.scatterSlotIndex === totalCards - 1 ? 'true' : undefined}
      style={wrapStyle}
      onMouseEnter={() => {
        if (!isStacked && !isActive) onHoverChange(card.id, true);
      }}
      onMouseLeave={() => {
        onHoverChange(card.id, false);
      }}
    >
      <div className="card-drift">
        <div
          ref={(el) => registerTiltRef(card.id, el)}
          className="card-tilt"
        >
          <button
            type="button"
            onPointerDown={(e) => onCardPointerDown(card.id, e)}
            onPointerMove={handleCrystalPointerMove}
            onPointerLeave={clearFacetSparkles}
            onClick={() => onCardClick(card.id)}
            aria-label={
              isStacked
                ? `Pile de ${totalCards} cartes souhait. Cliquer pour éparpiller les cartes.`
                : isActive
                  ? `Carte Souhait ${card.serial}. Cliquer pour retourner.`
                  : `Carte Souhait ${card.serial}. Glisser pour déplacer sur le plateau ou cliquer pour l'amener au centre.`
            }
            aria-pressed={card.isFlipped}
            className="card-btn w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary focus-visible:ring-offset-4 rounded-lg"
          >
            <div
              ref={(el) => registerFlipRef(card.id, el)}
              className="card-flip"
            >
              {/* 3D Cardstock Edge Thickness (mounted on interactive/featured cards) */}
              {showEdges && (
                <>
                  <div className="card-edge card-edge-left" aria-hidden="true" />
                  <div className="card-edge card-edge-right" aria-hidden="true" />
                  <div className="card-edge card-edge-top" aria-hidden="true" />
                  <div className="card-edge card-edge-bottom" aria-hidden="true" />
                </>
              )}

              {/* FRONT FACE */}
              <div
                ref={frontFaceRef}
                className="card-face card-face-front rounded-lg shadow-2xl border overflow-hidden"
                style={{
                  backgroundColor: finishCfg.paperBg,
                  color: finishCfg.textPrimary,
                  borderColor: finishCfg.borderColor,
                }}
              >
                <FrontCurvesSvg finish={card.finish} />
                {card.isLiked && <CrystalMeshSvg finish={card.finish} />}
                {(isActive || isTopOfStack) && (
                  <div
                    ref={(el) => registerSheenRef(card.id, el)}
                    className="card-sheen pointer-events-none absolute inset-0 opacity-50"
                    style={{
                      background:
                        'radial-gradient(circle at 38% 45%, rgba(255,255,255,0.2), transparent 58%)',
                    }}
                  />
                )}
                {isGlinting && (
                  <div key={`front-glint-${glintTick}`} className="card-glint-sweep" />
                )}

                <div className="card-front-text relative z-10 h-full w-3/5 flex flex-col items-center justify-center text-center px-6 gap-2">
                  <HoloFourPointStar
                    className="w-12 h-12"
                    fill={finishCfg.starFill}
                    variant={finishCfg.starVariant}
                    enableFoil={showFoil}
                  />
                  <div className="flex items-baseline gap-1.5 leading-none">
                    <span
                      className="font-display text-headline-md tracking-tight"
                      style={{ color: finishCfg.textPrimary }}
                    >
                      CARTE
                    </span>
                    <span
                      className="font-display text-headline-md tracking-tight"
                      style={{ color: finishCfg.starFill }}
                    >
                      SOUHAIT
                    </span>
                  </div>
                  <span
                    className={`${
                      showFoil
                        ? finishCfg.isDark
                          ? 'holo-serial-text-dark'
                          : 'holo-serial-text'
                        : ''
                    } font-mono text-mono-md uppercase tracking-widest tabular-nums`}
                    style={showFoil ? undefined : { color: finishCfg.textMuted }}
                  >
                    {card.serial}
                  </span>
                </div>
              </div>

              {/* BACK FACE */}
              <div
                ref={backFaceRef}
                className="card-face card-face-back rounded-lg shadow-2xl border overflow-hidden"
                style={{
                  backgroundColor: finishCfg.paperBg,
                  color: finishCfg.textPrimary,
                  borderColor: finishCfg.borderColor,
                }}
              >
                <BackCurvesSvg finish={card.finish} />
                {card.isLiked && <CrystalMeshSvg finish={card.finish} />}
                {isGlinting && (
                  <div key={`back-glint-${glintTick}`} className="card-glint-sweep" />
                )}
                <div
                  className="pointer-events-none absolute top-0 left-0 w-44 h-full flex items-center justify-center"
                  style={{ transform: 'translate(2px, -6px)' }}
                >
                  <HoloFourPointStar
                    className="w-10 h-10"
                    fill="#FFFFFF"
                    variant="white"
                    enableFoil={showFoil}
                  />
                </div>

                <div className="relative z-10 h-full w-3/5 ml-auto p-6 flex flex-col justify-between text-right">
                  <div className="flex flex-col items-end gap-1">
                    <span
                      className="card-back-edition font-display text-title-lg tracking-tight"
                      style={{ color: finishCfg.textPrimary }}
                    >
                      {card.edition}
                    </span>
                    <span
                      className="font-mono text-mono-md tabular-nums"
                      style={{ color: finishCfg.textMuted }}
                    >
                      Carte Souhait • {card.serial}
                    </span>
                    <span
                      className="w-16 h-0.5 mt-1"
                      style={{ backgroundColor: finishCfg.accentLine }}
                    />
                  </div>

                  <div className="flex flex-col items-end gap-2 py-1">
                    <p
                      className="card-back-message font-body text-body-md font-medium leading-snug"
                      style={{ color: finishCfg.textPrimary }}
                    >
                      “{card.message}”
                    </p>
                    <div className="inline-flex items-center gap-1.5">
                      <span
                        className="card-back-signature font-label text-label-sm"
                        style={{ color: finishCfg.accentText }}
                      >
                        — {card.signature}
                      </span>
                      <span
                        className="material-symbols-outlined text-label-sm"
                        style={{ color: finishCfg.accentLine }}
                        aria-hidden="true"
                      >
                        favorite
                      </span>
                    </div>
                  </div>

                  <span
                    className="font-label text-label-sm"
                    style={{ color: finishCfg.textMuted }}
                  >
                    Cliquer pour retourner
                  </span>
                </div>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export const GiftCardItem = React.memo(GiftCardItemComponent);
