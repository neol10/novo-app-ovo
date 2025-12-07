// Enums
export enum OrderStatus {
  PENDING = 'Pendente',
  SEPARATING = 'Separando',
  ON_ROUTE = 'Em Rota',
  DELIVERED = 'Entregue',
  CANCELLED = 'Cancelado',
}

export enum PaymentMethod {
  PIX = 'PIX',
  CASH = 'Dinheiro',
  CARD = 'Cartão na Entrega',
}

export enum RecurrenceType {
  NONE = 'Nenhuma',
  WEEKLY = 'Semanal',
  BIWEEKLY = 'Quinzenal',
  MONTHLY = 'Mensal',
}

// Models
export interface Product {
  id: string;
  name: string;
  type: string;
  description: string;
  quantityPerPackage: number;
  price: number;
  imageUrl: string;
  active: boolean;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  address: {
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    zipCode: string;
    reference: string;
  };
  lastOrderId?: string;
  totalOrders: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  clientId: string;
  clientName: string; // Denormalized for easier listing
  clientPhone: string;
  address: Client['address'];
  date: string; // ISO String
  status: OrderStatus;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }[];
  paymentMethod: PaymentMethod;
  changeFor?: number; // Troco para
  productsTotal: number;
  deliveryFee: number;
  total: number;
  recurrence: RecurrenceType;
  history: { status: OrderStatus; timestamp: string }[];
}

// Navigation Types
export enum Screen {
  WELCOME = 'WELCOME',
  CATALOG = 'CATALOG',
  CART = 'CART',
  CHECKOUT_DATA = 'CHECKOUT_DATA',
  CHECKOUT_PAYMENT = 'CHECKOUT_PAYMENT',
  CONFIRMATION = 'CONFIRMATION',
  TRACKING = 'TRACKING',
  ADMIN_LOGIN = 'ADMIN_LOGIN',
  ADMIN_DASHBOARD = 'ADMIN_DASHBOARD',
  ADMIN_ORDERS = 'ADMIN_ORDERS',
  ADMIN_PRODUCTS = 'ADMIN_PRODUCTS',
  ADMIN_CUSTOMERS = 'ADMIN_CUSTOMERS',
}