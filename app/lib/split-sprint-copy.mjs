export const splitCopy = {
    en: {
        title: 'How fast is your SAT Math? Find out here.',
        description: 'Five questions, one clock. Every answer records a split time, so you can see where you slow down. No account needed.',
        open: 'Open the full Split drill', start: 'Start the clock', keepGoing: 'Drill 10 more on Split', again: 'Run it again',
        laps: 'Split times', right: 'correct', wrong: 'wrong', hero: 'New: race the clock with Split',
        result: (score, total, time) => `${score} of ${total} correct in ${time} seconds.`,
    },
    uz: {
        title: 'SAT Math’da qanchalik tezsiz? Shu yerda tekshiring.',
        description: 'Beshta savol va bitta sekundomer. Har bir javob vaqtini koʻrasiz va qayerda sekinlashayotganingizni bilasiz. Roʻyxatdan oʻtish shart emas.',
        open: 'Split’ni toʻliq ochish', start: 'Vaqtni boshlash', keepGoing: 'Split’da yana 10 ta yechish', again: 'Qaytadan',
        laps: 'Savollar vaqti', right: 'toʻgʻri', wrong: 'notoʻgʻri', hero: 'Yangi: Split bilan vaqtga qarshi mashq',
        result: (score, total, time) => `${total} tadan ${score} tasi toʻgʻri, ${time} soniyada.`,
    },
    ru: {
        title: 'Насколько быстро вы решаете SAT Math? Проверьте здесь.',
        description: 'Пять вопросов и один секундомер. Время каждого ответа записывается, и видно, где вы замедляетесь. Аккаунт не нужен.',
        open: 'Открыть Split полностью', start: 'Запустить время', keepGoing: 'Ещё 10 в Split', again: 'Пройти заново',
        laps: 'Время по вопросам', right: 'верно', wrong: 'неверно', hero: 'Новое: решайте на время в Split',
        result: (score, total, time) => `Верно ${score} из ${total} за ${time} с.`,
    },
};
