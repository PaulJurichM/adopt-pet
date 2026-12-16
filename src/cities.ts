import type { Lang } from "./i18n";

// City is stored as a key so filters work and names show in every language.
// Cities and towns of Georgia, plus popular resorts and settlements (occupied territories left out).
// A place that is not here is stored as typed and shown as typed.
type Names = { ru: string; en: string };

export const CITIES: Record<string, Names> = {
  tbilisi: { ru: "Тбилиси", en: "Tbilisi" },
  batumi: { ru: "Батуми", en: "Batumi" },
  kutaisi: { ru: "Кутаиси", en: "Kutaisi" },
  rustavi: { ru: "Рустави", en: "Rustavi" },
  gori: { ru: "Гори", en: "Gori" },
  zugdidi: { ru: "Зугдиди", en: "Zugdidi" },
  poti: { ru: "Поти", en: "Poti" },
  telavi: { ru: "Телави", en: "Telavi" },
  mtskheta: { ru: "Мцхета", en: "Mtskheta" },
  kobuleti: { ru: "Кобулети", en: "Kobuleti" },
  abasha: { ru: "Абаша", en: "Abasha" },
  abastumani: { ru: "Абастумани", en: "Abastumani" },
  akhalkalaki: { ru: "Ахалкалаки", en: "Akhalkalaki" },
  akhaltsikhe: { ru: "Ахалцихе", en: "Akhaltsikhe" },
  akhmeta: { ru: "Ахмета", en: "Akhmeta" },
  ambrolauri: { ru: "Амбролаури", en: "Ambrolauri" },
  anaklia: { ru: "Анаклия", en: "Anaklia" },
  aspindza: { ru: "Аспиндза", en: "Aspindza" },
  bagdati: { ru: "Багдати", en: "Baghdati" },
  bakuriani: { ru: "Бакуриани", en: "Bakuriani" },
  bolnisi: { ru: "Болниси", en: "Bolnisi" },
  borjomi: { ru: "Боржоми", en: "Borjomi" },
  chakvi: { ru: "Чакви", en: "Chakvi" },
  chiatura: { ru: "Чиатура", en: "Chiatura" },
  chokhatauri: { ru: "Чохатаури", en: "Chokhatauri" },
  chkhorotsku: { ru: "Чхороцку", en: "Chkhorotsku" },
  dedoplistskaro: { ru: "Дедоплисцкаро", en: "Dedoplistskaro" },
  dmanisi: { ru: "Дманиси", en: "Dmanisi" },
  dusheti: { ru: "Душети", en: "Dusheti" },
  gardabani: { ru: "Гардабани", en: "Gardabani" },
  gonio: { ru: "Гонио", en: "Gonio" },
  grigoleti: { ru: "Григолети", en: "Grigoleti" },
  gudauri: { ru: "Гудаури", en: "Gudauri" },
  gurjaani: { ru: "Гурджаани", en: "Gurjaani" },
  jvari: { ru: "Джвари", en: "Jvari" },
  kachreti: { ru: "Качрети", en: "Kachreti" },
  kareli: { ru: "Карели", en: "Kareli" },
  kaspi: { ru: "Каспи", en: "Kaspi" },
  kazreti: { ru: "Казрети", en: "Kazreti" },
  keda: { ru: "Кеда", en: "Keda" },
  kharagauli: { ru: "Харагаули", en: "Kharagauli" },
  khashuri: { ru: "Хашури", en: "Khashuri" },
  khobi: { ru: "Хоби", en: "Khobi" },
  khoni: { ru: "Хони", en: "Khoni" },
  khulo: { ru: "Хуло", en: "Khulo" },
  kojori: { ru: "Коджори", en: "Kojori" },
  kulashi: { ru: "Кулаши", en: "Kulashi" },
  kvareli: { ru: "Кварели", en: "Kvareli" },
  lagodekhi: { ru: "Лагодехи", en: "Lagodekhi" },
  lanchkhuti: { ru: "Ланчхути", en: "Lanchkhuti" },
  lentekhi: { ru: "Лентехи", en: "Lentekhi" },
  makhinjauri: { ru: "Махинджаури", en: "Makhinjauri" },
  manglisi: { ru: "Манглиси", en: "Manglisi" },
  marneuli: { ru: "Марнеули", en: "Marneuli" },
  martvili: { ru: "Мартвили", en: "Martvili" },
  mestia: { ru: "Местиа", en: "Mestia" },
  mukhrani: { ru: "Мухрани", en: "Mukhrani" },
  natakhtari: { ru: "Натахтари", en: "Natakhtari" },
  ninotsminda: { ru: "Ниноцминда", en: "Ninotsminda" },
  oni: { ru: "Они", en: "Oni" },
  ozurgeti: { ru: "Озургети", en: "Ozurgeti" },
  pasanauri: { ru: "Пасанаури", en: "Pasanauri" },
  sachkhere: { ru: "Сачхере", en: "Sachkhere" },
  sagarejo: { ru: "Сагареджо", en: "Sagarejo" },
  sairme: { ru: "Саирме", en: "Sairme" },
  samtredia: { ru: "Самтредиа", en: "Samtredia" },
  sarpi: { ru: "Сарпи", en: "Sarpi" },
  senaki: { ru: "Сенаки", en: "Senaki" },
  shekvetili: { ru: "Шекветили", en: "Shekvetili" },
  shuakhevi: { ru: "Шуахеви", en: "Shuakhevi" },
  sighnaghi: { ru: "Сигнахи", en: "Sighnaghi" },
  stepantsminda: { ru: "Степанцминда (Казбеги)", en: "Stepantsminda (Kazbegi)" },
  surami: { ru: "Сурами", en: "Surami" },
  tetritskaro: { ru: "Тетрицкаро", en: "Tetritskaro" },
  terjola: { ru: "Терджола", en: "Terjola" },
  tianeti: { ru: "Тианети", en: "Tianeti" },
  tkibuli: { ru: "Ткибули", en: "Tkibuli" },
  tsageri: { ru: "Цагери", en: "Tsageri" },
  tsalenjikha: { ru: "Цаленджиха", en: "Tsalenjikha" },
  tsalka: { ru: "Цалка", en: "Tsalka" },
  tserovani: { ru: "Церовани", en: "Tserovani" },
  tskaltubo: { ru: "Цхалтубо", en: "Tskaltubo" },
  tskneti: { ru: "Цхнети", en: "Tskneti" },
  tsnori: { ru: "Цнори", en: "Tsnori" },
  ureki: { ru: "Уреки", en: "Ureki" },
  vale: { ru: "Вале", en: "Vale" },
  vani: { ru: "Вани", en: "Vani" },
  zestaponi: { ru: "Зестафони", en: "Zestaponi" },
};

export function cityName(lang: Lang, key: string): string {
  const c = CITIES[key];
  return c ? (lang === "ru" ? c.ru : c.en) : key;
}

/** Cities sorted by their name in the given language, largest four first. */
export function cityOptions(lang: Lang): { key: string; name: string }[] {
  const top = ["tbilisi", "batumi", "kutaisi", "rustavi"];
  const rest = Object.keys(CITIES)
    .filter((k) => !top.includes(k))
    .map((key) => ({ key, name: cityName(lang, key) }))
    .sort((a, b) => a.name.localeCompare(b.name, lang));
  return [...top.map((key) => ({ key, name: cityName(lang, key) })), ...rest];
}
