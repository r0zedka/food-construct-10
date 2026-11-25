// Форма обратной связи: проверка полей средствами Bootstrap.
// Сообщение никуда не отправляется (на сервер данные не уходят),
// поэтому после проверки просто показываем благодарность.

const feedbackForm = document.querySelector('#feedback-form');
const feedbackSuccess = document.querySelector('#feedback-success');

feedbackForm.addEventListener('submit', function (event) {
  event.preventDefault();
  feedbackSuccess.classList.add('d-none');

  if (!feedbackForm.checkValidity()) {
    feedbackForm.classList.add('was-validated'); // Bootstrap подсветит ошибки
    return;
  }

  feedbackForm.reset();
  feedbackForm.classList.remove('was-validated');
  feedbackSuccess.classList.remove('d-none');
});
