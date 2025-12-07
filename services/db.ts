import { Product, Order, Client, OrderStatus, RecurrenceType } from '../types';

const KEYS = {
  PRODUCTS: 'app_ovo_products',
  ORDERS: 'app_ovo_orders',
  CLIENTS: 'app_ovo_clients',
  CURRENT_CLIENT: 'app_ovo_current_client',
  ADMIN_SESSION: 'app_ovo_admin_session',
};

// Initial Seed Data
const initialProducts: Product[] = [
  {
    id: '1',
    name: 'Ovos Brancos Grandes',
    type: 'Branco',
    description: 'Cartela com ovos brancos selecionados, tamanho grande.',
    quantityPerPackage: 30,
    price: 22.00,
    imageUrl: 'https://picsum.photos/id/1062/400/300',
    active: true,
  },
  {
    id: '2',
    name: 'Ovos Vermelhos Caipira',
    type: 'Vermelho/Caipira',
    description: 'Ovos de galinha caipira, gema amarelinha.',
    quantityPerPackage: 12,
    price: 15.00,
    imageUrl: 'https://picsum.photos/id/292/400/300',
    active: true,
  },
  {
    id: '3',
    name: 'Ovos Orgânicos',
    type: 'Orgânico',
    description: 'Produção 100% orgânica sem agrotóxicos.',
    quantityPerPackage: 10,
    price: 18.50,
    imageUrl: 'https://picsum.photos/id/40/400/300',
    active: true,
  },
];

class DBService {
  constructor() {
    this.init();
  }

  init() {
    if (!localStorage.getItem(KEYS.PRODUCTS)) {
      localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(initialProducts));
    }
    if (!localStorage.getItem(KEYS.ORDERS)) {
      localStorage.setItem(KEYS.ORDERS, JSON.stringify([]));
    }
    if (!localStorage.getItem(KEYS.CLIENTS)) {
      localStorage.setItem(KEYS.CLIENTS, JSON.stringify([]));
    }
  }

  // --- Products ---
  getProducts(): Product[] {
    return JSON.parse(localStorage.getItem(KEYS.PRODUCTS) || '[]');
  }

  saveProduct(product: Product) {
    const products = this.getProducts();
    const index = products.findIndex(p => p.id === product.id);
    if (index >= 0) {
      products[index] = product;
    } else {
      products.push(product);
    }
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products));
  }

  // --- Clients ---
  saveClientLocal(client: Client) {
    localStorage.setItem(KEYS.CURRENT_CLIENT, JSON.stringify(client));
    // Also update in "DB"
    const clients = this.getClients();
    const existingIdx = clients.findIndex(c => c.phone === client.phone); // Simple phone check
    if (existingIdx >= 0) {
      clients[existingIdx] = { ...clients[existingIdx], ...client };
    } else {
      clients.push(client);
    }
    localStorage.setItem(KEYS.CLIENTS, JSON.stringify(clients));
  }

  getClientLocal(): Client | null {
    const data = localStorage.getItem(KEYS.CURRENT_CLIENT);
    return data ? JSON.parse(data) : null;
  }

  getClients(): Client[] {
    return JSON.parse(localStorage.getItem(KEYS.CLIENTS) || '[]');
  }

  // --- Orders ---
  createOrder(order: Order) {
    const orders = this.getOrders();
    orders.push(order);
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
    return order;
  }

  getOrders(): Order[] {
    return JSON.parse(localStorage.getItem(KEYS.ORDERS) || '[]');
  }

  updateOrderStatus(orderId: string, status: OrderStatus) {
    const orders = this.getOrders();
    const order = orders.find(o => o.id === orderId);
    if (order) {
      order.status = status;
      order.history.push({ status, timestamp: new Date().toISOString() });
      localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
    }
  }

  getOrderById(id: string): Order | undefined {
    return this.getOrders().find(o => o.id === id);
  }

  // --- Admin ---
  verifyPin(pin: string): boolean {
    return pin === '1234'; // Hardcoded PIN as per request
  }

  setAdminSession(isValid: boolean) {
    if (isValid) {
      localStorage.setItem(KEYS.ADMIN_SESSION, 'true');
    } else {
      localStorage.removeItem(KEYS.ADMIN_SESSION);
    }
  }

  isAdminLoggedIn(): boolean {
    return localStorage.getItem(KEYS.ADMIN_SESSION) === 'true';
  }
}

export const db = new DBService();