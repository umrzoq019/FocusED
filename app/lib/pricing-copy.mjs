import { formatUZS, isUnlimited } from './monetization.mjs';

const allowance = (value, one, many) => isUnlimited(value) ? many.unlimited : one.replace('{n}', value);

export const pricingCopy = {
  en: {
    eyebrow: 'Pricing', title: 'Start free. Upgrade when you need more room.',
    intro: 'Prices are in UZS. Nothing renews automatically and no card details are collected on FocusED.',
    month: '/ month', year: '/ year', save: n => `Save ${formatUZS(n)} a year with the yearly plan.`,
    plans: {
      free: { name: 'Free', tag: 'For getting started', price: '0 UZS', cta: 'Create a free account', href: '/register' },
      pro: { name: 'Pro', tag: 'For serious preparation', cta: 'Request Pro', href: '/premium', note: 'Pro is called Premium in your account. Requests are reviewed by an administrator.' },
      centre: { name: 'Learning Centre', tag: 'For teachers and centres', price: 'Talk to us', cta: 'Ask about a pilot', href: '/contact#enterprise' },
    },
    free: config => [
      `${config.free_courses} active course enrollments`,
      allowance(config.free_creator, '{n} exam creations each month', { unlimited: 'Unlimited exam creations' }),
      allowance(config.free_checker, '{n} paper checks each month', { unlimited: 'Unlimited paper checks' }),
      'Lessons, SAT and IELTS practice, mistake review and weekly contest',
      'Community and university planning',
    ],
    pro: config => [
      'Unlimited course enrollments',
      allowance(config.premium_creator, '{n} exam creations each month', { unlimited: 'Unlimited exam creations' }),
      allowance(config.premium_checker, '{n} paper checks each month', { unlimited: 'Unlimited paper checks' }),
      'Private FocusED AI conversations saved across devices',
      'Everything in Free',
    ],
    centre: [
      'Student invites by class code or CSV',
      'A class view of the weakest topics',
      'Printable parent reports in Uzbek, Russian and English',
      'Weekend mock exams for SAT, IELTS and school assessments',
      'Help setting up your first class',
    ],
    faqTitle: 'Questions',
    faq: [
      ['Is FocusED really free to start?', 'Yes. A free account includes lessons, SAT and IELTS practice, mistake review, the weekly contest, community and university planning. Free accounts have monthly limits on creating and checking papers.'],
      ['How do I pay for Pro?', 'Send a request from the Premium page. An administrator reviews it and confirms how to pay. FocusED does not take card details and does not charge you automatically.'],
      ['Does Pro renew by itself?', 'No. Pro runs for the period you requested. When it ends, your courses and records are kept and your account returns to Free.'],
      ['Can a teacher or centre try it with a class?', 'Yes. Contact us about a pilot. We will help you set up a class and run a mock exam for your students.'],
      ['How do the AI features work?', 'AI feedback is an aid, not a final mark. Objective checks use no AI. Read how we use AI on the Responsible AI page.'],
    ],
  },
  uz: {
    eyebrow: 'Narxlar', title: 'Bepul boshlang. Kengroq imkoniyat kerak boʻlsa, Pro ga oʻting.',
    intro: 'Narxlar soʻmda. Hech narsa avtomatik yangilanmaydi va FocusEDda karta maʼlumotlari yigʻilmaydi.',
    month: '/ oy', year: '/ yil', save: n => `Yillik tarifda yiliga ${formatUZS(n)} tejaysiz.`,
    plans: {
      free: { name: 'Bepul', tag: 'Boshlash uchun', price: '0 UZS', cta: 'Bepul hisob ochish', href: '/register' },
      pro: { name: 'Pro', tag: 'Jiddiy tayyorgarlik uchun', cta: 'Pro soʻrash', href: '/premium', note: 'Pro hisobingizda Premium deb ataladi. Soʻrovni administrator koʻrib chiqadi.' },
      centre: { name: 'Oʻquv markazi', tag: 'Oʻqituvchi va markazlar uchun', price: 'Biz bilan bogʻlaning', cta: 'Pilot haqida soʻrash', href: '/contact#enterprise' },
    },
    free: config => [
      `${config.free_courses} ta faol kurs`,
      allowance(config.free_creator, 'Oyiga {n} ta imtihon yaratish', { unlimited: 'Imtihon yaratish cheklanmagan' }),
      allowance(config.free_checker, 'Oyiga {n} ta ish tekshirish', { unlimited: 'Ish tekshirish cheklanmagan' }),
      'Darslar, SAT va IELTS mashqlari, xatolarni koʻrib chiqish va haftalik musobaqa',
      'Hamjamiyat va universitet rejalashtirish',
    ],
    pro: config => [
      'Kurslarga cheklovsiz yozilish',
      allowance(config.premium_creator, 'Oyiga {n} ta imtihon yaratish', { unlimited: 'Imtihon yaratish cheklanmagan' }),
      allowance(config.premium_checker, 'Oyiga {n} ta ish tekshirish', { unlimited: 'Ish tekshirish cheklanmagan' }),
      'Shaxsiy AI repetitor suhbatlari barcha qurilmalarda saqlanadi',
      'Bepul tarifdagi hamma narsa',
    ],
    centre: [
      'Oʻquvchilarni sinf kodi yoki CSV orqali taklif qilish',
      'Sinfdagi eng zaif mavzular koʻrinishi',
      'Oʻzbek, rus va ingliz tillarida ota-onalar uchun hisobotlar',
      'SAT, IELTS va maktab baholashlari boʻyicha dam olish kuni sinov imtihonlari',
      'Birinchi sinfni sozlashda yordam',
    ],
    faqTitle: 'Savollar',
    faq: [
      ['FocusEDni boshlash rostdan ham bepulmi?', 'Ha. Bepul hisobda darslar, SAT va IELTS mashqlari, xatolarni koʻrib chiqish, haftalik musobaqa, hamjamiyat va universitet rejalashtirish bor. Ish yaratish va tekshirish oylik chegaraga ega.'],
      ['Pro uchun qanday toʻlayman?', 'Premium sahifasidan soʻrov yuboring. Administrator uni koʻrib chiqadi va toʻlov tartibini tasdiqlaydi. FocusED karta maʼlumotlarini olmaydi va avtomatik pul yechmaydi.'],
      ['Pro oʻzi yangilanadimi?', 'Yoʻq. Pro siz soʻragan muddat davomida ishlaydi. Tugagach kurslaringiz va yozuvlaringiz saqlanadi, hisobingiz Bepul tarifga qaytadi.'],
      ['Oʻqituvchi yoki markaz sinf bilan sinab koʻra oladimi?', 'Ha. Pilot haqida biz bilan bogʻlaning. Sinf ochishda va oʻquvchilar uchun sinov imtihonini oʻtkazishda yordam beramiz.'],
      ['AI funksiyalari qanday ishlaydi?', 'AI fikr-mulohazasi yordamchi vosita, yakuniy baho emas. Obyektiv tekshiruvlar AIdan foydalanmaydi. Batafsil Masʼuliyatli AI sahifasida.'],
    ],
  },
  ru: {
    eyebrow: 'Тарифы', title: 'Начните бесплатно. Переходите на Pro, когда нужно больше.',
    intro: 'Цены указаны в сумах. Ничего не продлевается автоматически, данные карты на FocusED не собираются.',
    month: '/ месяц', year: '/ год', save: n => `Годовой тариф экономит ${formatUZS(n)} в год.`,
    plans: {
      free: { name: 'Бесплатный', tag: 'Для начала', price: '0 UZS', cta: 'Создать бесплатный аккаунт', href: '/register' },
      pro: { name: 'Pro', tag: 'Для серьёзной подготовки', cta: 'Запросить Pro', href: '/premium', note: 'В аккаунте Pro называется Premium. Запросы рассматривает администратор.' },
      centre: { name: 'Учебный центр', tag: 'Для учителей и центров', price: 'Свяжитесь с нами', cta: 'Узнать о пилоте', href: '/contact#enterprise' },
    },
    free: config => [
      `${config.free_courses} активных курса`,
      allowance(config.free_creator, '{n} создания экзаменов в месяц', { unlimited: 'Создание экзаменов без ограничений' }),
      allowance(config.free_checker, '{n} проверок работ в месяц', { unlimited: 'Проверка работ без ограничений' }),
      'Уроки, практика SAT и IELTS, разбор ошибок и еженедельный конкурс',
      'Сообщество и планирование поступления',
    ],
    pro: config => [
      'Неограниченная запись на курсы',
      allowance(config.premium_creator, '{n} создания экзаменов в месяц', { unlimited: 'Создание экзаменов без ограничений' }),
      allowance(config.premium_checker, '{n} проверок работ в месяц', { unlimited: 'Проверка работ без ограничений' }),
      'Личные беседы с ИИ-репетитором сохраняются на всех устройствах',
      'Всё из бесплатного тарифа',
    ],
    centre: [
      'Приглашение учеников по коду класса или CSV',
      'Обзор самых слабых тем по классу',
      'Печатные отчёты для родителей на узбекском, русском и английском',
      'Пробные экзамены по выходным: SAT, IELTS и школьные проверки',
      'Помощь с настройкой первого класса',
    ],
    faqTitle: 'Вопросы',
    faq: [
      ['Правда ли, что начать можно бесплатно?', 'Да. В бесплатном аккаунте есть уроки, практика SAT и IELTS, разбор ошибок, еженедельный конкурс, сообщество и планирование поступления. На создание и проверку работ действуют месячные лимиты.'],
      ['Как оплатить Pro?', 'Отправьте запрос на странице Premium. Администратор рассмотрит его и подтвердит способ оплаты. FocusED не принимает данные карты и не списывает деньги автоматически.'],
      ['Pro продлевается сам?', 'Нет. Pro действует тот срок, который вы запросили. После окончания курсы и записи сохраняются, а аккаунт возвращается на бесплатный тариф.'],
      ['Может ли учитель или центр попробовать с классом?', 'Да. Напишите нам о пилоте. Мы поможем создать класс и провести пробный экзамен для учеников.'],
      ['Как работают функции ИИ?', 'Отзыв ИИ — помощник, а не итоговая оценка. Объективные проверки не используют ИИ. Подробнее на странице «Ответственный ИИ».'],
    ],
  },
};
