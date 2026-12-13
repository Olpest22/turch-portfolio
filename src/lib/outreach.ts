import { BASE } from './base';
import { NICHES } from './niches';
import { contactLine, type Channel } from './contact';

/* Outreach copy for cold leads: first message, two follow-ups and replies to objections.
   Everything is sent by hand, one chat at a time. */

export type Source = '2gis' | 'yandex';
export const SOURCES: Record<Source, string> = { '2gis': 'в 2ГИС', yandex: 'на Яндекс Картах' };

export type Group = 'remont' | 'mebel' | 'vyveski' | 'kuzov' | 'detailing' | 'tipografiya' | 'foto';
export const groupOf = (n: string): Group => {
  if (NICHES[n]?.variant === 'detailing') return 'detailing';
  const d = NICHES[n]?.demo ?? 'remont';
  if (d === 'kuhni' || d === 'mebel') return 'mebel';
  if (d === 'vyveski') return 'vyveski';
  if (d === 'kuzov') return 'kuzov';
  if (d === 'tipografiya') return 'tipografiya';
  if (d === 'fotostudiya') return 'foto';
  return 'remont';
};

/** What one order is roughly worth, for the «дорого» reply. */
const ORDER: Record<Group, string> = {
  remont: 'один заказ на потолок или ремонт',
  mebel: 'одна кухня или шкаф',
  vyveski: 'одна вывеска',
  kuzov: 'один-два ремонта',
  detailing: 'одна оклейка плёнкой',
  tipografiya: 'пара тиражей для постоянного клиента',
  foto: 'несколько броней зала',
};

export type LeadLike = { niche: string; name: string; city: string; source: Source };

/** Direct link straight to the personalised demo site (with brand, city and niche variant), used after the lead replies «Да». */
export const demoLink = (l: Pick<LeadLike, 'niche' | 'name' | 'city'>) => {
  const n = NICHES[l.niche];
  const demo = n?.demo ?? 'remont';
  const p = new URLSearchParams();
  if (l.name.trim()) p.set('brand', l.name.trim().slice(0, 42));
  if (l.city.trim()) p.set('city', l.city.trim().slice(0, 42));
  if (n?.variant) p.set('v', n.variant);
  const qs = p.toString().replace(/(?:%D0%[89AB][0-9A-F]|%D1%[89][0-9A-F]|%D0%81|%D1%91)+/gi, (m) => decodeURIComponent(m));
  return `${window.location.origin}${BASE}${demo}/${qs ? `?${qs}` : ''}`;
};
export const leadLink = (l: Pick<LeadLike, 'niche' | 'name' | 'city'>, ch?: Channel) => {
  const p = new URLSearchParams({ n: l.niche });
  if (ch) p.set('c', ch);
  if (l.name.trim()) p.set('name', l.name.trim().slice(0, 42));
  if (l.city.trim()) p.set('city', l.city.trim().slice(0, 42));
  // keep Cyrillic readable in the chat: a link full of %D0%9F looks like spam
  const qs = p.toString().replace(/(?:%D0%[89AB][0-9A-F]|%D1%[89][0-9A-F]|%D0%81|%D1%91)+/gi, (m) => decodeURIComponent(m));
  return `${window.location.origin}${BASE}?${qs}`;
};

const nm = (l: LeadLike) => (l.name.trim() ? `«${l.name.trim()}»` : 'вашу компанию');
const nm2 = (l: LeadLike) => (l.name.trim() ? `для «${l.name.trim()}»` : 'для вас');
const about = (l: LeadLike) => (l.name.trim() ? `о «${l.name.trim()}»` : 'о вас');

/** Niche-tailored description of the working demo for the first linkless message. */
const DEMO_FOR: Record<string, string> = {
  remont: 'для ремонта квартир с работами и примерным расчётом цены',
  doma: 'для строительства домов с проектами и примерным расчётом цены',
  potolki: 'для натяжных потолков с 3D-примеркой и примерным расчётом цены',
  kuhni: 'для кухонь на заказ с работами и примерным расчётом цены',
  mebel: 'для мебельной мастерской с работами и примерным расчётом цены',
  vyveski: 'для мастерской вывесок с конструктором и примерным расчётом цены',
  reklama: 'для рекламного производства с конструктором и примерным расчётом цены',
  tipografiya: 'для типографии с калькулятором тиража и цены',
  foto: 'для фотостудии с выбором зала и онлайн-бронированием',
  detailing: 'для детейлинг-студии с работами и примерным расчётом цены',
  kuzov: 'для кузовного сервиса с работами и примерным расчётом ремонта',
};

/** Step 0 = first message (linkless warm opener), 1 and 2 = follow-ups. */
export function message(l: LeadLike, step: number, _ch?: Channel): string {
  const direct = demoLink(l);
  const demoFor = DEMO_FOR[l.niche] ?? 'под вашу нишу с работами и примерным расчётом цены';
  if (step <= 0)
    return `Здравствуйте! Видел отзывы ${about(l)}, но сайта ${SOURCES[l.source]} не нашёл. Сделал рабочий пример сайта ${demoFor}. Показать?`;
  if (step === 1)
    return `Добрый день! Писал пару дней назад про рабочий пример сайта ${nm2(l)}. Показать? Если сейчас не актуально, просто напишите, больше не побеспокою.`;
  return `Последнее сообщение, чтобы не надоедать. Если сайт пока не нужен, понимаю. На всякий случай оставлю пример, как он мог бы выглядеть: ${direct}\n\nЕсли позже решите делать сайт, пишите сюда. От 15 000 ₽, срок 5–7 дней.`;
}

/** Days to wait after step N was sent before the next one is due. */
export const WAIT = [2, 5];
export const STEP_LABEL = ['Первое сообщение', 'Напоминание 1', 'Напоминание 2'];

export function objections(l: LeadLike, ch?: Channel): [string, string][] {
  const link = leadLink(l, ch);
  const direct = demoLink(l);
  const other = contactLine(ch);
  const g = groupOf(l.niche);
  return [
    [
      'Ответил «Да, интересно» (берём в работу бесплатный экран)',
      `Отлично! Возьму ваш логотип, услуги и фото прямо из карточки, чтобы не отнимать ваше время. Если есть ещё 3–5 свежих фото работ или пожелания по ценам, можно скинуть сюда. Завтра пришлю готовый первый экран.`,
    ],
    [
      'Отправить готовый первый экран (подставьте ссылку /p/...)',
      `Готово! Собрал вариант сайта ${nm2(l)} с вашим логотипом и работами: ${window.location.origin}${BASE}p/...\n\nПосмотрите с телефона. Если формат нравится, могу доделать и запустить такой сайт полностью под ваши задачи, с вашими ценами и правками.`,
    ],
    [
      'Спросили примеры работ (отправить прямое демо)',
      `Вот пример по вашей нише: ${direct}\n\n${(NICHES[l.niche]?.hook ?? '').trim()} Под ${nm(l)} сделаю в ваших цветах, с вашим логотипом и работами — первый экран соберу бесплатно за день.`,
    ],
    [
      'Сколько стоит? Что входит?',
      `Сайт-визитка 15 000 ₽ за 5 дней. Сайт с калькулятором, как в примере, 25 000 ₽ за 7 дней.\n\nВходит: дизайн под вашу нишу, версия для телефона, ваши услуги, цены и фото работ, заявки вам в мессенджер или на почту, подключение домена, настройка для Яндекса и Google, две недели бесплатных правок после запуска.\n\nОплата частями: половина после того, как одобрите первый экран, половина перед запуском. Первый экран сделаю бесплатно за 24 часа.`,
    ],
    [
      'Дорого',
      `Понимаю. Можно начать с сайта-визитки за 15 000 ₽, а калькулятор добавить потом. Обычно ${ORDER[g]} с сайта уже его окупает.\n\nДавайте начнём с бесплатного первого экрана: посмотрите и решите, без обязательств.`,
    ],
    [
      'У нас есть Карты / Авито / группа',
      `Отлично, значит клиенты вас уже ищут. Сайт их не заменяет, а дополняет: ссылка будет стоять в карточке, и тот, кому мало фото и отзывов, увидит цены, ваши работы и оставит заявку, а не уйдёт к соседу, у которого сайт есть.`,
    ],
    [
      'Не нужно / Нет времени',
      `Понял, спасибо, что ответили! От вас почти ничего не нужно: 5–10 фото работ и прайс, остальное сделаю сам. Если передумаете, пример останется по ссылке: ${link}`,
    ],
    [
      'Подумаю / Пришлите КП',
      `Конечно. Чтобы было на что смотреть, давайте я бесплатно сделаю первый экран с вашими фото и названием, это ни к чему не обязывает. Пришлёте 3–5 фото работ?`,
    ],
    [
      'А вы кто? Есть примеры?',
      `Я делаю сайты для местных компаний. Примеры на той же странице: ниже есть ещё пять сайтов для разных ниш, их можно открыть и потыкать. Пишите сюда, отвечу${other ? `. Если удобнее, я есть в ${other}` : ''}.`,
    ],
    [
      'Не подходит, у нас другое (сначала смените нишу в карточке)',
      `Понял, спасибо, что уточнили! Тогда вот пример ближе к вам: ${link}\n\n${(NICHES[l.niche]?.hook ?? '').trim()}\n\nЕсли и это не то, больше не беспокою.`,
    ],
    [
      'А домен нужен?',
      `Не обязательно. Сайт можно разместить на вашем адресе, с вашим названием в .ru: он будет ваш, около 500 ₽ в год, подключение сделаю. Или на бесплатном адресе, а свой подключим потом, когда захотите. Как удобнее?`,
    ],
    [
      'Согласен на бесплатный экран',
      `Отлично! Пришлите, пожалуйста:\n1. 3–5 фото ваших работ\n2. Основные услуги и цены «от»\n3. Телефон или мессенджер для заявок\n\nЗавтра в это же время покажу первый экран.`,
    ],
  ];
}

/* ─── contacts ─── */
export const digits = (s: string) => s.replace(/\D/g, '');
/** Russian mobile/landline to 7XXXXXXXXXX, or '' if it doesn't look like a phone. */
export function normPhone(s: string) {
  let d = digits(s);
  if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1);
  if (d.length === 10) d = '7' + d;
  return d.length === 11 && d[0] === '7' ? d : '';
}
export const waUrl = (phone: string, text: string) => {
  const p = normPhone(phone);
  return p ? `https://wa.me/${p}?text=${encodeURIComponent(text)}` : '';
};
/** Accepts @user, t.me/user, a bare username, or a phone number. */
export function tgUrl(tg: string, phone: string) {
  const t = tg.trim().replace(/^https?:\/\/(t\.me|telegram\.me)\//i, '').replace(/^@/, '');
  if (t && /^[a-z0-9_]{4,32}$/i.test(t)) return `https://t.me/${t}`;
  const p = normPhone(tg) || normPhone(phone);
  return p ? `https://t.me/+${p}` : '';
}
export const fmtPhone = (s: string) => {
  const p = normPhone(s);
  return p ? `+7 ${p.slice(1, 4)} ${p.slice(4, 7)}-${p.slice(7, 9)}-${p.slice(9)}` : s;
};
