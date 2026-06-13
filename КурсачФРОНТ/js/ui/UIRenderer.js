import { StateManager } from '../core/StateManager.js';
import { CartManager } from '../core/CartManager.js';

const API_BASE_URL = 'http://127.0.0.1:5239';

export class UIRenderer {
  static init() {
    StateManager.subscribe('loading', isLoading => {
      const loader = document.getElementById('loader');
      if (loader) loader.classList.toggle('hidden', !isLoading);
    });

    StateManager.subscribe('error', message => {
      const alert = document.getElementById('errorAlert');
      if (alert) {
        alert.textContent = `⚠️ ${message}`;
        alert.classList.remove('hidden');
        setTimeout(() => alert.classList.add('hidden'), 5000);
      }
    });

    StateManager.subscribe('products', data => {
      console.log('🎨 Rendering products:', data);
      this.renderProducts(data);
    });
    
    StateManager.subscribe('cartUpdated', () => this.updateCartCounter());
  }

  static renderProducts({ data, total, page, pageSize, totalPages }) {
    console.log('📦 Render called with:', { data, total, page, pageSize, totalPages });
    
    const grid = document.getElementById('productsGrid');
    if (!grid) {
      console.error('❌ productsGrid element not found!');
      return;
    }

    if (!data || data.length === 0) {
      console.warn('⚠️ No products to render');
      grid.innerHTML = '<p class="text-center">Товары не найдены 😔</p>';
      return;
    }

    console.log(`✅ Rendering ${data.length} products...`);
    
    grid.innerHTML = data.map(product => {
      const imageUrl = (product.imageUrl || product.ImageUrl || '').startsWith('http') 
        ? (product.imageUrl || product.ImageUrl)
        : `${API_BASE_URL}${product.imageUrl || product.ImageUrl}`;
      
      console.log('🖼️ Product:', product.name || product.Name, 'Image:', imageUrl);
      
      return `
      <article class="card product-card">
        <img src="${imageUrl}" 
             alt="${product.name || product.Name}" 
             class="card__image"
             onerror="this.style.display='none'; this.parentElement.insertAdjacentHTML('afterbegin', '<div style=\'width:100%;height:200px;background:#f0f0f0;display:flex;align-items:center;justify-content:center;color:#999;font-size:14px;\'>📷 Нет фото</div>')">
        <div class="card__body">
          <h3 class="card__title">${product.name || product.Name}</h3>
          <p class="card__text text-truncate">${product.description || product.Description}</p>
          <div class="card__footer">
            <span class="price">${product.price || product.Price} ₽</span>
            <div class="card__actions">
              <a href="product.html?id=${product.ID}" class="btn btn-outline-dark btn-sm">Подробнее</a>
              <button class="btn btn-primary btn-sm add-to-cart"
                      data-id="${product.ID || product.id}" 
                      data-name="${product.name || product.Name}" 
                      data-price="${product.price || product.Price}">
                В корзину
              </button>
            </div>
          </div>
        </div>
      </article>
    `}).join('');

    // Обработчики кнопок "В корзину"
    document.querySelectorAll('.add-to-cart').forEach(btn => {
      btn.addEventListener('click', e => {
        const id = +e.currentTarget.dataset.id;
        const name = e.currentTarget.dataset.name;
        const price = +e.currentTarget.dataset.price;
        console.log('🛒 Adding to cart:', { id, name, price });
        CartManager.add(id, name, price);
      });
    });

    // Обновляем информацию о пагинации
    const pageInfo = document.getElementById('pageInfo');
    if (pageInfo) {
      pageInfo.textContent = `Стр. ${page} из ${totalPages || 1}`;
    }
  }

  static updatePaginationControls({ page, totalPages }) {
    console.log('🔄 Updating pagination:', { page, totalPages });
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (prevBtn) prevBtn.disabled = page <= 1;
    if (nextBtn) nextBtn.disabled = page >= (totalPages || 1);
  }

  static updateCartCounter() {
    const counter = document.getElementById('cartCount');
    if (counter) {
      counter.textContent = CartManager.getCount();
    }
  }

  static renderCartModal() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const items = CartManager.getAll();
    
    if (!cartItems || !cartTotal) return;

    if (items.length === 0) {
      cartItems.innerHTML = '<p>Корзина пуста 🍕</p>';
      cartTotal.textContent = '0 ₽';
      return;
    }

    let total = 0;
    cartItems.innerHTML = items.map(item => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;
      return `
        <div class="cart-item">
          <span>${item.name} × ${item.quantity}</span>
          <div>
            <strong>${itemTotal} ₽</strong>
            <button class="btn btn--sm btn--error remove-item" data-id="${item.id}">×</button>
          </div>
        </div>
      `;
    }).join('');

    cartTotal.textContent = `${total} ₽`;

    cartItems.querySelectorAll('.remove-item').forEach(btn => {
      btn.addEventListener('click', e => {
        const id = +e.currentTarget.dataset.id;
        CartManager.remove(id);
        UIRenderer.renderCartModal();
      });
    });
  }
}