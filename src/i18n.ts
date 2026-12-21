// Georgian ("ka") texts are kept everywhere; add it here to switch it back on.
export type Lang = "ru" | "ka" | "en";
export const LANGS: readonly Lang[] = ["ru", "en"];
export const DEFAULT_LANG: Lang = "ru";

export const LANG_NAMES: Record<Lang, string> = { ru: "Русский", ka: "ქართული", en: "English" };
export const LANG_SHORT: Record<Lang, string> = { ru: "RU", ka: "KA", en: "EN" };

const dict = {
  siteName: { ru: "Ищут дом", ka: "სახლს ეძებენ", en: "Looking for a home" },
  tagline: {
    ru: "Кошки и собаки, которые ждут своих людей",
    ka: "კატები და ძაღლები, რომლებიც თავის ადამიანებს ელიან",
    en: "Cats and dogs waiting for their people",
  },
  navCatalog: { ru: "Каталог", ka: "კატალოგი", en: "Catalog" },
  navHappy: { ru: "Счастливые истории", ka: "ბედნიერი ისტორიები", en: "Happy stories" },
  navAdmin: { ru: "Для волонтёров", ka: "მოხალისეებისთვის", en: "For volunteers" },

  all: { ru: "Все", ka: "ყველა", en: "All" },
  cats: { ru: "Кошки", ka: "კატები", en: "Cats" },
  dogs: { ru: "Собаки", ka: "ძაღლები", en: "Dogs" },
  cat: { ru: "Кошка", ka: "კატა", en: "Cat" },
  dog: { ru: "Собака", ka: "ძაღლი", en: "Dog" },

  sex: { ru: "Пол", ka: "სქესი", en: "Sex" },
  male: { ru: "Мальчик", ka: "მამრი", en: "Male" },
  female: { ru: "Девочка", ka: "მდედრი", en: "Female" },
  unknown: { ru: "Не указано", ka: "უცნობია", en: "Unknown" },

  age: { ru: "Возраст", ka: "ასაკი", en: "Age" },
  ageBaby: { ru: "До года", ka: "1 წლამდე", en: "Under 1 year" },
  ageYoung: { ru: "1–3 года", ka: "1–3 წელი", en: "1–3 years" },
  ageAdult: { ru: "3–8 лет", ka: "3–8 წელი", en: "3–8 years" },
  ageSenior: { ru: "Старше 8", ka: "8 წელზე მეტი", en: "Over 8" },

  size: { ru: "Размер", ka: "ზომა", en: "Size" },
  small: { ru: "Маленький", ka: "პატარა", en: "Small" },
  medium: { ru: "Средний", ka: "საშუალო", en: "Medium" },
  large: { ru: "Крупный", ka: "დიდი", en: "Large" },

  city: { ru: "Город", ka: "ქალაქი", en: "City" },
  anyCity: { ru: "Любой город", ka: "ნებისმიერი ქალაქი", en: "Any city" },
  search: { ru: "Поиск по кличке", ka: "ძებნა სახელით", en: "Search by name" },
  goodWithKids: { ru: "Ладит с детьми", ka: "ბავშვებთან ეწყობა", en: "Good with kids" },
  goodWithCats: { ru: "Ладит с кошками", ka: "კატებთან ეწყობა", en: "Good with cats" },
  goodWithDogs: { ru: "Ладит с собаками", ka: "ძაღლებთან ეწყობა", en: "Good with dogs" },
  sterilized: { ru: "Стерилизация", ka: "სტერილიზაცია", en: "Spayed / neutered" },
  vaccinated: { ru: "Прививки", ka: "ვაქცინაცია", en: "Vaccinated" },
  canDeliver: { ru: "🚗 Привезём по Грузии", ka: "🚗 მივიყვანთ საქართველოში", en: "🚗 Delivery in Georgia" },
  canDeliverLong: { ru: "🚗 Куратор может привезти в другой город Грузии", ka: "კურატორს შეუძლია სხვა ქალაქში მიყვანა", en: "🚗 The curator can bring the pet to another city in Georgia" },
  onlyDeliver: { ru: "Привезут в мой город", ka: "მიყვანით", en: "Can be delivered" },
  formTravel: { ru: "Если животное в другом городе", ka: "თუ ცხოველი სხვა ქალაქშია", en: "If the pet is in another city" },
  travelYes: { ru: "Готов(а) приехать за ним", ka: "მზად ვარ ჩამოსვლა", en: "I'm ready to come and pick it up" },
  travelNo: { ru: "Только в своём городе", ka: "მხოლოდ ჩემს ქალაქში", en: "Only in my city" },
  onlySterilized: { ru: "Только стерилизованные", ka: "მხოლოდ სტერილიზებული", en: "Spayed / neutered only" },
  showReserved: { ru: "Показывать забронированных", ka: "დაჯავშნილების ჩვენება", en: "Show reserved" },
  reset: { ru: "Сбросить", ka: "გასუფთავება", en: "Reset" },
  filters: { ru: "Фильтры", ka: "ფილტრები", en: "Filters" },
  found: { ru: "Найдено", ka: "ნაპოვნია", en: "Found" },
  showMore: { ru: "Показать ещё", ka: "მეტის ჩვენება", en: "Show more" },
  nothing: {
    ru: "Никого не нашлось. Попробуйте ослабить фильтры.",
    ka: "ვერავინ მოიძებნა. სცადეთ ფილტრების შეცვლა.",
    en: "No one found. Try loosening the filters.",
  },

  yes: { ru: "Да", ka: "დიახ", en: "Yes" },
  no: { ru: "Нет", ka: "არა", en: "No" },
  dontKnow: { ru: "Неизвестно", ka: "უცნობია", en: "Unknown" },

  looking: { ru: "Ищет дом", ka: "სახლს ეძებს", en: "Looking for a home" },
  reserved: { ru: "Забронирован", ka: "დაჯავშნილია", en: "Reserved" },
  adopted: { ru: "Дома!", ka: "სახლშია!", en: "Home!" },
  adoptedOn: { ru: "Обрёл дом", ka: "სახლი იპოვა", en: "Found a home" },

  about: { ru: "О питомце", ka: "ცხოველის შესახებ", en: "About" },
  autoTranslated: {
    ru: "Текст переведён автоматически.",
    ka: "ტექსტი ავტომატურად არის თარგმნილი.",
    en: "This text was translated automatically.",
  },
  original: { ru: "Оригинал", ka: "ორიგინალი", en: "Original" },
  noDescription: { ru: "Описание скоро появится.", ka: "აღწერა მალე დაემატება.", en: "Description coming soon." },
  curator: { ru: "Куратор", ka: "კურატორი", en: "Curator" },
  contactCurator: { ru: "Связаться с куратором", ka: "კურატორთან დაკავშირება", en: "Contact the curator" },
  showPhone: { ru: "Показать телефон", ka: "ტელეფონის ჩვენება", en: "Show phone" },
  share: { ru: "Поделиться", ka: "გაზიარება", en: "Share" },
  copyLink: { ru: "Копировать ссылку", ka: "ბმულის კოპირება", en: "Copy link" },
  copied: { ru: "Ссылка скопирована", ka: "ბმული დაკოპირდა", en: "Link copied" },
  back: { ru: "← Ко всем", ka: "← ყველასთან", en: "← Back to all" },

  formTitle: { ru: "Хочу забрать домой", ka: "მინდა სახლში წაყვანა", en: "I want to adopt" },
  formIntro: {
    ru: "Заявка уйдёт куратору, он свяжется с вами сам.",
    ka: "განაცხადი კურატორს გაეგზავნება და ის თავად დაგიკავშირდებათ.",
    en: "Your request goes to the curator, who will contact you.",
  },
  formName: { ru: "Ваше имя", ka: "თქვენი სახელი", en: "Your name" },
  formContact: {
    ru: "Телефон, Telegram или WhatsApp",
    ka: "ტელეფონი, Telegram ან WhatsApp",
    en: "Phone, Telegram or WhatsApp",
  },
  formHome: { ru: "Где будет жить питомец?", ka: "სად იცხოვრებს ცხოველი?", en: "Where will the pet live?" },
  homeFlat: { ru: "Квартира", ka: "ბინა", en: "Apartment" },
  homeHouse: { ru: "Дом", ka: "სახლი", en: "House" },
  formPets: { ru: "Есть другие животные?", ka: "გყავთ სხვა ცხოველები?", en: "Any other pets?" },
  formKids: { ru: "Есть дети?", ka: "გყავთ ბავშვები?", en: "Any children?" },
  formMessage: {
    ru: "Пара слов о себе (необязательно)",
    ka: "რამდენიმე სიტყვა თქვენ შესახებ (არასავალდებულო)",
    en: "A few words about yourself (optional)",
  },
  formSend: { ru: "Отправить заявку", ka: "განაცხადის გაგზავნა", en: "Send request" },
  formSending: { ru: "Отправляем…", ka: "იგზავნება…", en: "Sending…" },
  formOk: {
    ru: "Спасибо! Заявка у куратора, ждите ответа.",
    ka: "გმადლობთ! განაცხადი კურატორთანაა, დაელოდეთ პასუხს.",
    en: "Thank you! The curator has your request.",
  },
  formErr: {
    ru: "Не получилось отправить. Попробуйте ещё раз чуть позже.",
    ka: "გაგზავნა ვერ მოხერხდა. სცადეთ ცოტა მოგვიანებით.",
    en: "Could not send. Please try again a bit later.",
  },
  formDemo: {
    ru: "Демо-режим: база ещё не подключена, заявка никуда не ушла.",
    ka: "სადემონსტრაციო რეჟიმი: ბაზა ჯერ არ არის დაკავშირებული.",
    en: "Demo mode: the database isn't connected yet, nothing was sent.",
  },

  happyIntro: {
    ru: "Они уже дома. Спасибо всем, кто помог!",
    ka: "ისინი უკვე სახლში არიან. მადლობა ყველას, ვინც დაგვეხმარა!",
    en: "They're home now. Thank you to everyone who helped!",
  },
  happyEmpty: { ru: "Первые истории скоро появятся.", ka: "პირველი ისტორიები მალე გამოჩნდება.", en: "The first stories are coming soon." },
  footer: {
    ru: "Сайт делают волонтёры. Хотите разместить животное?",
    ka: "საიტს მოხალისეები ქმნიან. ცხოველის განთავსება გსურთ?",
    en: "Made by volunteers. Want to list an animal?",
  },
  helpNav: { ru: "Как помочь", ka: "როგორ დაგვეხმაროთ", en: "How to help" },
  helpBanner: { ru: "Каталогу нужны волонтёры и ваши репосты. Денег мы не собираем.", ka: "კატალოგს მოხალისეები სჭირდება.", en: "The catalog needs volunteers and your reposts. We don't collect money." },
  helpBannerLink: { ru: "Как помочь", ka: "როგორ დაგვეხმაროთ", en: "How to help" },
  close: { ru: "Закрыть", ka: "დახურვა", en: "Close" },
  footerAdd: { ru: "Добавьте его в каталог", ka: "დაამატეთ კატალოგში", en: "Add it to the catalog" },
  theme: { ru: "Светлая / тёмная тема", ka: "ღია / მუქი თემა", en: "Light / dark theme" },
  privacy: { ru: "Конфиденциальность", ka: "კონფიდენციალურობა", en: "Privacy" },
  dataDeletion: { ru: "Удаление данных", ka: "მონაცემების წაშლა", en: "Data deletion" },
  reportBtn: { ru: "Сообщить о проблеме", ka: "პრობლემის შეტყობინება", en: "Report a problem" },
  reportTitle: { ru: "Что-то не работает на сайте?", ka: "რამე არ მუშაობს?", en: "Something not working on the site?" },
  reportHint: { ru: "Опишите в паре слов, что делали и что пошло не так. Страницу и устройство мы увидим сами.", ka: "მოკლედ აღწერეთ, რა მოხდა.", en: "Describe in a few words what you did and what went wrong. We'll see the page and device ourselves." },
  reportPlaceholder: { ru: "Например: не открываются фото", ka: "მაგალითად: ფოტოები არ იხსნება", en: "E.g. photos don't open" },
  reportContact: { ru: "Как с вами связаться (необязательно)", ka: "კონტაქტი (არასავალდებულო)", en: "How to reach you (optional)" },
  dataForm: { ru: "форму обращения", ka: "ფორმა", en: "contact form" },
  dataTitle: { ru: "Запрос о ваших данных", ka: "მოთხოვნა თქვენს მონაცემებზე", en: "Request about your data" },
  dataHint: { ru: "Напишите, что нужно: узнать, исправить или удалить данные. Укажите имя и контакт, которые вы оставляли на сайте.", ka: "დაწერეთ, რა გსურთ.", en: "Tell us what you need: to see, correct or delete your data. Include the name and contact you gave on the site." },
  dataPlaceholder: { ru: "Например: удалите мою заявку на Бима, имя Анна", ka: "მაგალითად: წაშალეთ ჩემი განაცხადი", en: "E.g. please delete my request for Bim, my name is Anna" },
  dataContact: { ru: "Как вам ответить", ka: "კონტაქტი", en: "How to reply to you" },
  dataSent: { ru: "Спасибо! Запрос получен, ответим в течение 10 рабочих дней.", ka: "მადლობა! მივიღეთ.", en: "Thank you! We got your request and will reply within 10 working days." },
  reportSend: { ru: "Отправить", ka: "გაგზავნა", en: "Send" },
  reportCancel: { ru: "Отмена", ka: "გაუქმება", en: "Cancel" },
  reportSent: { ru: "Спасибо! Сообщение получено, разберёмся.", ka: "მადლობა! მივიღეთ.", en: "Thank you! We got it and will look into it." },
  reportErr: { ru: "Не получилось отправить. Попробуйте ещё раз чуть позже.", ka: "ვერ გაიგზავნა.", en: "Couldn't send. Please try again a bit later." },
  reportTooMany: { ru: "Слишком много сообщений подряд. Попробуйте через час.", ka: "ძალიან ბევრი შეტყობინება.", en: "Too many messages in a row. Try again in an hour." },
  madeBy: { ru: "Автор сайта пишет книги", ka: "საიტის ავტორი წიგნებს წერს", en: "The site's creator also writes books" },
  aboutAuthor: { ru: "почитать", ka: "წაკითხვა", en: "read" },
  demoBanner: {
    ru: "Демо-данные: животные ненастоящие.",
    ka: "სადემონსტრაციო მონაცემები: ცხოველები ნამდვილი არ არიან.",
    en: "Demo data: these animals aren't real.",
  },
} as const;

export type Key = keyof typeof dict;

export function t(lang: Lang, key: Key): string {
  return dict[key][lang] ?? dict[key].ru;
}

export function isLang(x: string | undefined): x is Lang {
  return !!x && (LANGS as readonly string[]).includes(x);
}

const LOCALE: Record<Lang, string> = { ru: "ru-RU", ka: "ka-GE", en: "en-US" };

/** Human age from an (approximate) birth date. */
export function formatAge(lang: Lang, birth: string | null, now = new Date()): string {
  if (!birth) return "";
  const b = new Date(birth);
  let months = (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth());
  if (months < 1) months = 1;
  const years = Math.floor(months / 12);
  const pr = new Intl.PluralRules(LOCALE[lang]);
  if (years < 1) {
    const forms = {
      ru: { one: "месяц", few: "месяца", many: "месяцев", other: "месяца" },
      en: { one: "month", other: "months" },
      ka: { one: "თვე", other: "თვე" },
    }[lang] as Record<string, string>;
    return `${months} ${forms[pr.select(months)] ?? forms.other}`;
  }
  const forms = {
    ru: { one: "год", few: "года", many: "лет", other: "года" },
    en: { one: "year", other: "years" },
    ka: { one: "წელი", other: "წელი" },
  }[lang] as Record<string, string>;
  return `${years} ${forms[pr.select(years)] ?? forms.other}`;
}

export function ageGroup(birth: string | null, now = new Date()): string {
  if (!birth) return "";
  const years = (now.getTime() - new Date(birth).getTime()) / (365.25 * 86400_000);
  if (years < 1) return "baby";
  if (years < 3) return "young";
  if (years < 8) return "adult";
  return "senior";
}

export function formatDate(lang: Lang, d: string): string {
  return new Date(d).toLocaleDateString(LOCALE[lang], { year: "numeric", month: "long" });
}
