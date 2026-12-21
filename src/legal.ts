import type { Lang } from "./i18n";

// Contact for privacy / deletion requests: PUBLIC_CONTACT_EMAIL (GitHub variable) if set,
// otherwise the on-site form. {form} becomes a button opening it, see LegalDoc.astro.
export const CONTACT_EMAIL = (import.meta.env.PUBLIC_CONTACT_EMAIL as string | undefined) || "";
export const UPDATED = "2026-12-21";

type Section = { h: string; p: string[] };
type Doc = { title: string; intro: string; sections: Section[] };

const contactRu = CONTACT_EMAIL ? `напишите на ${CONTACT_EMAIL}` : "напишите нам через {form}";
const contactEn = CONTACT_EMAIL ? `email ${CONTACT_EMAIL}` : "write to us through the {form}";

export const PRIVACY: Partial<Record<Lang, Doc>> = {
  ru: {
    title: "Политика конфиденциальности",
    intro:
      "Сайт «Ищут дом» — волонтёрский некоммерческий проект: каталог кошек и собак, которые ищут дом. Здесь описано, какие данные мы собираем, зачем и как их удалить.",
    sections: [
      {
        h: "Какие данные мы собираем",
        p: [
          "Посетители сайта. Мы не используем рекламу, счётчики и сторонние cookie. Если вы отправляете заявку «Хочу забрать домой», мы сохраняем то, что вы указали в форме: имя, контакт, ответы на вопросы и сообщение. Ещё мы храним хеш IP-адреса без самого адреса, чтобы защищаться от спама.",
          "Волонтёры. Для входа в кабинет мы храним email и, если вы входите через Google или Facebook, данные, которые передаёт этот сервис: имя и email. Вы сами указываете имя для сайта и, по желанию, Telegram, WhatsApp и телефон. Если вы подключили Telegram-бота, мы храним идентификатор чата, чтобы присылать заявки.",
          "Карточки животных: фото, описания и счастливые истории, которые публикуют волонтёры.",
          "Сообщения через формы «Сообщить о проблеме» и «Запрос о ваших данных». Мы сохраняем текст, контакт, если вы его указали, адрес страницы, сведения о браузере и устройстве и хеш IP-адреса без самого адреса.",
          "Кандидаты в координаторы. Если вы заполняете анкету координатора, мы сохраняем имя, контакт и ваши ответы. Как и для заявок, храним хеш IP-адреса без самого адреса, чтобы защищаться от спама.",
        ],
      },
      {
        h: "Зачем",
        p: [
          "Заявка нужна, чтобы передать её куратору животного: он свяжется с вами сам. Данные волонтёров нужны для входа, для показа контактов (только если волонтёр выбрал открытый режим) и для доставки заявок. Анкета координатора нужна, чтобы мы могли с вами познакомиться и решить, подключать ли вас к проекту. Мы не продаём данные и не используем их для рекламы.",
        ],
      },
      {
        h: "Кто имеет доступ",
        p: [
          "Заявку видят куратор животного и координаторы проекта. Данные хранятся в Supabase (сервер в ЕС), сайт размещён на GitHub Pages. Заявки пересылаются через Telegram. Описания карточек переводятся через Google Translate, и туда уходит только текст описания.",
          "Анкеты кандидатов в координаторы и сообщения через формы видят только координаторы проекта. Никуда дальше они не пересылаются.",
        ],
      },
      {
        h: "Сколько храним",
        p: [
          "Заявки, анкеты координаторов, сообщения и аккаунты хранятся, пока проект работает или пока вы не попросите их удалить. Карточки удаляют волонтёры или координаторы.",
        ],
      },
      {
        h: "Ваши права",
        p: [
          `Вы можете узнать, какие данные о вас есть, исправить их или удалить. Для этого ${contactRu}. Мы ответим в течение 10 рабочих дней. Подробнее — на странице «Удаление данных».`,
        ],
      },
    ],
  },
  en: {
    title: "Privacy policy",
    intro:
      "“Looking for a home” is a volunteer, non-commercial project: a catalog of cats and dogs looking for a home. This page explains what data we collect, why, and how to have it deleted.",
    sections: [
      {
        h: "What we collect",
        p: [
          "Visitors. We use no ads, analytics or third-party cookies. If you send an “I want to adopt” request, we store what you entered: name, contact, answers and message. We also keep a hash of your IP address, never the address itself, to fight spam.",
          "Volunteers. To sign in we store your email and, if you sign in with Google or Facebook, what that service shares: your name and email. You choose the name shown on the site and, optionally, Telegram, WhatsApp and phone. If you connect the Telegram bot, we store the chat ID to deliver requests.",
          "Animal cards: photos, descriptions and happy stories published by volunteers.",
          "Messages sent through the “Report a problem” and “Request about your data” forms. We store the text, your contact if you give one, the page address, browser and device details, and a hash of your IP address, never the address itself.",
          "Coordinator candidates. If you fill in the coordinator application, we store your name, contact and answers. As with requests, we keep a hash of your IP address, never the address itself, to fight spam.",
        ],
      },
      {
        h: "Why",
        p: [
          "Requests are passed to the animal's curator, who contacts you. Volunteer data is used for sign-in, for showing contacts (only if the volunteer chose open mode) and for delivering requests. The coordinator application lets us get to know you and decide whether to bring you into the project. We never sell data or use it for advertising.",
        ],
      },
      {
        h: "Who can access it",
        p: [
          "Requests are visible to the animal's curator and project coordinators. Data is stored in Supabase (EU servers); the site is hosted on GitHub Pages. Requests are delivered via Telegram. Card descriptions are translated with Google Translate, and only the description text is sent there.",
          "Coordinator applications and messages sent through the forms are visible only to project coordinators and are not sent anywhere else.",
        ],
      },
      {
        h: "How long we keep it",
        p: ["Requests, coordinator applications, messages and accounts are kept while the project runs or until you ask us to delete them. Cards are removed by volunteers or coordinators."],
      },
      {
        h: "Your rights",
        p: [`You can ask what data we have about you, correct it or delete it: ${contactEn}. We reply within 10 working days. See the “Data deletion” page for details.`],
      },
    ],
  },
};

export const DELETION: Partial<Record<Lang, Doc>> = {
  ru: {
    title: "Удаление данных",
    intro: "Как удалить свои данные с сайта «Ищут дом», в том числе если вы входили через Facebook или Google.",
    sections: [
      {
        h: "Если вы волонтёр",
        p: [
          "Карточки животных можно удалить самому в кабинете: откройте карточку и нажмите «Удалить».",
          `Чтобы удалить аккаунт целиком (email, имя, контакты, привязку Telegram), ${contactRu} и укажите email, под которым входите. Мы пришлём на него письмо: ответьте на него, чтобы мы убедились, что аккаунт ваш. Удалим аккаунт в течение 10 рабочих дней после запроса и сообщим об этом.`,
        ],
      },
      {
        h: "Если вы отправляли заявку",
        p: [`${contactRu[0].toUpperCase() + contactRu.slice(1)}: укажите имя и контакт из заявки и кличку животного. Мы удалим заявку в течение 10 рабочих дней.`],
      },
      {
        h: "Если вы заполняли анкету координатора",
        p: [`${contactRu[0].toUpperCase() + contactRu.slice(1)}: укажите имя и контакт из анкеты. Мы удалим анкету в течение 10 рабочих дней.`],
      },
      {
        h: "Вход через Facebook",
        p: [
          `Вы также можете отключить сайт в настройках Facebook: «Настройки и конфиденциальность» → «Настройки» → «Приложения и сайты» → «Удалить». После этого ${contactRu}, и мы удалим данные, полученные от Facebook.`,
        ],
      },
    ],
  },
  en: {
    title: "Data deletion",
    intro: "How to delete your data from “Looking for a home”, including if you signed in with Facebook or Google.",
    sections: [
      {
        h: "If you are a volunteer",
        p: [
          "You can delete animal cards yourself in the volunteer area: open a card and press “Delete”.",
          `To delete your whole account (email, name, contacts, Telegram link), ${contactEn} and give the email you sign in with. We will send a message to that address: reply to it so we know the account is yours. We delete the account within 10 working days of your request and let you know.`,
        ],
      },
      {
        h: "If you sent an adoption request",
        p: [`${contactEn[0].toUpperCase() + contactEn.slice(1)} with the name and contact from your request and the animal's name. We delete it within 10 working days.`],
      },
      {
        h: "If you filled in the coordinator application",
        p: [`${contactEn[0].toUpperCase() + contactEn.slice(1)} with the name and contact from your application. We delete it within 10 working days.`],
      },
      {
        h: "Signed in with Facebook",
        p: [
          `You can also remove the site in Facebook: Settings & privacy → Settings → Apps and websites → Remove. Then ${contactEn}, and we will delete the data received from Facebook.`,
        ],
      },
    ],
  },
};
