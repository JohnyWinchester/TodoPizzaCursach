import { StateManager } from './StateManager.js';

export class CartManager {
  static CART_KEY = 'pizza_cart';

  static getAll() {
    return JSON.parse(localStorage.getItem(this.CART_KEY)) || [];
  }

  static add(productId, name, price, quantity = 1) {
    const cart = this.getAll();
    const existing = cart.find(item => item.id === productId);
    
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({ id: productId, name, price, quantity });
    }
    
    localStorage.setItem(this.CART_KEY, JSON.stringify(cart));
    StateManager.emit('cartUpdated');
    console.log('🛒 Товар добавлен:', { productId, name, price });
  }

  static getCount() {
    return this.getAll().reduce((sum, item) => sum + item.quantity, 0);
  }

  static clear() {
    localStorage.removeItem(this.CART_KEY);
    StateManager.emit('cartUpdated');
  }

  static remove(productId) {
    const cart = this.getAll().filter(item => item.id !== productId);
    localStorage.setItem(this.CART_KEY, JSON.stringify(cart));
    StateManager.emit('cartUpdated');
  }
}