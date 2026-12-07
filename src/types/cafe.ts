export enum MenuCategory {
  ALL = 'All',
  ESPRESSO = 'Espresso',
  FILTER_COLD = 'Filter & Cold',
  TEA_MATCHA = 'Tea & Matcha',
  BAKERY = 'Bakery',
}

export enum DrinkSize {
  SMALL = '8 oz',
  MEDIUM = '12 oz',
  LARGE = '16 oz',
}

export enum TemperatureOption {
  HOT = 'Hot',
  ICED = 'Iced',
}

export enum MilkOption {
  WHOLE = 'Whole Milk',
  OAT = 'Oat Milk',
  ALMOND = 'Almond Milk',
  SOY = 'Soy Milk',
  NONE = 'Black / None',
}

export enum ServiceType {
  TAKEOUT = 'Takeout',
  DINE_IN = 'Dine-In',
}

export enum PaymentMethod {
  UPI = 'UPI',
  CARD = 'Card',
  CASH = 'Cash',
}

export enum OrderStatus {
  QUEUED = 'Queued',
  PREPARING = 'Preparing',
  READY = 'Ready',
  COMPLETED = 'Completed',
  REFUNDED = 'Refunded',
}

export type IllustrationKind =
  | 'cortado'
  | 'espresso-tonic'
  | 'chai'
  | 'oolong'
  | 'bostock'
  | 'banana-loaf'
  | 'generic-cup'
  | 'generic-pastry';

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, MenuCategory.ALL>;
  description: string;
  price: number;
  prepMinutes: number;
  stock: number;
  available: boolean;
  customizable: boolean;
  supportsIced: boolean;
  supportsMilk: boolean;
  imageUrl?: string;
  illustration?: IllustrationKind;
  defaultSize?: DrinkSize;
  defaultTemp?: TemperatureOption;
  defaultMilk?: MilkOption;
}

export interface ItemModifiers {
  size?: DrinkSize;
  temperature?: TemperatureOption;
  milk?: MilkOption;
  extraShot?: boolean;
  vanillaSyrup?: boolean;
  decaf?: boolean;
  halfSweet?: boolean;
  warmed?: boolean;
  note?: string;
}

export interface CartItem {
  lineId: string;
  menuItemId: string;
  name: string;
  category: Exclude<MenuCategory, MenuCategory.ALL>;
  unitPrice: number;
  quantity: number;
  modifiers: ItemModifiers;
}

export interface CafeOrder {
  id: string;
  ticketNumber: number;
  createdAt: string; // ISO string
  status: OrderStatus;
  serviceType: ServiceType;
  customerName: string;
  tableNumber?: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  tip: number;
  total: number;
  paymentMethod: PaymentMethod;
  cashTendered?: number;
}

export type AppView = 'register' | 'queue' | 'menu' | 'ledger';
