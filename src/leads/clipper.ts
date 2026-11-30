/* «В трекер» bookmarklet: takes the company card (or the visible search list) the user has open in 2GIS or
   Yandex Maps and sends it to /leads/ via the URL hash. It reads only what is on the user's screen, like
   copy-paste: no requests to 2GIS, no crawling. It relies on stable things (h1, tel: links, the tab title,
   the city in the URL) rather than CSS classes, so a redesign of the maps rarely breaks it. */

export type Clip = {
  /** name */ n: string;
  /** rubric, if the page shows it */ r: string;
  /** city from the URL */ c: string;
  /** phones, comma separated */ p: string;
  /** card URL */ u: string;
  /** the card links to a real website */ s: 0 | 1;
  /** text around the item in a list, for niche detection */ t?: string;
};

const CITIES: Record<string, string> = {
  moscow: 'Москва', spb: 'Санкт-Петербург', 'saint-petersburg': 'Санкт-Петербург', novosibirsk: 'Новосибирск', ekaterinburg: 'Екатеринбург',
  kazan: 'Казань', 'nizhny-novgorod': 'Нижний Новгород', 'n-novgorod': 'Нижний Новгород', 'nizhniy-novgorod': 'Нижний Новгород', chelyabinsk: 'Челябинск',
  samara: 'Самара', omsk: 'Омск', 'rostov-on-don': 'Ростов-на-Дону', rostov: 'Ростов-на-Дону', ufa: 'Уфа', krasnoyarsk: 'Красноярск', voronezh: 'Воронеж',
  perm: 'Пермь', volgograd: 'Волгоград', krasnodar: 'Краснодар', saratov: 'Саратов', tyumen: 'Тюмень', tolyatti: 'Тольятти', togliatti: 'Тольятти',
  izhevsk: 'Ижевск', barnaul: 'Барнаул', ulyanovsk: 'Ульяновск', irkutsk: 'Иркутск', khabarovsk: 'Хабаровск', yaroslavl: 'Ярославль',
  vladivostok: 'Владивосток', makhachkala: 'Махачкала', tomsk: 'Томск', orenburg: 'Оренбург', kemerovo: 'Кемерово', novokuznetsk: 'Новокузнецк',
  ryazan: 'Рязань', astrakhan: 'Астрахань', penza: 'Пенза', lipetsk: 'Липецк', kirov: 'Киров', cheboksary: 'Чебоксары', tula: 'Тула',
  kaliningrad: 'Калининград', kursk: 'Курск', stavropol: 'Ставрополь', 'ulan-ude': 'Улан-Удэ', tver: 'Тверь', magnitogorsk: 'Магнитогорск',
  sochi: 'Сочи', ivanovo: 'Иваново', bryansk: 'Брянск', belgorod: 'Белгород', surgut: 'Сургут', vladimir: 'Владимир', arkhangelsk: 'Архангельск',
  chita: 'Чита', kaluga: 'Калуга', smolensk: 'Смоленск', kurgan: 'Курган', orel: 'Орёл', vologda: 'Вологда', yakutsk: 'Якутск', murmansk: 'Мурманск',
  sterlitamak: 'Стерлитамак', 'yoshkar-ola': 'Йошкар-Ола', saransk: 'Саранск', tambov: 'Тамбов', kostroma: 'Кострома', novorossiysk: 'Новороссийск',
  'komsomolsk-on-amur': 'Комсомольск-на-Амуре', 'petropavlovsk-kamchatsky': 'Петропавловск-Камчатский', 'yuzhno-sakhalinsk': 'Южно-Сахалинск',
  blagoveshchensk: 'Благовещенск', nakhodka: 'Находка', ussuriysk: 'Уссурийск', abakan: 'Абакан', norilsk: 'Норильск', syktyvkar: 'Сыктывкар',
  petrozavodsk: 'Петрозаводск', 'nizhnevartovsk': 'Нижневартовск', 'naberezhnye-chelny': 'Набережные Челны', pskov: 'Псков', novgorod: 'Великий Новгород',
};

/** Source of the bookmarklet; runs on the maps page, so it must stay self-contained (plain ES5, no imports). */
const SRC = `(function(T,CITY){
var h=location.hostname,gis=/2gis\\./.test(h),ya=/yandex\\./.test(h);
if(!gis&&!ya){alert('Откройте карточку компании или поиск в 2ГИС или Яндекс Картах.');return;}
var cl=function(s){return (s||'').replace(/\\s+/g,' ').trim();};
var path=location.pathname.split('/');
var slug=(gis?path[1]:(path[2]==='maps'?path[4]:path[3]))||'';
var city=CITY[slug.toLowerCase().replace(/_/g,'-')]||'';
var social=/(2gis|yandex|ya\\.ru|vk\\.com|vk\\.ru|instagram|wa\\.me|whatsapp|t\\.me|telegram|ok\\.ru|youtube|taplink|avito)/i;
var isCard=gis?/\\/firm\\/\\d+/.test(location.pathname):/\\/org\\//.test(location.pathname);
var h1=document.querySelector('h1');
function send(a){var u=T+'#add='+encodeURIComponent(JSON.stringify(a));var w=window.open(u,'turch-leads');if(!w)location.href=u;}
if(isCard&&h1){
 var box=h1;for(var i=0;i<9&&box.parentElement;i++){if(box.parentElement.innerText.length>7000)break;box=box.parentElement;}
 var ph=[].map.call(box.querySelectorAll('a[href^="tel:"]'),function(a){return decodeURIComponent(a.getAttribute('href').slice(4));});
 if(!ph.length){var m=box.innerText.match(/(\\+7|8)[\\s(\\-]*\\d{3}[\\s)\\-]*\\d{3}[\\s\\-]*\\d{2}[\\s\\-]*\\d{2}/g);if(m)ph=m;}
 var site=[].some.call(box.querySelectorAll('a[href]'),function(a){var u=a.href;try{u=decodeURIComponent(u);}catch(e){}if(/link\\.2gis/.test(u)){var q=u.split(/[?&]/).join(' ');return !social.test(q.replace(/link\\.2gis[^ ]*/,''));}return /^https?:/.test(u)&&!social.test(u)&&a.hostname!==location.hostname;});
 var parts=document.title.split(/,| — | – | - | \\| /).map(cl);
 send([{n:cl(h1.innerText),r:parts[1]||'',c:city,p:ph.filter(function(x,i,a){return a.indexOf(x)===i;}).join(', '),u:location.origin+location.pathname,s:site?1:0}]);
}else{
 var seen={},items=[];
 [].forEach.call(document.querySelectorAll(gis?'a[href*="/firm/"]':'a[href*="/org/"]'),function(a){var u=a.href.split('?')[0],n=cl(a.innerText);if(!n||n.length>90||/^\\d/.test(n)||seen[u])return;seen[u]=1;var row=a;for(var i=0;i<4&&row.parentElement;i++)row=row.parentElement;items.push({n:n,r:'',c:city,p:'',u:u,s:0,t:cl(row.innerText).slice(0,240)});});
 if(!items.length){alert('Не нашёл компаний на экране. Откройте карточку компании или пролистайте список поиска.');return;}
 send(items);
}
})`;

export const clipperHref = (trackerUrl: string) => `javascript:${encodeURIComponent(`${SRC}(${JSON.stringify(trackerUrl)},${JSON.stringify(CITIES)});void 0`)}`;

/** Reads clips from location.hash (#add=…). */
export function readClips(hash: string): Clip[] | null {
  const m = hash.match(/^#add=(.*)$/);
  if (!m) return null;
  try {
    const v = JSON.parse(decodeURIComponent(m[1]));
    return Array.isArray(v) ? v.filter((x) => x && typeof x.n === 'string' && x.n.trim()).slice(0, 100) : null;
  } catch {
    return null;
  }
}
