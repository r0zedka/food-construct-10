// Уведомления для пользователя. Используется на всех страницах.

// Создаёт уведомление и добавляет его на страницу
function showNotification(text) {
  closeNotification();

  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.setAttribute('role', 'alert');

  const message = document.createElement('p');
  message.className = 'notification-text';
  message.textContent = text;

  const button = document.createElement('button');
  button.className = 'notification-button';
  button.type = 'button';
  button.textContent = 'Окей 👌';
  button.addEventListener('click', closeNotification);

  notification.append(message, button);
  document.body.append(notification);
}

// Убирает уведомление со страницы
function closeNotification() {
  const existing = document.querySelector('.notification');
  if (existing) {
    existing.remove();
  }
}
