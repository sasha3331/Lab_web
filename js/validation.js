/* Клієнтська валідація форми реєстрації (лабораторна робота №9) */
(function () {
  'use strict';

  const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const PHONE_PATTERN = /^\+380\d{9}$/;

  const form = document.getElementById('register-form');
  const modal = document.getElementById('success-modal');
  const closeButton = document.getElementById('success-close');
  const submitButton = document.getElementById('register-submit');

  /* Кількість символів: емодзі з однієї кодової точки рахується як один символ */
  const countChars = text => Array.from(text.trim()).length;

  /* Кожна функція повертає текст помилки або порожній рядок, якщо поле коректне */
  function validateName(field) {
    return countChars(field.value) >= 2 ? '' : 'Ім’я повинно містити не менше 2 символів.';
  }

  function validateEmail(field) {
    return EMAIL_PATTERN.test(field.value.trim()) ? '' : 'Введіть коректну електронну адресу (наприклад: user@gmail.com).';
  }

  function validatePhone(field) {
    return PHONE_PATTERN.test(field.value.trim()) ? '' : 'Формат має бути строго українським: +380XXXXXXXXX.';
  }

  function validatePassword(field) {
    return field.value.length >= 8 ? '' : 'Пароль повинен містити щонайменше 8 символів.';
  }

  function validateConfirm(field) {
    if (!field.value) return 'Повторіть пароль.';
    return field.value === document.getElementById('password').value ? '' : 'Паролі не співпадають.';
  }

  function validateRole(field) {
    return field.value ? '' : 'Оберіть, хто ви.';
  }

  function validateSubject(field) {
    return field.value ? '' : 'Оберіть предмет.';
  }

  function validateMessage(field) {
    return countChars(field.value) >= 10 ? '' : 'Повідомлення повинно містити не менше 10 символів.';
  }

  function validateConsent(field) {
    return field.checked ? '' : 'Щоб продовжити, потрібно погодитися з умовами.';
  }

  const validators = {
    name: validateName,
    email: validateEmail,
    phone: validatePhone,
    password: validatePassword,
    confirm: validateConfirm,
    role: validateRole,
    subject: validateSubject,
    message: validateMessage,
    agree: validateConsent
  };

  const fields = Object.keys(validators).map(id => document.getElementById(id));
  const toggles = Array.from(document.querySelectorAll('[data-toggle-password]'));
  const touched = new Set(); // поля, які користувач уже залишав або намагався надіслати

  const errorBox = field => document.getElementById(field.id + '-error');

  /* Не переписуємо той самий текст, щоб екранний диктор не повторював його на кожну літеру */
  function setErrorText(field, text) {
    const box = errorBox(field);
    if (box.textContent !== text) box.textContent = text;
  }

  function showError(field, text) {
    field.setAttribute('aria-invalid', 'true');
    delete field.dataset.valid;
    setErrorText(field, text);
  }

  function showSuccess(field) {
    field.setAttribute('aria-invalid', 'false');
    field.dataset.valid = 'true';
    setErrorText(field, '');
  }

  function clearState(field) {
    field.removeAttribute('aria-invalid');
    delete field.dataset.valid;
    setErrorText(field, '');
  }

  function validateField(field) {
    const error = validators[field.id](field);
    if (error) showError(field, error);
    else showSuccess(field);
    return !error;
  }

  /* Під час введення помилку показуємо лише в уже «торкнутому» полі, а успіх — одразу */
  function handleInput(field) {
    /* Повтор пароля: розбіжність показуємо одразу, щоб помилку було видно під час набору */
    if (touched.has(field) || field.id === 'confirm' || !validators[field.id](field)) validateField(field);
    else clearState(field);
  }

  function handleBlur(field) {
    touched.add(field);
    validateField(field);
  }

  /* Перевіряє всі поля (без зупинки на першій помилці) і повертає список некоректних */
  function validateForm() {
    return fields.filter(field => {
      touched.add(field);
      return !validateField(field);
    });
  }

  /* Око біля пароля: перемикає type між password і text та оновлює підпис кнопки */
  function setPasswordVisible(button, visible) {
    const input = document.getElementById(button.dataset.togglePassword);
    input.type = visible ? 'text' : 'password';
    button.setAttribute('aria-pressed', String(visible));
    button.setAttribute('aria-label', visible ? 'Сховати пароль' : 'Показати пароль');
    button.querySelector('.eye-on').classList.toggle('hidden', visible);
    button.querySelector('.eye-off').classList.toggle('hidden', !visible);
  }

  function resetForm() {
    form.reset();
    toggles.forEach(button => setPasswordVisible(button, false));
    touched.clear();
    fields.forEach(clearState);
  }

  function openModal() {
    modal.showModal();
    closeButton.focus();
  }

  function closeModal() {
    modal.close();
  }

  function handleSubmit(event) {
    event.preventDefault();
    const invalid = validateForm();
    if (invalid.length > 0) {
      invalid[0].focus();
      return;
    }
    resetForm();
    openModal();
  }

  form.noValidate = true; // замість браузерних підказок показуємо власні; без JS вони залишаться
  fields.forEach(field => {
    field.addEventListener('input', () => handleInput(field));
    field.addEventListener('change', () => handleInput(field));
    field.addEventListener('blur', () => handleBlur(field));
  });
  toggles.forEach(button => button.addEventListener('click', () =>
    setPasswordVisible(button, button.getAttribute('aria-pressed') !== 'true')));
  /* Змінили пароль — повтор перевіряємо знову, якщо його вже вводили */
  document.getElementById('password').addEventListener('input', () => {
    const confirm = document.getElementById('confirm');
    if (confirm.value || touched.has(confirm)) validateField(confirm);
  });
  form.addEventListener('submit', handleSubmit);
  closeButton.addEventListener('click', closeModal);
  /* Подія close спрацьовує і для кнопки, і для Escape */
  modal.addEventListener('close', () => submitButton.focus());
})();
