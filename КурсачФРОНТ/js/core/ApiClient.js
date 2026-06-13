import { StateManager } from './StateManager.js';

export class ApiClient {
  static instance = null;
  BASE_URL = 'http://127.0.0.1:5239/api';

  constructor() {
    if (ApiClient.instance) return ApiClient.instance;
    ApiClient.instance = this;
  }

  async _request(endpoint, options = {}) {
    const url = `${this.BASE_URL}${endpoint}`;
    console.log('Request to:', url);
    
    const config = {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options
    };

    try {
      StateManager.emit('loading', true);
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Ошибка сервера' }));
        throw new Error(error.error || `HTTP ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.Data !== undefined || data.data !== undefined) {
        return {
          data: data.Data || data.data || [],
          total: data.Total || data.total || 0,
          page: data.Page || data.page || 1,
          pageSize: data.PageSize || data.pageSize || 10,
          totalPages: data.TotalPages || data.totalPages || 1
        };
      } else {
        console.log('📦 Single object response:', data);
        return data;
      }
    } catch (err) {
      StateManager.emit('error', err.message);
      throw err;
    } finally {
      StateManager.emit('loading', false);
    }
  }

  getProducts(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this._request(`/products?${query}`);
  }

  getProduct(id) {
    return this._request(`/products/${id}`);
  }

  createOrder(orderData) {
    return this._request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  }

  getOrdersByPhone(phone) {
    return this._request(`/orders/my?phone=${encodeURIComponent(phone)}`);
  }
}