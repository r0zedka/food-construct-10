// Модальные окна. openModal(title, content, buttons) создаёт окно и добавляет его на страницу.
// buttons — массив { text, className, onClick }

let currentModal = null;

// Закрывает открытое модальное окно
function closeModal() {
  if (currentModal) {
    currentModal.remove();
    currentModal = null;
    document.removeEventListener('keydown', closeOnEscape);
  }
}

function closeOnEscape(event) {
  if (event.key === 'Escape') {
    closeModal();
  }
}

function openModal(title, content, buttons) {
  closeModal();

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';

  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');

  // Заголовок с «крестиком» в правом верхнем углу
  const header = document.createElement('div');
  header.className = 'modal-header';
  const heading = document.createElement('h2');
  heading.className = 'modal-title';
  heading.textContent = title;
  const closeButton = document.createElement('button');
  closeButton.className = 'modal-close';
  closeButton.type = 'button';
  closeButton.setAttribute('aria-label', 'Закрыть');
  closeButton.textContent = '×';
  closeButton.addEventListener('click', closeModal);
  header.append(heading, closeButton);

  const body = document.createElement('div');
  body.className = 'modal-body';
  body.append(content);

  // Кнопки действий внизу окна
  const footer = document.createElement('div');
  footer.className = 'modal-footer';
  buttons.forEach(function (item) {
    const button = document.createElement('button');
    button.className = 'modal-button ' + (item.className || '');
    button.type = 'button';
    button.textContent = item.text;
    button.addEventListener('click', item.onClick);
    footer.append(button);
  });

  modal.append(header, body, footer);
  overlay.append(modal);
  document.body.append(overlay);

  // Клик по тёмному фону вне окна тоже закрывает его
  overlay.addEventListener('click', function (event) {
    if (event.target === overlay) {
      closeModal();
    }
  });
  document.addEventListener('keydown', closeOnEscape);

  currentModal = overlay;
}
