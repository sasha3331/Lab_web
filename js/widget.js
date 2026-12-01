/* Калькулятор вартості місяця занять — інтерактивний віджет (лабораторна робота №11).
   Увесь код у замиканні (IIFE): у глобальну область нічого не потрапляє,
   а віджет можна розмістити на сторінці кілька разів — елементи шукаються всередині свого контейнера. */
(function () {
  'use strict';

  /* ---------- Бізнес-правила ---------- */
  const WEEKS_PER_MONTH = 4;   /* місяць = 4 тижні занять */
  const LESSONS_MIN = 1;       /* занять на тиждень: від 1 */
  const LESSONS_MAX = 7;       /* ... до 7 (одне на день) */

  /* Базова ціна одного заняття (60 хв), грн */
  const SUBJECTS = Object.freeze({
    math:        { label: 'Математика',         price: 400 },
    english:     { label: 'Англійська мова',    price: 450 },
    ukrainian:   { label: 'Українська мова',    price: 350 },
    programming: { label: 'Програмування',      price: 500 },
    physics:     { label: 'Фізика',             price: 450 },
    chemistry:   { label: 'Хімія',              price: 450 }
  });

  /* Коефіцієнт до ціни заняття залежно від досвіду викладача */
  const EXPERIENCE = Object.freeze({
    beginner:    { label: 'початківець (до 2 років)',  factor: 1 },
    experienced: { label: 'досвідчений (2–5 років)',   factor: 1.3 },
    expert:      { label: 'експерт (понад 5 років)',   factor: 1.6 }
  });

  /* Тривалість заняття: множник до ціни за 60 хв = хвилини / 60 */
  const DURATIONS = Object.freeze({
    '45':  { label: '45 хв',  factor: 0.75 },
    '60':  { label: '60 хв',  factor: 1 },
    '90':  { label: '90 хв',  factor: 1.5 },
    '120': { label: '120 хв', factor: 2 }
  });

  /* Власні ключі об’єкта: значення на кшталт "constructor" чи "__proto__" не вважаються коректними */
  const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

  const moneyFormat = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 0 });
  const formatMoney = value => moneyFormat.format(value) + ' грн';

  /* ---------- Нормалізація й розрахунок (чисті функції) ---------- */

  /* Значення поля — завжди рядок: перетворюємо на число й перевіряємо діапазон.
     Повертає { error } або { value, rounded } */
  function parseLessons(input) {
    const raw = String(input.value).trim();
    const range = 'від ' + LESSONS_MIN + ' до ' + LESSONS_MAX;

    if (raw === '') {
      /* type="number": якщо ввели не число (літери), браузер віддає порожній value та badInput */
      const badInput = input.validity && input.validity.badInput;
      return { error: badInput ? 'Введіть число ' + range + '.' : 'Вкажіть кількість занять на тиждень (' + range + ').' };
    }

    const number = Number(raw);
    if (!Number.isFinite(number)) return { error: 'Введіть число ' + range + '.' };
    if (number < LESSONS_MIN || number > LESSONS_MAX) {
      return { error: 'Кількість занять на тиждень має бути ' + range + '.' };
    }

    const whole = Math.floor(number);   /* 2.5 → 2: занять не буває «пів» */
    return { value: whole, rounded: whole !== number };
  }

  /* Вартість місяця = ціна за 60 хв × коефіцієнт досвіду × (тривалість / 60) × заняття на тиждень × 4 тижні.
     Повертає null, якщо дані некоректні — тоді користувач не бачить ні NaN, ні Infinity, ні від’ємних сум */
  function calculateMonthly(subjectKey, experienceKey, durationKey, lessonsPerWeek) {
    if (!has(SUBJECTS, subjectKey) || !has(EXPERIENCE, experienceKey) || !has(DURATIONS, durationKey)) return null;
    if (!Number.isInteger(lessonsPerWeek) || lessonsPerWeek < LESSONS_MIN || lessonsPerWeek > LESSONS_MAX) return null;

    const lessonPrice = Math.round(SUBJECTS[subjectKey].price * EXPERIENCE[experienceKey].factor * DURATIONS[durationKey].factor);
    const lessonsPerMonth = lessonsPerWeek * WEEKS_PER_MONTH;
    const total = lessonPrice * lessonsPerMonth;

    if (!Number.isFinite(total) || total <= 0) return null;
    return { lessonPrice: lessonPrice, lessonsPerMonth: lessonsPerMonth, total: total };
  }

  /* ---------- Ініціалізація одного екземпляра ---------- */
  function initWidget(root) {
    const find = role => root.querySelector('[data-role="' + role + '"]');
    const els = {
      subject: find('subject'),
      experience: find('experience'),
      duration: find('duration'),
      lessons: find('lessons'),
      subjectError: find('subject-error'),
      experienceError: find('experience-error'),
      durationError: find('duration-error'),
      lessonsError: find('lessons-error'),
      total: find('total'),
      breakdown: find('breakdown'),
      note: find('note')
    };

    /* Захист від відсутніх елементів: віджет не запускається, а решта сторінки працює */
    const missing = Object.keys(els).filter(name => !els[name]);
    if (missing.length > 0) {
      console.warn('Калькулятор вартості: не знайдено елементів — ' + missing.join(', '));
      return;
    }

    /* Помилка поля: текст під полем + aria-invalid (червона рамка задана в .form-field[aria-invalid]) */
    function setError(field, holder, text) {
      holder.textContent = text;
      if (text) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    }

    function render(result, lessons) {
      if (!result) {
        els.total.textContent = '—';
        els.breakdown.textContent = 'Заповніть усі поля коректно, щоб побачити розрахунок.';
        els.note.textContent = '';
        return;
      }
      const subject = SUBJECTS[els.subject.value];
      const experience = EXPERIENCE[els.experience.value];
      const duration = DURATIONS[els.duration.value];
      els.total.textContent = formatMoney(result.total);
      els.breakdown.textContent =
        subject.label + ', заняття ' + duration.label + ', викладач — ' + experience.label + ': ' +
        formatMoney(result.lessonPrice) + ' за заняття × ' + result.lessonsPerMonth +
        ' занять (' + lessons.value + ' на тиждень × ' + WEEKS_PER_MONTH + ' тижні).';
      els.note.textContent = lessons.rounded ? 'Кількість занять округлено до ' + lessons.value + '.' : '';
    }

    function update() {
      const subjectOk = has(SUBJECTS, els.subject.value);
      const experienceOk = has(EXPERIENCE, els.experience.value);
      const durationOk = has(DURATIONS, els.duration.value);
      const lessons = parseLessons(els.lessons);

      setError(els.subject, els.subjectError, subjectOk ? '' : 'Оберіть предмет зі списку.');
      setError(els.experience, els.experienceError, experienceOk ? '' : 'Оберіть досвід викладача зі списку.');
      setError(els.duration, els.durationError, durationOk ? '' : 'Оберіть тривалість заняття зі списку.');
      setError(els.lessons, els.lessonsError, lessons.error || '');

      const result = lessons.error ? null : calculateMonthly(els.subject.value, els.experience.value, els.duration.value, lessons.value);
      render(result, lessons);
    }

    /* Миттєвий перерахунок без кнопки: input — для числового поля, change — для списків (і як запасний для поля) */
    els.lessons.addEventListener('input', update);
    els.lessons.addEventListener('change', update);
    els.subject.addEventListener('change', update);
    els.experience.addEventListener('change', update);
    els.duration.addEventListener('change', update);

    update();   /* початковий розрахунок (також коли браузер відновив значення полів після оновлення сторінки) */
  }

  function initAll() {
    document.querySelectorAll('[data-widget="price-calculator"]').forEach(initWidget);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll);
  else initAll();
})();
