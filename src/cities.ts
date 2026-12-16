import type { Lang } from "./i18n";

// City is stored as a key so filters work and names show in every language.
// Add new cities here; anything unknown is shown as typed.
export const CITIES: Record<string, Record<Lang, string>> = {
  tbilisi: { ru: "Тбилиси", ka: "თბილისი", en: "Tbilisi" },
  batumi: { ru: "Батуми", ka: "ბათუმი", en: "Batumi" },
  kutaisi: { ru: "Кутаиси", ka: "ქუთაისი", en: "Kutaisi" },
  rustavi: { ru: "Рустави", ka: "რუსთავი", en: "Rustavi" },
  gori: { ru: "Гори", ka: "გორი", en: "Gori" },
  zugdidi: { ru: "Зугдиди", ka: "ზუგდიდი", en: "Zugdidi" },
  poti: { ru: "Поти", ka: "ფოთი", en: "Poti" },
  telavi: { ru: "Телави", ka: "თელავი", en: "Telavi" },
  mtskheta: { ru: "Мцхета", ka: "მცხეთა", en: "Mtskheta" },
  kobuleti: { ru: "Кобулети", ka: "ქობულეთი", en: "Kobuleti" },
};

export function cityName(lang: Lang, key: string): string {
  return CITIES[key]?.[lang] ?? key;
}
