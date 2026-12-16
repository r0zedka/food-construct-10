// Страница «Заказы»: список заказов, просмотр, редактирование и удаление.

const ordersBody = document.querySelector('#orders-body');
const ordersWrap = document.querySelector('#orders-wrap');
const ordersMessage = document.querySelector('#orders-message');

// Категории блюд в заказе: поле заказа и подпись
const ORDER_FIELDS = [
  { field: 'soup_id', label: 'Суп' },
  { field: 'main_course_id', label: 'Основное блюдо' },
  { field: 'salad_id', label: 'Салат/стартер' },
  { field: 'drink_id', label: 'Напиток' },
  { field: 'dessert_id', label: 'Десерт' }
];

const NOW_TEXT = 'Как можно скорее (с 7:00 до 23:00)';

let orders = [];

function pad(number) {
  return String(number).padStart(2, '0');
}

// Дата в формате 25.11.2024 13:24
function formatDate(value) {
  const date = new Date(value);
  if (isNaN(date)) {
    return String(value || '');
  }
  return pad(date.getDate()) + '.' + pad(date.getMonth() + 1) + '.' + date.getFullYear() +
    ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes());
}

// Время доставки для показа
function deliveryText(order) {
  if (order.delivery_type === 'by_time' && order.delivery_time) {
    return String(order.delivery_time).slice(0, 5);
  }
  return NOW_TEXT;
}

// Блюда заказа: [{ label, dish }], только те, что есть в заказе
function getOrderDishes(order) {
  const result = [];
  ORDER_FIELDS.forEach(function (item) {
    const id = order[item.field];
    if (id === null || id === undefined) {
      return;
    }
    const dish = dishes.find(function (candidate) {
      return String(candidate.id) === String(id);
    });
    result.push({ label: item.label, id: id, dish: dish });
  });
  return result;
}

function getOrderTotal(order) {
  const items = getOrderDishes(order);
  if (!items.length || items.some(item => !item.dish)) return 'Недоступна';
  return items.reduce((sum, item) => sum + item.dish.price, 0) + '₽';
}

function dishName(item) {
  return item.dish ? item.dish.name : 'Блюдо №' + item.id;
}

// Иконки (из набора Bootstrap Icons)
const ICONS = {
  eye: '<svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"/><path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"/></svg>',
  pencil: '<svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325"/></svg>',
  trash: '<svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/><path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/></svg>'
};

function createIconButton(icon, label, action, orderId) {
  const button = document.createElement('button');
  button.className = 'icon-button';
  button.type = 'button';
  button.title = label;
  button.setAttribute('aria-label', label);
  button.dataset.action = action;
  button.dataset.id = orderId;
  button.innerHTML = ICONS[icon]; // иконки — наши собственные, не данные с сервера
  return button;
}

function createCell(text, className) {
  const cell = document.createElement('td');
  cell.textContent = text;
  if (className) {
    cell.className = className;
  }
  return cell;
}

// Рисует таблицу заказов (новые заказы сверху)
function renderOrders() {
  ordersBody.innerHTML = '';

  const sorted = orders.slice().sort(function (a, b) {
    return new Date(b.created_at) - new Date(a.created_at);
  });

  sorted.forEach(function (order, index) {
    const row = document.createElement('tr');
    const names = getOrderDishes(order).map(dishName).join(', ');

    const actions = document.createElement('td');
    actions.className = 'actions';
    actions.append(
      createIconButton('eye', 'Подробнее', 'view', order.id),
      createIconButton('pencil', 'Редактирование', 'edit', order.id),
      createIconButton('trash', 'Удаление', 'delete', order.id)
    );

    row.append(
      createCell(index + 1),
      createCell(formatDate(order.created_at)),
      createCell(names, 'composition'),
      createCell(getOrderTotal(order)),
      createCell(deliveryText(order)),
      actions
    );
    ordersBody.append(row);
  });

  const isEmpty = sorted.length === 0;
  ordersWrap.style.display = isEmpty ? 'none' : 'block';
  ordersMessage.style.display = isEmpty ? 'block' : 'none';
  ordersMessage.textContent = 'У вас пока нет оформленных заказов.';
}

// Загружает с сервера заказы (и блюда для названий) и показывает их
async function refreshOrders() {
  const results = await Promise.all([loadOrders(), dishes.length ? dishes : loadDishes()]);
  orders = results[0];
  renderOrders();
}

// ---------- Построение содержимого модальных окон ----------

function createRow(label, valueNode) {
  const row = document.createElement('div');
  row.className = 'modal-row';
  const name = document.createElement('span');
  name.textContent = label;
  const value = document.createElement('span');
  value.className = 'modal-value';
  value.append(valueNode);
  row.append(name, value);
  return row;
}

function createHeading(text) {
  const heading = document.createElement('h3');
  heading.className = 'modal-subtitle';
  heading.textContent = text;
  return heading;
}

function text(value) {
  return document.createTextNode(value === null || value === undefined ? '' : String(value));
}

// Блок «Состав заказа» и «Стоимость» (одинаковый в просмотре и редактировании)
function createCompositionBlock(order) {
  const block = document.createElement('div');
  block.append(createHeading('Состав заказа'));
  getOrderDishes(order).forEach(function (item) {
    const price = item.dish ? ' (' + item.dish.price + '₽)' : '';
    block.append(createRow(item.label, text(dishName(item) + price)));
  });
  const total = document.createElement('p');
  total.className = 'modal-total';
  total.textContent = 'Стоимость: ' + getOrderTotal(order);
  block.append(total);
  return block;
}

function openViewModal(order) {
  const content = document.createElement('div');
  content.append(createRow('Дата оформления', text(formatDate(order.created_at))));
  content.append(createHeading('Доставка'));
  content.append(createRow('Имя получателя', text(order.full_name)));
  content.append(createRow('Адрес доставки', text(order.delivery_address)));
  content.append(createRow('Время доставки', text(deliveryText(order))));
  content.append(createRow('Телефон', text(order.phone)));
  content.append(createRow('Email', text(order.email)));
  content.append(createHeading('Комментарий'));
  const comment = document.createElement('p');
  comment.className = 'modal-comment';
  comment.textContent = order.comment || '—';
  content.append(comment);
  content.append(createCompositionBlock(order));

  openModal('Просмотр заказа', content, [
    { text: 'Ок', className: 'modal-button-light', onClick: closeModal }
  ]);
}

// Поле формы для окна редактирования
function createInput(type, value) {
  const input = document.createElement('input');
  input.className = 'modal-input';
  input.type = type;
  input.value = value || '';
  return input;
}

function openEditModal(order) {
  const form = document.createElement('form');
  form.noValidate = true; // проверку полей делаем сами при нажатии «Сохранить»

  const nameInput = createInput('text', order.full_name);
  const addressInput = createInput('text', order.delivery_address);
  const timeInput = createInput('time', order.delivery_time ? String(order.delivery_time).slice(0, 5) : '');
  timeInput.min = '07:00';
  timeInput.max = '23:00';
  timeInput.step = '300';
  const phoneInput = createInput('tel', order.phone);
  const emailInput = createInput('email', order.email);

  const commentInput = document.createElement('textarea');
  commentInput.className = 'modal-input modal-textarea';
  commentInput.rows = 3;
  commentInput.value = order.comment || '';

  // Тип доставки: радиокнопки
  const typeBox = document.createElement('div');
  typeBox.className = 'modal-radios';
  function createRadio(value, label) {
    const wrapper = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'edit_delivery_type';
    radio.value = value;
    radio.checked = (order.delivery_type || 'now') === value;
    wrapper.append(radio, ' ' + label);
    typeBox.append(wrapper);
    return radio;
  }
  const nowRadio = createRadio('now', 'Как можно скорее');
  const timeRadio = createRadio('by_time', 'Ко времени');

  form.append(createRow('Дата оформления', text(formatDate(order.created_at))));
  form.append(createHeading('Доставка'));
  form.append(createRow('Имя получателя', nameInput));
  form.append(createRow('Адрес доставки', addressInput));
  form.append(createRow('Тип доставки', typeBox));
  form.append(createRow('Время доставки', timeInput));
  form.append(createRow('Телефон', phoneInput));
  form.append(createRow('Email', emailInput));
  form.append(createHeading('Комментарий'));
  form.append(commentInput);
  form.append(createCompositionBlock(order));

  // Сохранение: отправляем на сервер только изменившиеся поля
  function save() {
    const deliveryType = timeRadio.checked ? 'by_time' : 'now';
    const values = {
      full_name: nameInput.value.trim(),
      delivery_address: addressInput.value.trim(),
      delivery_type: deliveryType,
      phone: phoneInput.value.trim(),
      email: emailInput.value.trim(),
      comment: commentInput.value.trim()
    };
    if (deliveryType === 'by_time') {
      values.delivery_time = timeInput.value;
    }

    // Проверка обязательных полей
    if (!values.full_name || !values.delivery_address || !values.phone || !values.email) {
      showNotification('Заполните имя, адрес, телефон и email');
      return;
    }
    if (!emailInput.checkValidity()) {
      showNotification('Укажите корректный email');
      return;
    }
    if (deliveryType === 'by_time' && !timeInput.value) {
      showNotification('Укажите время доставки');
      return;
    }
    const previousTime = String(order.delivery_time || '').slice(0, 5);
    if (deliveryType === 'by_time' && (order.delivery_type !== 'by_time' || previousTime !== timeInput.value)) {
      const currentTime = new Intl.DateTimeFormat('ru-RU', {
        timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit'
      }).format(new Date());
      if (!timeInput.checkValidity() || timeInput.value < currentTime) {
        showNotification('Укажите время с 7:00 до 23:00 по Москве с шагом в 5 минут, не раньше текущего');
        return;
      }
    }

    const changes = {};
    Object.keys(values).forEach(function (key) {
      const old = key === 'delivery_time'
        ? String(order.delivery_time || '').slice(0, 5)
        : (order[key] || '');
      if (values[key] !== old) {
        changes[key] = values[key];
      }
    });

    if (Object.keys(changes).length === 0) {
      closeModal();
      showNotification('Изменений нет');
      return;
    }

    updateOrder(order.id, changes)
      .then(function () {
        closeModal();
        showNotification('Заказ успешно изменён');
        return refreshOrders();
      })
      .catch(function (error) {
        console.error(error);
        showNotification('Не удалось изменить заказ: ' + error.message);
      });
  }

  openModal('Редактирование заказа', form, [
    { text: 'Отмена', className: 'modal-button-light', onClick: closeModal },
    { text: 'Сохранить', className: 'modal-button-save', onClick: save }
  ]);
}

function openDeleteModal(order) {
  const content = document.createElement('p');
  content.className = 'modal-question';
  content.textContent = 'Вы уверены, что хотите удалить заказ?';

  openModal('Удаление заказа', content, [
    { text: 'Отмена', className: 'modal-button-light', onClick: closeModal },
    {
      text: 'Да',
      className: 'modal-button-danger',
      onClick: function () {
        deleteOrder(order.id)
          .then(function () {
            closeModal();
            showNotification('Заказ успешно удалён');
            return refreshOrders();
          })
          .catch(function (error) {
            console.error(error);
            showNotification('Не удалось удалить заказ: ' + error.message);
          });
      }
    }
  ]);
}

// Один обработчик на всю таблицу: кнопки «Подробнее», «Редактирование», «Удаление»
ordersBody.addEventListener('click', function (event) {
  const button = event.target.closest('.icon-button');
  if (!button) {
    return;
  }
  const order = orders.find(function (item) {
    return String(item.id) === button.dataset.id;
  });
  if (!order) {
    return;
  }
  if (button.dataset.action === 'view') {
    openViewModal(order);
  } else if (button.dataset.action === 'edit') {
    openEditModal(order);
  } else {
    openDeleteModal(order);
  }
});

ordersWrap.style.display = 'none';

const accessForm = document.querySelector('#orders-access-form');
const keyInput = document.querySelector('#orders-key');
const loadButton = accessForm.querySelector('button');

async function showOrderHistory() {
  ordersWrap.style.display = 'none';
  ordersMessage.style.display = 'block';
  ordersMessage.textContent = 'Загрузка заказов…';
  loadButton.disabled = true;
  try {
    await refreshOrders();
  } catch (error) {
    ordersMessage.textContent = 'Не удалось загрузить заказы. ' + error.message;
  } finally {
    loadButton.disabled = false;
  }
}

accessForm.addEventListener('submit', function (event) {
  event.preventDefault();
  const key = keyInput.value.trim();
  if (!key) return;
  setOrderKey(key);
  keyInput.value = '';
  showOrderHistory();
});

if (getOrderKey()) showOrderHistory();
