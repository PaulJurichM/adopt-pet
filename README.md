# Ищут дом · Looking for a home

Каталог кошек и собак, которые ищут дом. Публичный сайт на русском и английском (грузинский готов, включается в `src/i18n.ts` и `supabase/functions/_shared/common.ts`) и кабинет волонтёров.

- **Сайт**: статика на [Astro](https://astro.build), хостинг на GitHub Pages. У каждого животного своя страница с превью для Facebook и Telegram.
- **Данные, фото и вход**: [Supabase](https://supabase.com) (Postgres, Storage, Auth, Edge Functions).
- **Обновление**: волонтёр сохраняет карточку → функция `after-save` переводит описание и запускает пересборку сайта → через 1–2 минуты изменения на сайте. Плюс ночная пересборка, чтобы возраст животных оставался актуальным.

Без настроек Supabase сайт собирается на демо-данных, поэтому его можно смотреть сразу.

## Как устроено

| Что | Где |
|---|---|
| Каталог, фильтры, карточка, «Счастливые истории» | `src/pages/[lang]/…` |
| Кабинет волонтёра (`/admin/`) | `src/admin/` (Preact) |
| Тексты интерфейса | `src/i18n.ts`, `src/admin/strings.ts` |
| Справочник городов | `src/cities.ts` |
| Схема БД, права доступа, модерация | `supabase/migrations/` |
| Автоперевод + пересборка | `supabase/functions/after-save` |
| Форма «Хочу забрать» → Telegram | `supabase/functions/adopt-request` |
| Подключение куратора к боту | `supabase/functions/telegram-webhook` |

**Роли.** *Волонтёр* ведёт свои карточки. *Координатор* одобряет волонтёров, модерирует карточки, меняет настройки.

**Модерация** настраивается во вкладке «Настройки»:
- выключена, карточки публикуются сразу;
- для новичков: волонтёр проходит модерацию, пока у него меньше N одобренных карточек (или пока координатор не отметит его как «без модерации»);
- для всех.

Правки уже опубликованных карточек повторно на модерацию не уходят. Отдельный флажок: нужно ли подтверждать новых волонтёров.

**Контакты.** Каждый волонтёр сам выбирает режим:
- *скрытый*: только форма заявки, её пересылает Telegram-бот, контакты волонтёра не видны;
- *открытый*: на карточке кнопки Telegram / WhatsApp / «показать телефон», плюс та же форма.

Все заявки видны во вкладке «Заявки», даже если бот не подключён.

**Переводы.** Волонтёр пишет на одном языке, остальные версии переводятся автоматически при сохранении (Google Translate). Перевод, поправленный вручную, больше не перезаписывается.

## Запуск с нуля

### 1. Supabase
1. Создать проект на supabase.com (вход через GitHub). Регион: Frankfurt (ближе всего к Грузии).
2. Записать: **Project ref** (из URL проекта), **пароль БД** (задаётся при создании), **Access token** (Account → Access Tokens).

### 2. GitHub: настройки репозитория
**Settings → Pages → Source: GitHub Actions.**

**Домен: https://takemehome.top** (куплен в NameSilo, DNS там же).
- DNS: четыре A-записи `@` → 185.199.108–111.153, `www` CNAME → `pauljurichm.github.io`, TXT `_github-pages-challenge-PaulJurichM` для подтверждения домена в GitHub (Settings → Pages → Verified domains).
- Settings → Pages репозитория: Custom domain `takemehome.top`, Enforce HTTPS включён.
- Переменные репозитория: `SITE_URL=https://takemehome.top`, `BASE_PATH=/`.
- Старые ссылки вида malari.me/adopt-pet/… GitHub перенаправляет на новый домен сам.

**Settings → Secrets and variables → Actions → Variables:**

| Имя | Значение |
|---|---|
| `SUPABASE_PROJECT_REF` | ref проекта (URL и публичный ключ сборка получит сама) |
| `PUBLIC_TELEGRAM_BOT` | имя бота без @ (после шага 4) |
| `SITE_URL`, `BASE_PATH` | `https://takemehome.top` и `/` |

**Secrets:**

| Имя | Что это |
|---|---|
| `SUPABASE_ACCESS_TOKEN` | токен из шага 1 |
| `SUPABASE_DB_PASSWORD` | пароль БД |
| `GH_DISPATCH_TOKEN` | fine-grained token GitHub только на этот репозиторий, право **Contents: Read and write**. Нужен, чтобы сохранение карточки запускало пересборку |
| `TELEGRAM_BOT_TOKEN` | токен от @BotFather |
| `TELEGRAM_WEBHOOK_SECRET` | необязательно: если не задан, вычисляется из токена бота |
| `GOOGLE_TRANSLATE_API_KEY` | ключ Cloud Translation API (шаг 5) |
| `IP_SALT` | любая случайная строка |

Потом запустить **Actions → Deploy Supabase → Run workflow**. Он накатит схему, задеплоит функции, зарегистрирует вебхук бота и пересоберёт сайт.

### 3. Supabase: вход по email
**Authentication → URL Configuration:**
- Site URL: `https://takemehome.top/admin/`
- Redirect URLs: `https://takemehome.top/admin/**` (и старый `https://malari.me/adopt-pet/admin/**` на время переезда).

**Почта (сделано):** письма для входа уходят через Resend от `noreply@takemehome.top`.
- Resend: домен `takemehome.top` подтверждён (регион Ireland). DNS-записи (DKIM `resend._domainkey`, CNAME `send` и `rsend`, DMARC `_dmarc`) лежат в зоне takemehome.top у NameSilo.
- Supabase → Authentication → Emails → SMTP Settings: `smtp.resend.com:465`, пользователь `resend`, пароль — API-ключ Resend с правом Sending access.
- Шаблон «Magic link or OTP» двуязычный (RU/EN), с кодом `{{ .Token }}` в теме и в тексте.
- Лимит Supabase при своей почте — 30 писем в час, меняется в Authentication → Rate Limits.
- Встроенная почта Supabase шлёт письма только участникам проекта, поэтому без своего SMTP волонтёры войти не смогут.

**Первый координатор:** войти в `/admin/`, затем в SQL Editor выполнить
```sql
select public.make_coordinator('ваш@email');
```

### 4. Telegram-бот
@BotFather → `/newbot` → токен в секрет `TELEGRAM_BOT_TOKEN`, имя бота в переменную `PUBLIC_TELEGRAM_BOT`. Затем перезапустить «Deploy Supabase». Волонтёры подключают бота кнопкой во вкладке «Профиль».

### 5. Автоперевод (сейчас выключен)
Сейчас ключа нет: волонтёры при желании сами вписывают текст на английском в поле «Описание на английском (необязательно)», а без него английская версия показывает русский текст с пометкой. Чтобы включить автоперевод позже: Google Cloud → новый проект → включить **Cloud Translation API** → Credentials → API key (ограничить этим API). Нужен платёжный аккаунт, но 500 000 символов в месяц бесплатно; функция переводит текст только когда он меняется. Без ключа сайт показывает описание на языке оригинала с пометкой.

## Локальная разработка
```bash
npm install
npm run dev            # http://localhost:4321/
```
Для работы с настоящей базой скопируйте `.env.example` в `.env` и заполните.

## Ограничения бесплатных тарифов
- **Supabase Storage: 1 ГБ.** Фото сжимаются в браузере (≈150–250 КБ на фото вместе с превью), так что 1000 карточек по 3–4 фото помещаются.
- **Supabase замораживает бесплатный проект после недели без активности.** Скорее всего, его будит ночная пересборка, которая читает базу. Если проект всё же уснёт, его включают в панели одной кнопкой.
- **GitHub Pages**: публичный репозиторий, лимиты с запасом.

## Передача проекта
- Репозиторий: Settings → Transfer ownership.
- Supabase: Organization → Settings → пригласить нового владельца, затем передать проект в его организацию.
- Перевыпустить секреты (`GH_DISPATCH_TOKEN`, токен бота) от имени нового владельца.
