import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { DemoBadge, fakeSubmit, formatPhone, rub, type LeadState } from '@/shared/DemoBadge';
import { brandOr, cityOr, EMBED, imgOr, param, phoneOr, PITCH, telOf } from '@/shared/brand';
import { PitchLogo } from '@/shared/PitchLogo';
import { BASE } from '@/lib/base';
import { ScrollHairline, ThermalWindowCard } from './ThermalOverdrive';

type PitchBadge = string | { val: string; sub: string };
type PitchPortfolioItem = { img: string; t: string; sub: string; p: string; tag?: string };
type PitchServiceItem = { t: string; d: string; p: string; tag?: string };
type VyveskiPitchData = {
  variant?: string;
  mode?: 'funnel';
  theme?: 'light' | 'dark';
  overdrive?: 'thermal';
  kicker?: string;
  h1?: string;
  lead?: string;
  heroImg?: string;
  heroCaption?: string;
  heroSub?: string;
  heroPrice?: string;
  badges?: PitchBadge[];
  portfolio?: PitchPortfolioItem[];
  services?: PitchServiceItem[];
  servicesLead?: string;
  funnelOptions?: string[];
  funnelReady?: string[];
  procTitle?: string;
  procLead?: string;
  steps?: [string, string][];
  leadTitle?: string;
  leadSub?: string;
  footerDesc?: string;
  pageTitle?: string;
  address?: string;
  hours?: string;
  whatsapp?: string;
  faq?: [string, string][];
};

const BRAND = brandOr('ЛЮМЕН');
const CITY = cityOr('Москва и область');
const IMG = (n: string) => imgOr(n, `${BASE}img/vyveski/${n}.webp`);
const MD = (n: string) => imgOr(n, `${BASE}img/vyveski/${n}-md.webp`);
const PHONE = phoneOr('+7 (900) 000-00-00');
const TEL = telOf(PHONE);
const PD = (PITCH?.data ?? {}) as VyveskiPitchData;
/** Full-cycle outdoor advertising / production shop variant (?v=reklama) */
const REK = param('v') === 'reklama' || PD.variant === 'reklama';
const FUNNEL = PD.mode === 'funnel';
const LIGHT = PD.theme === 'light';
const OVERDRIVE = PD.overdrive === 'thermal';
if (typeof document !== 'undefined') {
  if (REK) document.documentElement.dataset.variant = 'reklama';
  if (FUNNEL) document.documentElement.dataset.mode = 'funnel';
  if (LIGHT) document.documentElement.dataset.theme = 'light';
}

function IconArrow({ className = 'h-4 w-4 shrink-0' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M3.5 8h9M8.5 3.5 13 8l-4.5 4.5" />
    </svg>
  );
}

function IconUpRight({ className = 'h-4 w-4 shrink-0' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
    </svg>
  );
}

/** Restrained one-time scroll reveal (12px travel, 440ms ease-out, never re-hides). */
function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setShown(true); return; }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) { setShown(true); io.disconnect(); }
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${shown ? 'is-in' : ''} ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  );
}

const COLORS: [string, string][] = REK
  ? [
      ['#fff6e6', 'Тёплый белый'],
      ['#ff7a1a', 'Оранжевый'],
      ['#3fa9ff', 'Синий'],
      ['#ff3b3b', 'Красный'],
      ['#ffd23f', 'Жёлтый'],
      ['#45f0b0', 'Мятный'],
    ]
  : [
      ['#ff4fa3', 'Розовый'],
      ['#ff3b3b', 'Красный'],
      ['#3fa9ff', 'Синий'],
      ['#45f0b0', 'Мятный'],
      ['#ffd23f', 'Жёлтый'],
      ['#fff6e6', 'Тёплый белый'],
    ];
type Kind = 'neon' | 'channel' | 'box' | 'banner';
const KINDS: [Kind, string, string][] = REK
  ? [
      ['channel', 'Объёмные буквы', 'Световые буквы из акрила и металла на фасад'],
      ['box', 'Световой короб', 'Лайтбокс с плёнкой или УФ-печатью'],
      ['banner', 'Баннер / печать', 'Широкоформатная печать на баннере с люверсами'],
      ['neon', 'Неон', 'Гибкий неон для витрин и интерьеров'],
    ]
  : [
      ['neon', 'Неон', 'Гибкий неон на прозрачной подложке'],
      ['channel', 'Объёмные буквы', 'Световые буквы из акрила и металла'],
      ['box', 'Лайтбокс', 'Световой короб с плёнкой'],
    ];
const FONTS: [string, string][] = REK
  ? [
      ["'Oswald', sans-serif", 'Строгий'],
      ["'Rubik', sans-serif", 'Деловой'],
      ["'Comfortaa', sans-serif", 'Округлый'],
    ]
  : [
      ["'Comfortaa', sans-serif", 'Округлый'],
      ["'Caveat', cursive", 'Рукописный'],
      ["'Oswald', sans-serif", 'Строгий'],
    ];

/* ───────────── shared sign renderer ───────────── */
function Sign({ text, kind, color, font, size, animate }: { text: string; kind: Kind; color: string; font: string; size: string; animate?: boolean }) {
  const style = { ['--c' as string]: color, fontFamily: font, fontSize: size, lineHeight: 1.05 } as CSSProperties;
  if (kind === 'box') {
    return (
      <div className="lightbox inline-block px-[0.55em] py-[0.25em] font-bold" style={style}>
        {text}
      </div>
    );
  }
  if (kind === 'banner') {
    return (
      <div className="banner-sign inline-block px-[0.75em] py-[0.42em] font-bold uppercase tracking-[0.04em]" style={style}>
        {text}
      </div>
    );
  }
  return (
    <div className={`${kind === 'neon' ? 'neon buzz' : 'channel'} ${animate ? 'neon-on' : ''} inline-block font-bold`} style={style}>
      {text}
    </div>
  );
}

/* ───────────── header ───────────── */
function Header() {
  return (
    <header className={FUNNEL ? 'relative z-30 border-b border-[var(--line)] bg-bg-2/90 backdrop-blur-md' : 'absolute inset-x-0 top-0 z-30'}>
      <div className="wrap flex h-[72px] items-center justify-between gap-4">
        <a href="#" className="ui-dim ui-focus flex min-w-0 items-center gap-3 text-tx no-underline" aria-label={`${BRAND}, наверх`}>
          <div className={LIGHT ? 'overflow-hidden rounded-[6px]' : ''}>
            <PitchLogo chip={!LIGHT} size={34}>
              {REK ? (
                <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-pink text-[17px] font-extrabold text-white">{BRAND.slice(0, 1)}</span>
              ) : (
                <span className="neon text-[26px] font-bold" style={{ ['--c' as string]: 'var(--pink)', fontFamily: "'Comfortaa'" } as CSSProperties}>{BRAND.slice(0, 1)}</span>
              )}
            </PitchLogo>
          </div>
          <span className="truncate text-[18px] font-bold tracking-[0.02em]">{BRAND}</span>
        </a>
        <nav className="hidden items-center gap-8 text-[15px] text-tx-2 md:flex" aria-label="Разделы">
          {FUNNEL ? (
            <>
              <a href="#works" className="ui-dim ui-focus text-inherit no-underline hover:text-tx">Работы</a>
              <a href="#services" className="ui-dim ui-focus text-inherit no-underline hover:text-tx">Услуги и цены</a>
              <a href="#funnel" className="ui-dim ui-focus text-inherit no-underline hover:text-tx">Расчёт</a>
              <a href="#faq" className="ui-dim ui-focus text-inherit no-underline hover:text-tx">Вопросы</a>
            </>
          ) : (
            <>
              <a href="#build" className="ui-dim ui-focus text-inherit no-underline hover:text-tx">Конструктор</a>
              <a href="#types" className="ui-dim ui-focus text-inherit no-underline hover:text-tx">{REK ? 'Услуги' : 'Виды вывесок'}</a>
              <a href="#works" className="ui-dim ui-focus text-inherit no-underline hover:text-tx">Работы</a>
              <a href="#faq" className="ui-dim ui-focus text-inherit no-underline hover:text-tx">Вопросы</a>
            </>
          )}
        </nav>
        <div className="flex items-center gap-4">
          {FUNNEL && (
            <a href={TEL} className="hidden text-[15px] font-medium tabular-nums text-tx-2 no-underline hover:text-tx lg:inline">
              {PHONE}
            </a>
          )}
          <a href={FUNNEL ? '#funnel' : '#lead'} className="btn btn-a ui-press ui-focus" style={{ height: 40, padding: '0 18px', fontSize: 14 }}>Рассчитать</a>
        </div>
      </div>
    </header>
  );
}

/* ───────────── hero: asymmetric architectural split in funnel mode, classic neon/reklama otherwise ───────────── */
function Hero({ onZoom }: { onZoom?: (item: PitchPortfolioItem) => void }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setOn(true), 350);
    return () => window.clearTimeout(t);
  }, []);
  const badges: PitchBadge[] = PD.badges ?? ['Визуализация на фото фасада', 'Помощь с согласованием', 'Своё производство', 'Гарантия 2 года на свет'];
  if (FUNNEL) {
    const heroItem: PitchPortfolioItem = {
      img: PD.heroImg || 'wall',
      t: PD.heroCaption || `Реализованный проект, ${CITY}`,
      sub: PD.heroSub || `Собственное производство и монтаж в городе ${CITY}.`,
      p: PD.heroPrice || 'от 45 000 ₽',
      tag: PD.funnelOptions?.[0],
    };
    return (
      <section className="relative flex flex-col overflow-hidden bg-bg" aria-label="Главный экран">
        <div aria-hidden="true" className="grain pointer-events-none absolute inset-0" />
        <Header />
        <div className="wrap relative z-10 grid gap-8 py-12 md:py-16 lg:grid-cols-12 lg:items-stretch lg:gap-10 lg:py-20">
          <div className="flex min-w-0 flex-col justify-between lg:col-span-7">
            <div>
              {!OVERDRIVE && (
                <div className="inline-flex items-start gap-2.5 text-[14px] font-semibold text-pink">
                  <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-[2px] bg-pink" />
                  <span>{PD.kicker || `Рекламно-производственная компания, ${CITY}`}</span>
                </div>
              )}
              <h1 className={`h1 h1-optical m-0 ${OVERDRIVE ? '' : 'mt-5'} max-w-[18ch] text-left`}>{PD.h1 || 'Наружная реклама, вывески и\u00A0полиграфия'}</h1>
              <p className="lead m-0 mt-5 max-w-[48ch] text-left">{PD.lead || 'Объёмные буквы, световые короба, брендирование авто и\u00A0витрин, оперативная полиграфия и\u00A0сувениры. Собственное производство и\u00A0монтаж.'}</p>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#funnel" className="btn btn-a link-upright ui-press ui-focus">
                Рассчитать в WhatsApp
                <IconUpRight />
              </a>
              <a href="#works" className="btn btn-b link-arrow ui-press ui-focus">
                Смотреть работы
                <IconArrow />
              </a>
            </div>
          </div>
          <div className="min-w-0 lg:col-span-5">
            {OVERDRIVE ? (
              <ThermalWindowCard
                src={IMG(PD.heroImg || 'wall')}
                alt={heroItem.t}
                caption={heroItem.t}
                onZoom={() => onZoom?.(heroItem)}
              />
            ) : (
              <figure className="card-surface tile m-0 flex h-full flex-col overflow-hidden rounded-[16px]">
                <button
                  type="button"
                  onClick={() => onZoom?.(heroItem)}
                  className="group relative block min-h-[240px] w-full flex-1 cursor-zoom-in overflow-hidden border-0 bg-bg-3 p-0 text-left"
                  aria-label={`Увеличить фото: ${heroItem.t}`}
                >
                  <img src={IMG(PD.heroImg || 'wall')} alt={heroItem.t} className="h-full w-full object-cover" />
                </button>
                <figcaption className="flex items-center justify-between gap-4 border-t border-[var(--line)] px-4 py-3 text-[13px] text-tx-2">
                  <span className="truncate font-medium text-tx">{PD.heroCaption || `Реализованный проект, ${CITY}`}</span>
                  <span className="shrink-0 font-semibold tabular-nums text-tx-3">01 / 06</span>
                </figcaption>
              </figure>
            )}
          </div>
        </div>
        <div className="relative z-10 border-t border-[var(--line)] bg-bg-2">
          <div className="wrap grid grid-cols-2 divide-y divide-[var(--line)] sm:divide-y-0 md:grid-cols-4 md:divide-x">
            {badges.map((b, i) => {
              const val = typeof b === 'string' ? b : b.val;
              const sub = typeof b === 'string' ? '' : b.sub;
              return (
                <div key={val} className={`py-4 md:py-5 ${i > 0 ? 'md:pl-6' : ''} md:pr-6`}>
                  <div className="text-[15px] font-bold tabular-nums text-tx">{val}</div>
                  {sub && <div className="mt-0.5 text-[13px] text-tx-3">{sub}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden" aria-label="Главный экран">
      <img src={IMG(PD.heroImg || 'wall')} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" style={{ filter: 'brightness(.42) saturate(.9)' }} />
      <div className="absolute inset-0" style={{ background: REK ? 'radial-gradient(65% 50% at 50% 38%, color-mix(in srgb, var(--pink) 16%, transparent), transparent 70%), linear-gradient(180deg, rgb(12 13 17 / .78), rgb(12 13 17 / .62) 45%, rgb(12 13 17 / .98))' : 'radial-gradient(70% 55% at 50% 40%, rgb(255 79 163 / .16), transparent 70%), linear-gradient(180deg, rgb(11 10 15 / .55), transparent 30%, transparent 55%, rgb(11 10 15 / .96))' }} />
      <Header />
      <div className="wrap relative z-10 flex flex-1 flex-col items-center justify-center pb-10 pt-28 text-center">
        {REK ? (
          <>
            <div className="text-[13px] font-semibold uppercase tracking-[0.18em] text-pink">Рекламно-производственная компания · {CITY}</div>
            <div className="mt-4 min-h-[1.2em] max-w-full px-2" style={{ fontSize: 'clamp(44px, 9.5vw, 124px)' }}>
              <Sign text={BRAND} kind="channel" color="#fff6e6" font="'Oswald', sans-serif" size="1em" />
            </div>
            <h1 className="h1 m-0 mt-7 max-w-[19ch]">Наружная реклама и вывески для бизнеса</h1>
            <p className="lead mx-auto mb-0 mt-5 max-w-[38rem]">Объёмные буквы, световые короба, баннеры, широкоформатная печать и таблички. Собственное производство и монтаж за 5–7 дней.</p>
          </>
        ) : (
          <>
            <div className="min-h-[1.3em] max-w-full px-2" style={{ fontSize: 'clamp(48px, 11vw, 150px)' }}>
              <div className={on ? '' : 'opacity-0'}>
                <Sign text={BRAND} kind="neon" color="#ff4fa3" font="'Comfortaa', sans-serif" size="1em" animate={on} />
              </div>
            </div>
            <h1 className="h1 m-0 mt-10 max-w-[18ch]">Вывески, которые видно с другого конца улицы</h1>
            <p className="lead mx-auto mb-0 mt-5 max-w-[34rem]">Неон, объёмные световые буквы и лайтбоксы. Делаем дизайн, согласуем и монтируем за 5–7 дней.</p>
          </>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href="#build" className="btn btn-a ui-press ui-focus">{REK ? 'Рассчитать стоимость' : 'Собрать вывеску'}</a>
          <a href="#works" className="btn btn-b ui-press ui-press--on-dark ui-focus">Наши работы</a>
        </div>
      </div>
      <div className="relative z-10 border-t border-[var(--line)]">
        <div className="wrap grid grid-cols-2 gap-y-3 py-5 text-[14px] text-tx-2 md:grid-cols-4">
          {badges.map((b) => {
            const label = typeof b === 'string' ? b : b.val;
            return <span key={label}>{label}</span>;
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────── constructor ───────────── */
function Builder() {
  const [text, setText] = useState(BRAND.length <= 18 ? BRAND : 'Кофейня');
  const [kind, setKind] = useState<Kind>(REK ? 'channel' : 'neon');
  const [color, setColor] = useState(COLORS[0][0]);
  const [font, setFont] = useState(FONTS[0][0]);
  const [h, setH] = useState(40);
  const [outdoor, setOutdoor] = useState(true);
  const chars = text.replace(/\s/g, '').length || 1;
  const price = useMemo(() => {
    let p = 0;
    if (kind === 'neon') p = chars * (900 + h * 32);
    if (kind === 'channel') p = chars * (1400 + h * 55);
    if (kind === 'box') p = Math.max(0.4, (text.length * h * 0.62 * (h + 12)) / 10000) * 21000;
    if (kind === 'banner') p = Math.max(1.2, (text.length * h * 0.7 * (h + 25)) / 10000) * 1900 + 2500;
    if (outdoor) p *= 1.18;
    const min = kind === 'banner' ? 3500 : 6900;
    return Math.max(min, Math.round(p / 100) * 100);
  }, [chars, h, kind, outdoor, text]);
  const widthM = ((text.length * h * 0.62) / 100).toFixed(1);
  return (
    <section id="build" className="relative py-20 md:py-28" aria-labelledby="build-title">
      <div className="wrap">
        <div className="grid gap-5 md:grid-cols-12 md:items-end">
          <h2 id="build-title" className="h2 m-0 md:col-span-7">Соберите вывеску и узнайте цену за минуту</h2>
          <p className="lead m-0 md:col-span-5">Напишите текст, выберите тип и цвет — вывеска загорится на стене. Точную цену назовём после замера.</p>
        </div>
        <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-12">
          <div className="relative grid aspect-[4/3.6] min-w-0 place-items-center overflow-hidden rounded-[24px] p-6 sm:aspect-[16/11] lg:col-span-7">
            <img src={MD('wall')} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" style={{ filter: kind === 'box' ? 'brightness(.35)' : 'brightness(.3)', transition: 'filter .4s' }} />
            <div className="absolute inset-0" style={{ background: `radial-gradient(55% 45% at 50% 48%, color-mix(in srgb, ${color} ${kind === 'box' ? 10 : 22}%, transparent), transparent 75%)`, transition: 'background .4s' }} />
            <div key={kind + font} className="relative max-w-full text-center" style={{ fontSize: `clamp(26px, ${Math.min(9, 60 / Math.max(6, text.length))}vw, ${Math.round(60 + h * 0.9)}px)` }}>
              <Sign text={text || ' '} kind={kind} color={color} font={font} size="1em" animate />
            </div>
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap justify-between gap-2 text-[13px] text-tx-2">
              <span className="rounded-full bg-black/55 px-3 py-1.5">Высота букв {h} см · ширина ≈ {widthM} м</span>
              <span className="rounded-full bg-black/55 px-3 py-1.5">{outdoor ? 'На фасад' : 'В помещение'}</span>
            </div>
          </div>
          <div className="rounded-[24px] bg-bg-2 p-6 md:p-8 lg:col-span-5" style={{ boxShadow: 'inset 0 0 0 1px var(--line)' }}>
            <label htmlFor="sign-text" className="text-[14px] text-tx-3">Текст вывески</label>
            <input id="sign-text" className="field mt-2" value={text} maxLength={22} onChange={(e) => setText(e.target.value)} />
            <div className="mt-6 text-[14px] text-tx-3">Тип</div>
            <div className="seg mt-2" role="radiogroup" aria-label="Тип вывески">
              {KINDS.map(([k, t]) => (
                <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)} className="ui-press ui-focus">{t}</button>
              ))}
            </div>
            <div className="mt-2 text-[14px] text-tx-3">{KINDS.find((k) => k[0] === kind)![2]}</div>
            <div className="mt-6 text-[14px] text-tx-3">Цвет</div>
            <div className="mt-2 flex flex-wrap gap-2.5" role="radiogroup" aria-label="Цвет">
              {COLORS.map(([c, t]) => (
                <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={t} title={t} onClick={() => setColor(c)} className="ui-press ui-focus h-10 w-10 rounded-full" style={{ background: c, boxShadow: color === c ? `0 0 0 3px var(--bg-2), 0 0 0 5px ${c}, 0 0 18px ${c}` : 'inset 0 0 0 1px rgb(0 0 0 / .2)' }} />
              ))}
            </div>
            <div className="mt-6 text-[14px] text-tx-3">Шрифт</div>
            <div className="seg mt-2" role="radiogroup" aria-label="Шрифт">
              {FONTS.map(([f, t]) => (
                <button key={t} type="button" role="radio" aria-checked={font === f} onClick={() => setFont(f)} className="ui-press ui-focus" style={{ fontFamily: f }}>{t}</button>
              ))}
            </div>
            <div className="mt-6 flex items-baseline justify-between">
              <label htmlFor="sign-h" className="text-[14px] text-tx-3">Высота букв</label>
              <span className="font-semibold tabular-nums">{h} см</span>
            </div>
            <input id="sign-h" className="rng" type="range" min={15} max={120} step={5} value={h} onChange={(e) => setH(+e.target.value)} style={{ ['--p' as string]: `${((h - 15) / 105) * 100}%` }} />
            <div className="seg mt-4" role="radiogroup" aria-label="Где будет висеть">
              <button type="button" role="radio" aria-checked={outdoor} onClick={() => setOutdoor(true)} className="ui-press ui-focus">На фасад</button>
              <button type="button" role="radio" aria-checked={!outdoor} onClick={() => setOutdoor(false)} className="ui-press ui-focus">В помещение</button>
            </div>
            <div className="mt-7 flex items-end justify-between gap-4 border-t border-[var(--line)] pt-6">
              <div>
                <div className="text-[14px] text-tx-3">С монтажом, ориентировочно</div>
                <div className="mt-1 text-[38px] font-extrabold leading-none tracking-[-0.03em] tabular-nums" aria-live="polite">{rub(price)}</div>
              </div>
              <div className="text-right text-[14px] text-tx-2">5–7 дней</div>
            </div>
            <a href="#lead" className="btn btn-a ui-press ui-focus mt-6 w-full">Хочу такую вывеску</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────── types ───────────── */
const TYPES = REK
  ? [
      { img: 'dream', t: 'Объёмные световые буквы', d: 'Акрил, ПВХ и металл, лицевая или контражурная подсветка. Главная вывеска для фасада и ТЦ.', p: 'от 1 900 ₽ за букву' },
      { img: 'lightbox', t: 'Световые короба и лайтбоксы', d: 'Фасадные и интерьерные короба с УФ-печатью или плёнкой. Видно издалека днём и ночью.', p: 'от 14 000 ₽' },
      { img: 'street', t: 'Широкоформатная печать и баннеры', d: 'Баннеры с люверсами, сетка, самоклейка и оформление витрин. Печатаем на собственном оборудовании.', p: 'от 650 ₽/м²' },
      { img: 'white', t: 'Таблички, стенды и полиграфия', d: 'Режимники, указатели, информационные стенды, наклейки и брендирование под ключ.', p: 'от 2 500 ₽' },
    ]
  : [
      { img: 'rockstar', t: 'Неоновые вывески', d: 'Гибкий неон: светится ровно, не греется, служит 5–7 лет. Для фасадов и интерьеров.', p: 'от 9 900 ₽' },
      { img: 'lightbox', t: 'Световые короба', d: 'Лайтбоксы с плёнкой или печатью. Видно ночью издалека, легко заменить изображение.', p: 'от 14 000 ₽' },
      { img: 'dream', t: 'Объёмные буквы', d: 'Акрил и металл, подсветка лицевая или контражурная. Главная вывеска фасада.', p: 'от 1 900 ₽ за букву' },
      { img: 'white', t: 'Интерьерные надписи', d: 'Фразы и логотипы для кафе, салонов и офисов. Делаем по вашему эскизу.', p: 'от 6 900 ₽' },
    ];
function Types() {
  return (
    <section id="types" className="border-t border-[var(--line)] bg-bg-2 py-20 md:py-28" aria-labelledby="types-title">
      <div className="wrap">
        <h2 id="types-title" className="h2 m-0 max-w-[18ch]">Что мы делаем</h2>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {TYPES.map((x) => (
            <article key={x.t} className="tile overflow-hidden rounded-[22px] bg-bg-3" style={{ boxShadow: 'inset 0 0 0 1px var(--line)' }}>
              <div className="aspect-[16/9] overflow-hidden">
                <img src={MD(x.img)} alt={x.t} loading="lazy" className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-3 p-6">
                <h3 className="m-0 text-[22px] font-bold">{x.t}</h3>
                <span className="text-[15px] font-semibold text-pink">{x.p}</span>
                <p className="m-0 w-full text-tx-2">{x.d}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── works ───────────── */
function Works() {
  const items: [string, string][] = REK
    ? [
        ['street', 'Фасад торговой точки'],
        ['lightbox', 'Световой короб'],
        ['open', 'Оформление витрины'],
        ['white', 'Интерьерная вывеска'],
        ['dream', 'Объёмные буквы'],
      ]
    : [
        ['open', 'Вывеска на витрину'],
        ['hello', 'Неон для кофейни'],
        ['red', 'Надпись в бар'],
        ['street', 'Фасад магазина'],
        ['lightbox', 'Световой короб'],
      ];
  return (
    <section id="works" className="py-20 md:py-28" aria-labelledby="works-title">
      <div className="wrap">
        <h2 id="works-title" className="h2 m-0">{REK ? 'Реализованные объекты' : 'Вывески, которые уже горят'}</h2>
        <div className="mt-12 grid auto-rows-[220px] grid-cols-2 gap-3 md:auto-rows-[260px] md:grid-cols-4">
          {items.map(([img, t], k) => (
            <figure key={img} className={`tile relative m-0 overflow-hidden rounded-[18px] ${k === 0 ? 'col-span-2 row-span-2' : ''}`}>
              <img src={MD(img)} alt={t} loading="lazy" className="h-full w-full object-cover" />
              <figcaption className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1.5 text-[13px]">{t}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── process ───────────── */
const STEPS: [string, string][] = [
  ['Замер и фото фасада', 'Приезжаем бесплатно или считаем по вашим фото.'],
  ['Визуализация', 'Показываем вывеску на фотографии вашего фасада днём и ночью.'],
  ['Согласование', 'Готовим эскиз по дизайн-коду города и помогаем с документами.'],
  ['Производство и монтаж', 'Изготавливаем за 5–7 дней и монтируем за один выезд.'],
];
function Process() {
  const steps = PD.steps ?? STEPS;
  return (
    <section className="border-t border-[var(--line)] bg-bg-2 py-16 md:py-24" aria-labelledby="proc-title">
      <div className="wrap">
        <Reveal>
          <h2 id="proc-title" className="h2 m-0 max-w-[20ch]">
            {FUNNEL ? (PD.procTitle || 'От\u00A0замера до\u00A0монтажа за\u00A0неделю') : REK ? 'От замера до монтажа за неделю' : 'От идеи до света за неделю'}
          </h2>
          {FUNNEL && (
            <p className="lead m-0 mt-3 max-w-[52ch]">{PD.procLead || 'Прозрачный процесс без\u00A0скрытых этапов: согласуем макет до\u00A0запуска в\u00A0производство.'}</p>
          )}
        </Reveal>
        <ol className="m-0 mt-10 grid list-none gap-6 p-0 md:grid-cols-4 md:gap-8">
          {steps.map(([t, d], k) => (
            <li key={t} className={FUNNEL ? 'border-t border-[var(--line)] pt-5' : ''}>
              {FUNNEL ? (
                <div className="text-[15px] font-bold tabular-nums text-pink">0{k + 1}</div>
              ) : REK ? (
                <div className="text-[40px] font-extrabold leading-none text-pink" style={{ fontFamily: "'Oswald', sans-serif" }}>0{k + 1}</div>
              ) : (
                <div className="neon text-[44px] font-bold leading-none" style={{ ['--c' as string]: COLORS[k % COLORS.length][0], fontFamily: "'Comfortaa'" } as CSSProperties}>{k + 1}</div>
              )}
              <h3 className={FUNNEL ? 'm-0 mt-3 text-[19px] font-bold text-tx' : 'm-0 mt-5 text-[20px] font-bold'}>{t}</h3>
              <p className="mb-0 mt-2 text-[15px] text-tx-2">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────── funnel mode: asymmetric bento portfolio + ruled index + messenger funnel ───────────── */
const BENTO_SPANS = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-7', 'lg:col-span-6', 'lg:col-span-6'];

function FunnelPortfolio({ onPick, onZoom }: { onPick: (tag: string) => void; onZoom: (item: PitchPortfolioItem) => void }) {
  const items = PD.portfolio ?? [];
  return (
    <section id="works" className="py-16 md:py-24" aria-labelledby="fworks-title">
      <div className="wrap">
        <Reveal>
          <h2 id="fworks-title" className="h2 m-0">Выполненные работы</h2>
          <p className="lead m-0 mt-3 max-w-[54ch]">Реальные объекты в&nbsp;городе {CITY}. Нажмите на&nbsp;фото, чтобы рассмотреть детали, или&nbsp;запросите расчёт похожего формата.</p>
        </Reveal>
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {items.map((x, idx) => (
            <Reveal key={x.t} delay={(idx % 2) * 50} className={`flex ${BENTO_SPANS[idx % BENTO_SPANS.length]}`}>
              <article className="card-surface tile flex w-full flex-col overflow-hidden rounded-[16px]">
                <button
                  type="button"
                  onClick={() => onZoom(x)}
                  className="block h-[240px] w-full cursor-zoom-in overflow-hidden border-0 bg-bg-3 p-0 text-left sm:h-[280px] lg:h-[300px]"
                  aria-label={`Открыть фото: ${x.t}`}
                >
                  <img src={IMG(x.img)} alt={x.t} loading="lazy" className="h-full w-full object-cover" />
                </button>
                <div className="flex flex-1 flex-col gap-2.5 p-6">
                  <h3 className="m-0 text-[20px] font-bold leading-[1.22] text-tx">{x.t}</h3>
                  <p className="m-0 text-[15px] leading-relaxed text-tx-2">{x.sub}</p>
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
                    <span className="text-[15px] font-bold tabular-nums text-tx">{x.p}</span>
                    <a
                      href="#funnel"
                      onClick={() => x.tag && onPick(x.tag)}
                      className="link-arrow ui-dim ui-focus inline-flex items-center gap-1.5 text-[14px] font-semibold text-pink no-underline hover:underline"
                    >
                      Рассчитать похожее
                      <IconArrow />
                    </a>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function FunnelServices({ onPick }: { onPick: (tag: string) => void }) {
  const items = PD.services ?? [];
  return (
    <section id="services" className="border-t border-[var(--line)] bg-bg-2 py-16 md:py-24" aria-labelledby="fserv-title">
      <div className="wrap">
        <Reveal>
          <h2 id="fserv-title" className="h2 m-0">Услуги и&nbsp;ориентиры по&nbsp;цене</h2>
          <p className="lead m-0 mt-3 max-w-[54ch]">{PD.servicesLead || 'Точную стоимость назовём по\u00A0размерам, тиражу или\u00A0фото объекта. Работаем с\u00A0частными заказами и\u00A0юрлицами.'}</p>
        </Reveal>
        <Reveal className="mt-10 border-t border-[var(--line)]">
          {items.map((x, idx) => (
            <a
              key={x.t}
              href="#funnel"
              onClick={() => onPick(x.tag ?? x.t)}
              className="service-row link-arrow ui-focus -mx-3 grid items-baseline gap-3 rounded-[10px] border-b border-[var(--line)] px-3 py-6 text-inherit no-underline md:grid-cols-12 md:gap-6"
            >
              <div className="text-[14px] font-semibold tabular-nums text-tx-3 md:col-span-1">0{idx + 1}</div>
              <div className="md:col-span-4">
                <h3 className="m-0 text-[19px] font-bold text-tx">{x.t}</h3>
              </div>
              <p className="m-0 text-[15px] text-tx-2 md:col-span-4">{x.d}</p>
              <div className="flex items-center justify-between gap-4 md:col-span-3 md:justify-end">
                <span className="text-[16px] font-bold tabular-nums text-tx">{x.p}</span>
                <span className="inline-flex items-center gap-1 text-[14px] font-semibold text-pink">
                  Расчёт
                  <IconArrow />
                </span>
              </div>
            </a>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

const FUNNEL_READY = ['Есть готовый макет', 'Есть размеры или фото', 'Нужен дизайн с нуля'];
const FUNNEL_WHEN = ['Срочно (1–3 дня)', 'В течение 1–2 недель', 'Пока прицениваюсь'];

function LeadFunnel({ topic, setTopic }: { topic: string; setTopic: (v: string) => void }) {
  const options = PD.funnelOptions ?? ['Вывеска и\u00A0объёмные буквы', 'Оклейка авто или\u00A0витрины', 'Оперативная полиграфия', 'Сувениры и\u00A0брендирование одежды', 'Печати, штампы и\u00A0пломбы', 'Литые таблички и\u00A0знаки'];
  const readyList = PD.funnelReady ?? FUNNEL_READY;
  const [ready, setReady] = useState(readyList[1] ?? readyList[0]);
  const [when, setWhen] = useState(FUNNEL_WHEN[1]);
  const [st, setSt] = useState<LeadState>('idle');
  const [phone, setPhone] = useState('');
  const waText = `Здравствуйте! Нужен расчёт по задаче: ${topic.replace(/\u00A0/g, ' ')}. Вводные: ${ready.toLowerCase()}. Срок: ${when.toLowerCase()}.`;
  const waHref = PD.whatsapp ? `https://wa.me/${PD.whatsapp}?text=${encodeURIComponent(waText)}` : TEL;
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (st === 'pending') return;
    setSt('pending');
    try {
      await fakeSubmit(phone);
      setSt('done');
    } catch {
      setSt('error');
    }
  };
  return (
    <section id="funnel" className="border-t border-[var(--line)] bg-bg py-16 md:py-24" aria-labelledby="funnel-title">
      <div className="wrap">
        <Reveal>
          <h2 id="funnel-title" className="h2 m-0">Подберите задачу&nbsp;— посчитаем в&nbsp;WhatsApp</h2>
          <p className="lead m-0 mt-3 max-w-[54ch]">Три коротких шага вместо долгой переписки: сразу понятно, что нужно, и&nbsp;мы&nbsp;быстро назовём цену и&nbsp;сроки.</p>
        </Reveal>
        <Reveal className="mt-10 grid gap-6 lg:grid-cols-12 lg:items-stretch">
          <div className="card-surface grid gap-7 rounded-[16px] p-6 md:p-8 lg:col-span-7">
            <div>
              <div className="text-[14px] font-semibold text-tx">
                <span className="mr-2 tabular-nums text-pink">01</span>Что нужно сделать?
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Тип задачи">
                {options.map((opt) => {
                  const active = topic === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setTopic(opt)}
                      className="ui-press ui-focus relative min-h-[44px] cursor-pointer overflow-hidden rounded-[8px] border px-4 py-2.5 text-left text-[14px] font-medium transition-colors"
                      style={
                        OVERDRIVE
                          ? { background: 'var(--bg-3)', color: active ? '#ffffff' : 'var(--tx-2)', borderColor: active ? 'var(--pink)' : 'var(--line)' }
                          : active
                            ? { background: 'var(--pink)', color: LIGHT ? '#ffffff' : '#071120', borderColor: 'var(--pink)' }
                            : { background: 'var(--bg-3)', color: 'var(--tx-2)', borderColor: 'var(--line)' }
                      }
                    >
                      {OVERDRIVE && active && (
                        <motion.span
                          layoutId="overdrive-topic-pill"
                          aria-hidden="true"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 bg-pink"
                        />
                      )}
                      <span className="relative z-10">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <div className="text-[14px] font-semibold text-tx">
                <span className="mr-2 tabular-nums text-pink">02</span>Что уже есть?
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label="Готовность макета">
                {readyList.map((opt) => {
                  const active = ready === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setReady(opt)}
                      className="ui-press ui-focus relative min-h-[44px] cursor-pointer overflow-hidden rounded-[8px] border px-3 py-2.5 text-center text-[14px] font-medium transition-colors"
                      style={
                        OVERDRIVE
                          ? { background: 'var(--bg-3)', color: active ? '#ffffff' : 'var(--tx-2)', borderColor: active ? 'var(--tx)' : 'var(--line)' }
                          : active
                            ? { background: 'var(--tx)', color: LIGHT ? '#ffffff' : 'var(--bg)', borderColor: 'var(--tx)' }
                            : { background: 'var(--bg-3)', color: 'var(--tx-2)', borderColor: 'var(--line)' }
                      }
                    >
                      {OVERDRIVE && active && (
                        <motion.span
                          layoutId="overdrive-ready-pill"
                          aria-hidden="true"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 bg-tx"
                        />
                      )}
                      <span className="relative z-10">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <div className="text-[14px] font-semibold text-tx">
                <span className="mr-2 tabular-nums text-pink">03</span>Когда нужно?
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label="Сроки">
                {FUNNEL_WHEN.map((opt) => {
                  const active = when === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setWhen(opt)}
                      className="ui-press ui-focus relative min-h-[44px] cursor-pointer overflow-hidden rounded-[8px] border px-3 py-2.5 text-center text-[14px] font-medium transition-colors"
                      style={
                        OVERDRIVE
                          ? { background: 'var(--bg-3)', color: active ? '#ffffff' : 'var(--tx-2)', borderColor: active ? 'var(--tx)' : 'var(--line)' }
                          : active
                            ? { background: 'var(--tx)', color: LIGHT ? '#ffffff' : 'var(--bg)', borderColor: 'var(--tx)' }
                            : { background: 'var(--bg-3)', color: 'var(--tx-2)', borderColor: 'var(--line)' }
                      }
                    >
                      {OVERDRIVE && active && (
                        <motion.span
                          layoutId="overdrive-when-pill"
                          aria-hidden="true"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 bg-tx"
                        />
                      )}
                      <span className="relative z-10">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="card-surface flex flex-col justify-between gap-6 rounded-[16px] p-6 md:p-8 lg:col-span-5">
            <div>
              <div className="text-[14px] font-medium text-tx-3">Готовое сообщение менеджеру</div>
              <p className="mb-0 mt-3 rounded-[8px] border border-[var(--line)] bg-bg-3 p-4 text-[15px] text-tx">{waText}</p>
              <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn btn-a link-upright ui-press ui-focus mt-5 w-full">
                Отправить заявку в WhatsApp
                <IconUpRight />
              </a>
            </div>
            <div className="border-t border-[var(--line)] pt-5">
              <div className="text-[14px] text-tx-3">Или оставьте номер — перезвоним сами</div>
              {st === 'done' ? (
                <div className="mt-3 rounded-[8px] border border-pink p-4 text-[14px] text-tx-2" role="status">
                  Заявка проверена в демо-режиме. На рабочем сайте она сразу придёт вам в мессенджер.
                </div>
              ) : (
                <form onSubmit={submit} noValidate className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                  <label htmlFor="fp" className="sr-only">Телефон</label>
                  <input id="fp" className="field flex-1" inputMode="tel" autoComplete="tel" placeholder="+7 (___) ___-__-__" value={phone} aria-invalid={st === 'error'} onChange={(e) => { setPhone(formatPhone(e.target.value)); if (st === 'error') setSt('idle'); }} />
                  <button type="submit" className="btn btn-b ui-press ui-focus shrink-0" aria-busy={st === 'pending'}>{st === 'pending' ? '…' : 'Жду звонка'}</button>
                </form>
              )}
              {st === 'error' && <p className="mb-0 mt-2 text-[13px] text-[#c81e1e]">Нужно 10 цифр после +7.</p>}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Lightbox({ item, onClose, onPick }: { item: PitchPortfolioItem | null; onClose: () => void; onPick: (tag: string) => void }) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);
  return (
    <AnimatePresence>
      {item && (
        <motion.div
          key="lb-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={item.t}
          onClick={onClose}
        >
          <motion.div
            key="lb-panel"
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={OVERDRIVE ? { type: 'spring', stiffness: 360, damping: 28 } : { duration: 0.2 }}
            className="w-full max-w-[920px] overflow-hidden rounded-[16px] border border-[var(--line)] bg-bg-2 text-tx"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="max-h-[70vh] overflow-hidden bg-bg-3">
              <img src={IMG(item.img)} alt={item.t} className="block max-h-[70vh] w-full object-contain" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] p-5">
              <div>
                <div className="flex flex-wrap items-baseline gap-3">
                  <h3 className="m-0 text-[19px] font-bold">{item.t}</h3>
                  <span className="text-[15px] font-bold tabular-nums text-pink">{item.p}</span>
                </div>
                <p className="mb-0 mt-1 text-[14px] text-tx-2">{item.sub}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href="#funnel"
                  onClick={() => { if (item.tag) onPick(item.tag); onClose(); }}
                  className="btn btn-a link-arrow ui-press ui-focus"
                  style={{ height: 42, padding: '0 18px', fontSize: 14 }}
                >
                  Рассчитать похожее
                  <IconArrow />
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="btn btn-b ui-press ui-focus"
                  style={{ height: 42, padding: '0 16px', fontSize: 14 }}
                >
                  Закрыть
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function MobileStickyBar() {
  if (!FUNNEL) return null;
  const waHref = PD.whatsapp ? `https://wa.me/${PD.whatsapp}` : '#funnel';
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-bg-2/95 px-4 py-2.5 backdrop-blur-md md:hidden"
      style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}
    >
      <div className="grid grid-cols-2 gap-2.5">
        <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn btn-a ui-press ui-focus w-full" style={{ height: 44, padding: '0 12px', fontSize: 14 }}>
          WhatsApp
          <IconUpRight />
        </a>
        <a href={TEL} className="btn btn-b ui-press ui-focus w-full" style={{ height: 44, padding: '0 12px', fontSize: 14 }}>
          Позвонить
        </a>
      </div>
    </div>
  );
}

/* ───────────── faq + lead ───────────── */
const FAQ: [string, string][] = PD.faq ?? [
  ['Нужно ли согласовывать вывеску?', 'Во многих городах фасадные вывески согласуют по дизайн-коду. Подготовим эскиз под требования и поможем с документами.'],
  ['Сколько служит неон?', 'Гибкий неон служит 5–7 лет и больше. На свет и электрику даём гарантию 2 года.'],
  ['Можно сделать по нашему логотипу?', 'Да. Пришлите логотип в любом виде — перерисуем его под производство.'],
  ['Сколько потребляет вывеска?', 'Неон и светодиоды экономичны: вывеска на фасад обычно потребляет как пара обычных ламп.'],
];
function Lead() {
  const [st, setSt] = useState<LeadState>('idle');
  const [phone, setPhone] = useState('');
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (st === 'pending') return;
    setSt('pending');
    try {
      await fakeSubmit(phone);
      setSt('done');
    } catch {
      setSt('error');
    }
  };
  return (
    <section id="faq" className="border-t border-[var(--line)] py-16 md:py-24">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 className="h2 m-0">Частые вопросы</h2>
          <div className="mt-8 border-t border-[var(--line)]">
            {FAQ.map(([q, a]) => (
              <details key={q} className="faq border-b border-[var(--line)]">
                <summary className="ui-dim ui-focus flex items-center justify-between gap-6 py-5 text-[18px] font-semibold">
                  {q}
                  <span aria-hidden="true" className="plus text-[26px] font-normal text-pink">+</span>
                </summary>
                <p className="m-0 pb-6 text-tx-2">{a}</p>
              </details>
            ))}
          </div>
        </div>
        <div id="lead" className="lg:col-span-6">
          <div
            className={FUNNEL ? (LIGHT ? 'lead-card-dark rounded-[16px] p-6 md:p-8' : 'card-surface rounded-[16px] p-6 md:p-8') : 'rounded-[24px] bg-bg-2 p-7 md:p-10'}
            style={FUNNEL ? undefined : { boxShadow: 'inset 0 0 0 1px var(--line), 0 0 80px -30px color-mix(in srgb, var(--pink) 42%, transparent)' }}
          >
            {FUNNEL ? (
              <h3 className={`m-0 text-[24px] font-bold leading-[1.18] tracking-[-0.02em] md:text-[28px] ${LIGHT ? 'text-white' : 'text-tx'}`}>{PD.leadTitle || 'Есть фото объекта или\u00A0готовый макет?'}</h3>
            ) : (
              <h2 className="h2 m-0">Пришлём визуализацию на вашем фасаде</h2>
            )}
            <p className={FUNNEL ? `m-0 mt-3 text-[15px] leading-relaxed ${LIGHT ? 'text-white/80' : 'text-tx-2'}` : 'lead mt-4'}>{FUNNEL ? (PD.leadSub || 'Пришлите фото или\u00A0размеры\u00A0— посчитаем стоимость и\u00A0подскажем лучший вариант материалов.') : 'Оставьте телефон — попросим фото фасада и через день покажем, как будет выглядеть вывеска.'}</p>
            {FUNNEL && (PD.address || PD.hours) && (
              <div className={`mt-5 grid gap-2 rounded-[10px] p-4 text-[14px] ${LIGHT ? 'border border-white/15 bg-white/[0.08] text-white/80' : 'border border-[var(--line)] bg-bg-3 text-tx-2'}`}>
                {PD.address && <div><span className={LIGHT ? 'font-medium text-white' : 'text-tx'}>Адрес:</span> {CITY}, {PD.address}</div>}
                {PD.hours && <div><span className={LIGHT ? 'font-medium text-white' : 'text-tx'}>Режим работы:</span> {PD.hours}</div>}
                <div><span className={LIGHT ? 'font-medium text-white' : 'text-tx'}>Телефон и WhatsApp:</span> <a href={TEL} className={`tabular-nums no-underline hover:underline ${LIGHT ? 'font-semibold text-white' : 'text-pink'}`}>{PHONE}</a></div>
              </div>
            )}
            {st === 'done' ? (
              <div className={`mt-8 rounded-[16px] border p-6 ${FUNNEL && LIGHT ? 'border-white/25 bg-white/10 text-white' : 'border-pink'}`} role="status">
                <div className="text-[20px] font-bold">Заявка принята</div>
                <p className={`mb-0 mt-2 ${FUNNEL && LIGHT ? 'text-white/80' : 'text-tx-2'}`}>Это демо-сайт студии TURCH: заявка никуда не отправилась. На вашем сайте она придёт в мессенджер.</p>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="mt-8 grid gap-3">
                <label htmlFor="vp" className="sr-only">Телефон</label>
                <input id="vp" className={`field ${FUNNEL && LIGHT ? 'lead-field-light' : ''}`} inputMode="tel" autoComplete="tel" placeholder="+7 (___) ___-__-__" value={phone} aria-invalid={st === 'error'} aria-describedby={st === 'error' ? 'vp-e' : undefined} onChange={(e) => { setPhone(formatPhone(e.target.value)); if (st === 'error') setSt('idle'); }} />
                {st === 'error' && <p id="vp-e" className="m-0 text-[14px] text-[#ffb4b4]">Нужно 10 цифр после +7.</p>}
                <button type="submit" className={`btn ui-press ui-focus w-full ${FUNNEL && LIGHT ? 'lead-btn-light' : 'btn-a'}`} aria-busy={st === 'pending'}>{st === 'pending' ? 'Отправляем…' : FUNNEL ? 'Запросить расчёт' : 'Получить визуализацию'}</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-[var(--line)] py-10 pb-24 text-[14px] text-tx-3">
      <div className="wrap flex flex-col gap-2 md:flex-row md:justify-between">
        <span>
          <span className="font-bold text-tx">{BRAND}</span>
          {FUNNEL ? `, ${PD.footerDesc || 'рекламно-производственная компания и типография'}, ${CITY}${PD.address ? `, ${PD.address}` : ''}` : ` · ${REK ? 'наружная реклама и вывески' : 'вывески и неон'} · ${CITY}`}
        </span>
        <a href={TEL} className="ui-dim ui-focus tabular-nums text-tx no-underline">{PHONE}</a>
      </div>
    </footer>
  );
}

export default function App() {
  const ref = useRef(false);
  const [topic, setTopic] = useState(PD.funnelOptions?.[0] ?? 'Вывеска / объёмные буквы');
  const [zoomItem, setZoomItem] = useState<PitchPortfolioItem | null>(null);
  useEffect(() => {
    if (!ref.current) document.title = PD.pageTitle || (REK ? `${BRAND} — наружная реклама, вывески и печать` : `${BRAND} — вывески, неон и объёмные буквы`);
    ref.current = true;
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      {OVERDRIVE && <ScrollHairline />}
      <Hero onZoom={setZoomItem} />
      <main>
        {FUNNEL ? (
          <>
            <FunnelPortfolio onPick={setTopic} onZoom={setZoomItem} />
            <FunnelServices onPick={setTopic} />
            <LeadFunnel topic={topic} setTopic={setTopic} />
          </>
        ) : (
          <>
            <Builder />
            <Types />
            <Works />
          </>
        )}
        <Process />
        <Lead />
      </main>
      <Footer />
      <Lightbox item={zoomItem} onClose={() => setZoomItem(null)} onPick={setTopic} />
      <MobileStickyBar />
      {!EMBED && <DemoBadge tone={LIGHT ? 'light' : 'dark'} />}
    </MotionConfig>
  );
}
