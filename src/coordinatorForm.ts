// Questions of the coordinator application form (/<lang>/coordinator/).
// Shared by the public form and the admin "Кандидаты" tab, which shows answers by these labels.
// Keys are stored with the answers: rename a key only together with a data migration.
import type { Lang } from "./i18n";

type Text = Partial<Record<Lang, string>> & { ru: string; en: string };

export interface Question {
  key: string;
  kind: "text" | "textarea" | "choice" | "multi";
  label: Text;
  hint?: Text;
  options?: { value: string; label: Text }[];
  required?: boolean;
  section: string;
}

export const SECTIONS: { key: string; title: Text }[] = [
  { key: "about", title: { ru: "О вас", en: "About you" } },
  { key: "time", title: { ru: "Время", en: "Time" } },
  { key: "cases", title: { ru: "Ситуации из жизни каталога", en: "Real-life situations" } },
  { key: "future", title: { ru: "На будущее", en: "Looking ahead" } },
];

export const QUESTIONS: Question[] = [
  {
    key: "city", kind: "text", section: "about", required: true,
    label: { ru: "Город или район, который вы знаете лучше всего", en: "The city or area you know best" },
  },
  {
    key: "languages", kind: "multi", section: "about",
    label: { ru: "На каких языках вы общаетесь", en: "Languages you speak" },
    options: [
      { value: "ru", label: { ru: "Русский", en: "Russian" } },
      { value: "en", label: { ru: "Английский", en: "English" } },
      { value: "ka", label: { ru: "Грузинский", en: "Georgian" } },
      { value: "other", label: { ru: "Другой", en: "Other" } },
    ],
  },
  {
    key: "experience", kind: "textarea", section: "about", required: true,
    label: { ru: "Как вы связаны с животными сейчас?", en: "How are you involved with animals now?" },
    hint: { ru: "Приют, передержка, кормите на улице, помогаете пристраивать…", en: "Shelter, fostering, feeding street animals, rehoming…" },
  },
  {
    key: "network", kind: "textarea", section: "about",
    label: { ru: "С какими группами, чатами и волонтёрами в Грузии вы уже работаете?", en: "Which groups, chats and volunteers in Georgia do you already work with?" },
  },
  {
    key: "why", kind: "textarea", section: "about", required: true,
    label: { ru: "Почему вам интересна роль координатора?", en: "Why are you interested in being a coordinator?" },
  },
  {
    key: "hours", kind: "choice", section: "time", required: true,
    label: { ru: "Сколько времени в неделю вы готовы уделять?", en: "How much time per week can you give?" },
    options: [
      { value: "lt2", label: { ru: "До 2 часов", en: "Under 2 hours" } },
      { value: "2_5", label: { ru: "2–5 часов", en: "2–5 hours" } },
      { value: "5_10", label: { ru: "5–10 часов", en: "5–10 hours" } },
      { value: "gt10", label: { ru: "Больше 10 часов", en: "Over 10 hours" } },
    ],
  },
  {
    key: "response", kind: "choice", section: "time", required: true,
    label: { ru: "Сможете отвечать новым волонтёрам в течение 24–48 часов?", en: "Can you answer new volunteers within 24–48 hours?" },
    options: [
      { value: "yes", label: { ru: "Да", en: "Yes" } },
      { value: "mostly", label: { ru: "Обычно да, но не всегда", en: "Usually, not always" } },
      { value: "no", label: { ru: "Сложно обещать", en: "Hard to promise" } },
    ],
  },
  {
    key: "away", kind: "textarea", section: "time",
    label: { ru: "Бывают ли периоды, когда вы недоступны? Кто мог бы вас подменить?", en: "Are there times you're unavailable? Who could cover for you?" },
  },
  {
    key: "case_fee", kind: "textarea", section: "cases", required: true,
    label: { ru: "Волонтёр добавил щенка «за символическую плату». Что вы сделаете?", en: "A volunteer listed a puppy \"for a symbolic fee\". What do you do?" },
  },
  {
    key: "case_breeder", kind: "textarea", section: "cases", required: true,
    label: { ru: "Похоже, что кто-то разводит животных на продажу и выдаёт их за найдёнышей. Как поступите?", en: "It looks like someone breeds animals for sale and lists them as rescues. What do you do?" },
  },
  {
    key: "case_empty", kind: "textarea", section: "cases",
    label: { ru: "В карточке хорошие фото, но в описании только «отдам, звоните». Опубликуете?", en: "A listing has good photos but the text just says \"giving away, call me\". Do you publish it?" },
  },
  {
    key: "case_dispute", kind: "textarea", section: "cases",
    label: { ru: "Два волонтёра спорят, кто «ведёт» одно и то же животное. Как будете разбираться?", en: "Two volunteers argue over who is in charge of the same animal. How do you handle it?" },
  },
  {
    key: "more", kind: "choice", section: "future", required: true,
    label: {
      ru: "Готовы ли со временем взять на себя больше: набирать координаторов, договариваться с приютами, вести соцсети?",
      en: "Would you take on more over time: recruiting coordinators, working with shelters, running social media?",
    },
    options: [
      { value: "yes", label: { ru: "Да", en: "Yes" } },
      { value: "maybe", label: { ru: "Возможно", en: "Maybe" } },
      { value: "no", label: { ru: "Нет, только координация", en: "No, just coordinating" } },
    ],
  },
  {
    key: "ideas", kind: "textarea", section: "future",
    label: { ru: "Что бы вы поменяли или добавили на сайте?", en: "What would you change or add on the site?" },
  },
  {
    key: "questions", kind: "textarea", section: "future",
    label: { ru: "Ваши вопросы к нам", en: "Your questions for us" },
  },
];

export const pick = (lang: Lang, x: Text): string => x[lang] ?? x.en;

/** Human-readable answer for the admin: option labels instead of stored values. */
export function answerText(lang: Lang, q: Question, v: string | string[] | undefined): string {
  if (v == null || v === "") return "";
  const label = (val: string) => pick(lang, q.options?.find((o) => o.value === val)?.label ?? { ru: val, en: val });
  return Array.isArray(v) ? v.map(label).join(", ") : q.options ? label(v) : v;
}
