// Demo data used when Supabase isn't configured yet.
import type { Animal } from "./data";

function rng(seed: number) {
  return () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

const CAT_NAMES = ["Мурка", "Барсик", "Луна", "Тиша", "Соня", "Рыжик", "Ася", "Пломбир", "Маня", "Кекс", "Зефир", "Ночка", "Шпроты", "Тыква", "Персик", "Буся", "Граф", "Мята"];
const DOG_NAMES = ["Шарик", "Бим", "Лайма", "Тузик", "Белка", "Рекс", "Джесси", "Пират", "Найда", "Арчи", "Булка", "Гром", "Кнопка", "Лорд", "Фунтик", "Дана", "Чара", "Бублик"];
const CITIES = [["tbilisi", "Ваке"], ["tbilisi", "Сабуртало"], ["tbilisi", "Глдани"], ["batumi", ""], ["kutaisi", ""], ["rustavi", ""]];

const DESCR = [
  {
    ru: "Ласковый и спокойный. Любит спать на подоконнике и разговаривать по утрам. К лотку приучен, с другими животными ладит.",
    en: "Gentle and calm. Loves napping on the windowsill and chatting in the mornings. Litter trained, gets along with other animals.",
    ka: "მოსიყვარულე და მშვიდი. უყვარს ფანჯრის რაფაზე ძილი და დილით ლაპარაკი. ტუალეტს იცნობს, სხვა ცხოველებთან ეწყობა.",
  },
  {
    ru: "Нашли на улице совсем малышом. Энергичный, обожает игрушки и людей. Ищем активную семью, лучше с домом и двором.",
    en: "Found on the street as a baby. Energetic, adores toys and people. Looking for an active family, ideally with a house and yard.",
    ka: "ქუჩაში პატარა ვიპოვეთ. ენერგიულია, აღმერთებს სათამაშოებს და ადამიანებს. ვეძებთ აქტიურ ოჯახს, სასურველია ეზოიანი სახლით.",
  },
  {
    ru: "Сначала стесняется, но быстро привыкает. Здоров, обработан от паразитов. Подойдёт спокойным людям без маленьких детей.",
    en: "Shy at first but warms up quickly. Healthy and treated for parasites. Best for calm people without small children.",
    ka: "თავიდან მორცხვია, მაგრამ სწრაფად ეჩვევა. ჯანმრთელია, პარაზიტებისგან დამუშავებული. მშვიდ ადამიანებს შეეფერება, პატარა ბავშვების გარეშე.",
  },
];

const STORY = {
  ru: "Теперь живёт в большой семье, спит на диване и командует всеми. Хозяева пишут, что не представляют, как жили без неё.",
  en: "Now lives with a big family, sleeps on the sofa and bosses everyone around. The owners say they can't imagine life without her.",
  ka: "ახლა დიდ ოჯახში ცხოვრობს, დივანზე სძინავს და ყველას განაგებს. პატრონები წერენ, რომ წარმოდგენა არ აქვთ, როგორ ცხოვრობდნენ მის გარეშე.",
};

const CURATORS = [
  { id: "c1", display_name: "Нино", contact_mode: "open" as const, telegram_username: "example_nino", whatsapp_phone: "995555000111", phone: "+995 555 000 111" },
  { id: "c2", display_name: "Анна", contact_mode: "hidden" as const },
  { id: "c3", display_name: "Георгий", contact_mode: "open" as const, telegram_username: "example_giorgi", whatsapp_phone: null, phone: null },
];

export function mockAnimals(): Animal[] {
  const r = rng(42);
  const pick = <T>(a: readonly T[]): T => a[Math.floor(r() * a.length)];
  const tri = () => pick(["yes", "yes", "no", "unknown"] as const);
  const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");
  const out: Animal[] = [];
  const now = new Date("2026-12-01");

  for (let i = 0; i < 36; i++) {
    const species = i % 2 ? "dog" : "cat";
    const n = 1 + Math.floor(r() * 3);
    const photos = Array.from({ length: n }, (_, k) => {
      const img = `${base}mock/${species}-${((i + k) % 4) + 1}.svg`;
      return { url: img, thumb: img, width: 1200, height: 900 };
    });
    const ageMonths = Math.floor(r() * 130) + 2;
    const birth = new Date(now);
    birth.setMonth(birth.getMonth() - ageMonths);
    const status = i > 30 ? "adopted" : i % 7 === 3 ? "reserved" : "looking";
    const [city, district] = pick(CITIES);
    const d = pick(DESCR);
    out.push({
      id: `mock-${i}`,
      short_id: `demo${String(i).padStart(4, "0")}`,
      name: species === "cat" ? CAT_NAMES[i / 2 % CAT_NAMES.length | 0] : DOG_NAMES[(i - 1) / 2 % DOG_NAMES.length | 0],
      species,
      sex: pick(["male", "female", "female", "unknown"] as const),
      birth_date: birth.toISOString().slice(0, 10),
      size: species === "dog" ? pick(["small", "medium", "large"] as const) : "small",
      sterilized: tri(),
      vaccinated: tri(),
      good_with_kids: tri(),
      good_with_cats: tri(),
      good_with_dogs: tri(),
      city,
      district,
      can_deliver: Math.random() < 0.4,
      status,
      source_lang: "ru",
      description: d,
      happy_story: status === "adopted" ? STORY : {},
      auto_translated: { ka: "mock", en: "mock" },
      adopted_at: status === "adopted" ? "2026-11-10" : null,
      published_at: new Date(now.getTime() - i * 86400_000).toISOString(),
      photos,
      curator: CURATORS[i % 3],
    });
  }
  return out;
}
