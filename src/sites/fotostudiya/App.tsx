import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { DemoBadge, fakeSubmit, formatPhone, rub, type LeadState } from '@/shared/DemoBadge';
import { brandOr, cityOr, EMBED, imgOr, phoneOr, telOf } from '@/shared/brand';
import { PitchLogo } from '@/shared/PitchLogo';
import { BASE } from '@/lib/base';

const BRAND = brandOr('КАДР');
const CITY = cityOr('Москва');
const IMG = (n: string) => imgOr(n, `${BASE}img/foto/${n}.webp`);
const MD = (n: string) => imgOr(n, `${BASE}img/foto/${n}-md.webp`);
const PHONE = phoneOr('+7 (900) 000-00-00');
const TEL = telOf(PHONE);

/* ───────────── halls and prices (believable demo numbers) ───────────── */
type Hall = { id: string; t: string; d: string; area: number; ceil: number; price: number; img: string; tags: string[] };
const HALLS: Hall[] = [
  { id: 'cyc', t: 'Циклорама', d: 'Белая циклорама 6 × 4 м, свет сверху и импульсный', area: 80, ceil: 4.5, price: 2200, img: 'cyc', tags: ['каталог', 'портрет', 'видео'] },
  { id: 'loft', t: 'Лофт', d: 'Окна в пол, бетон, дневной свет до 17:00', area: 95, ceil: 4, price: 2500, img: 'loft', tags: ['дневной свет', 'love story', 'бренды'] },
  { id: 'cozy', t: 'Интерьер', d: 'Кресла, растения, тёплый текстиль и ковёр', area: 55, ceil: 3.2, price: 1900, img: 'cozy', tags: ['семья', 'беременность', 'блогеры'] },
  { id: 'dark', t: 'Тёмный', d: 'Чёрные стены и фоны, жёсткий свет, дым-машина', area: 45, ceil: 3.5, price: 1800, img: 'dark', tags: ['low key', 'мужской портрет', 'музыканты'] },
];
const EXTRAS: [string, string, number, 'h' | 'once'][] = [
  ['mua', 'Визажист', 3000, 'once'],
  ['photo', 'Фотограф студии', 3500, 'h'],
  ['smoke', 'Дым-машина и цветные фильтры', 700, 'once'],
];
const OPEN = 9;
const CLOSE = 22;

/* deterministic «already booked» hours so the calendar looks lived-in and stays the same on reload */
function busy(hall: string, day: Date) {
  let seed = day.getDate() * 31 + day.getMonth() * 7 + hall.length * 13 + hall.charCodeAt(0);
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const taken = new Set<number>();
  const blocks = 1 + Math.floor(rnd() * 3);
  for (let b = 0; b < blocks; b++) {
    const start = OPEN + Math.floor(rnd() * (CLOSE - OPEN - 2));
    const len = 1 + Math.floor(rnd() * 3);
    for (let h = start; h < Math.min(CLOSE, start + len); h++) taken.add(h);
  }
  return taken;
}
const days = () => Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
const weekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;
const WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

/* ───────────── header / hero ───────────── */
function Header() {
  return (
    <header className="absolute inset-x-0 top-0 z-30 text-white">
      <div className="wrap flex h-[76px] items-center justify-between gap-4">
        <a href="#" className="ui-dim ui-focus flex min-w-0 items-center gap-3 text-inherit no-underline" aria-label={`${BRAND}, наверх`}>
          <PitchLogo chip>
            <svg width="30" height="24" viewBox="0 0 30 24" aria-hidden="true" className="shrink-0">
              <path d="M1 7V1h6M23 1h6v6M29 17v6h-6M7 23H1v-6" fill="none" stroke="currentColor" strokeWidth="2" />
              <circle cx="15" cy="12" r="4" fill="var(--r)" />
            </svg>
          </PitchLogo>
          <span className="serif truncate text-[28px] font-semibold leading-none tracking-[-0.01em]">{BRAND}</span>
        </a>
        <nav className="hidden items-center gap-7 text-[15px] text-white/80 md:flex" aria-label="Разделы">
          <a href="#halls" className="ui-dim ui-focus text-inherit no-underline hover:text-white">Залы</a>
          <a href="#book" className="ui-dim ui-focus text-inherit no-underline hover:text-white">Бронирование</a>
          <a href="#shots" className="ui-dim ui-focus text-inherit no-underline hover:text-white">Снято у нас</a>
          <a href="#faq" className="ui-dim ui-focus text-inherit no-underline hover:text-white">Правила</a>
        </nav>
        <a href="#book" className="btn btn-r ui-press ui-focus" style={{ height: 44, padding: '0 18px' }}>Забронировать</a>
      </div>
    </header>
  );
}
function Hero() {
  const [focus, setFocus] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setFocus(true), 700); return () => window.clearTimeout(t); }, []);
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[#1b1916] text-white" aria-label="Главный экран">
      <img src={IMG('hero')} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" style={{ filter: 'brightness(.62) contrast(1.05)' }} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgb(20 18 16 / .55), transparent 28%, transparent 50%, rgb(20 18 16 / .85))' }} />
      <div className="vf" aria-hidden="true">
        <i /><i /><i /><i />
        <span className={`focus ${focus ? 'on' : ''}`} />
        <div className="mono absolute left-[46px] top-[10px] flex items-center gap-2"><span className="rec" /> REC / {CITY}</div>
        <div className="mono absolute bottom-[10px] right-[46px] hidden gap-5 sm:flex"><span>f/2.8</span><span>1/125</span><span>ISO 100</span><span>5600K</span></div>
      </div>
      <div className="wrap relative mt-auto pb-[clamp(48px,9vh,96px)]">
        <div className="mono text-white/75">Фотостудия, {CITY} — {HALLS.length} зала</div>
        <h1 className="h1 m-0 mt-4 max-w-[13ch]">Свет уже выставлен. Осталось <em className="text-[#ffb59c]">прийти</em></h1>
        <p className="mb-0 mt-6 max-w-[34rem] text-[clamp(16px,1.4vw,19px)] text-white/80">Залы от {rub(Math.min(...HALLS.map((h) => h.price)))} в час. Свободное время и цену видно сразу, бронь за минуту без переписки.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a href="#book" className="btn btn-r ui-press ui-focus">Выбрать время</a>
          <a href="#halls" className="btn btn-l ui-press ui-focus">Смотреть залы</a>
        </div>
      </div>
    </section>
  );
}

/* ───────────── halls ───────────── */
function Halls({ pick }: { pick: (id: string) => void }) {
  return (
    <section id="halls" className="py-20 md:py-28" aria-labelledby="halls-title">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="halls-title" className="h2 m-0">Четыре зала под разный свет</h2>
          <p className="lead m-0 max-w-[30rem]">Во всех залах импульсный и постоянный свет, отражатели, фоны и гримёрка. Уборка 15 минут входит в бронь.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {HALLS.map((h) => (
            <article key={h.id} className="card group flex flex-col overflow-hidden">
              <div className="aspect-[4/3] overflow-hidden">
                <img src={MD(h.img)} alt={`Зал «${h.t}»`} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="serif m-0 text-[34px] font-medium leading-none">{h.t}</h3>
                  <span className="font-semibold">{rub(h.price)}<span className="text-tx-3"> / час</span></span>
                </div>
                <p className="mb-0 mt-3 text-[15px] text-tx-2">{h.d}</p>
                <div className="mono mt-4 text-tx-3">{h.area} м², потолок {h.ceil.toString().replace('.', ',')} м</div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {h.tags.map((t) => <span key={t} className="rounded-full px-3 py-1 text-[13px] text-tx-2" style={{ boxShadow: 'inset 0 0 0 1px var(--line)' }}>{t}</span>)}
                </div>
                <a href="#book" className="ui-dim ui-focus mt-auto inline-flex items-center gap-1.5 pt-6 text-[15px] font-semibold text-r underline underline-offset-4" onClick={() => pick(h.id)}>
                  Свободное время
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4 shrink-0"><path d="M3.5 8h9M8.5 3.5 13 8l-4.5 4.5" /></svg>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── booking ───────────── */
function Booking({ hall, setHall }: { hall: string; setHall: (id: string) => void }) {
  const list = useMemo(days, []);
  const [day, setDay] = useState(0);
  const [hours, setHours] = useState<number[]>([]);
  const [extras, setExtras] = useState<string[]>([]);
  const [phone, setPhone] = useState('');
  const [st, setSt] = useState<LeadState>('idle');
  const h = HALLS.find((x) => x.id === hall)!;
  const taken = useMemo(() => busy(hall, list[day]), [hall, day, list]);
  useEffect(() => setHours([]), [hall, day]);

  // hours form one block: clicking extends or shrinks it, a busy hour in between is not allowed
  const toggle = (x: number) => {
    setHours((cur) => {
      if (!cur.length) return [x];
      const lo = Math.min(...cur), hi = Math.max(...cur);
      if (cur.includes(x)) return x === lo ? cur.filter((y) => y !== x) : x === hi ? cur.filter((y) => y !== x) : [x];
      const a = Math.min(lo, x), b = Math.max(hi, x);
      const span = Array.from({ length: b - a + 1 }, (_, i) => a + i);
      return span.some((y) => taken.has(y)) ? [x] : span;
    });
  };
  const n = hours.length;
  const k = weekend(list[day]) ? 1.2 : 1;
  const hallSum = h.price * n * k;
  const extraSum = EXTRAS.filter(([id]) => extras.includes(id)).reduce((s, [, , p, per]) => s + (per === 'h' ? p * n : p), 0);
  const total = hallSum + extraSum;
  const from = n ? Math.min(...hours) : 0;
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (st === 'pending' || !n) return;
    setSt('pending');
    try { await fakeSubmit(phone); setSt('done'); } catch { setSt('error'); }
  };
  return (
    <section id="book" className="border-t border-[var(--line)] bg-bg-2 py-20 md:py-28" aria-labelledby="book-title">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="book-title" className="h2 m-0">Свободное время</h2>
          <p className="lead m-0 max-w-[30rem]">Выберите зал, день и часы. Зачёркнутое время уже занято. В выходные цена зала +20%.</p>
        </div>
        <div className="mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Зал">
          {HALLS.map((x) => (
            <button key={x.id} type="button" role="tab" aria-selected={hall === x.id} onClick={() => setHall(x.id)}
              className={`ui-press ui-focus h-[46px] rounded-[2px] px-5 text-[15px] font-semibold ${hall === x.id ? 'bg-tx text-white' : 'bg-card text-tx-2 shadow-[inset_0_0_0_1px_var(--line)]'}`}>
              {x.t}
            </button>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-12">
          <div className="card min-w-0 p-5 md:p-7 lg:col-span-8">
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2" aria-label="День">
              {list.map((d, i) => (
                <button key={i} type="button" aria-pressed={day === i} onClick={() => setDay(i)} className="day ui-press ui-focus grid shrink-0 place-content-center gap-0.5 rounded-[2px] px-3 text-center">
                  <span className={`text-[12px] uppercase ${weekend(d) && day !== i ? 'text-r' : 'opacity-70'}`}>{i === 0 ? 'сегодня' : WD[d.getDay()]}</span>
                  <span className="serif text-[26px] font-semibold leading-none">{d.getDate()}</span>
                </button>
              ))}
            </div>
            <div className="mt-5 grid grid-cols-4 gap-1.5 sm:grid-cols-7" aria-label="Часы">
              {Array.from({ length: CLOSE - OPEN }, (_, i) => OPEN + i).map((x) => (
                <button key={x} type="button" className="slot ui-press ui-focus rounded-[2px]" disabled={taken.has(x)} aria-pressed={hours.includes(x)} onClick={() => toggle(x)} aria-label={`${x}:00–${x + 1}:00${taken.has(x) ? ', занято' : ''}`}>
                  {x}:00
                </button>
              ))}
            </div>
            <fieldset className="m-0 mt-6 border-0 p-0">
              <legend className="mono p-0 text-tx-3">Дополнительно</legend>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3">
                {EXTRAS.map(([id, t, p, per]) => (
                  <label key={id} className="flex items-center gap-2.5 text-[15px]">
                    <input type="checkbox" className="size-[18px]" checked={extras.includes(id)} onChange={(e) => setExtras((s) => (e.target.checked ? [...s, id] : s.filter((y) => y !== id)))} />
                    {t} <span className="text-tx-3">{rub(p)}{per === 'h' ? ' / час' : ''}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          <form className="card flex min-w-0 flex-col p-5 md:p-7 lg:col-span-4" onSubmit={submit} noValidate aria-live="polite">
            {st === 'done' ? (
              <div role="status">
                <div className="serif text-[34px] font-medium leading-none">Бронь принята</div>
                <p className="mb-0 mt-3 text-tx-2">Это демо-сайт студии TURCH: бронь никуда не ушла. На вашем сайте она сразу придёт вам, а клиенту — подтверждение.</p>
              </div>
            ) : (
              <>
                <div className="mono text-tx-3">Зал «{h.t}», {list[day].toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}</div>
                <div className="serif mt-2 text-[24px] leading-tight">{n ? `${from}:00–${from + n}:00, ${n} ч` : 'Выберите часы'}</div>
                <div className="mt-5 grid gap-1.5 text-[15px] text-tx-2">
                  <div className="flex justify-between"><span>Зал{k > 1 ? ', выходной' : ''}</span><span>{rub(hallSum)}</span></div>
                  {extraSum > 0 && <div className="flex justify-between"><span>Дополнительно</span><span>{rub(extraSum)}</span></div>}
                </div>
                <div className="mt-4 flex items-baseline justify-between border-t border-[var(--line)] pt-4">
                  <span className="font-semibold">Итого</span>
                  <span className="serif text-[40px] font-semibold leading-none">{rub(total)}</span>
                </div>
                <label htmlFor="fp" className="sr-only">Телефон</label>
                <input id="fp" className="field mt-6" inputMode="tel" autoComplete="tel" placeholder="+7 (___) ___-__-__" value={phone} aria-invalid={st === 'error'} aria-describedby={st === 'error' ? 'fp-e' : undefined} onChange={(e) => { setPhone(formatPhone(e.target.value)); if (st === 'error') setSt('idle'); }} />
                {st === 'error' && <p id="fp-e" className="m-0 mt-2 text-[14px] text-[#c62828]">Нужно 10 цифр после +7.</p>}
                <button type="submit" className="btn btn-r ui-press ui-focus mt-3" disabled={!n} aria-busy={st === 'pending'}>{st === 'pending' ? 'Бронируем…' : n ? `Забронировать за ${rub(total)}` : 'Выберите часы'}</button>
                <p className="mb-0 mt-3 text-[13px] text-tx-3">Предоплата 50% после подтверждения. Перенос бесплатно за 48 часов.</p>
              </>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}

/* ───────────── shots ───────────── */
const SHOTS: [string, string][] = [['shoot', 'Каталог одежды, «Циклорама»'], ['vintage', 'Интерьерная съёмка'], ['bw', 'Портрет, «Тёмный»'], ['green', 'Бренд-съёмка, «Лофт»'], ['backdrop', 'Портрет на фоне'], ['cozy', 'Семейная съёмка, «Интерьер»']];
function Shots() {
  return (
    <section id="shots" className="py-20 md:py-28" aria-labelledby="shots-title">
      <div className="wrap">
        <h2 id="shots-title" className="h2 m-0">Снято у нас</h2>
        <div className="mt-12 columns-1 gap-4 sm:columns-2 lg:columns-3">
          {SHOTS.map(([img, t]) => (
            <figure key={img} className="m-0 mb-4 break-inside-avoid">
              <img src={MD(img)} alt={t} loading="lazy" className="block w-full" />
              <figcaption className="mono mt-2 text-tx-3">{t}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

const FAQ: [string, string][] = [
  ['Что входит в аренду?', 'Зал, весь свет и модификаторы, фоны, гримёрка с зеркалом, отпариватель, Wi-Fi и вода. Уборка 15 минут после съёмки.'],
  ['Как перенести или отменить бронь?', 'Бесплатно за 48 часов до начала. Позже предоплата сохраняется на следующую бронь в течение месяца.'],
  ['Можно ли с детьми и животными?', 'Да, сообщите при бронировании: подготовим зал и пледы. Для животных уборка 30 минут.'],
  ['Есть ли свой фотограф?', 'Да, можно забронировать вместе с залом. Портфолио фотографов пришлём в мессенджер.'],
];
function Faq() {
  return (
    <section id="faq" className="border-t border-[var(--line)] bg-bg-2 py-20 md:py-28" aria-labelledby="faq-title">
      <div className="wrap grid gap-10 lg:grid-cols-12">
        <h2 id="faq-title" className="h2 m-0 lg:col-span-4">Правила студии</h2>
        <div className="border-t border-[var(--line)] lg:col-span-8">
          {FAQ.map(([q, a]) => (
            <details key={q} className="faq border-b border-[var(--line)]">
              <summary className="ui-dim ui-focus flex items-center justify-between gap-6 py-5 text-[18px] font-semibold">
                {q}
                <span aria-hidden="true" className="plus text-[26px] font-normal text-r">+</span>
              </summary>
              <p className="m-0 pb-6 text-tx-2">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-[var(--line)] py-10 pb-24 text-[14px] text-tx-3">
      <div className="wrap flex flex-col gap-2 md:flex-row md:justify-between">
        <span><span className="serif text-[18px] font-semibold text-tx">{BRAND}</span> — фотостудия, {CITY}, ежедневно 9:00–22:00</span>
        <a href={TEL} className="ui-dim ui-focus font-semibold text-tx no-underline">{PHONE}</a>
      </div>
    </footer>
  );
}

export default function App() {
  const [hall, setHall] = useState(HALLS[0].id);
  useMemo(() => { document.title = `${BRAND} — фотостудия: залы и онлайн-бронирование`; }, []);
  return (
    <>
      <Header />
      <Hero />
      <main>
        <Halls pick={setHall} />
        <Booking hall={hall} setHall={setHall} />
        <Shots />
        <Faq />
      </main>
      <Footer />
      {!EMBED && <DemoBadge tone="light" />}
    </>
  );
}
