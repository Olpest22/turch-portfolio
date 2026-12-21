import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import { DemoBadge } from '@/shared/DemoBadge';
import { BASE } from '@/lib/base';
import { brandOr, cityOr, EMBED } from '@/shared/brand';

const BRAND = brandOr('ЖАР');
const CITY = cityOr('Владивосток');
const IMG = (name: string) => `${BASE}img/zhar/${name}`;

const formatPrice = (n: number) => `${n.toLocaleString('ru-RU')}\u00A0₽`;

/* ───────────── Crisp uniform-stroke SVG icons (no raw Unicode arrows or emoji) ───────────── */
function IconFlame({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.7 2.4c.5 3.6 4.8 5.4 4.8 10.2A5.5 5.5 0 0 1 6.5 12.6c0-2.4 1.3-4.6 2.8-6.1.2 1.8 1.2 2.7 2 2.9-.5-2.6.2-5 1.4-7Z" />
    </svg>
  );
}
function IconBag({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M6 8h12l-1 12H7L6 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}
function IconPlus({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className={className}>
      <path d="M10 4v12M4 10h12" />
    </svg>
  );
}
function IconCheck({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="m4.5 10.5 3.5 3.5 7.5-8" />
    </svg>
  );
}
function IconClose({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className={className}>
      <path d="M5 5l10 10M15 5 5 15" />
    </svg>
  );
}

/* ───────────── Data ───────────── */
type CartItem = { id: string; title: string; detail: string; price: number; weight: number; qty: number };

const CALLOUTS = [
  {
    id: 'meat',
    title: 'Мясо с живого угля — 180 г',
    desc: 'Маринад 12 ч в копчёной паприке и зире, жарка на берёзовых углях.',
    range: [0.36, 0.50] as [number, number],
    desktopPos: 'lg:left-8 lg:top-[22%] xl:left-14',
  },
  {
    id: 'lavash',
    title: 'Крафтовый лаваш — 240°C',
    desc: 'Классический, сырный с чеддером или угольный. Ровный хруст с гриля.',
    range: [0.48, 0.62] as [number, number],
    desktopPos: 'lg:right-8 lg:top-[24%] xl:right-14',
  },
  {
    id: 'sauce',
    title: 'Два авторских соуса',
    desc: 'Греческий йогурт с чесноком и печёный чили — полностью без майонеза.',
    range: [0.60, 0.74] as [number, number],
    desktopPos: 'lg:left-8 lg:bottom-[14%] xl:left-14',
  },
  {
    id: 'veg',
    title: 'Свежая резка каждые 2 ч',
    desc: 'Томаты, хрустящий айсберг, красный лук и свежий базилик.',
    range: [0.72, 0.86] as [number, number],
    desktopPos: 'lg:right-8 lg:bottom-[14%] xl:right-14',
  },
] as const;

const MENU = [
  {
    id: 'classic',
    title: 'Классика на углях',
    sub: 'Куриное бедро с мангала, томаты, айсберг, двойной чесночный соус и хрустящий лаваш.',
    weight: 420,
    price: 390,
    img: 'hero.webp',
    badge: 'Хит продаж',
  },
  {
    id: 'cheese',
    title: 'Сырная лава',
    sub: 'Сырный лаваш, сочная курица с угля, расплавленный чеддер, зелень и сливочный соус.',
    weight: 460,
    price: 450,
    img: 'cheese.webp',
    badge: 'Тягучий чеддер',
  },
  {
    id: 'spicy',
    title: 'Чёрный чили-биф',
    sub: 'Угольный лаваш, мраморная говядина на гриле, кольца халапеньо, красный лук и огненный чили-соус.',
    weight: 480,
    price: 520,
    img: 'spicy.webp',
    badge: 'Острый',
  },
] as const;

const BASES = [
  { id: 'classic', name: 'Классический лаваш', price: 0, weight: 0, img: 'hero.webp' },
  { id: 'cheese', name: 'Сырный лаваш', price: 50, weight: 20, img: 'cheese.webp' },
  { id: 'black', name: 'Угольный чёрный', price: 60, weight: 20, img: 'spicy.webp' },
] as const;

const MEATS = [
  { id: 'chicken', name: 'Курица с угля', price: 390, weight: 420 },
  { id: 'beef', name: 'Мраморная говядина', price: 510, weight: 450 },
  { id: 'falafel', name: 'Хрустящий фалафель', price: 370, weight: 400 },
] as const;

const SPICES = [
  { id: 0, name: 'Нежная' },
  { id: 1, name: 'Пряная' },
  { id: 2, name: 'Острая чили' },
  { id: 3, name: 'Огненная' },
] as const;

const EXTRAS = [
  { id: 'cheddar', name: 'Двойной чеддер', price: 70, weight: 45 },
  { id: 'jalapeno', name: 'Халапеньо', price: 50, weight: 25 },
  { id: 'bacon', name: 'Бекон на углях', price: 90, weight: 40 },
  { id: 'double-meat', name: 'Двойное мясо', price: 140, weight: 110 },
] as const;

/* ───────────── Scroll Progress Ember Line ───────────── */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 280, damping: 32, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed inset-x-0 top-0 z-50 h-[2px] bg-fire"
    />
  );
}

/* ───────────── Fixed Ultra-Clean Header ───────────── */
function Header({ count, total, onOpenCart }: { count: number; total: number; onOpenCart: () => void }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--line)] bg-bg/80 backdrop-blur-md">
      <div className="wrap flex h-[68px] items-center justify-between gap-4">
        <a href="#" className="ui-focus flex items-center gap-2.5 text-tx no-underline">
          <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-fire text-white">
            <IconFlame className="h-4 w-4" />
          </span>
          <span className="font-display text-[18px] font-black tracking-[-0.03em]">{BRAND}</span>
        </a>
        <nav aria-label="Разделы" className="hidden items-center gap-7 text-[15px] font-medium text-tx-2 md:flex">
          <a href="#anatomy" className="ui-dim ui-focus text-inherit no-underline hover:text-tx">Состав</a>
          <a href="#menu" className="ui-dim ui-focus text-inherit no-underline hover:text-tx">Меню</a>
          <a href="#builder" className="ui-dim ui-focus text-inherit no-underline hover:text-tx">Собрать свою</a>
          <a href="#delivery" className="ui-dim ui-focus text-inherit no-underline hover:text-tx">Доставка</a>
        </nav>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenCart}
            className={`btn ui-focus text-[14px] ${count > 0 ? 'btn-fire' : 'btn-ghost'}`}
            style={{ height: 40, padding: '0 16px' }}
          >
            <IconBag className="h-4 w-4" />
            <span>{count > 0 ? `${count} шт — ${formatPrice(total)}` : 'Заказ'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

/* ───────────── Scroll-driven Callout Card ───────────── */
function ScrollCallout({
  item,
  progress,
}: {
  item: (typeof CALLOUTS)[number];
  progress: MotionValue<number>;
}) {
  const [start, end] = item.range;
  const opacity = useTransform(progress, [start, end], [0, 1]);
  const y = useTransform(progress, [start, end], [24, 0]);
  return (
    <motion.div
      style={{ opacity, y }}
      className={`zhar-card bg-bg-2/95 p-3.5 backdrop-blur-sm sm:p-4 lg:absolute lg:z-30 lg:w-[270px] ${item.desktopPos}`}
    >
      <div className="text-[14px] font-bold leading-snug text-tx">{item.title}</div>
      <p className="m-0 mt-1 text-[12px] leading-relaxed text-tx-2 sm:text-[13px]">{item.desc}</p>
    </motion.div>
  );
}

/* ───────────── Sticky Object-First Hero → Scroll Deconstruction Stage (230vh) ───────────── */
function HeroScrollStage() {
  const stageRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: stageRef, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });

  /* Layer 1: Giant background brand word */
  const wordScale = useTransform(p, [0, 0.55], [1, 1.18]);
  const wordY = useTransform(p, [0, 0.55], [0, -90]);
  const wordOpacity = useTransform(p, [0, 0.55], [0.13, 0.03]);

  /* Layer 2: Center hero shawarma — undisputed focal object */
  const heroRotate = useTransform(p, [0, 0.5, 1], [-8, 6, 12]);
  const heroScale = useTransform(p, [0, 0.5, 1], [1, 1.08, 0.96]);
  const heroY = useTransform(p, [0, 0.5, 1], [0, -18, -34]);

  /* Layer 3: Orbiting cutout ingredients (scroll-only expansion) */
  const basilX = useTransform(p, [0, 1], [0, -76]);
  const basilY = useTransform(p, [0, 1], [0, -56]);
  const basilRotate = useTransform(p, [0, 1], [-14, 32]);

  const chiliX = useTransform(p, [0, 1], [0, 82]);
  const chiliY = useTransform(p, [0, 1], [0, 62]);
  const chiliRotate = useTransform(p, [0, 1], [12, -28]);

  const basil2X = useTransform(p, [0, 1], [0, 68]);
  const basil2Y = useTransform(p, [0, 1], [0, -48]);
  const basil2Rotate = useTransform(p, [0, 1], [35, -20]);

  const chili2X = useTransform(p, [0, 1], [0, -64]);
  const chili2Y = useTransform(p, [0, 1], [0, 52]);
  const chili2Rotate = useTransform(p, [0, 1], [-24, 18]);

  /* Layer 4A: Bottom hero caption bar fades out smoothly as deconstruction starts */
  const captionOpacity = useTransform(p, [0, 0.30, 0.42], [1, 1, 0]);
  const captionY = useTransform(p, [0, 0.42], [0, 36]);

  /* Layer 4B: Callouts wrapper pointer-events/visibility on mobile */
  const calloutGroupOpacity = useTransform(p, [0.34, 0.40], [0, 1]);

  return (
    <section ref={stageRef} className="relative h-[230vh] bg-bg" aria-label="Главный экран и состав">
      {/* Anchor target for header "Состав" link — lands straight in the deconstructed view */}
      <div id="anatomy" aria-hidden="true" className="pointer-events-none absolute left-0 top-[48%] h-px w-px" />

      <div className="sticky top-0 flex h-svh min-h-[640px] w-full flex-col justify-between overflow-hidden pt-[68px]">
        {/* Central Poster Stage */}
        <div className="relative flex flex-1 items-center justify-center px-4">
          <div aria-hidden="true" className="ember-glow pointer-events-none absolute left-1/2 top-1/2 h-[72vw] max-h-[680px] w-[72vw] max-w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full" />

          {/* Layer 1: Giant Display Word Behind Shawarma */}
          <motion.div
            aria-hidden="true"
            style={{ scale: wordScale, y: wordY, opacity: wordOpacity }}
            className="poster-word pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 select-none text-tx"
          >
            {BRAND}
          </motion.div>

          {/* Layer 3a: Back accent basil (top-right) */}
          <motion.img
            src={IMG('basil.webp')}
            alt=""
            aria-hidden="true"
            style={{ x: basil2X, y: basil2Y, rotate: basil2Rotate }}
            className="png-ingredient pointer-events-none absolute right-[8%] top-[14%] z-10 w-[56px] opacity-85 sm:right-[14%] sm:w-[76px] lg:right-[22%]"
          />

          {/* Layer 3b: Back accent chili (bottom-left) */}
          <motion.img
            src={IMG('chili.webp')}
            alt=""
            aria-hidden="true"
            style={{ x: chili2X, y: chili2Y, rotate: chili2Rotate }}
            className="png-ingredient pointer-events-none absolute bottom-[12%] left-[7%] z-10 w-[54px] opacity-85 sm:left-[14%] sm:w-[72px] lg:left-[22%]"
          />

          {/* Layer 2: Hero Main Shawarma Cutout — undisputed #1 in the frame */}
          <motion.div
            style={{ rotate: heroRotate, scale: heroScale, y: heroY }}
            className="relative z-20 w-[88vw] max-w-[350px] sm:max-w-[480px] lg:max-w-[620px]"
          >
            <img
              src={IMG('hero.webp')}
              alt="Крафтовая шаурма на живых углях"
              className="png-float block h-auto w-full"
            />
          </motion.div>

          {/* Layer 3c: Foreground Basil (top-left) */}
          <motion.img
            src={IMG('basil.webp')}
            alt=""
            aria-hidden="true"
            style={{ x: basilX, y: basilY, rotate: basilRotate }}
            className="png-ingredient pointer-events-none absolute left-[6%] top-[10%] z-30 w-[76px] sm:left-[12%] sm:w-[108px] lg:left-[19%]"
          />

          {/* Layer 3d: Foreground Red Chili (bottom-right) */}
          <motion.img
            src={IMG('chili.webp')}
            alt=""
            aria-hidden="true"
            style={{ x: chiliX, y: chiliY, rotate: chiliRotate }}
            className="png-ingredient pointer-events-none absolute bottom-[6%] right-[5%] z-30 w-[82px] sm:right-[11%] sm:w-[116px] lg:right-[18%]"
          />

          {/* Layer 4B (Desktop): 4 corners around the centered wrap */}
          <div className="pointer-events-none absolute inset-0 hidden lg:block">
            <div className="wrap relative h-full">
              {CALLOUTS.map((item) => (
                <ScrollCallout key={item.id} item={item} progress={p} />
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Dock: Switches cleanly on scroll from Hero Caption -> Mobile 2x2 Callouts */}
        <div className="relative z-30 pb-6 sm:pb-8">
          {/* Layer 4A: Compact Hero Caption Bar (visible immediately at scrollY = 0) */}
          <motion.div
            style={{ opacity: captionOpacity, y: captionY }}
            className="wrap flex flex-col items-center gap-4 text-center lg:flex-row lg:items-end lg:justify-between lg:text-left"
          >
            <div>
              <h1 className="m-0 font-display text-[26px] font-extrabold leading-[1.08] tracking-[-0.03em] text-tx sm:text-[34px] lg:text-[42px]">
                Шаурма на&nbsp;живых углях
              </h1>
              <p className="m-0 mt-2 max-w-[46ch] text-[14px] leading-snug text-tx-2 sm:text-[15px] lg:text-[16px]">
                Берёзовый уголь, хрустящий лаваш и&nbsp;доставка по&nbsp;городу {CITY} за&nbsp;35&nbsp;минут.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-end">
              <div className="inline-flex h-[52px] items-center rounded-[12px] border border-[var(--line)] bg-bg-2 px-4 text-[14px] font-semibold tabular-nums text-tx">
                от&nbsp;390&nbsp;₽ <span className="ml-2 text-ember">420&nbsp;г</span>
              </div>
              <a href="#builder" className="btn btn-fire ui-focus">
                <IconFlame className="h-4 w-4" />
                Собрать свою
              </a>
            </div>
          </motion.div>

          {/* Layer 4B (Mobile / Tablet): Compact 2x2 deconstruction grid */}
          <motion.div
            style={{ opacity: calloutGroupOpacity }}
            className="wrap pointer-events-none absolute inset-x-0 bottom-5 grid grid-cols-2 gap-2.5 lg:hidden"
          >
            {CALLOUTS.map((item) => (
              <ScrollCallout key={item.id} item={item} progress={p} />
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Menu Section with Pure Scroll-Driven PNG Parallax ───────────── */
function MenuCard({
  m,
  idx,
  scrollYProgress,
  isAdded,
  onAdd,
}: {
  m: (typeof MENU)[number];
  idx: number;
  scrollYProgress: MotionValue<number>;
  isAdded: boolean;
  onAdd: () => void;
}) {
  const offsetY = useTransform(scrollYProgress, [0, 1], [22 + idx * 6, -22 - idx * 4]);
  const tilt = useTransform(scrollYProgress, [0, 1], [idx === 1 ? 3 : -4, idx === 1 ? -3 : 4]);

  return (
    <article className="zhar-card relative flex flex-col px-6 pb-6 pt-36 sm:pt-40">
      <div className="pointer-events-none absolute inset-x-0 -top-14 flex h-[196px] items-center justify-center sm:-top-16 sm:h-[212px]">
        <motion.img
          src={IMG(m.img)}
          alt={m.title}
          loading="lazy"
          style={{ y: offsetY, rotate: tilt }}
          className="png-float max-h-full max-w-[82%] object-contain"
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-bg-3 px-3 py-1 text-[12px] font-semibold text-ember">{m.badge}</span>
        <span className="text-[13px] font-medium tabular-nums text-tx-3">{m.weight} г</span>
      </div>

      <h3 className="m-0 mt-4 font-display text-[20px] font-bold leading-snug text-tx">{m.title}</h3>
      <p className="m-0 mt-2.5 text-[15px] leading-relaxed text-tx-2">{m.sub}</p>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--line)] pt-5 mt-6">
        <span className="font-display text-[22px] font-extrabold tabular-nums text-tx">{formatPrice(m.price)}</span>
        <button
          type="button"
          onClick={onAdd}
          className={`btn ui-focus text-[14px] ${isAdded ? 'bg-emerald-600 text-white' : 'btn-fire'}`}
          style={{ height: 44, padding: '0 16px' }}
        >
          {isAdded ? <IconCheck className="h-4 w-4" /> : <IconPlus className="h-4 w-4" />}
          {isAdded ? 'В заказе' : 'В заказ'}
        </button>
      </div>
    </article>
  );
}

function MenuSection({ onAdd }: { onAdd: (item: Omit<CartItem, 'qty'>) => void }) {
  const [addedId, setAddedId] = useState<string | null>(null);
  const menuRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: menuRef, offset: ['start end', 'end start'] });

  const handleAdd = (m: (typeof MENU)[number]) => {
    onAdd({ id: m.id, title: m.title, detail: `${m.weight} г`, price: m.price, weight: m.weight });
    setAddedId(m.id);
    window.setTimeout(() => setAddedId((cur) => (cur === m.id ? null : cur)), 1100);
  };

  return (
    <section ref={menuRef} id="menu" className="border-t border-[var(--line)] bg-bg-2 py-20 md:py-28" aria-labelledby="menu-title">
      <div className="wrap">
        <h2 id="menu-title" className="h2 m-0">Хиты с&nbsp;мангала</h2>
        <p className="m-0 mt-4 max-w-[50ch] text-[16px] text-tx-2 md:text-[17px]">
          Три фирменных рецепта, с&nbsp;которых стоит начать. Готовим сразу после заказа — никаких заготовок в&nbsp;микроволновке.
        </p>

        <div className="mt-20 grid gap-x-6 gap-y-20 md:grid-cols-3 md:gap-y-12">
          {MENU.map((m, idx) => (
            <MenuCard
              key={m.id}
              m={m}
              idx={idx}
              scrollYProgress={scrollYProgress}
              isAdded={addedId === m.id}
              onAdd={() => handleAdd(m)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── Interactive Shawarma Builder (Instant CSS states, scroll-only image parallax) ───────────── */
function Builder({ onAdd }: { onAdd: (item: Omit<CartItem, 'qty'>) => void }) {
  const [baseId, setBaseId] = useState<(typeof BASES)[number]['id']>('classic');
  const [meatId, setMeatId] = useState<(typeof MEATS)[number]['id']>('chicken');
  const [spiceId, setSpiceId] = useState<number>(1);
  const [extras, setExtras] = useState<string[]>(['cheddar']);
  const [justAdded, setJustAdded] = useState(false);

  const builderRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: builderRef, offset: ['start end', 'end start'] });
  const previewY = useTransform(scrollYProgress, [0, 1], [18, -18]);
  const previewRotate = useTransform(scrollYProgress, [0, 1], [-5, 5]);

  const base = BASES.find((b) => b.id === baseId)!;
  const meat = MEATS.find((m) => m.id === meatId)!;
  const spice = SPICES.find((s) => s.id === spiceId)!;
  const pickedExtras = EXTRAS.filter((e) => extras.includes(e.id));

  const price = meat.price + base.price + pickedExtras.reduce((s, e) => s + e.price, 0);
  const weight = meat.weight + base.weight + pickedExtras.reduce((s, e) => s + e.weight, 0);

  const toggleExtra = (id: string) =>
    setExtras((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const addCustom = () => {
    const detailParts = [base.name, meat.name, spice.name, ...pickedExtras.map((e) => e.name)];
    onAdd({
      id: `custom-${baseId}-${meatId}-${spiceId}-${extras.slice().sort().join(',')}`,
      title: `Своя шаурма (${meat.name})`,
      detail: detailParts.join(', '),
      price,
      weight,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <section ref={builderRef} id="builder" className="border-t border-[var(--line)] bg-bg py-20 md:py-28" aria-labelledby="builder-title">
      <div className="wrap">
        <h2 id="builder-title" className="h2 m-0">Собери свой {BRAND}</h2>
        <p className="m-0 mt-4 max-w-[54ch] text-[16px] text-tx-2 md:text-[17px]">
          Выберите лаваш, мясо, уровень остроты и&nbsp;добавки — цена и&nbsp;вес считаются сразу.
        </p>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
          {/* Controls */}
          <div className="zhar-card grid gap-7 bg-bg-2 p-6 md:p-8 lg:col-span-7">
            {/* Step 1: Lavash */}
            <div>
              <div className="text-[13px] font-semibold text-tx-3">Основа</div>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                {BASES.map((b) => {
                  const on = baseId === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBaseId(b.id)}
                      className={`ui-focus cursor-pointer rounded-[12px] border px-3.5 py-3 text-left transition-colors ${
                        on
                          ? 'border-fire bg-fire text-white'
                          : 'border-[var(--line)] bg-bg text-tx-2 hover:text-tx'
                      }`}
                    >
                      <span className="block text-[14px] font-semibold">{b.name}</span>
                      <span className={`mt-0.5 block text-[12px] tabular-nums ${on ? 'text-white/85' : 'text-tx-3'}`}>
                        {b.price > 0 ? `+${b.price} ₽` : 'В базе'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Meat */}
            <div>
              <div className="text-[13px] font-semibold text-tx-3">Начинка с угля</div>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                {MEATS.map((m) => {
                  const on = meatId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMeatId(m.id)}
                      className={`ui-focus cursor-pointer rounded-[12px] border px-3.5 py-3 text-left transition-colors ${
                        on
                          ? 'border-tx bg-tx text-bg'
                          : 'border-[var(--line)] bg-bg text-tx-2 hover:text-tx'
                      }`}
                    >
                      <span className="block text-[14px] font-semibold">{m.name}</span>
                      <span className={`mt-0.5 block text-[12px] tabular-nums ${on ? 'text-bg/75' : 'text-tx-3'}`}>
                        {formatPrice(m.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Spice */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-tx-3">Острота</span>
                <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-fire">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <IconFlame key={i} className={`h-3.5 w-3.5 ${i < spiceId ? 'text-fire' : 'text-tx-3/30'}`} />
                  ))}
                  <span className="ml-1">{spice.name}</span>
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {SPICES.map((s) => {
                  const on = spiceId === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSpiceId(s.id)}
                      className={`ui-focus cursor-pointer rounded-[12px] border px-3 py-2.5 text-center text-[13px] font-semibold transition-colors ${
                        on
                          ? 'border-fire bg-fire text-white'
                          : 'border-[var(--line)] bg-bg text-tx-2 hover:text-tx'
                      }`}
                    >
                      {s.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Extras */}
            <div>
              <div className="text-[13px] font-semibold text-tx-3">Добавки</div>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {EXTRAS.map((ex) => {
                  const on = extras.includes(ex.id);
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => toggleExtra(ex.id)}
                      aria-pressed={on}
                      className={`ui-focus flex cursor-pointer items-center justify-between rounded-[12px] border px-4 py-3 text-left transition-colors ${
                        on
                          ? 'border-ember/70 bg-ember/10 text-tx'
                          : 'border-[var(--line)] bg-bg text-tx-2 hover:text-tx'
                      }`}
                    >
                      <span className="text-[14px] font-medium">{ex.name}</span>
                      <span className="text-[13px] font-bold tabular-nums text-ember">+{ex.price} ₽</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Preview Card */}
          <div className="zhar-card flex flex-col bg-bg-2 p-6 md:p-8 lg:sticky lg:top-24 lg:col-span-5">
            <div className="relative flex h-[220px] items-center justify-center overflow-hidden rounded-[12px] bg-bg">
              <div aria-hidden="true" className="ember-glow pointer-events-none absolute inset-0 opacity-75" />
              <motion.img
                src={IMG(base.img)}
                alt={base.name}
                style={{ y: previewY, rotate: previewRotate }}
                className="png-float relative z-10 max-h-[190px] w-auto object-contain"
              />
            </div>

            <div className="mt-6 flex items-baseline justify-between gap-4">
              <h3 className="m-0 font-display text-[20px] font-bold text-tx">{meat.name}</h3>
              <span className="text-[14px] font-semibold tabular-nums text-ember">{weight} г</span>
            </div>
            <p className="m-0 mt-2 text-[14px] leading-relaxed text-tx-2">
              {base.name}, острота: {spice.name.toLowerCase()}
              {pickedExtras.length > 0 ? `, допы: ${pickedExtras.map((e) => e.name.toLowerCase()).join(', ')}` : ''}.
            </p>

            <div className="mt-6 flex items-center justify-between border-t border-[var(--line)] pt-5">
              <div>
                <div className="text-[12px] text-tx-3">Итого за порцию</div>
                <div className="font-display text-[30px] font-extrabold tabular-nums text-tx">{formatPrice(price)}</div>
              </div>
              <button
                type="button"
                onClick={addCustom}
                className={`btn ui-focus ${justAdded ? 'bg-emerald-600 text-white' : 'btn-fire'}`}
              >
                {justAdded ? <IconCheck className="h-4 w-4" /> : <IconPlus className="h-4 w-4" />}
                {justAdded ? 'Добавлено' : 'В заказ'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Delivery & Final High-Contrast CTA ───────────── */
function DeliverySection({ cartCount, cartTotal, onOpenCart }: { cartCount: number; cartTotal: number; onOpenCart: () => void }) {
  const [phone, setPhone] = useState('');
  const [done, setDone] = useState(false);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (phone.replace(/\D/g, '').length < 10) return;
    setDone(true);
  };

  return (
    <section id="delivery" className="border-t border-[var(--line)] bg-bg-2 py-20 md:py-28" aria-labelledby="del-title">
      <div className="wrap grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 id="del-title" className="h2 m-0">Доставим горячей за&nbsp;35&nbsp;минут</h2>
          <p className="m-0 mt-4 max-w-[48ch] text-[16px] leading-relaxed text-tx-2 md:text-[17px]">
            Упаковываем в&nbsp;термофольгу и&nbsp;крафтовый бокс, чтобы лаваш остался хрустящим, а&nbsp;мясо горячим. Работаем ежедневно с&nbsp;10:00 до&nbsp;23:30.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="zhar-card bg-bg p-5">
              <div className="text-[13px] text-tx-3">Самовывоз</div>
              <div className="mt-1 font-semibold text-tx">{CITY}, ул. Светланская, 24</div>
            </div>
            <div className="zhar-card bg-bg p-5">
              <div className="text-[13px] text-tx-3">Бесплатная доставка</div>
              <div className="mt-1 font-semibold text-tx">При заказе от 900 ₽</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-[18px] bg-fire p-7 text-white md:p-9">
            <h3 className="m-0 font-display text-[24px] font-extrabold leading-tight md:text-[28px]">
              Готовы оформить заказ?
            </h3>
            <p className="m-0 mt-3 text-[15px] leading-relaxed text-white/85">
              Оставьте номер — перезвоним за&nbsp;2&nbsp;минуты, подтвердим состав и&nbsp;отправим шаурму на&nbsp;угли.
            </p>
            {cartCount > 0 && (
              <button
                type="button"
                onClick={onOpenCart}
                className="mt-5 flex w-full cursor-pointer items-center justify-between rounded-[12px] border border-white/25 bg-black/15 px-4 py-3 text-left text-[14px] font-semibold text-white transition-colors hover:bg-black/25"
              >
                <span>В заказе: {cartCount} шт</span>
                <span className="tabular-nums">{formatPrice(cartTotal)}</span>
              </button>
            )}
            {done ? (
              <div className="mt-6 rounded-[12px] bg-black/20 p-5" role="status">
                <div className="font-display text-[18px] font-bold">Заказ принят</div>
                <p className="m-0 mt-2 text-[14px] text-white/85">
                  Это авторский демо-сайт студии TURCH (тариф от 35 000 ₽): на реальном сайте заказ сразу уйдёт в Telegram, WhatsApp или вашу кассу.
                </p>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-6 grid gap-3">
                <label htmlFor="zhar-phone" className="sr-only">Телефон</label>
                <input
                  id="zhar-phone"
                  type="tel"
                  inputMode="tel"
                  placeholder="+7 (___) ___-__-__"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-[50px] w-full rounded-[12px] border-0 bg-white px-4 text-[16px] font-medium text-[#120d0a] outline-none placeholder:text-[#120d0a]/45 focus:ring-2 focus:ring-white/60"
                />
                <button
                  type="submit"
                  className="btn h-[52px] w-full bg-[#120d0a] text-white hover:bg-[#221914]"
                >
                  Заказать доставку
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Slide-Over Cart Drawer ───────────── */
function CartDrawer({
  open,
  items,
  total,
  onClose,
  onChangeQty,
  onClear,
}: {
  open: boolean;
  items: CartItem[];
  total: number;
  onClose: () => void;
  onChangeQty: (id: string, delta: number) => void;
  onClear: () => void;
}) {
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) setSent(false);
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            aria-label="Ваш заказ"
            className="flex h-full w-full max-w-[420px] flex-col border-l border-[var(--line)] bg-bg p-6"
          >
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
              <h3 className="m-0 font-display text-[20px] font-bold text-tx">Ваш заказ</h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть корзину"
                className="ui-focus grid h-9 w-9 cursor-pointer place-items-center rounded-[10px] border border-[var(--line)] bg-bg-2 text-tx"
              >
                <IconClose />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="my-auto text-center">
                <p className="m-0 text-[16px] text-tx-2">Пока пусто — выберите хит из меню или соберите шаурму в конструкторе.</p>
                <a href="#builder" onClick={onClose} className="btn btn-fire mt-5">
                  Собрать свою
                </a>
              </div>
            ) : sent ? (
              <div className="my-auto rounded-[14px] border border-fire/50 bg-fire/10 p-6 text-center">
                <div className="font-display text-[20px] font-bold text-tx">Заказ отправлен</div>
                <p className="m-0 mt-2 text-[14px] text-tx-2">
                  Это демо-сайт студии TURCH: на вашем сайте заказ мгновенно улетит в Telegram, WhatsApp или iiko/r_keeper.
                </p>
                <button type="button" onClick={() => { onClear(); onClose(); }} className="btn btn-ghost mt-5 w-full">
                  Закрыть
                </button>
              </div>
            ) : (
              <>
                <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
                  {items.map((it) => (
                    <div key={it.id} className="zhar-card flex items-start justify-between gap-3 p-4">
                      <div className="min-w-0">
                        <div className="font-semibold text-tx">{it.title}</div>
                        <div className="mt-1 text-[13px] text-tx-3">{it.detail}</div>
                        <div className="mt-2 font-display text-[15px] font-bold tabular-nums text-ember">
                          {formatPrice(it.price * it.qty)}
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 rounded-[10px] border border-[var(--line)] bg-bg px-1.5 py-1">
                        <button
                          type="button"
                          onClick={() => onChangeQty(it.id, -1)}
                          aria-label="Уменьшить"
                          className="grid h-7 w-7 cursor-pointer place-items-center rounded-[7px] border-0 bg-transparent text-[16px] text-tx hover:bg-bg-3"
                        >
                          -
                        </button>
                        <span className="min-w-[18px] text-center text-[14px] font-semibold tabular-nums">{it.qty}</span>
                        <button
                          type="button"
                          onClick={() => onChangeQty(it.id, 1)}
                          aria-label="Увеличить"
                          className="grid h-7 w-7 cursor-pointer place-items-center rounded-[7px] border-0 bg-transparent text-[16px] text-tx hover:bg-bg-3"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 border-t border-[var(--line)] pt-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[15px] text-tx-2">Итого</span>
                    <span className="font-display text-[24px] font-extrabold tabular-nums text-tx">{formatPrice(total)}</span>
                  </div>
                  <button type="button" onClick={() => setSent(true)} className="btn btn-fire mt-4 w-full">
                    Оформить заказ
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ───────────── App Root ───────────── */
export default function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  const count = cart.reduce((s, x) => s + x.qty, 0);
  const total = cart.reduce((s, x) => s + x.price * x.qty, 0);

  const addToCart = (item: Omit<CartItem, 'qty'>) => {
    setCart((prev) => {
      const idx = prev.findIndex((x) => x.id === item.id);
      if (idx >= 0) {
        const next = prev.slice();
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const changeQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((x) => (x.id === id ? { ...x, qty: x.qty + delta } : x))
        .filter((x) => x.qty > 0),
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgress />
      <Header count={count} total={total} onOpenCart={() => setCartOpen(true)} />
      <main>
        <HeroScrollStage />
        <MenuSection onAdd={addToCart} />
        <Builder onAdd={addToCart} />
        <DeliverySection cartCount={count} cartTotal={total} onOpenCart={() => setCartOpen(true)} />
      </main>
      <footer className="border-t border-[var(--line)] bg-bg py-8 pb-20 text-[14px] text-tx-3">
        <div className="wrap flex flex-col gap-2 md:flex-row md:justify-between">
          <span>
            <span className="font-display font-bold text-tx">{BRAND}</span>, крафтовая шаурма на углях, {CITY}
          </span>
          <span>Авторский пример сайта от студии TURCH</span>
        </div>
      </footer>
      <CartDrawer
        open={cartOpen}
        items={cart}
        total={total}
        onClose={() => setCartOpen(false)}
        onChangeQty={changeQty}
        onClear={() => setCart([])}
      />
      {!EMBED && <DemoBadge tone="dark" />}
    </MotionConfig>
  );
}
