import { ApiClient } from './core/ApiClient.js';
import { StateManager } from './core/StateManager.js';
import { UIRenderer } from './ui/UIRenderer.js';
import { CartManager } from './core/CartManager.js';

class App {
  constructor() {
    this.api = new ApiClient();
    this.state = {
      page: 1,
      pageSize: 10,
      sortBy: 'price',
      order: 'asc',
      search: ''
    };
    this.totalPages = 1;
    console.log('📦 App создан, state:', this.state);
  }

  async init() {
    console.log('Инициализация приложения...');
    UIRenderer.init();
    UIRenderer.updateCartCounter();
    this.bindEvents();
    await this.fetchProducts();
  }

  bindEvents() {
    console.log('🔗 Привязка событий...');
    
    // Поиск
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      let timeout;
      searchInput.addEventListener('input', e => {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          this.state.search = e.target.value.trim();
          this.state.page = 1;
          this.fetchProducts();
        }, 300);
      });
    }

    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
      sortSelect.addEventListener('change', e => {
        const [sortBy, order] = e.target.value.split('-');
        this.state.sortBy = sortBy;
        this.state.order = order;
        this.state.page = 1;
        this.fetchProducts();
      });
    }

    // Лимит
    const limitSelect = document.getElementById('limitSelect');
    if (limitSelect) {
      limitSelect.addEventListener('change', e => {
        this.state.pageSize = +e.target.value;
        this.state.page = 1;
        this.fetchProducts();
      });
    }

    // Пагинация
    const prevBtn = document.getElementById('prevBtn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (this.state.page > 1) {
          this.state.page--;
          this.fetchProducts();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }

    const nextBtn = document.getElementById('nextBtn');
    console.log('➡️ nextBtn:', nextBtn);
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        console.log('🔜 Кнопка Вперед нажата! Текущая:', this.state.page, 'Всего:', this.totalPages);
        if (this.state.page < this.totalPages) {
          this.state.page++;
          this.fetchProducts();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          console.warn('⚠️ Достигнута последняя страница!');
        }
      });
    }

    // Корзина
    const cartModal = document.getElementById('cartModal');
    const openCart = document.getElementById('openCart');
    const closeCart = document.getElementById('closeCart');

    openCart?.addEventListener('click', () => {
      cartModal?.classList.remove('hidden');
      UIRenderer.renderCartModal();
    });

    closeCart?.addEventListener('click', () => {
      cartModal?.classList.add('hidden');
    });
  }

  async fetchProducts() {
    console.log('Запрос товаров...', this.state);
    try {
      const params = {
        page: this.state.page,
        pageSize: this.state.pageSize,
        sortBy: this.state.sortBy,
        order: this.state.order,
        ...(this.state.search && { q: this.state.search })
      };

      console.log('🔗 URL параметры:', params);
      const response = await this.api.getProducts(params);
      console.log('📥 Получен ответ:', response);
      
      this.totalPages = response.totalPages || Math.ceil(response.total / response.pageSize);
      
      StateManager.emit('products', response);
      UIRenderer.updatePaginationControls({
        page: response.page,
        totalPages: this.totalPages
      });
    } catch (err) {
      console.error('Ошибка загрузки товаров:', err);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM загружен!');
  new App().init();
});