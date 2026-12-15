export type UserRole = 'زبون' | 'موظف' | 'سائق';

export type ScreenId =
  | 'login'
  | 'storefront'
  | 'cart'
  | 'delivery'
  | 'tracking'
  | 'staff-dashboard'
  | 'catalog-manager'
  | 'driver';

export type CategoryKey = 'dinnerware' | 'crystal' | 'kitchen' | 'appliances';

export interface Product {
  id: string;
  name: string;
  categoryKey: CategoryKey;
  categoryLabel: string;
  subCategory: string;
  description: string;
  price: number;
  discountPercent: number;
  stock: number;
  unitLabel: string;
  image: string;
  featured?: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type OrderStatus =
  | 'pending_verification' // بانتظار التحقق من التوفر لدى الموظف
  | 'approved_hold'        // تمت الموافقة والحجز المؤقت (15 دقيقة) - بانتظار بيانات التوصيل من الزبون
  | 'rejected_out_of_stock'// مرفوض — غير متوفر
  | 'ready_to_prepare'     // الزبون أرسل بيانات التوصيل -> جاهز للاعتماد والتجهيز لدى الموظف
  | 'ready_for_pickup'     // الموظف اعتمد وجهز الطلب -> إشعار استلام فوري للمندوب
  | 'out_for_delivery'     // المندوب استلم الطلبية وفي الطريق للزبون
  | 'delivered';           // تم التسليم بنجاح

export type PaymentMethod = 'cod' | 'prepaid';

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  stockAtOrder: number;
  unitLabel: string;
  image: string;
  verified?: boolean;
}

export interface Order {
  id: string;
  createdAtLabel: string;
  status: OrderStatus;
  items: OrderItemSnapshot[];
  deliveryFee: number;
  subtotal: number;
  total: number;
  holdSecondsLeft: number;
  customerName: string;
  deliveryAddress: string;
  recipientPhone: string;
  paymentMethod: PaymentMethod;
  driverName: string;
  driverPhone: string;
  etaMinutes: number;
}

export interface UserSession {
  loggedIn: boolean;
  role: UserRole;
  name: string;
  phone: string;
}
