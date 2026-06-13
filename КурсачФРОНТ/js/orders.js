import { ApiClient } from './core/ApiClient.js';
import { StateManager } from './core/StateManager.js';

const api = new ApiClient();
const phoneInput = document.getElementById('phoneInput');
const searchBtn = document.getElementById('searchBtn');
const ordersList = document.getElementById('ordersList');
const loader = document.getElementById('loader');
const errorAlert = document.getElementById('errorAlert');

// Подписка на глобальные события
StateManager.subscribe('loading', isLoading => loader.classList.toggle('hidden', !isLoading));
StateManager.subscribe('error', msg => {
  errorAlert.textContent = `⚠️ ${msg}`;
  errorAlert.classList.remove('hidden');
});

// 🔹 Маппинг статусов в красивые бейджи
function renderStatus(status) {
  const map = {
    'New': { class: 'status-new', text: 'Новый' },
    'Processing': { class: 'status-processing', text: 'Готовится' },
    'Delivered': { class: 'status-delivered', text: 'Доставлен' },
    'Cancelled': { class: 'status-cancelled', text: 'Отменён' }
  };
  const s = map[status] || { class: 'status-new', text: status };
  return `<span class="status-badge ${s.class}">${s.text}</span>`;
}

// 🔹 Рендер списка заказов
function renderOrders(orders) {
  if (!orders || orders.length === 0) {
    ordersList.innerHTML = '<div class="empty-state">😔 Заказы по этому номеру не найдены.<br>Проверьте правильность телефона или оформите новый заказ.</div>';
    return;
  }

  ordersList.innerHTML = orders.map(order => `
    <div class="order-card">
      <div class="order-header">
        <span class="order-id">Заказ #${order.ID}</span>
        <span class="order-date">${new Date(order.CreatedAt).toLocaleDateString('ru-RU')}</span>
      </div>
      
      <div class="order-total">${order.TotalPrice.toLocaleString('ru-RU')} ₽</div>
      <div class="order-status">${renderStatus(order.Status)}</div>
      
      ${order.Items ? `
        <div class="order-items">
          <strong>Состав заказа:</strong>
          ${order.Items.map(item => `
            <div class="order-item">
              <span>${item.Product.Name} × ${item.Quantity}</span>
              <span>${(item.PriceAtOrder * item.Quantity).toLocaleString('ru-RU')} ₽</span>
            </div>
          `).join('')}
        </div>
      ` : ''}
    </div>
  `).join('');
}

// 🔹 Поиск заказов
async function searchOrders() {
  const phone = phoneInput.value.trim().replace(/\s+/g, '');
  if (!phone) return;

  try {
    StateManager.emit('loading', true);
    errorAlert.classList.add('hidden');
    
    const response = await api.getOrdersByPhone(phone);
    renderOrders(response);
  } catch (err) {
    console.error('Ошибка поиска заказов:', err);
  } finally {
    StateManager.emit('loading', false);
  }
}

// Привязка событий
searchBtn.addEventListener('click', searchOrders);
phoneInput.addEventListener('keypress', e => {
  if (e.key === 'Enter') searchOrders();
});

// Автопоиск если номер передан в URL: orders.html?phone=+7999...
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.has('phone')) {
  phoneInput.value = urlParams.get('phone');
  searchOrders();
}