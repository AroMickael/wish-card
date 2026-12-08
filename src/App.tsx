import { useCallback, useEffect, useRef, useState } from 'react';
import { SharedSvgDefs } from './components/CardArtwork';
import { CustomizeModal } from './components/CustomizeModal';
import {
  createFrostBurst,
  FrostBurst,
  FrostParticlesBurst,
} from './components/FrostParticlesBurst';
import { GiftCardItem } from './components/GiftCardItem';
import {
  CardFinishOption,
  CENTER_SLOT,
  EditionOption,
  generateRandomScatterSlots,
  GiftCardState,
  INITIAL_CARDS,
  SlotConfig,
} from './types/card';
import { cardFoley } from './utils/cardFoley';

interface CardMotionState {
  posX: number;
  posY: number;
  opacity: number;
  scale: number;
  rot: number;
  rx: number;
  ry: number;
  tx: number;
  ty: number;
  tz: number;
  dragX: number;
  dragY: number;
  dragRot: number;
  vx: number;
  vy: number;
  dragRotVel: number;
  lastPosX: number;
  lastPosY: number;
  lastOpacity: number;
  lastTx: number;
  lastTy: number;
  lastTz: number;
  lastScale: number;
  lastRot: number;
  lastRx: number;
  lastRy: number;
  lastHoloX: number;
  lastHoloY: number;
  flipAngle: number;
  flipVelocity: number;
}

interface DragSession {
  cardId: number;
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  lastTime: number;
  startDragX: number;
  startDragY: number;
  active: boolean;
  vx: number;
  vy: number;
}

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

export default function App() {
  const [cards, setCards] = useState<GiftCardState[]>(() =>
    INITIAL_CARDS.map((card, idx) => ({
      ...card,
      scatterSlotIndex: idx,
      isFlipped: false,
      isLiked: false,
      finish: 'ivoire-carmin',
    }))
  );
  const [scatterSlots, setScatterSlots] = useState<SlotConfig[]>(() =>
    generateRandomScatterSlots(INITIAL_CARDS.length)
  );
  const [isStacked, setIsStacked] = useState<boolean>(true);
  const [activeCardId, setActiveCardId] = useState<number | null>(null);
  const [glintMap, setGlintMap] = useState<Record<number, { active: boolean; tick: number }>>({});
  const [frostBursts, setFrostBursts] = useState<FrostBurst[]>([]);
  const [draggingCardId, setDraggingCardId] = useState<number | null>(null);
  const [glidingMap, setGlidingMap] = useState<Record<number, boolean>>({});
  const [movedOrder, setMovedOrder] = useState<number[]>([]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const burstCounterRef = useRef<number>(0);

  const sceneRef = useRef<HTMLElement | null>(null);
  const stageSizeRef = useRef<{ width: number; height: number }>({
    width: typeof window !== 'undefined' ? window.innerWidth || 1280 : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight || 800 : 800,
  });
  const cardsRef = useRef<GiftCardState[]>(cards);
  const scatterSlotsRef = useRef<SlotConfig[]>(scatterSlots);
  const isStackedRef = useRef<boolean>(isStacked);
  const activeCardIdRef = useRef<number | null>(activeCardId);
  const draggingCardIdRef = useRef<number | null>(null);
  const glidingIdsRef = useRef<Set<number>>(new Set());
  const returningIdsRef = useRef<Set<number>>(new Set());
  const dragSessionRef = useRef<DragSession | null>(null);
  const suppressClickCardIdRef = useRef<number | null>(null);
  const suppressClickTimerRef = useRef<number | null>(null);
  const hoveredMapRef = useRef<Record<number, boolean>>({});
  const cardRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const tiltRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const flipRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const sheenRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const motionRef = useRef<Map<number, CardMotionState>>(new Map());
  const isSwappingRef = useRef<boolean>(false);
  const timeoutsRef = useRef<number[]>([]);
  const burstTimeoutsRef = useRef<number[]>([]);
  const glintTimeoutsRef = useRef<Map<number, number>>(new Map());

  cardsRef.current = cards;
  scatterSlotsRef.current = scatterSlots;
  isStackedRef.current = isStacked;
  activeCardIdRef.current = activeCardId;

  const registerCardRef = useCallback(
    (cardId: number, el: HTMLDivElement | null) => {
      if (el) {
        cardRefs.current.set(cardId, el);
      } else {
        cardRefs.current.delete(cardId);
      }
    },
    []
  );

  const registerTiltRef = useCallback(
    (cardId: number, el: HTMLDivElement | null) => {
      if (el) {
        tiltRefs.current.set(cardId, el);
      } else {
        tiltRefs.current.delete(cardId);
      }
    },
    []
  );

  const registerFlipRef = useCallback(
    (cardId: number, el: HTMLDivElement | null) => {
      if (el) {
        flipRefs.current.set(cardId, el);
      } else {
        flipRefs.current.delete(cardId);
      }
    },
    []
  );

  const registerSheenRef = useCallback(
    (cardId: number, el: HTMLDivElement | null) => {
      if (el) {
        sheenRefs.current.set(cardId, el);
      } else {
        sheenRefs.current.delete(cardId);
      }
    },
    []
  );

  const handleHoverChange = useCallback((cardId: number, hovered: boolean) => {
    hoveredMapRef.current[cardId] = hovered;
  }, []);

  const triggerPressGlint = useCallback((cardId: number) => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const existing = glintTimeoutsRef.current.get(cardId);
    if (existing !== undefined) {
      window.clearTimeout(existing);
    }

    setGlintMap((prev) => ({
      ...prev,
      [cardId]: { active: true, tick: (prev[cardId]?.tick ?? 0) + 1 },
    }));

    const timerId = window.setTimeout(() => {
      setGlintMap((prev) => ({
        ...prev,
        [cardId]: { active: false, tick: prev[cardId]?.tick ?? 0 },
      }));
      glintTimeoutsRef.current.delete(cardId);
    }, 520);
    glintTimeoutsRef.current.set(cardId, timerId);
  }, []);

  const resetDragStatesForTransition = useCallback((dampOffsetsToZero = false) => {
    dragSessionRef.current = null;
    draggingCardIdRef.current = null;
    glidingIdsRef.current.clear();
    if (!dampOffsetsToZero) {
      returningIdsRef.current.clear();
    }
    setDraggingCardId(null);
    setGlidingMap({});
    setMovedOrder([]);
    motionRef.current.forEach((m, id) => {
      m.vx = 0;
      m.vy = 0;
      m.dragRotVel = 0;
      if (dampOffsetsToZero && (m.dragX !== 0 || m.dragY !== 0 || m.dragRot !== 0)) {
        returningIdsRef.current.add(id);
      }
    });
  }, []);

  const scatterDeck = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
    isSwappingRef.current = false;
    hoveredMapRef.current = {};
    resetDragStatesForTransition(true);
    cardFoley.playScatter();

    const nextSlots = generateRandomScatterSlots(cardsRef.current.length);
    setScatterSlots(nextSlots);

    // Shuffle which card goes to which random scatter slot
    const shuffledIndices = cardsRef.current.map((_, i) => i);
    for (let i = shuffledIndices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledIndices[i], shuffledIndices[j]] = [shuffledIndices[j], shuffledIndices[i]];
    }

    setActiveCardId(null);
    setCards((prev) =>
      prev.map((c, idx) => ({
        ...c,
        scatterSlotIndex: shuffledIndices[idx],
        isFlipped: false,
      }))
    );
    setIsStacked(false);
  }, [resetDragStatesForTransition]);

  const gatherDeck = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
    isSwappingRef.current = false;
    hoveredMapRef.current = {};
    resetDragStatesForTransition();
    cardFoley.playGather();
    setActiveCardId(null);
    setCards((prev) => prev.map((c) => ({ ...c, isFlipped: false })));
    setIsStacked(true);
  }, [resetDragStatesForTransition]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      cardFoley.setMuted(next);
      return next;
    });
  }, []);

  const handleToggleCrystallize = useCallback(() => {
    const targetId = activeCardIdRef.current;
    if (targetId === null) return;

    const targetCard = cardsRef.current.find((c) => c.id === targetId);
    if (!targetCard) return;

    const nextLiked = !targetCard.isLiked;
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (nextLiked) {
      cardFoley.playCrystallize();
      triggerPressGlint(targetId);

      if (!prefersReducedMotion) {
        burstCounterRef.current += 1;
        const burst = createFrostBurst(burstCounterRef.current, targetCard.finish);
        setFrostBursts((prev) => [...prev, burst]);

        const cleanupTimer = window.setTimeout(() => {
          setFrostBursts((prev) => prev.filter((b) => b.id !== burst.id));
        }, 1150);
        burstTimeoutsRef.current.push(cleanupTimer);
      }

      // Bloom crystal facets right after the glint sweep starts
      const applyTimer = window.setTimeout(
        () => {
          setCards((prev) =>
            prev.map((c) => (c.id === targetId ? { ...c, isLiked: true } : c))
          );
        },
        prefersReducedMotion ? 0 : 110
      );
      timeoutsRef.current.push(applyTimer);
    } else {
      cardFoley.playUncrystallize();
      setCards((prev) =>
        prev.map((c) => (c.id === targetId ? { ...c, isLiked: false } : c))
      );
    }
  }, [triggerPressGlint]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const sceneEl = sceneRef.current;
    const updateStageSize = () => {
      stageSizeRef.current = {
        width: sceneEl?.clientWidth || window.innerWidth || 1280,
        height: sceneEl?.clientHeight || window.innerHeight || 800,
      };
    };
    updateStageSize();

    let resizeObserver: ResizeObserver | null = null;
    if (sceneEl && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateStageSize);
      resizeObserver.observe(sceneEl);
    } else {
      window.addEventListener('resize', updateStageSize);
    }

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let lastSheenPx = -1;
    let lastSheenPy = -1;
    let lastTime = performance.now();
    let frameId = 0;

    const getSlotOffset = (slot: SlotConfig) => {
      const { width, height } = stageSizeRef.current;
      return {
        x: ((parseFloat(slot.left) - 50) / 100) * width,
        y: ((parseFloat(slot.top) - 50) / 100) * height,
      };
    };

    const createInitialMotion = (card: GiftCardState): CardMotionState => {
      const stacked = isStackedRef.current;
      const slot = scatterSlotsRef.current[card.scatterSlotIndex];
      const offset = stacked ? { x: 0, y: 0 } : getSlotOffset(slot);
      const scale = stacked ? 1 - card.scatterSlotIndex * 0.0025 : slot.scale;
      const rot = stacked ? -10 : slot.rot;
      const rx = stacked ? 0 : slot.rx;
      const ry = stacked ? 0 : slot.ry;
      const tx = stacked ? card.scatterSlotIndex * 1.5 : 0;
      const ty = stacked ? card.scatterSlotIndex * 1.9 : 0;
      const tz = stacked ? -card.scatterSlotIndex * 1.5 : 0;
      const opacity = stacked ? 1 : slot.opacity;

      return {
        posX: offset.x,
        posY: offset.y,
        opacity,
        scale,
        rot,
        rx,
        ry,
        tx,
        ty,
        tz,
        dragX: 0,
        dragY: 0,
        dragRot: 0,
        vx: 0,
        vy: 0,
        dragRotVel: 0,
        lastPosX: Number.NaN,
        lastPosY: Number.NaN,
        lastOpacity: Number.NaN,
        lastTx: Number.NaN,
        lastTy: Number.NaN,
        lastTz: Number.NaN,
        lastScale: Number.NaN,
        lastRot: Number.NaN,
        lastRx: Number.NaN,
        lastRy: Number.NaN,
        lastHoloX: Number.NaN,
        lastHoloY: Number.NaN,
        flipAngle: card.isFlipped ? 180 : 0,
        flipVelocity: 0,
      };
    };

    cardsRef.current.forEach((card) => {
      if (!motionRef.current.has(card.id)) {
        motionRef.current.set(card.id, createInitialMotion(card));
      }
    });

    const clampDragToStage = (
      cardId: number,
      rawDragX: number,
      rawDragY: number
    ): { x: number; y: number; hitX: boolean; hitY: boolean } => {
      const card = cardsRef.current.find((c) => c.id === cardId);
      const slot = card ? scatterSlotsRef.current[card.scatterSlotIndex] : undefined;
      const { width: stageW, height: stageH } = stageSizeRef.current;
      const baseX = slot ? (parseFloat(slot.left) / 100) * stageW : stageW * 0.5;
      const baseY = slot ? (parseFloat(slot.top) / 100) * stageH : stageH * 0.5;

      const minX = 56 - baseX;
      const maxX = stageW - 56 - baseX;
      const minY = 56 - baseY;
      const maxY = stageH - 64 - baseY;

      let x = rawDragX;
      let y = rawDragY;
      let hitX = false;
      let hitY = false;

      if (x < minX) {
        x = minX;
        hitX = true;
      } else if (x > maxX) {
        x = maxX;
        hitX = true;
      }

      if (y < minY) {
        y = minY;
        hitY = true;
      } else if (y > maxY) {
        y = maxY;
        hitY = true;
      }

      return { x, y, hitX, hitY };
    };

    const handlePointerMove = (e: PointerEvent) => {
      const { width: w, height: h } = stageSizeRef.current;
      targetX = (e.clientX / w - 0.5) * 2;
      targetY = (e.clientY / h - 0.5) * 2;

      const activeId = activeCardIdRef.current;
      if (activeId !== null && !prefersReducedMotion) {
        const px = Math.round((e.clientX / w) * 100);
        const py = Math.round((e.clientY / h) * 100);
        if (px !== lastSheenPx || py !== lastSheenPy) {
          lastSheenPx = px;
          lastSheenPy = py;
          const sheenEl = sheenRefs.current.get(activeId);
          if (sheenEl) {
            sheenEl.style.background = `radial-gradient(circle at ${px}% ${py}%, rgba(255,255,255,0.16), transparent 58%)`;
          }
        }
      }

      const session = dragSessionRef.current;
      if (!session || e.pointerId !== session.pointerId) return;

      if (isStackedRef.current || activeCardIdRef.current === session.cardId) {
        dragSessionRef.current = null;
        if (draggingCardIdRef.current === session.cardId) {
          draggingCardIdRef.current = null;
          setDraggingCardId(null);
        }
        return;
      }

      const dxTotal = e.clientX - session.startX;
      const dyTotal = e.clientY - session.startY;

      if (!session.active) {
        if (Math.hypot(dxTotal, dyTotal) < 6) return;
        session.active = true;
        draggingCardIdRef.current = session.cardId;
        returningIdsRef.current.delete(session.cardId);
        setDraggingCardId(session.cardId);
        setMovedOrder((prev) => [
          ...prev.filter((id) => id !== session.cardId),
          session.cardId,
        ]);
        if (glidingIdsRef.current.has(session.cardId)) {
          glidingIdsRef.current.delete(session.cardId);
          setGlidingMap((prev) => {
            const next = { ...prev };
            delete next[session.cardId];
            return next;
          });
        }
        cardFoley.playPickup();
        session.lastX = e.clientX;
        session.lastY = e.clientY;
        session.lastTime = performance.now();
      }

      const now = performance.now();
      const dtMs = Math.max(4, now - session.lastTime);
      const instVx = ((e.clientX - session.lastX) / dtMs) * 1000;
      const instVy = ((e.clientY - session.lastY) / dtMs) * 1000;
      session.vx = session.vx * 0.62 + instVx * 0.38;
      session.vy = session.vy * 0.62 + instVy * 0.38;
      session.lastX = e.clientX;
      session.lastY = e.clientY;
      session.lastTime = now;

      const m = motionRef.current.get(session.cardId);
      if (m) {
        const clamped = clampDragToStage(
          session.cardId,
          session.startDragX + dxTotal,
          session.startDragY + dyTotal
        );
        m.dragX = clamped.x;
        m.dragY = clamped.y;
        m.vx = Math.max(-1400, Math.min(1400, session.vx));
        m.vy = Math.max(-1400, Math.min(1400, session.vy));
      }
    };

    const endDragSession = (e?: PointerEvent) => {
      const session = dragSessionRef.current;
      if (!session) return;
      if (e && e.pointerId !== session.pointerId) return;

      dragSessionRef.current = null;
      if (!session.active) return;

      // Suppress the synthetic click event fired right after releasing a drag
      suppressClickCardIdRef.current = session.cardId;
      if (suppressClickTimerRef.current !== null) {
        window.clearTimeout(suppressClickTimerRef.current);
      }
      suppressClickTimerRef.current = window.setTimeout(() => {
        suppressClickCardIdRef.current = null;
        suppressClickTimerRef.current = null;
      }, 90);

      draggingCardIdRef.current = null;
      setDraggingCardId(null);

      const m = motionRef.current.get(session.cardId);
      if (!m) return;

      const idleMs = performance.now() - session.lastTime;
      const freshness = idleMs <= 60 ? 1 : Math.max(0, 1 - (idleMs - 60) / 140);
      let vx = session.vx * freshness;
      let vy = session.vy * freshness;
      const speed = Math.hypot(vx, vy);
      const maxSpeed = 1750;
      if (speed > maxSpeed) {
        const ratio = maxSpeed / speed;
        vx *= ratio;
        vy *= ratio;
      }

      if (!prefersReducedMotion && speed > 40) {
        m.vx = vx;
        m.vy = vy;
        m.dragRotVel = Math.max(-180, Math.min(180, (vx - vy * 0.25) * 0.085));
        glidingIdsRef.current.add(session.cardId);
        setGlidingMap((prev) => ({ ...prev, [session.cardId]: true }));
        cardFoley.playSlideSettle(Math.min(1, speed / 1150));
      } else {
        m.vx = 0;
        m.vy = 0;
        m.dragRotVel = 0;
        cardFoley.playSlideSettle(0.15);
      }
    };

    const handleSceneLeave = () => {
      targetX = 0;
      targetY = 0;
      lastSheenPx = -1;
      lastSheenPy = -1;
      const activeId = activeCardIdRef.current;
      if (activeId !== null) {
        const sheenEl = sheenRefs.current.get(activeId);
        if (sheenEl) {
          sheenEl.style.background =
            'radial-gradient(circle at 60% 35%, rgba(255,255,255,0.12), transparent 58%)';
        }
      }
    };

    const animateScene = (now: number) => {
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.033);
      lastTime = now;

      currentX = Math.abs(targetX - currentX) < 0.0005 ? targetX : damp(currentX, targetX, 6.5, dt);
      currentY = Math.abs(targetY - currentY) < 0.0005 ? targetY : damp(currentY, targetY, 6.5, dt);

      const stacked = isStackedRef.current;
      const activeId = activeCardIdRef.current;
      const draggingId = draggingCardIdRef.current;
      const latestCards = cardsRef.current;
      const finishedGlides: number[] = [];

      for (let i = 0; i < latestCards.length; i++) {
        const state = latestCards[i];
        const isActive = !stacked && activeId === state.id;
        const isDragging = !stacked && !isActive && draggingId === state.id;
        const isGliding = !stacked && !isActive && !isDragging && glidingIdsRef.current.has(state.id);
        const slot = isActive
          ? CENTER_SLOT
          : scatterSlotsRef.current[state.scatterSlotIndex];

        let m = motionRef.current.get(state.id);
        if (!m) {
          m = createInitialMotion(state);
          motionRef.current.set(state.id, m);
        }

        // Update tabletop drag / inertia state
        if (stacked || isActive) {
          m.vx = 0;
          m.vy = 0;
          m.dragRotVel = 0;
          if (prefersReducedMotion) {
            m.dragX = 0;
            m.dragY = 0;
            m.dragRot = 0;
          } else {
            m.dragX = Math.abs(m.dragX) < 0.08 ? 0 : damp(m.dragX, 0, 7.8, dt);
            m.dragY = Math.abs(m.dragY) < 0.08 ? 0 : damp(m.dragY, 0, 7.8, dt);
            m.dragRot = Math.abs(m.dragRot) < 0.04 ? 0 : damp(m.dragRot, 0, 7.8, dt);
          }
        } else if (isDragging) {
          const decay = Math.exp(-11 * dt);
          m.vx *= decay;
          m.vy *= decay;
        } else if (isGliding) {
          m.dragX += m.vx * dt;
          m.dragY += m.vy * dt;
          m.dragRot += m.dragRotVel * dt;

          const clamped = clampDragToStage(state.id, m.dragX, m.dragY);
          if (clamped.hitX) {
            m.dragX = clamped.x;
            m.vx = -m.vx * 0.35;
            m.dragRotVel *= -0.45;
          }
          if (clamped.hitY) {
            m.dragY = clamped.y;
            m.vy = -m.vy * 0.35;
            m.dragRotVel *= -0.45;
          }

          const transFriction = Math.exp(-5.4 * dt);
          const rotFriction = Math.exp(-6.2 * dt);
          m.vx *= transFriction;
          m.vy *= transFriction;
          m.dragRotVel *= rotFriction;

          if (Math.hypot(m.vx, m.vy) < 8 && Math.abs(m.dragRotVel) < 3) {
            m.vx = 0;
            m.vy = 0;
            m.dragRotVel = 0;
            finishedGlides.push(state.id);
          }
        } else if (returningIdsRef.current.has(state.id)) {
          if (prefersReducedMotion) {
            m.dragX = 0;
            m.dragY = 0;
            m.dragRot = 0;
            returningIdsRef.current.delete(state.id);
          } else {
            m.dragX = Math.abs(m.dragX) < 0.08 ? 0 : damp(m.dragX, 0, 8.2, dt);
            m.dragY = Math.abs(m.dragY) < 0.08 ? 0 : damp(m.dragY, 0, 8.2, dt);
            m.dragRot = Math.abs(m.dragRot) < 0.04 ? 0 : damp(m.dragRot, 0, 8.2, dt);
            if (m.dragX === 0 && m.dragY === 0 && m.dragRot === 0) {
              returningIdsRef.current.delete(state.id);
            }
          }
        }

        // Unified GPU compositor X/Y positioning & opacity (zero layout thrash)
        const baseOffset = stacked || isActive ? { x: 0, y: 0 } : getSlotOffset(slot);
        const targetPosX = stacked || isActive ? 0 : baseOffset.x + m.dragX;
        const targetPosY = stacked || isActive ? 0 : baseOffset.y + m.dragY;

        if (prefersReducedMotion || isDragging || isGliding) {
          m.posX = targetPosX;
          m.posY = targetPosY;
        } else {
          const posLambda = stacked
            ? Math.max(5.5, 9.2 - state.scatterSlotIndex * 0.2)
            : 8.2;
          m.posX = Math.abs(targetPosX - m.posX) < 0.06 ? targetPosX : damp(m.posX, targetPosX, posLambda, dt);
          m.posY = Math.abs(targetPosY - m.posY) < 0.06 ? targetPosY : damp(m.posY, targetPosY, posLambda, dt);
        }

        const isHovered = !stacked && !isActive && hoveredMapRef.current[state.id];
        const targetOpacity =
          stacked || isActive || isDragging || isGliding || isHovered ? 1 : slot.opacity;
        if (prefersReducedMotion) {
          m.opacity = targetOpacity;
        } else {
          m.opacity =
            Math.abs(targetOpacity - m.opacity) < 0.004
              ? targetOpacity
              : damp(m.opacity, targetOpacity, 10, dt);
        }

        const cardEl = cardRefs.current.get(state.id);
        if (cardEl) {
          if (
            Number.isNaN(m.lastPosX) ||
            Math.abs(m.posX - m.lastPosX) >= 0.04 ||
            Math.abs(m.posY - m.lastPosY) >= 0.04
          ) {
            cardEl.style.transform = `translate3d(calc(-50% + ${m.posX.toFixed(2)}px), calc(-50% + ${m.posY.toFixed(2)}px), 0)`;
            m.lastPosX = m.posX;
            m.lastPosY = m.posY;
          }
          if (Number.isNaN(m.lastOpacity) || Math.abs(m.opacity - m.lastOpacity) >= 0.005) {
            cardEl.style.opacity = m.opacity.toFixed(3);
            m.lastOpacity = m.opacity;
          }
        }

        let targetScale: number;
        let targetRot: number;
        let targetTx: number;
        let targetTy: number;
        let targetTz: number;
        let targetRx: number;
        let targetRy: number;

        if (stacked) {
          targetScale = 1 - state.scatterSlotIndex * 0.0025;
          targetRot = -10;
          targetTx = state.scatterSlotIndex * 1.5;
          targetTy = state.scatterSlotIndex * 1.9;
          targetTz = -state.scatterSlotIndex * 1.5;
          targetRx = prefersReducedMotion ? 0 : -currentY * 6;
          targetRy = prefersReducedMotion ? 0 : currentX * 8;
        } else if (isDragging) {
          targetScale = Math.max(slot.scale * 1.16, 0.32);
          targetRot = slot.rot + m.dragRot + Math.max(-10, Math.min(10, m.vx * 0.007));
          targetTx = 0;
          targetTy = 0;
          targetTz = 26;
          targetRx = prefersReducedMotion
            ? 0
            : Math.max(-16, Math.min(16, -m.vy * 0.014));
          targetRy = prefersReducedMotion
            ? 0
            : Math.max(-16, Math.min(16, m.vx * 0.014));
        } else {
          const hoverBoost = !isActive && !isGliding && isHovered ? 1.18 : 1;
          targetScale = slot.scale * hoverBoost;
          targetRot = isActive ? slot.rot : slot.rot + m.dragRot;
          targetTx = isActive || isGliding || prefersReducedMotion ? 0 : -currentX * slot.depth;
          targetTy = isActive || isGliding || prefersReducedMotion ? 0 : -currentY * slot.depth;
          targetTz = isGliding ? 8 : 0;
          targetRx = isActive
            ? prefersReducedMotion
              ? 0
              : -currentY * 9
            : isGliding
              ? Math.max(-12, Math.min(12, slot.rx - m.vy * 0.008))
              : slot.rx;
          targetRy = isActive
            ? prefersReducedMotion
              ? 0
              : currentX * 11
            : isGliding
              ? Math.max(-12, Math.min(12, slot.ry + m.vx * 0.008))
              : slot.ry;
        }

        if (prefersReducedMotion) {
          m.scale = targetScale;
          m.rot = targetRot;
          m.rx = targetRx;
          m.ry = targetRy;
          m.tx = targetTx;
          m.ty = targetTy;
          m.tz = targetTz;
        } else {
          const scaleLambda = isDragging ? 16 : isHovered ? 12 : 8;
          m.scale = Math.abs(targetScale - m.scale) < 0.0002 ? targetScale : damp(m.scale, targetScale, scaleLambda, dt);
          m.rot = Math.abs(targetRot - m.rot) < 0.015 ? targetRot : damp(m.rot, targetRot, isDragging || isGliding ? 14 : 8, dt);
          m.rx = Math.abs(targetRx - m.rx) < 0.015 ? targetRx : damp(m.rx, targetRx, stacked || isActive || isDragging ? 14 : 8, dt);
          m.ry = Math.abs(targetRy - m.ry) < 0.015 ? targetRy : damp(m.ry, targetRy, stacked || isActive || isDragging ? 14 : 8, dt);
          m.tx = Math.abs(targetTx - m.tx) < 0.02 ? targetTx : damp(m.tx, targetTx, stacked ? 8.5 : 10, dt);
          m.ty = Math.abs(targetTy - m.ty) < 0.02 ? targetTy : damp(m.ty, targetTy, stacked ? 8.5 : 10, dt);
          m.tz = Math.abs(targetTz - m.tz) < 0.02 ? targetTz : damp(m.tz, targetTz, isDragging ? 16 : 8.5, dt);
        }

        const tiltEl = tiltRefs.current.get(state.id);
        if (tiltEl) {
          if (
            Number.isNaN(m.lastScale) ||
            Math.abs(m.tx - m.lastTx) >= 0.02 ||
            Math.abs(m.ty - m.lastTy) >= 0.02 ||
            Math.abs(m.tz - m.lastTz) >= 0.02 ||
            Math.abs(m.scale - m.lastScale) >= 0.0004 ||
            Math.abs(m.rot - m.lastRot) >= 0.02 ||
            Math.abs(m.rx - m.lastRx) >= 0.02 ||
            Math.abs(m.ry - m.lastRy) >= 0.02
          ) {
            tiltEl.style.transform = `translate3d(${m.tx.toFixed(2)}px, ${m.ty.toFixed(2)}px, ${m.tz.toFixed(2)}px) scale(${m.scale.toFixed(4)}) rotate(${m.rot.toFixed(2)}deg) rotateX(${m.rx.toFixed(2)}deg) rotateY(${m.ry.toFixed(2)}deg)`;
            m.lastTx = m.tx;
            m.lastTy = m.ty;
            m.lastTz = m.tz;
            m.lastScale = m.scale;
            m.lastRot = m.rot;
            m.lastRx = m.rx;
            m.lastRy = m.ry;
          }

          if (!prefersReducedMotion && (isActive || (stacked && state.scatterSlotIndex === 0))) {
            const flipSweep = Math.sin((m.flipAngle / 180) * Math.PI) * 32;
            const holoX = Math.round(Math.max(0, Math.min(100, 50 + currentX * 42 + flipSweep)) * 10) / 10;
            const holoY = Math.round(Math.max(0, Math.min(100, 50 + currentY * 42)) * 10) / 10;
            if (Number.isNaN(m.lastHoloX) || Math.abs(holoX - m.lastHoloX) >= 0.2 || Math.abs(holoY - m.lastHoloY) >= 0.2) {
              tiltEl.style.setProperty('--holo-pos', `${holoX}% ${holoY}%`);
              m.lastHoloX = holoX;
              m.lastHoloY = holoY;
            }
          }
        }

        // Critically-damped spring physics for silky 3D card flip
        const targetFlip = state.isFlipped ? 180 : 0;
        const flipEl = flipRefs.current.get(state.id);
        if (flipEl) {
          if (prefersReducedMotion) {
            if (m.flipAngle !== targetFlip) {
              m.flipAngle = targetFlip;
              m.flipVelocity = 0;
              flipEl.style.transform = `rotateY(${targetFlip}deg)`;
            }
          } else {
            const diff = targetFlip - m.flipAngle;
            if (Math.abs(diff) > 0.04 || Math.abs(m.flipVelocity) > 0.04) {
              const subSteps = 2;
              const subDt = dt / subSteps;
              const stiffness = 155;
              const damping = 24.8;
              for (let s = 0; s < subSteps; s++) {
                const force = (targetFlip - m.flipAngle) * stiffness;
                const drag = m.flipVelocity * damping;
                m.flipVelocity += (force - drag) * subDt;
                m.flipAngle += m.flipVelocity * subDt;
              }

              const clampedDeg = Math.max(0, Math.min(180, m.flipAngle));
              const progressRad = (clampedDeg / 180) * Math.PI;
              const arcSin = Math.sin(progressRad);
              const liftZ = arcSin * 46;
              const scalePop = 1 + arcSin * 0.045;
              const pitchArc = arcSin * 3.5;

              flipEl.style.transform = `translate3d(0, 0, ${liftZ.toFixed(2)}px) rotateY(${m.flipAngle.toFixed(2)}deg) rotateX(${pitchArc.toFixed(2)}deg) scale(${scalePop.toFixed(4)})`;
            } else if (m.flipAngle !== targetFlip) {
              m.flipAngle = targetFlip;
              m.flipVelocity = 0;
              flipEl.style.transform = `rotateY(${targetFlip}deg)`;
            }
          }
        }
      }

      if (finishedGlides.length > 0) {
        finishedGlides.forEach((id) => glidingIdsRef.current.delete(id));
        setGlidingMap((prev) => {
          const next = { ...prev };
          finishedGlides.forEach((id) => {
            delete next[id];
          });
          return next;
        });
      }

      frameId = window.requestAnimationFrame(animateScene);
    };

    const handleBlur = () => endDragSession();
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', endDragSession);
    window.addEventListener('pointercancel', endDragSession);
    window.addEventListener('blur', handleBlur);
    sceneEl?.addEventListener('mouseleave', handleSceneLeave);
    frameId = window.requestAnimationFrame(animateScene);

    const glintTimeouts = glintTimeoutsRef.current;

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener('resize', updateStageSize);
      }
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', endDragSession);
      window.removeEventListener('pointercancel', endDragSession);
      window.removeEventListener('blur', handleBlur);
      sceneEl?.removeEventListener('mouseleave', handleSceneLeave);
      window.cancelAnimationFrame(frameId);
      if (suppressClickTimerRef.current !== null) {
        window.clearTimeout(suppressClickTimerRef.current);
      }
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
      timeoutsRef.current = [];
      burstTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
      burstTimeoutsRef.current = [];
      glintTimeouts.forEach((id) => window.clearTimeout(id));
      glintTimeouts.clear();
    };
  }, []);

  const handleCardPointerDown = useCallback(
    (cardId: number, e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (isStackedRef.current || activeCardIdRef.current === cardId) return;
      if (isSwappingRef.current) return;

      const m = motionRef.current.get(cardId);
      if (m) {
        m.vx = 0;
        m.vy = 0;
        m.dragRotVel = 0;
      }

      dragSessionRef.current = {
        cardId,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        lastTime: performance.now(),
        startDragX: m?.dragX ?? 0,
        startDragY: m?.dragY ?? 0,
        active: false,
        vx: 0,
        vy: 0,
      };
    },
    []
  );

  const handleCardClick = useCallback(
    (clickedId: number) => {
      if (suppressClickCardIdRef.current === clickedId) {
        suppressClickCardIdRef.current = null;
        return;
      }

      triggerPressGlint(clickedId);

      if (isStackedRef.current) {
        scatterDeck();
        return;
      }

      const clickedCard = cardsRef.current.find((c) => c.id === clickedId);
      if (!clickedCard) return;

      const currentActiveId = activeCardIdRef.current;

      // Case 1: Clicking the card currently in the center flips it
      if (currentActiveId === clickedId) {
        cardFoley.playFlip();
        setCards((prev) =>
          prev.map((c) =>
            c.id === clickedId ? { ...c, isFlipped: !c.isFlipped } : c
          )
        );
        return;
      }

      if (isSwappingRef.current) return;
      isSwappingRef.current = true;
      cardFoley.playSwap();

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      hoveredMapRef.current[clickedId] = false;
      setMovedOrder((prev) => prev.filter((id) => id !== clickedId));
      if (glidingIdsRef.current.has(clickedId)) {
        glidingIdsRef.current.delete(clickedId);
        setGlidingMap((prev) => {
          const next = { ...prev };
          delete next[clickedId];
          return next;
        });
      }

      // Case 2: Center is empty (scattered mode) -> bring picked card straight to center
      if (currentActiveId === null) {
        setActiveCardId(clickedId);

        const settleTimer = window.setTimeout(
          () => {
            isSwappingRef.current = false;
          },
          prefersReducedMotion ? 0 : 420
        );
        timeoutsRef.current.push(settleTimer);
        return;
      }

      // Case 3: Another card is already in center -> swap slots smoothly in 2 beats
      const vacatedSlotIndex = clickedCard.scatterSlotIndex;
      hoveredMapRef.current[currentActiveId] = false;

      setCards((prev) =>
        prev.map((c) => {
          if (c.id === currentActiveId) {
            return { ...c, scatterSlotIndex: vacatedSlotIndex, isFlipped: false };
          }
          return c;
        })
      );

      const bringForward = () => {
        hoveredMapRef.current[clickedId] = false;
        setActiveCardId(clickedId);

        const settleTimer = window.setTimeout(
          () => {
            isSwappingRef.current = false;
          },
          prefersReducedMotion ? 0 : 420
        );
        timeoutsRef.current.push(settleTimer);
      };

      if (prefersReducedMotion) {
        bringForward();
      } else {
        const beatTimer = window.setTimeout(bringForward, 120);
        timeoutsRef.current.push(beatTimer);
      }
    },
    [scatterDeck, triggerPressGlint]
  );

  const handleApplyCustomization = useCallback(
    (
      edition: EditionOption,
      message: string,
      signature: string,
      finish: CardFinishOption
    ) => {
      const targetId = activeCardIdRef.current;
      if (targetId === null) {
        setIsModalOpen(false);
        return;
      }
      const currentCard = cardsRef.current.find((c) => c.id === targetId);
      if (currentCard && !currentCard.isFlipped) {
        cardFoley.playFlip();
      }
      setCards((prev) =>
        prev.map((c) =>
          c.id === targetId
            ? { ...c, edition, message, signature, finish, isFlipped: true }
            : c
        )
      );
      setIsModalOpen(false);
    },
    []
  );

  const activeCard =
    activeCardId !== null ? cards.find((c) => c.id === activeCardId) : undefined;
  const isEmptyCenter = !isStacked && activeCardId === null;
  const isActiveLiked = Boolean(activeCard?.isLiked);

  return (
    <main
      ref={sceneRef}
      id="scene"
      aria-label="Interactive 3D Gift Card Scene"
      className={`scene-stage${isStacked ? ' is-stacked' : ''} relative min-h-screen w-full bg-light-surface-container-lowest overflow-hidden select-none`}
    >
      <SharedSvgDefs />

      {/* Subtle Empty-Center Prompt After Scattering */}
      <div
        aria-live="polite"
        className={`pointer-events-none absolute inset-0 flex items-center justify-center z-10 transition-opacity duration-500 ${
          isEmptyCenter ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <p className="font-display text-title-lg text-light-on-surface-variant/65 tracking-tight">
          Choisissez une carte
        </p>
      </div>

      {/* Unified Interactive 3D Gift Cards Stage */}
      <div id="cards-stage" className="relative w-full min-h-screen">
        {cards.map((card, index) => {
          const glint = glintMap[card.id];
          const movedRank = movedOrder.indexOf(card.id);
          const customZIndex = movedRank !== -1 ? 21 + movedRank : undefined;
          return (
            <GiftCardItem
              key={card.id}
              card={card}
              index={index}
              totalCards={cards.length}
              scatterSlot={scatterSlots[card.scatterSlotIndex]}
              isStacked={isStacked}
              isActive={!isStacked && activeCardId === card.id}
              isEntering={false}
              isDragging={draggingCardId === card.id}
              isGliding={Boolean(glidingMap[card.id])}
              customZIndex={customZIndex}
              isGlinting={Boolean(glint?.active)}
              glintTick={glint?.tick ?? 0}
              onCardClick={handleCardClick}
              onCardPointerDown={handleCardPointerDown}
              onHoverChange={handleHoverChange}
              registerCardRef={registerCardRef}
              registerTiltRef={registerTiltRef}
              registerFlipRef={registerFlipRef}
              registerSheenRef={registerSheenRef}
            />
          );
        })}
      </div>

      <FrostParticlesBurst bursts={frostBursts} />

      {/* Minimal Floating Action Bar */}
      <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-[70] flex flex-wrap items-center justify-center gap-2.5 max-w-[94vw]">
        {isStacked ? (
          <button
            id="btn-scatter-deck"
            type="button"
            onClick={scatterDeck}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-inverse-surface text-light-inverse-on-surface border border-light-outline-variant shadow-xl hover:bg-light-secondary hover:text-light-on-secondary font-label text-label-lg transition-colors duration-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              shuffle
            </span>
            <span>Éparpiller la pile</span>
          </button>
        ) : (
          <>
            {activeCardId !== null && (
              <button
                id="btn-like-crystallize"
                type="button"
                aria-pressed={isActiveLiked}
                onClick={handleToggleCrystallize}
                className={
                  isActiveLiked
                    ? 'inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-secondary text-light-on-secondary border border-light-secondary shadow-xl hover:bg-light-secondary-container font-label text-label-lg transition-colors duration-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary cursor-pointer whitespace-nowrap shrink-0'
                    : 'inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-xl hover:bg-light-surface-container font-label text-label-lg transition-colors duration-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary cursor-pointer whitespace-nowrap shrink-0'
                }
              >
                <span
                  className={
                    isActiveLiked
                      ? 'material-symbols-outlined text-title-md text-light-on-secondary'
                      : 'material-symbols-outlined text-title-md text-light-secondary-container'
                  }
                  style={{
                    fontVariationSettings: isActiveLiked
                      ? "'FILL' 1, 'wght' 500"
                      : "'FILL' 0, 'wght' 500",
                  }}
                  aria-hidden="true"
                >
                  favorite
                </span>
                <span>
                  {isActiveLiked ? 'Figée dans le temps' : 'Figer dans le temps'}
                </span>
              </button>
            )}

            {activeCardId !== null && (
              <button
                id="btn-scatter-again"
                type="button"
                onClick={scatterDeck}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-xl hover:bg-light-surface-container font-label text-label-lg transition-colors duration-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary cursor-pointer whitespace-nowrap shrink-0"
              >
                <span
                  className="material-symbols-outlined text-title-md text-light-secondary"
                  aria-hidden="true"
                >
                  shuffle
                </span>
                <span>Tout éparpiller</span>
              </button>
            )}

            <button
              id="btn-gather-deck"
              type="button"
              onClick={gatherDeck}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-xl hover:bg-light-surface-container font-label text-label-lg transition-colors duration-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary cursor-pointer whitespace-nowrap shrink-0"
            >
              <span
                className="material-symbols-outlined text-title-md text-light-secondary"
                aria-hidden="true"
              >
                layers
              </span>
              <span>Rassembler la pile</span>
            </button>

            {activeCardId !== null && (
              <button
                id="btn-open-customize"
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-inverse-surface text-light-inverse-on-surface border border-light-outline-variant shadow-xl hover:bg-light-secondary hover:text-light-on-secondary font-label text-label-lg transition-colors duration-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary cursor-pointer whitespace-nowrap shrink-0"
              >
                <span
                  className="material-symbols-outlined text-title-md text-light-secondary-container group-hover:text-light-on-secondary transition-colors"
                  aria-hidden="true"
                >
                  edit_note
                </span>
                <span>Personnaliser la carte</span>
              </button>
            )}
          </>
        )}

        <button
          id="btn-toggle-audio"
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? 'Activer les effets sonores' : 'Couper les effets sonores'}
          aria-pressed={isMuted}
          title={isMuted ? 'Son coupé' : 'Son activé'}
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-xl hover:bg-light-surface-container transition-colors duration-card-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary cursor-pointer shrink-0"
        >
          <span
            className="material-symbols-outlined text-title-md text-light-on-surface-variant"
            aria-hidden="true"
          >
            {isMuted ? 'volume_off' : 'volume_up'}
          </span>
        </button>
      </div>

      <CustomizeModal
        isOpen={isModalOpen}
        activeCard={activeCard}
        onClose={() => setIsModalOpen(false)}
        onApply={handleApplyCustomization}
      />
    </main>
  );
}
