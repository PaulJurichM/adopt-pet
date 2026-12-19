import { useEffect, useState } from "preact/hooks";
import { LANGS, type Lang } from "../i18n";

const S = {
  title: { ru: "Кабинет волонтёра", en: "Volunteer area", ka: "მოხალისის კაბინეტი" },
  notConfigured: {
    ru: "База ещё не подключена. Задайте PUBLIC_SUPABASE_URL и PUBLIC_SUPABASE_ANON_KEY (см. README).",
    en: "The database isn't connected yet. Set PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY (see README).",
    ka: "ბაზა ჯერ არ არის დაკავშირებული. მიუთითეთ PUBLIC_SUPABASE_URL და PUBLIC_SUPABASE_ANON_KEY (იხ. README).",
  },
  loginIntro: {
    ru: "Введите email — пришлём код для входа. Пароль не нужен.",
    en: "Enter your email and we'll send a sign-in code. No password needed.",
    ka: "შეიყვანეთ ელფოსტა და გამოგიგზავნით შესვლის კოდს. პაროლი არ არის საჭირო.",
  },
  email: { ru: "Email", en: "Email", ka: "ელფოსტა" },
  sendCode: { ru: "Получить код", en: "Get code", ka: "კოდის მიღება" },
  codeSent: {
    ru: "Код отправлен на {email}. Введите его или откройте ссылку из письма.",
    en: "Code sent to {email}. Enter it or open the link in the email.",
    ka: "კოდი გაიგზავნა {email}-ზე. შეიყვანეთ ან გახსენით ბმული წერილიდან.",
  },
  code: { ru: "Код из письма", en: "Code from the email", ka: "კოდი წერილიდან" },
  signIn: { ru: "Войти", en: "Sign in", ka: "შესვლა" },
  continueWith: { ru: "Войти через", en: "Continue with", ka: "შესვლა" },
  or: { ru: "или по email", en: "or with email", ka: "ან ელფოსტით" },
  otherEmail: { ru: "Другой email", en: "Use another email", ka: "სხვა ელფოსტა" },
  signOut: { ru: "Выйти", en: "Sign out", ka: "გასვლა" },
  toSite: { ru: "На сайт", en: "To the site", ka: "საიტზე" },
  pending: {
    ru: "Заявка отправлена! Координатор подтвердит доступ — обычно в течение 24–48 часов. А пока заполните профиль: так координатору проще вас узнать.",
    en: "Request sent! A coordinator will approve your access, usually within 24–48 hours. Meanwhile, fill in your profile: it helps the coordinator know who you are.",
    ka: "მოთხოვნა გაგზავნილია! კოორდინატორი დაადასტურებს წვდომას, ჩვეულებრივ 24–48 საათში. მანამდე შეავსეთ პროფილი.",
  },
  blocked: { ru: "Доступ закрыт. Свяжитесь с координатором.", en: "Access is blocked. Contact a coordinator.", ka: "წვდომა დაბლოკილია. დაუკავშირდით კოორდინატორს." },

  tabAnimals: { ru: "Карточки", en: "Animals", ka: "ბარათები" },
  tabRequests: { ru: "Заявки", en: "Requests", ka: "განაცხადები" },
  tabModeration: { ru: "Модерация", en: "Moderation", ka: "მოდერაცია" },
  tabVolunteers: { ru: "Волонтёры", en: "Volunteers", ka: "მოხალისეები" },
  tabSettings: { ru: "Настройки", en: "Settings", ka: "პარამეტრები" },
  reqNew: { ru: "новая", en: "new", ka: "ახალი" },
  tabProblems: { ru: "Проблемы с сайтом", en: "Site issues", ka: "საიტის პრობლემები" },
  tabCandidates: { ru: "Кандидаты", en: "Candidates", ka: "კანდიდატები" },
  candNew: { ru: "Новые", en: "New", ka: "ახალი" },
  candReviewed: { ru: "Просмотренные", en: "Reviewed", ka: "განხილული" },
  candMarkReviewed: { ru: "Просмотрено", en: "Mark reviewed", ka: "განხილულია" },
  candReopen: { ru: "Вернуть в новые", en: "Back to new", ka: "ახალში დაბრუნება" },
  candNote: { ru: "Заметка координатора", en: "Coordinator note", ka: "კოორდინატორის შენიშვნა" },
  candSaveNote: { ru: "Сохранить заметку", en: "Save note", ka: "შენიშვნის შენახვა" },
  candNoteSaved: { ru: "Заметка сохранена", en: "Note saved", ka: "შენიშვნა შენახულია" },
  candFormLink: { ru: "Ссылка на анкету для кандидатов", en: "Application form link for candidates", ka: "ანკეტის ბმული" },
  candCopy: { ru: "Скопировать", en: "Copy", ka: "კოპირება" },
  candCopied: { ru: "Скопировано", en: "Copied", ka: "დაკოპირდა" },
  candAll: { ru: "Все ответы", en: "All answers", ka: "ყველა პასუხი" },
  candContact: { ru: "Контакт", en: "Contact", ka: "კონტაქტი" },
  reportBtn: { ru: "🐞 Сообщить о проблеме", en: "🐞 Report a problem", ka: "🐞 პრობლემის შეტყობინება" },
  reportTitle: { ru: "Что-то не работает?", en: "Something not working?", ka: "რამე არ მუშაობს?" },
  reportHint: { ru: "Опишите в паре слов, что делали и что пошло не так. Страницу и устройство мы увидим сами.", en: "Describe in a few words what you did and what went wrong. We'll see the page and device ourselves.", ka: "მოკლედ აღწერეთ, რა მოხდა." },
  reportPlaceholder: { ru: "Например: нажала «Опубликовать», а карточка осталась черновиком", en: "E.g. I pressed “Publish” but the card stayed a draft", ka: "მაგალითად: ..." },
  reportSend: { ru: "Отправить", en: "Send", ka: "გაგზავნა" },
  reportCancel: { ru: "Отмена", en: "Cancel", ka: "გაუქმება" },
  reportSent: { ru: "Спасибо! Сообщение получено, разберёмся.", en: "Thank you! We got it and will look into it.", ka: "მადლობა! მივიღეთ." },
  reportErr: { ru: "Не получилось отправить. Попробуйте ещё раз чуть позже.", en: "Couldn't send. Please try again a bit later.", ka: "ვერ გაიგზავნა." },
  reportTooMany: { ru: "Слишком много сообщений подряд. Попробуйте через час.", en: "Too many messages in a row. Try again in an hour.", ka: "ძალიან ბევრი შეტყობინება." },
  probNew: { ru: "Новые", en: "New", ka: "ახალი" },
  probDone: { ru: "Разобранные", en: "Resolved", ka: "გადაწყვეტილი" },
  probResolve: { ru: "Разобрано", en: "Resolved", ka: "გადაწყვეტილია" },
  probReopen: { ru: "Вернуть в новые", en: "Reopen", ka: "ხელახლა გახსნა" },
  probVisitor: { ru: "посетитель сайта", en: "site visitor", ka: "ვიზიტორი" },
  probContact: { ru: "Контакт", en: "Contact", ka: "კონტაქტი" },
  probPage: { ru: "Страница", en: "Page", ka: "გვერდი" },
  probDevice: { ru: "Устройство", en: "Device", ka: "მოწყობილობა" },
  tabProfile: { ru: "Профиль", en: "Profile", ka: "პროფილი" },

  add: { ru: "+ Добавить", en: "+ Add", ka: "+ დამატება" },
  mine: { ru: "Мои", en: "Mine", ka: "ჩემი" },
  everyone: { ru: "Все", en: "All", ka: "ყველა" },
  empty: { ru: "Пока пусто.", en: "Nothing here yet.", ka: "ჯერ ცარიელია." },
  loading: { ru: "Загрузка…", en: "Loading…", ka: "იტვირთება…" },
  edit: { ru: "Изменить", en: "Edit", ka: "რედაქტირება" },
  open: { ru: "Открыть", en: "Open", ka: "გახსნა" },

  mod_draft: { ru: "Черновик", en: "Draft", ka: "მონახაზი" },
  mod_pending: { ru: "На модерации", en: "In review", ka: "მოდერაციაზე" },
  mod_published: { ru: "Опубликована", en: "Published", ka: "გამოქვეყნებული" },
  mod_rejected: { ru: "Отклонена", en: "Rejected", ka: "უარყოფილი" },

  name: { ru: "Кличка", en: "Name", ka: "სახელი" },
  species: { ru: "Вид", en: "Species", ka: "სახეობა" },
  cat: { ru: "Кошка", en: "Cat", ka: "კატა" },
  dog: { ru: "Собака", en: "Dog", ka: "ძაღლი" },
  sex: { ru: "Пол", en: "Sex", ka: "სქესი" },
  male: { ru: "Мальчик", en: "Male", ka: "მამრი" },
  female: { ru: "Девочка", en: "Female", ka: "მდედრი" },
  unknown: { ru: "Не знаю", en: "Don't know", ka: "არ ვიცი" },
  ageNow: { ru: "Возраст сейчас (примерно)", en: "Age now (approx.)", ka: "ასაკი ახლა (დაახლოებით)" },
  years: { ru: "лет", en: "years", ka: "წელი" },
  months: { ru: "мес.", en: "months", ka: "თვე" },
  size: { ru: "Размер", en: "Size", ka: "ზომა" },
  small: { ru: "Маленький", en: "Small", ka: "პატარა" },
  medium: { ru: "Средний", en: "Medium", ka: "საშუალო" },
  large: { ru: "Крупный", en: "Large", ka: "დიდი" },
  city: { ru: "Город", en: "City", ka: "ქალაქი" },
  district: { ru: "Район (необязательно)", en: "District (optional)", ka: "უბანი (არასავალდებულო)" },
  sterilized: { ru: "Стерилизован(а)", en: "Spayed / neutered", ka: "სტერილიზებულია" },
  vaccinated: { ru: "Привит(а)", en: "Vaccinated", ka: "ვაქცინირებულია" },
  kids: { ru: "Ладит с детьми", en: "Good with kids", ka: "ბავშვებთან ეწყობა" },
  cats: { ru: "Ладит с кошками", en: "Good with cats", ka: "კატებთან ეწყობა" },
  dogs: { ru: "Ладит с собаками", en: "Good with dogs", ka: "ძაღლებთან ეწყობა" },
  yes: { ru: "Да", en: "Yes", ka: "დიახ" },
  no: { ru: "Нет", en: "No", ka: "არა" },
  status: { ru: "Статус", en: "Status", ka: "სტატუსი" },
  looking: { ru: "Ищет дом", en: "Looking for a home", ka: "სახლს ეძებს" },
  reserved: { ru: "Забронирован", en: "Reserved", ka: "დაჯავშნილია" },
  adopted: { ru: "Пристроен", en: "Adopted", ka: "სახლი იპოვა" },

  photos: { ru: "Фото", en: "Photos", ka: "ფოტოები" },
  addPhotos: { ru: "Из галереи", en: "From gallery", ka: "გალერეიდან" },
  photoHelpTitle: { ru: "Как добавить фото?", en: "How to add photos?", ka: "როგორ დავამატოთ ფოტო?" },
  photoHelpGalleryT: { ru: "«Из галереи».", en: "“From gallery”.", ka: "„გალერეიდან“." },
  photoHelpGallery: { ru: "Отметьте нужные фото — можно сразу несколько — и нажмите «Готово» или «Добавить».", en: "Tick the photos you need — several at once is fine — and tap “Done” or “Add”.", ka: "მონიშნეთ ფოტოები და დააჭირეთ „მზადაა“." },
  photoHelpAndroid: { ru: "откроется окно выбора фото — это и есть галерея. Ваши папки: вкладка «Подборки» → «На этом устройстве». Привычная «Галерея» — через ⋮ справа вверху → «Обзор».", en: "a photo picker opens — that is your gallery. Your folders: the “Collections” tab → “On this device”. For your usual Gallery app: ⋮ at the top right → “Browse”.", ka: "გაიხსნება ფოტოების არჩევა — ეს არის გალერეა." },
  photoHelpIos: { ru: "выберите «Медиатека», отметьте фото и нажмите «Добавить».", en: "choose “Photo Library”, tick the photos and tap “Add”.", ka: "აირჩიეთ „მედიათეკა“." },
  photoHelpCamT: { ru: "«Снять»", en: "“Take photo”", ka: "„გადაღება“" },
  photoHelpCam: { ru: "сразу открывает камеру. Если телефон спросит разрешение — нажмите «Разрешить».", en: "opens the camera right away. If the phone asks for permission, tap “Allow”.", ka: "პირდაპირ ხსნის კამერას." },
  photoHelpTips: { ru: "Первое фото станет обложкой — лучше портрет, где хорошо видна мордочка. Большие фото сайт уменьшит сам.", en: "The first photo becomes the cover — a clear face shot works best. Large photos are shrunk automatically.", ka: "პირველი ფოტო იქნება ყდა." },
  cityPlaceholder: { ru: "Начните вводить название", en: "Start typing a name", ka: "დაიწყეთ აკრეფა" },
  cityNotListed: { ru: "Такого нет в списке — ничего страшного, сохранится как вы написали.", en: "Not in the list — that's fine, it will be saved as you typed it.", ka: "სიაში არ არის — შეინახება როგორც დაწერეთ." },
  canDeliver: { ru: "🚗 Можем привезти в другой город Грузии", en: "🚗 We can bring it to another city in Georgia", ka: "🚗 შეგვიძლია სხვა ქალაქში მივიყვანოთ" },
  takePhoto: { ru: "Снять", en: "Take photo", ka: "გადაღება" },
  uploading: { ru: "Загружаем…", en: "Uploading…", ka: "იტვირთება…" },
  photoHint: {
    ru: "Первое фото — обложка. Стрелками меняется порядок.",
    en: "The first photo is the cover. Use the arrows to reorder.",
    ka: "პირველი ფოტო გარეკანია. რიგითობა ისრებით იცვლება.",
  },
  description: { ru: "Описание", en: "Description", ka: "აღწერა" },
  writeIn: { ru: "Пишу на языке", en: "I write in", ka: "ვწერ ენაზე" },
  descrHint: {
    ru: "Характер, привычки, здоровье, каким людям подойдёт.",
    en: "Personality, habits, health, what kind of people it suits.",
    ka: "ხასიათი, ჩვევები, ჯანმრთელობა, რა ადამიანებს შეეფერება.",
  },
  translations: { ru: "Переводы", en: "Translations", ka: "თარგმანები" },
  otherLang_en: { ru: "Описание на английском (необязательно)", en: "Description in English (optional)", ka: "აღწერა ინგლისურად (არასავალდებულო)" },
  otherLang_ru: { ru: "Описание на русском (необязательно)", en: "Description in Russian (optional)", ka: "აღწერა რუსულად (არასავალდებულო)" },
  otherLangHint_en: { ru: "Если хотите, впишите описание на английском — его увидят посетители английской версии сайта. Если оставить пустым, там покажется русский текст.", en: "If you like, add an English description for visitors of the English site. If empty, they'll see the Russian text.", ka: "სურვილისამებრ დაამატეთ ინგლისური აღწერა." },
  otherLangHint_ru: { ru: "Если хотите, впишите описание на русском — его увидят посетители русской версии сайта. Если оставить пустым, там покажется английский текст.", en: "If you like, add a Russian description for visitors of the Russian site. If empty, they'll see the English text.", ka: "სურვილისამებრ დაამატეთ რუსული აღწერა." },
  autoBadge: { ru: "автоперевод", en: "auto", ka: "ავტო" },
  manualBadge: { ru: "вручную", en: "manual", ka: "ხელით" },
  retranslate: { ru: "Перевести заново", en: "Re-translate", ka: "თავიდან თარგმნა" },
  transHint: {
    ru: "Переводы появятся автоматически после сохранения. Если поправите перевод руками, он больше не будет перезаписываться.",
    en: "Translations appear automatically after saving. If you edit one by hand, it won't be overwritten.",
    ka: "თარგმანები შენახვის შემდეგ ავტომატურად გამოჩნდება. თუ ხელით შეასწორებთ, აღარ გადაიწერება.",
  },
  happyStory: { ru: "Счастливая история", en: "Happy story", ka: "ბედნიერი ისტორია" },
  happyHint: {
    ru: "Как сложилась жизнь в новом доме — появится в разделе «Счастливые истории».",
    en: "How life turned out in the new home. Shown in “Happy stories”.",
    ka: "როგორ აეწყო ცხოვრება ახალ სახლში — გამოჩნდება „ბედნიერ ისტორიებში“.",
  },

  saveDraft: { ru: "Сохранить черновик", en: "Save draft", ka: "მონახაზის შენახვა" },
  publish: { ru: "Опубликовать", en: "Publish", ka: "გამოქვეყნება" },
  save: { ru: "Сохранить", en: "Save", ka: "შენახვა" },
  unpublish: { ru: "Снять с публикации", en: "Unpublish", ka: "გამოქვეყნების გაუქმება" },
  delete: { ru: "Удалить", en: "Delete", ka: "წაშლა" },
  inAppTitle: { ru: "Вы открыли админку внутри приложения.", en: "You opened the admin inside an app.", ka: "ადმინკა აპლიკაციის შიგნით გახსენით." },
  inAppHintAndroid: { ru: "Здесь вход часто не сохраняется, и код придётся вводить снова. Откройте страницу в Chrome — там вход запомнится.", en: "Sign-in is often not kept here, so you'd have to enter the code again. Open the page in Chrome — it will remember you there.", ka: "აქ შესვლა ხშირად არ ინახება. გახსენით Chrome-ში." },
  inAppHintIos: { ru: "Здесь вход часто не сохраняется, и код придётся вводить снова. Нажмите ••• или значок компаса и выберите «Открыть в Safari» — или скопируйте ссылку и вставьте в Safari.", en: "Sign-in is often not kept here, so you'd have to enter the code again. Tap ••• or the compass icon and choose “Open in Safari” — or copy the link and paste it into Safari.", ka: "აქ შესვლა ხშირად არ ინახება. გახსენით Safari-ში." },
  inAppOpenChrome: { ru: "Открыть в Chrome", en: "Open in Chrome", ka: "Chrome-ში გახსნა" },
  inAppCopy: { ru: "Скопировать ссылку", en: "Copy link", ka: "ბმულის კოპირება" },
  inAppCopied: { ru: "Ссылка скопирована", en: "Link copied", ka: "დაკოპირდა" },
  inAppDismiss: { ru: "Понятно, остаться", en: "Got it, stay here", ka: "გასაგებია" },
  a2hsTitle: { ru: "Добавьте кабинет на экран телефона.", en: "Add the admin to your home screen.", ka: "დაამატეთ კაბინეტი ტელეფონის ეკრანზე." },
  a2hsIos: { ru: "В Safari нажмите «Поделиться» ⬆ → «На экран „Домой“». Потом открывайте кабинет с этой иконки — один раз войдите по коду, и дальше вход сохранится.", en: "In Safari tap Share ⬆ → “Add to Home Screen”. Then open the admin from that icon — sign in once with a code and it will be remembered.", ka: "Safari-ში: გაზიარება ⬆ → „მთავარ ეკრანზე დამატება“." },
  a2hsAndroid: { ru: "В Chrome откройте меню ⋮ → «Добавить на главный экран». Потом открывайте кабинет с этой иконки — вход сохранится.", en: "In Chrome open the ⋮ menu → “Add to Home screen”. Then open the admin from that icon — you'll stay signed in.", ka: "Chrome-ში: მენიუ ⋮ → „მთავარ ეკრანზე დამატება“." },
  a2hsAndroidBtn: { ru: "Кабинет будет открываться с иконки, как приложение, и вход сохранится.", en: "The admin will open from an icon like an app, and you'll stay signed in.", ka: "კაბინეტი გაიხსნება იკონიდან, როგორც აპლიკაცია." },
  a2hsInstall: { ru: "Добавить на экран", en: "Add to home screen", ka: "ეკრანზე დამატება" },
  a2hsDismiss: { ru: "Не сейчас", en: "Not now", ka: "ახლა არა" },
  requestDelete: { ru: "Попросить удалить", en: "Request deletion", ka: "წაშლის მოთხოვნა" },
  deleteReasonPrompt: { ru: "Почему удалить карточку? Координатор увидит этот ответ.", en: "Why delete this card? The coordinator will see your answer.", ka: "რატომ წავშალოთ ბარათი? კოორდინატორი ნახავს პასუხს." },
  deleteRequested: { ru: "Запрос на удаление отправлен координатору.", en: "Deletion request sent to the coordinator.", ka: "წაშლის მოთხოვნა გაეგზავნა კოორდინატორს." },
  deletePendingNote: { ru: "Вы попросили удалить эту карточку. Ждём решения координатора.", en: "You asked to delete this card. Waiting for the coordinator.", ka: "თქვენ ითხოვეთ ბარათის წაშლა. ველოდებით კოორდინატორს." },
  cancelDeleteRequest: { ru: "Отменить запрос", en: "Cancel request", ka: "მოთხოვნის გაუქმება" },
  delRequestsTitle: { ru: "Запросы на удаление", en: "Deletion requests", ka: "წაშლის მოთხოვნები" },
  newCardsTitle: { ru: "Новые карточки", en: "New cards", ka: "ახალი ბარათები" },
  approveDelete: { ru: "Удалить", en: "Delete", ka: "წაშლა" },
  keepCard: { ru: "Оставить", en: "Keep", ka: "დატოვება" },
  mod_delete: { ru: "Ждёт удаления", en: "Deletion requested", ka: "ელოდება წაშლას" },
  confirmDelete: { ru: "Удалить карточку совсем?", en: "Delete this card for good?", ka: "წავშალოთ ბარათი სამუდამოდ?" },
  cancel: { ru: "Отмена", en: "Cancel", ka: "გაუქმება" },
  saving: { ru: "Сохраняем…", en: "Saving…", ka: "ინახება…" },
  saved: { ru: "Сохранено. Сайт обновится через пару минут.", en: "Saved. The site will update in a couple of minutes.", ka: "შენახულია. საიტი რამდენიმე წუთში განახლდება." },
  sentToReview: { ru: "Отправлено на модерацию.", en: "Sent for review.", ka: "გაიგზავნა მოდერაციაზე." },
  required: { ru: "Заполните кличку и город.", en: "Fill in the name and city.", ka: "შეავსეთ სახელი და ქალაქი." },
  rejectedNote: { ru: "Комментарий модератора", en: "Moderator's note", ka: "მოდერატორის კომენტარი" },

  approve: { ru: "Одобрить", en: "Approve", ka: "დადასტურება" },
  reject: { ru: "Отклонить", en: "Reject", ka: "უარყოფა" },
  rejectReason: { ru: "Что поправить?", en: "What should be fixed?", ka: "რა უნდა გასწორდეს?" },
  block: { ru: "Заблокировать", en: "Block", ka: "დაბლოკვა" },
  unblock: { ru: "Разблокировать", en: "Unblock", ka: "განბლოკვა" },
  trusted: { ru: "Без модерации", en: "Trusted", ka: "სანდო" },
  makeCoord: { ru: "Сделать координатором", en: "Make coordinator", ka: "კოორდინატორად დანიშვნა" },
  coordinator: { ru: "координатор", en: "coordinator", ka: "კოორდინატორი" },
  revokeCoord: { ru: "Снять права координатора", en: "Remove coordinator role", ka: "კოორდინატორის უფლებების მოხსნა" },
  st_pending: { ru: "ждёт подтверждения", en: "awaiting approval", ka: "ელოდება დადასტურებას" },
  st_approved: { ru: "активен", en: "active", ka: "აქტიური" },
  st_blocked: { ru: "заблокирован", en: "blocked", ka: "დაბლოკილი" },
  noBot: { ru: "бот не подключён", en: "bot not connected", ka: "ბოტი არ არის დაკავშირებული" },

  modMode: { ru: "Модерация новых карточек", en: "Moderation of new cards", ka: "ახალი ბარათების მოდერაცია" },
  modNone: { ru: "Выключена — карточки публикуются сразу", en: "Off — cards go live immediately", ka: "გამორთულია — ბარათები მაშინვე ქვეყნდება" },
  modUntrusted: { ru: "Для новичков — пока у волонтёра меньше N одобренных карточек", en: "For newcomers — until a volunteer has N approved cards", ka: "ახალბედებისთვის — სანამ მოხალისეს N-ზე ნაკლები დადასტურებული ბარათი აქვს" },
  modAll: { ru: "Для всех — каждую новую карточку проверяет координатор", en: "For everyone — a coordinator checks every new card", ka: "ყველასთვის — ყოველ ახალ ბარათს კოორდინატორი ამოწმებს" },
  threshold: { ru: "N — сколько карточек нужно одобрить", en: "N — approved cards needed", ka: "N — საჭირო დადასტურებული ბარათები" },
  volApproval: { ru: "Новые волонтёры ждут подтверждения координатора", en: "New volunteers need coordinator approval", ka: "ახალ მოხალისეებს კოორდინატორის დადასტურება სჭირდებათ" },
  modNote: {
    ru: "Правки уже опубликованных карточек не уходят на повторную модерацию.",
    en: "Edits to already published cards don't go back to review.",
    ka: "უკვე გამოქვეყნებული ბარათების ცვლილებები ხელახლა მოდერაციაზე არ მიდის.",
  },

  displayName: { ru: "Как вас показывать на сайте", en: "Name shown on the site", ka: "სახელი საიტზე" },
  uiLang: { ru: "Язык кабинета и уведомлений", en: "Language for this area and notifications", ka: "კაბინეტისა და შეტყობინებების ენა" },
  contactMode: { ru: "Как с вами связываться", en: "How people contact you", ka: "როგორ დაგიკავშირდნენ" },
  modeHidden: {
    ru: "Скрыто — только заявки через форму, они придут в Telegram-бот. Мои контакты не видны.",
    en: "Hidden — only requests via the form, delivered by the Telegram bot. My contacts stay private.",
    ka: "დამალული — მხოლოდ ფორმით, Telegram-ბოტის მეშვეობით. ჩემი კონტაქტები არ ჩანს.",
  },
  modeOpen: {
    ru: "Открыто — показывать кнопки Telegram / WhatsApp / телефон на карточке (и форму тоже).",
    en: "Open — show Telegram / WhatsApp / phone buttons on the card (plus the form).",
    ka: "ღია — ბარათზე Telegram / WhatsApp / ტელეფონის ღილაკები (და ფორმაც).",
  },
  tgUsername: { ru: "Telegram, без @", en: "Telegram username, without @", ka: "Telegram, @-ის გარეშე" },
  waPhone: { ru: "WhatsApp, только цифры с кодом страны", en: "WhatsApp, digits with country code", ka: "WhatsApp, ციფრები ქვეყნის კოდით" },
  phone: { ru: "Телефон", en: "Phone", ka: "ტელეფონი" },
  bot: { ru: "Telegram-бот для заявок", en: "Telegram bot for requests", ka: "Telegram-ბოტი განაცხადებისთვის" },
  botConnected: { ru: "✅ Подключён — заявки приходят в Telegram.", en: "✅ Connected — requests arrive in Telegram.", ka: "✅ დაკავშირებულია — განაცხადები Telegram-ში მოდის." },
  botConnect: { ru: "Подключить бота", en: "Connect the bot", ka: "ბოტის დაკავშირება" },
  botHint: {
    ru: "Откроется Telegram — нажмите «Старт». Потом обновите эту страницу.",
    en: "Telegram will open — press “Start”. Then refresh this page.",
    ka: "გაიხსნება Telegram — დააჭირეთ „Start“-ს. შემდეგ განაახლეთ ეს გვერდი.",
  },
  botMissing: {
    ru: "Бот ещё не настроен (PUBLIC_TELEGRAM_BOT). Заявки можно смотреть во вкладке «Заявки».",
    en: "The bot isn't configured yet (PUBLIC_TELEGRAM_BOT). See requests in the “Requests” tab.",
    ka: "ბოტი ჯერ არ არის მორგებული (PUBLIC_TELEGRAM_BOT). განაცხადები იხილეთ „განაცხადების“ ჩანართში.",
  },
  reqFor: { ru: "на", en: "for", ka: "—" },
  delivered: { ru: "доставлена в Telegram", en: "delivered to Telegram", ka: "მიწოდებულია Telegram-ში" },
  notDelivered: { ru: "не доставлена — свяжитесь сами", en: "not delivered — reach out yourself", ka: "არ მიწოდებულა — თავად დაუკავშირდით" },
} as const;

export type SKey = keyof typeof S;

let current: Lang = "ru";
const listeners = new Set<() => void>();

export function initLang() {
  try {
    const saved = localStorage.getItem("admin-lang") as Lang | null;
    if (saved && (LANGS as readonly string[]).includes(saved)) current = saved;
    else {
      const nav = navigator.language.slice(0, 2);
      if ((LANGS as readonly string[]).includes(nav)) current = nav as Lang;
    }
  } catch {}
}

export function setLang(l: Lang) {
  current = l;
  try { localStorage.setItem("admin-lang", l); } catch {}
  listeners.forEach((f) => f());
}

export function getLang() { return current; }

export function useLang() {
  const [, force] = useState(0);
  useEffect(() => {
    const f = () => force((x) => x + 1);
    listeners.add(f);
    return () => { listeners.delete(f); };
  }, []);
  return current;
}

export function s(key: SKey, vars?: Record<string, string>): string {
  let str: string = S[key][current] ?? S[key].ru;
  if (vars) for (const [k, v] of Object.entries(vars)) str = str.replace(`{${k}}`, v);
  return str;
}
