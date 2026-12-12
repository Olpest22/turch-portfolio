/** Niches the portfolio supports in personalised links (?n=…), shared by the home page, /link/ and /leads/. */
export type Demo = 'remont' | 'potolki' | 'mebel' | 'kuhni' | 'vyveski' | 'kuzov' | 'tipografiya' | 'fotostudiya';

export const NICHES: Record<string, { label: string; demo: Demo; hook: string; /** the demo's alternate copy, passed as ?v= */ variant?: string }> = {
  remont: { label: 'Ремонт квартир', demo: 'remont', hook: 'Там калькулятор сметы: клиент сам считает стоимость ремонта и оставляет заявку.' },
  doma: { label: 'Строительство домов', demo: 'remont', variant: 'doma', hook: 'Там калькулятор дома: клиент выбирает площадь, комплектацию и этажность и сразу видит смету и срок.' },
  potolki: { label: 'Натяжные потолки', demo: 'potolki', hook: 'Там 3D-примерка: клиент выбирает фактуру и подсветку и сразу видит цену.' },
  kuhni: { label: 'Кухни на заказ', demo: 'kuhni', hook: 'Там конструктор кухни: клиент собирает кухню, видит цену, а заявка сразу приходит вам.' },
  mebel: { label: 'Мебель на заказ', demo: 'mebel', hook: 'Там конструктор шкафа: клиент выбирает размер и фасады и сразу видит цену.' },
  vyveski: { label: 'Изготовление вывесок', demo: 'vyveski', hook: 'Там конструктор: клиент пишет текст вывески, видит, как она горит, и сразу цену.' },
  reklama: { label: 'Наружная реклама', demo: 'vyveski', variant: 'reklama', hook: 'Там конструктор наружной рекламы: клиент вводит текст, выбирает объёмные буквы, короб или баннер и сразу видит цену.' },
  tipografiya: { label: 'Типография, полиграфия', demo: 'tipografiya', hook: 'Там калькулятор тиража: клиент выбирает визитки, буклеты или пакеты, бумагу и тираж и сразу видит цену и дату готовности, а макет загружает прямо на сайте.' },
  foto: { label: 'Фотостудия', demo: 'fotostudiya', hook: 'Там онлайн-бронирование: клиент выбирает зал, день и часы, видит свободное время и цену и сразу бронирует, без переписки.' },
  detailing: { label: 'Детейлинг', demo: 'kuzov', variant: 'detailing', hook: 'Там схема машины: клиент отмечает детали, выбирает плёнку, керамику или полировку и сразу видит цену.' },
  kuzov: { label: 'Кузовной ремонт авто', demo: 'kuzov', hook: 'Там схема машины: клиент нажимает на повреждённую деталь и видит цену, может прислать фото.' },
};
