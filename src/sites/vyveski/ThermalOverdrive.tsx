import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

/** 2px GPU-composited scroll progress hairline fixed to the viewport top. */
export function ScrollHairline() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 280, damping: 32, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] origin-left bg-pink"
      style={{ scaleX }}
    />
  );
}

/**
 * Hero focal moment for window repair / glazing ("Тепловизор и оттаивающее окно").
 * Dragging or clicking the spring-damped divider melts frost & condensation into clear warm glass.
 */
export function ThermalWindowCard({
  src,
  alt,
  caption,
  onZoom,
}: {
  src: string;
  alt: string;
  caption: string;
  onZoom?: () => void;
}) {
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const touchedRef = useRef(false);
  const draggingRef = useRef(false);

  // Percentage of the card covered by the "До ремонта" frosted layer (0 = fully repaired/warm, 100 = fully frosted)
  const rawSplit = useMotionValue(reduced ? 44 : 74);
  const springSplit = useSpring(rawSplit, { stiffness: 260, damping: 28, mass: 0.72 });
  const [pct, setPct] = useState(reduced ? 44 : 74);

  // Sync numeric readout for accessible aria-valuenow & temperature display
  useEffect(() => {
    const unsub = springSplit.on('change', (v) => setPct(Math.round(v)));
    return () => unsub();
  }, [springSplit]);

  // Subtle one-time authored entrance sweep so visitors immediately perceive interactivity
  useEffect(() => {
    if (reduced) return;
    const t = window.setTimeout(() => {
      if (!touchedRef.current) rawSplit.set(42);
    }, 520);
    return () => window.clearTimeout(t);
  }, [rawSplit, reduced]);

  const clipPath = useTransform(springSplit, (v) => `inset(0 ${100 - v}% 0 0)`);
  const handleLeft = useTransform(springSplit, (v) => `${v}%`);
  const coldOpacity = useTransform(springSplit, [8, 26], [0, 1]);
  const warmOpacity = useTransform(springSplit, [74, 92], [1, 0]);

  const setFromPointer = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const next = Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100));
    rawSplit.set(next);
  };

  // Interpolated frame temperature: 100% frost -> -4°C, 0% frost -> +23°C
  const temp = Math.round(23 - (pct / 100) * 27);
  const tempStr = temp > 0 ? `+${temp}°C` : `${temp}°C`;
  const isWarm = pct < 50;

  return (
    <figure className="card-surface m-0 flex h-full flex-col overflow-hidden rounded-[16px]">
      <div
        ref={stageRef}
        className="relative min-h-[260px] w-full flex-1 select-none overflow-hidden bg-bg-3 touch-none cursor-ew-resize"
        onPointerDown={(e) => {
          touchedRef.current = true;
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          setFromPointer(e.clientX);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) setFromPointer(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
      >
        {/* Base layer: warm, crystal-clear repaired window */}
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="pointer-events-none block h-full w-full object-cover"
        />

        {/* Cold / frosted layer ("До ремонта") clipped dynamically by springSplit */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ clipPath }}
        >
          <img
            src={src}
            alt=""
            draggable={false}
            className="block h-full w-full object-cover"
            style={{ filter: 'blur(6px) saturate(0.55) brightness(0.92) hue-rotate(8deg)', transform: 'scale(1.03)' }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(120% 90% at 15% 20%, rgba(215, 236, 250, 0.56), rgba(148, 196, 230, 0.24) 55%, rgba(16, 48, 78, 0.32) 100%)',
            }}
          />
          {/* Subtle winter frost crystals shimmer along the upper edge */}
          <div
            className="absolute inset-0"
            style={{
              boxShadow: 'inset 0 0 42px rgba(186, 224, 250, 0.55)',
            }}
          />
        </motion.div>

        {/* Cold & Warm live corner badges */}
        <motion.div
          style={{ opacity: coldOpacity }}
          className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-[#0f2538]/82 px-3 py-1 text-[12px] font-semibold text-[#d8efff] backdrop-blur-md"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#6ec5ff]" />
          <span>До: продувание</span>
        </motion.div>

        <motion.div
          style={{ opacity: warmOpacity }}
          className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-[#0f2e25]/82 px-3 py-1 text-[12px] font-semibold text-[#d9f7eb] backdrop-blur-md"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" />
          <span>После: +23°C</span>
        </motion.div>

        {/* Spring-damped vertical divider + accessible tactile handle */}
        <motion.div
          className="pointer-events-none absolute inset-y-0 z-10 w-[2px] -translate-x-1/2 bg-white/95"
          style={{
            left: handleLeft,
            boxShadow: '0 0 18px rgba(15, 37, 56, 0.45)',
          }}
        >
          <button
            type="button"
            role="slider"
            aria-label="Сравнить окно до и после ремонта"
            aria-valuemin={4}
            aria-valuemax={96}
            aria-valuenow={pct}
            onPointerDown={(e) => {
              e.stopPropagation();
              touchedRef.current = true;
              draggingRef.current = true;
              stageRef.current?.setPointerCapture(e.pointerId);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                touchedRef.current = true;
                const delta = e.key === 'ArrowLeft' ? -10 : 10;
                rawSplit.set(Math.max(4, Math.min(96, rawSplit.get() + delta)));
              }
            }}
            className="pointer-events-auto ui-focus absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full border border-white/80 bg-white text-[#10202e] shadow-[0_6px_20px_rgba(12,24,38,0.28)] transition-transform active:scale-95"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
            </svg>
          </button>
        </motion.div>
      </div>

      {/* Interactive bottom control strip: quick toggles + live frame temperature */}
      <figcaption className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] bg-bg-2 px-4 py-3 text-[13px]">
        <div className="flex items-center gap-1.5" role="group" aria-label="Режим окна">
          <button
            type="button"
            onClick={() => {
              touchedRef.current = true;
              rawSplit.set(84);
            }}
            className="ui-focus cursor-pointer rounded-full border px-2.5 py-1 text-[12px] font-semibold transition-colors"
            style={
              !isWarm
                ? { background: '#173854', color: '#ffffff', borderColor: '#173854' }
                : { background: 'var(--bg-3)', color: 'var(--tx-2)', borderColor: 'var(--line)' }
            }
          >
            До ремонта
          </button>
          <button
            type="button"
            onClick={() => {
              touchedRef.current = true;
              rawSplit.set(12);
            }}
            className="ui-focus cursor-pointer rounded-full border px-2.5 py-1 text-[12px] font-semibold transition-colors"
            style={
              isWarm
                ? { background: 'var(--pink)', color: '#ffffff', borderColor: 'var(--pink)' }
                : { background: 'var(--bg-3)', color: 'var(--tx-2)', borderColor: 'var(--line)' }
            }
          >
            После ремонта
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span
            className="font-bold tabular-nums transition-colors"
            style={{ color: isWarm ? 'var(--pink)' : '#2563eb' }}
            title={caption}
          >
            У рамы: {tempStr}
          </span>
          {onZoom && (
            <button
              type="button"
              onClick={onZoom}
              className="ui-focus cursor-pointer rounded-[6px] border border-[var(--line)] bg-bg-3 px-2 py-1 text-[12px] font-medium text-tx-2 hover:text-tx"
              aria-label={`Увеличить фото: ${caption}`}
            >
              Фото
            </button>
          )}
        </div>
      </figcaption>
    </figure>
  );
}
