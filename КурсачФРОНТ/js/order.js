import { ApiClient } from './core/ApiClient.js';
import { StateManager } from './core/StateManager.js';

export class OrderPage {
  constructor() {
    this.api = new ApiClient();
    this.cart = JSON.parse(localStorage.getItem('pizza_cart')) || [];
    this.form = document.getElementById('orderForm');
    this.orderItemsEl = document.getElementById('orderItems');
    this.orderTotalEl = document.getElementById('orderTotal');
    this.orderItemsJsonInput = document.getElementById('orderItemsJson');
    
    this.init();
  }

  init() {
    this.renderOrderSummary();
    this.bindEvents();
  }

  renderOrderSummary() {
    if (this.cart.length === 0) {
      this.orderItemsEl.innerHTML = '<p class="text-muted">Корзина пуста. <a href="index.html">Вернуться в меню</a></p>';
      this.orderTotalEl.textContent = '0 ₽';
      if (this.form) this.form.style.display = 'none';
      return;
    }

    let total = 0;
    this.orderItemsEl.innerHTML = this.cart.map(item => {
      const sum = item.price * item.quantity;
      total += sum;
      return `<div class="d-flex justify-content-between mb-1"><span>${item.name} × ${item.quantity}</span><strong>${sum} ₽</strong></div>`;
    }).join('');

    this.orderTotalEl.textContent = `${total} ₽`;
    
    if (this.orderItemsJsonInput) {
      this.orderItemsJsonInput.value = JSON.stringify(this.cart.map(i => ({
        productId: i.id, 
        quantity: i.quantity, 
        price: i.price
      })));
    }
  }

  bindEvents() {
    if (!this.form) return;

    this.form.addEventListener('submit', async e => {
      e.preventDefault();
      StateManager.emit('loading', true);
      
      try {
        const payload = {
          customerName: document.getElementById('customerName').value.trim(),
          phone: document.getElementById('phone').value.trim(),
          address: document.getElementById('address').value.trim(),
          comment: document.getElementById('comment').value.trim(),
          items: JSON.parse(this.orderItemsJsonInput?.value || '[]')
        };

        await this.api.createOrder(payload);
        
        document.getElementById('successAlert')?.classList.remove('d-none');
        document.getElementById('errorAlert')?.classList.add('d-none');
        
        if (this.form) this.form.style.display = 'none';
        localStorage.removeItem('pizza_cart');
        
      } catch (err) {
        const errorAlert = document.getElementById('errorAlert');
        if (errorAlert) {
          errorAlert.textContent = `⚠️ ${err.message}`;
          errorAlert.classList.remove('d-none');
          document.getElementById('successAlert')?.classList.add('d-none');
          
          setTimeout(() => errorAlert.classList.add('d-none'), 5000);
        }
      } finally {
        StateManager.emit('loading', false);
      }
    });
  }
}