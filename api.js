// Загрузка блюд с сервера (API).
// Адрес сервера для тех, кто размещает сайт на GitHub Pages или Netlify
const API_BASE = 'https://edu.std-900.ist.mospolytech.ru';
const API_URL = API_BASE + '/labs/api/dishes';

const ORDER_KEY_STORAGE = 'food-construct-10:orders-key';

function getOrderKey() {
  return sessionStorage.getItem(ORDER_KEY_STORAGE) || '';
}

function setOrderKey(key) {
  if (key) sessionStorage.setItem(ORDER_KEY_STORAGE, key);
  else sessionStorage.removeItem(ORDER_KEY_STORAGE);
}

// Массив блюд. Он пустой, пока ответ от сервера не пришёл
let dishes = [];

// Приводит название категории с сервера к тем, что используются на странице:
// soup, main, salad, drink, dessert
function normalizeCategory(value) {
  const text = String(value).toLowerCase();
  if (text.includes('soup')) {
    return 'soup';
  }
  if (text.includes('main')) {
    return 'main';
  }
  if (text.includes('salad') || text.includes('starter')) {
    return 'salad';
  }
  if (text.includes('drink') || text.includes('beverage')) {
    return 'drink';
  }
  if (text.includes('dessert') || text.includes('desert')) {
    return 'dessert';
  }
  return text;
}

// Приводит вид блюда (kind) к значениям data-kind кнопок фильтров
function normalizeKind(value) {
  const text = String(value).toLowerCase();
  if (text.startsWith('veg')) {
    return 'veg';
  }
  if (text.startsWith('fish')) {
    return 'fish';
  }
  if (text.startsWith('meat')) {
    return 'meat';
  }
  if (text.startsWith('med') || text.startsWith('mid')) {
    return 'medium';
  }
  if (text.startsWith('small')) {
    return 'small';
  }
  if (text.startsWith('large') || text.startsWith('big')) {
    return 'large';
  }
  return text;
}

// Если сайт открыт по https, картинки тоже должны грузиться по https
function secureUrl(url) {
  if (window.location.protocol === 'https:') {
    return String(url).replace(/^http:\/\//, 'https://');
  }
  return url;
}

// Запрашивает блюда у сервера и сохраняет их в массив dishes
async function loadDishes() {
  let data;
  try {
    const response = await fetch(API_URL, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    data = await response.json();
    if (!Array.isArray(data)) throw new Error('Неверный формат каталога');
    try {
      sessionStorage.setItem(location.pathname.split('/')[1] + ':catalog', JSON.stringify(data));
    } catch {
      // Загрузка меню доступна и при выключенном хранилище.
    }
  } catch (error) {
    const backup = await fetch('menu-backup.json');
    if (!backup.ok) throw error;
    data = await backup.json();
    try {
      const cached = JSON.parse(sessionStorage.getItem(location.pathname.split('/')[1] + ':catalog'));
      if (Array.isArray(cached)) {
        data = cached.map(dish => {
          const copy = data.find(item => item.name === dish.name);
          return copy ? { ...dish, image: copy.image } : dish;
        });
      }
    } catch {
      // При первом посещении используем резервный каталог.
    }
    const notice = document.createElement('p');
    notice.textContent = 'Учебный сервер временно недоступен. Показана резервная копия меню.';
    if (!document.querySelector('#orders-body')) document.querySelector('main').prepend(notice);
  }

  dishes = data.map(function (dish) {
    return {
      id: dish.id, // идентификатор блюда на сервере
      keyword: dish.keyword,
      name: dish.name,
      price: Number(dish.price),
      category: normalizeCategory(dish.category),
      count: dish.count,
      image: secureUrl(dish.image),
      kind: normalizeKind(dish.kind)
    };
  });

  return dishes;
}

// Общая функция запросов к заказам. Возвращает данные ответа или выбрасывает ошибку
async function apiRequest(path, method, body) {
  let key = getOrderKey();
  if (!key && method === 'POST') {
    key = window.prompt('Введите личный API-ключ из СДО для отправки заказа')?.trim();
  }
  if (!key) throw new Error('Введите личный API-ключ из СДО');

  const url = new URL(path, API_BASE);
  url.searchParams.set('api_key', key);
  const options = { method, signal: AbortSignal.timeout(10000) };
  if (body !== undefined) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error('Учебный сервер недоступен. Попробуйте позже');
  }

  let data = {};
  try {
    data = await response.json();
  } catch (error) {
    data = {};
  }

  if (!response.ok) {
    throw new Error(data.error || 'Ошибка сервера: ' + response.status);
  }
  setOrderKey(key);
  return data;
}

// Отправляет новый заказ на сервер (POST)
function sendOrder(order) {
  const hasBackupId = Object.entries(order).some(([field, value]) =>
    field.endsWith('_id') && typeof value === 'string' && value.startsWith('menu:')
  );
  if (hasBackupId) {
    return Promise.reject(new Error('Оформление доступно после восстановления учебного API. Ваш выбор сохранён'));
  }
  return apiRequest('/labs/api/orders', 'POST', order);
}

// Получает все заказы пользователя (GET)
async function loadOrders() {
  const data = await apiRequest('/labs/api/orders', 'GET');
  if (!Array.isArray(data)) throw new Error('Сервер вернул неверный формат списка заказов');
  return data;
}

// Изменяет заказ: передаём только изменившиеся поля (PUT)
function updateOrder(id, changes) {
  return apiRequest('/labs/api/orders/' + id, 'PUT', changes);
}

// Удаляет заказ (DELETE)
function deleteOrder(id) {
  return apiRequest('/labs/api/orders/' + id, 'DELETE');
}
