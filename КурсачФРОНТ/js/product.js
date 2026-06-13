// js/product.js
import { ApiClient } from './core/ApiClient.js';
import { StateManager } from './core/StateManager.js';
import { CartManager } from './core/CartManager.js';

export class ProductPage {
  constructor() {
    this.api = new ApiClient();
    this.API_BASE_URL = 'http://127.0.0.1:5239';
    this.init();
  }

  async init() {
    StateManager.subscribe('loading', isLoading => {
      const loader = document.getElementById('loader');
      if (loader) loader.classList.toggle('d-none', !isLoading);
    });
    
    StateManager.subscribe('error', msg => {
      const alert = document.getElementById('errorAlert');
      if (alert) {
        alert.textContent = `⚠️ ${msg}`;
        alert.classList.remove('d-none');
      }
    });

    // 🔹 Получаем ID из URL (?id=123)
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    
    console.log('Product ID from URL:', id);
    
    if (!id) {
      this.showError('Товар не указан');
      return;
    }

    await this.loadProduct(+id);
  }

  async loadProduct(id) {
    try {
      console.log('📡 Loading product:', id);
      const product = await this.api.getProduct(id);
      
      console.log('📥 Received product:', product);
      
      const name = product.Name || product.name;
      const price = product.Price || product.price;
      const description = product.Description || product.description;
      const imageUrl = product.ImageUrl || product.imageUrl;
      const category = product.Category || product.category;
      const productId = product.ID || product.id;
      
      const fullImageUrl = imageUrl?.startsWith('http') 
        ? imageUrl 
        : `${this.API_BASE_URL}${imageUrl}`;
      
      const pImage = document.getElementById('pImage');
      if (pImage) {
        pImage.src = fullImageUrl;
        pImage.alt = name;
      }
      
      this.setTextContent('pName', name);
      this.setTextContent('pDescription', description);
      this.setTextContent('pPrice', `${price} ₽`);
      this.setTextContent('btnPrice', `${price} ₽`);
      this.setTextContent('pCategory', category);

      const addToCartBtn = document.getElementById('addToCartBtn');
      if (addToCartBtn && productId) {
        addToCartBtn.onclick = () => {
          CartManager.add(productId, name, price);
          this.showSuccess('Добавлено в корзину!');
        };
      }
      
      const productDetail = document.getElementById('productDetail');
      if (productDetail) {
        productDetail.classList.remove('d-none');
      }
      
      console.log('Product rendered successfully');
    } catch (err) {
      console.error('Error loading product:', err);
      this.showError(`Не удалось загрузить товар: ${err.message}`);
    }
  }

  setTextContent(elementId, text) {
    const el = document.getElementById(elementId);
    if (el) el.textContent = text;
  }

  showError(message) {
    const alert = document.getElementById('errorAlert');
    if (alert) {
      alert.textContent = `⚠️ ${message}`;
      alert.classList.remove('d-none');
    }
  }

  showSuccess(message) {
    alert(message);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  console.log('✅ DOM loaded for product page');
  new ProductPage();
});