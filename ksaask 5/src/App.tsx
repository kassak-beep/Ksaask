import React, { useEffect, useMemo, useState } from 'react';
import { ResilientImage } from './components/ResilientImage';
import {
  getEffectivePrice,
  INITIAL_CART,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  STORE_LOGO_URL,
} from './data/initialData';
import { CartScreen } from './screens/CartScreen';
import { CatalogManagerScreen } from './screens/CatalogManagerScreen';
import { DeliveryDetailsScreen } from './screens/DeliveryDetailsScreen';
import { DriverScreen } from './screens/DriverScreen';
import { LoginScreen } from './screens/LoginScreen';
import { OrderTrackingScreen } from './screens/OrderTrackingScreen';
import { StaffDashboardScreen } from './screens/StaffDashboardScreen';
import { StorefrontScreen } from './screens/StorefrontScreen';
import {
  CartItem,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ScreenId,
  UserRole,
  UserSession,
} from './types';

const STORAGE_KEY = 'kassak_store_state_v1';
const DELIVERY_FEE = 15;

interface PersistedState {
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  activeCustomerOrderId: string;
  session: UserSession;
  activeScreen: ScreenId;
}

function getDefaultState(): PersistedState {
  return {
    products: INITIAL_PRODUCTS,
    cart: INITIAL_CART,
    orders: INITIAL_ORDERS,
    activeCustomerOrderId: '4082',
    session: {
      loggedIn: true,
      role: 'زبون',
      name: 'أحمد علي المصراتي',
      phone: '091 842 9103',
    },
    activeScreen: 'storefront',
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      products: parsed.products?.length ? parsed.products : INITIAL_PRODUCTS,
      cart: Array.isArray(parsed.cart) ? parsed.cart : INITIAL_CART,
      orders: parsed.orders?.length ? parsed.orders : INITIAL_ORDERS,
      activeCustomerOrderId: parsed.activeCustomerOrderId || '4082',
      session: parsed.session || getDefaultState().session,
      activeScreen: parsed.activeScreen || 'storefront',
    };
  } catch {
    return getDefaultState();
  }
}

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending_verification: 'بانتظار تحقق المحل',
  approved_hold: 'حجز مؤقت — بانتظار بياناتك',
  rejected_out_of_stock: 'غير متوفر',
  ready_to_prepare: 'جاهز للتجهيز لدى المحل',
  ready_for_pickup: 'بانتظار استلام المندوب',
  out_for_delivery: 'مع المندوب في الطريق',
  delivered: 'تم التسليم بنجاح',
};

const SCREEN_GROUPS: {
  roleLabel: string;
  items: { id: ScreenId; label: string; icon: string; role: UserRole }[];
}[] = [
  {
    roleLabel: 'الحساب والدخول',
    items: [{ id: 'login', label: 'تسجيل الدخول والحساب', icon: 'login', role: 'زبون' }],
  },
  {
    roleLabel: 'واجهات الزبون',
    items: [
      { id: 'storefront', label: 'الرئيسية والفئات', icon: 'storefront', role: 'زبون' },
      { id: 'cart', label: 'السلة وطلب التحقق', icon: 'shopping_bag', role: 'زبون' },
      { id: 'delivery', label: 'إشعار الموافقة والتوصيل', icon: 'location_on', role: 'زبون' },
      { id: 'tracking', label: 'تتبع الطلبية المباشر', icon: 'local_shipping', role: 'زبون' },
    ],
  },
  {
    roleLabel: 'واجهات موظف المحل',
    items: [
      { id: 'staff-dashboard', label: 'لوحة موظف المحل', icon: 'fact_check', role: 'موظف' },
      { id: 'catalog-manager', label: 'إدارة الأصناف والتخفيضات', icon: 'inventory', role: 'موظف' },
    ],
  },
  {
    roleLabel: 'واجهة مندوب التوصيل',
    items: [{ id: 'driver', label: 'شاشة المندوب والتسليم', icon: 'two_wheeler', role: 'سائق' }],
  },
];

export default function App() {
  const [state, setState] = useState<PersistedState>(loadState);
  const [selectedDriverOrderId, setSelectedDriverOrderId] = useState<string>('4079');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Countdown timer for active temporary holds
  useEffect(() => {
    const interval = setInterval(() => {
      setState((prev) => {
        const hasTicking = prev.orders.some(
          (o) =>
            (o.status === 'pending_verification' || o.status === 'approved_hold') &&
            o.holdSecondsLeft > 0
        );
        if (!hasTicking) return prev;
        return {
          ...prev,
          orders: prev.orders.map((o) =>
            (o.status === 'pending_verification' || o.status === 'approved_hold') &&
            o.holdSecondsLeft > 0
              ? { ...o, holdSecondsLeft: o.holdSecondsLeft - 1 }
              : o
          ),
        };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.quantity, 0),
    [state.cart]
  );

  const cartSubtotal = useMemo(
    () =>
      state.cart.reduce((sum, item) => {
        const p = state.products.find((prod) => prod.id === item.productId);
        if (!p) return sum;
        return sum + getEffectivePrice(p) * item.quantity;
      }, 0),
    [state.cart, state.products]
  );

  const activeCustomerOrder = useMemo(
    () =>
      state.orders.find((o) => o.id === state.activeCustomerOrderId) || state.orders[0],
    [state.orders, state.activeCustomerOrderId]
  );

  const dispatchedOrders = useMemo(
    () =>
      state.orders.filter(
        (o) =>
          o.status === 'ready_for_pickup' ||
          o.status === 'out_for_delivery' ||
          o.status === 'delivered'
      ),
    [state.orders]
  );

  const driverOrder = useMemo(() => {
    const chosen =
      dispatchedOrders.find((o) => o.id === selectedDriverOrderId) ||
      dispatchedOrders[0] ||
      state.orders.find((o) => o.id === '4079') ||
      state.orders[0];
    return chosen;
  }, [dispatchedOrders, state.orders, selectedDriverOrderId]);

  const navigateTo = (screen: ScreenId, role?: UserRole) => {
    setState((prev) => ({
      ...prev,
      activeScreen: screen,
      session: role ? { ...prev.session, role, loggedIn: true } : prev.session,
    }));
    setMobileMenuOpen(false);
  };

  const handleAuthenticated = (role: UserRole, name: string, phone: string) => {
    const nextScreen: ScreenId =
      role === 'موظف' ? 'staff-dashboard' : role === 'سائق' ? 'driver' : 'storefront';
    setState((prev) => ({
      ...prev,
      session: { loggedIn: true, role, name, phone },
      activeScreen: nextScreen,
    }));
  };

  const handleAddToCart = (productId: string) => {
    setState((prev) => {
      const existing = prev.cart.find((c) => c.productId === productId);
      const nextCart = existing
        ? prev.cart.map((c) =>
            c.productId === productId
              ? { ...c, quantity: Math.min(10, c.quantity + 1) }
              : c
          )
        : [...prev.cart, { productId, quantity: 1 }];
      return { ...prev, cart: nextCart };
    });
  };

  const handleUpdateCartQty = (productId: string, qty: number) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((c) =>
        c.productId === productId ? { ...c, quantity: qty } : c
      ),
    }));
  };

  const handleRemoveCartItem = (productId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.productId !== productId),
    }));
  };

  const handleSubmitVerification = () => {
    setState((prev) => {
      const items = prev.cart
        .map((ci) => {
          const product = prev.products.find((p) => p.id === ci.productId);
          if (!product) return null;
          return {
            productId: product.id,
            name: product.name,
            unitPrice: getEffectivePrice(product),
            quantity: ci.quantity,
            stockAtOrder: product.stock,
            unitLabel: product.unitLabel,
            image: product.image,
            verified: true,
          };
        })
        .filter((i): i is NonNullable<typeof i> => i !== null);

      if (items.length === 0) return prev;

      const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
      const total = subtotal + DELIVERY_FEE;

      // Update order #4082 if still pending/rejected, otherwise create a fresh sequential order
      const targetId =
        prev.orders.some(
          (o) =>
            o.id === prev.activeCustomerOrderId &&
            (o.status === 'pending_verification' || o.status === 'rejected_out_of_stock')
        )
          ? prev.activeCustomerOrderId
          : String(
              Math.max(4082, ...prev.orders.map((o) => parseInt(o.id, 10) || 4082)) + 1
            );

      const newOrder: Order = {
        id: targetId,
        createdAtLabel: 'الآن',
        status: 'pending_verification',
        items,
        deliveryFee: DELIVERY_FEE,
        subtotal,
        total,
        holdSecondsLeft: 15 * 60,
        customerName: prev.session.name || 'أحمد علي المصراتي',
        deliveryAddress: 'حي الأندلس، شارع عمر المختار، مبنى 14',
        recipientPhone: prev.session.phone || '+218 91 842 9103',
        paymentMethod: 'cod',
        driverName: 'خالد الترهوني',
        driverPhone: '092 514 7780',
        etaMinutes: 20,
      };

      const exists = prev.orders.some((o) => o.id === targetId);
      const nextOrders = exists
        ? prev.orders.map((o) => (o.id === targetId ? newOrder : o))
        : [newOrder, ...prev.orders];

      return {
        ...prev,
        orders: nextOrders,
        activeCustomerOrderId: targetId,
      };
    });
  };

  const handleSubmitDelivery = (
    address: string,
    phone: string,
    paymentMethod: PaymentMethod
  ) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === activeCustomerOrder.id
          ? {
              ...o,
              deliveryAddress: address,
              recipientPhone: phone,
              paymentMethod,
              status: 'ready_to_prepare',
            }
          : o
      ),
    }));
  };

  const handleToggleItemVerify = (orderId: string, productId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              items: o.items.map((item) =>
                item.productId === productId
                  ? { ...item, verified: item.verified === false }
                  : item
              ),
            }
          : o
      ),
    }));
  };

  const handleApproveHold = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? { ...o, status: 'approved_hold', holdSecondsLeft: 15 * 60 }
          : o
      ),
    }));
  };

  const handleRejectOutOfStock = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: 'rejected_out_of_stock' } : o
      ),
    }));
  };

  const handleUpdateInvoiceMethod = (orderId: string, method: PaymentMethod) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, paymentMethod: method } : o
      ),
    }));
  };

  const handleDispatchDriver = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: 'ready_for_pickup' } : o
      ),
    }));
    setSelectedDriverOrderId(orderId);
  };

  const handleConfirmPickup = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: 'out_for_delivery' } : o
      ),
    }));
  };

  const handleConfirmDelivery = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: 'delivered' } : o
      ),
    }));
  };

  const handleSaveProduct = (
    productData: Omit<Product, 'id'>,
    existingId?: string
  ) => {
    setState((prev) => {
      if (existingId) {
        return {
          ...prev,
          products: prev.products.map((p) =>
            p.id === existingId ? { ...p, ...productData } : p
          ),
        };
      }
      const newProduct: Product = {
        ...productData,
        id: `prod-${Date.now()}`,
      };
      return {
        ...prev,
        products: [newProduct, ...prev.products],
      };
    });
  };

  const handleDeleteProduct = (productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== productId),
      cart: prev.cart.filter((c) => c.productId !== productId),
    }));
  };

  const handleResetDemo = () => {
    const fresh = getDefaultState();
    setState(fresh);
    setSelectedDriverOrderId('4079');
    setMobileMenuOpen(false);
  };

  const handleOpenOrderStage = (order: Order) => {
    if (order.status === 'pending_verification' || order.status === 'ready_to_prepare') {
      navigateTo('staff-dashboard', 'موظف');
    } else if (order.status === 'approved_hold') {
      setState((prev) => ({
        ...prev,
        activeCustomerOrderId: order.id,
        activeScreen: 'delivery',
        session: { ...prev.session, role: 'زبون', loggedIn: true },
      }));
    } else if (order.status === 'ready_for_pickup' || order.status === 'out_for_delivery') {
      setSelectedDriverOrderId(order.id);
      navigateTo('driver', 'سائق');
    } else {
      setState((prev) => ({
        ...prev,
        activeCustomerOrderId: order.id,
        activeScreen: 'tracking',
        session: { ...prev.session, role: 'زبون', loggedIn: true },
      }));
    }
  };

  const renderScreen = () => {
    switch (state.activeScreen) {
      case 'login':
        return (
          <LoginScreen
            initialRole={state.session.role}
            onAuthenticated={handleAuthenticated}
          />
        );
      case 'storefront':
        return (
          <StorefrontScreen
            products={state.products}
            cartCount={cartCount}
            cartSubtotal={cartSubtotal}
            activeOrder={activeCustomerOrder}
            onAddToCart={handleAddToCart}
            onOpenCart={() => navigateTo('cart', 'زبون')}
            onOpenTracking={() => navigateTo('tracking', 'زبون')}
            onOpenDeliveryDetails={() => navigateTo('delivery', 'زبون')}
          />
        );
      case 'cart':
        return (
          <CartScreen
            products={state.products}
            cart={state.cart}
            deliveryFee={DELIVERY_FEE}
            submittedOrder={activeCustomerOrder}
            onBack={() => navigateTo('storefront', 'زبون')}
            onUpdateQty={handleUpdateCartQty}
            onRemoveItem={handleRemoveCartItem}
            onSubmitVerification={handleSubmitVerification}
            onProceedToDelivery={() => navigateTo('delivery', 'زبون')}
          />
        );
      case 'delivery':
        return (
          <DeliveryDetailsScreen
            order={activeCustomerOrder}
            onBack={() => navigateTo('cart', 'زبون')}
            onSubmitDelivery={handleSubmitDelivery}
            onOpenTracking={() => navigateTo('tracking', 'زبون')}
          />
        );
      case 'tracking':
        return (
          <OrderTrackingScreen
            order={activeCustomerOrder}
            onBack={() => navigateTo('storefront', 'زبون')}
          />
        );
      case 'staff-dashboard':
        return (
          <StaffDashboardScreen
            orders={state.orders}
            onToggleItemVerify={handleToggleItemVerify}
            onApproveHold={handleApproveHold}
            onRejectOutOfStock={handleRejectOutOfStock}
            onUpdateInvoiceMethod={handleUpdateInvoiceMethod}
            onDispatchDriver={handleDispatchDriver}
            onOpenCatalogManager={() => navigateTo('catalog-manager', 'موظف')}
          />
        );
      case 'catalog-manager':
        return (
          <CatalogManagerScreen
            products={state.products}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onBackToStaff={() => navigateTo('staff-dashboard', 'موظف')}
          />
        );
      case 'driver':
        return (
          <DriverScreen
            order={driverOrder}
            dispatchedOrders={dispatchedOrders}
            onSelectOrder={(orderId) => setSelectedDriverOrderId(orderId)}
            onConfirmPickup={handleConfirmPickup}
            onConfirmDelivery={handleConfirmDelivery}
          />
        );
    }
  };

  return (
    <div className="min-h-screen w-full bg-light-surface-container-low text-light-on-surface">
      {/* Compact Mobile Top Bar Switcher (Visible below lg) */}
      <div className="lg:hidden bg-light-surface-container-lowest border-b border-light-outline-variant/50 px-4 py-2 flex items-center justify-between gap-2 max-w-[430px] mx-auto">
        <div className="flex items-center gap-2">
          <ResilientImage
            src={STORE_LOGO_URL}
            alt="كصك ستور"
            className="w-7 h-7 rounded object-contain"
            fallbackIcon="storefront"
          />
          <span className="font-headline text-label-lg text-light-on-surface">
            كصك ستور
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 font-label text-label-sm text-light-on-surface"
        >
          <span className="material-symbols-outlined text-[16px]">apps</span>
          <span>الشاشات والأدوار</span>
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden max-w-[430px] mx-auto bg-light-surface-container-lowest border-b border-light-outline-variant/60 p-4 flex flex-col gap-3">
          {SCREEN_GROUPS.map((group) => (
            <div key={group.roleLabel} className="flex flex-col gap-1.5">
              <span className="font-body text-label-sm text-light-on-surface-variant">
                {group.roleLabel}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => {
                  const active = state.activeScreen === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTo(item.id, item.role)}
                      className={`px-3 py-1.5 rounded-full text-label-sm font-label border transition-colors ${
                        active
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant/50'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={handleResetDemo}
            className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant/60 font-label text-label-sm text-light-on-surface-variant hover:text-light-primary"
          >
            <span className="material-symbols-outlined text-[16px]">restart_alt</span>
            <span>إعادة ضبط البيانات التجريبية</span>
          </button>
        </div>
      )}

      {/* Desktop 2-Column Workspace + Mobile Native Shell */}
      <div className="max-w-7xl mx-auto lg:px-8 lg:py-8 grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-8 items-start">
        {/* Desktop Navigation & Live Order Workflow Rail */}
        <aside className="hidden lg:flex flex-col gap-5 bg-light-surface-container-lowest rounded-xl p-6 border border-light-outline-variant/60 shadow-sm sticky top-8">
          <div className="flex items-center justify-between gap-3 border-b border-light-outline-variant/40 pb-4">
            <div className="flex items-center gap-3 min-w-0">
              <ResilientImage
                src={STORE_LOGO_URL}
                alt="شعار كصك ستور"
                className="w-12 h-12 rounded-lg object-contain bg-light-surface-container-low border border-light-outline-variant/40 p-1 shrink-0"
                fallbackIcon="storefront"
              />
              <div className="min-w-0">
                <h2 className="font-headline text-headline-md text-light-on-surface truncate">
                  كصك ستور
                </h2>
                <p className="font-body text-label-sm text-light-on-surface-variant truncate">
                  منظومة الطلب والتوصيل الكاملة
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleResetDemo}
              title="إعادة ضبط البيانات التجريبية"
              className="w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:text-light-primary border border-light-outline-variant/50 flex items-center justify-center shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">restart_alt</span>
            </button>
          </div>

          {/* Screen Switcher Grouped by Role */}
          <nav aria-label="شاشات التطبيق" className="flex flex-col gap-4">
            {SCREEN_GROUPS.map((group) => (
              <div key={group.roleLabel} className="flex flex-col gap-1.5">
                <span className="font-body text-label-sm text-light-on-surface-variant px-1">
                  {group.roleLabel}
                </span>
                <div className="flex flex-col gap-1">
                  {group.items.map((item) => {
                    const active = state.activeScreen === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigateTo(item.id, item.role)}
                        className={`w-full px-3.5 py-2.5 rounded-lg flex items-center justify-between gap-2 text-right transition-colors duration-state-change ${
                          active
                            ? 'bg-light-primary text-light-on-primary shadow-sm'
                            : 'bg-light-surface-container-low/70 text-light-on-surface hover:bg-light-surface-container'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="material-symbols-outlined text-[18px] shrink-0">
                            {item.icon}
                          </span>
                          <span className="font-label text-label-lg truncate">
                            {item.label}
                          </span>
                        </div>
                        <span className="material-symbols-outlined text-[16px] shrink-0">
                          chevron_left
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Live Synchronized Order Pipeline */}
          <div className="border-t border-light-outline-variant/40 pt-4 flex flex-col gap-2.5">
            <span className="font-body text-label-sm text-light-on-surface-variant">
              متابعة الطلبات الحية بين الأدوار
            </span>
            {state.orders.slice(0, 3).map((order) => (
              <button
                key={order.id}
                type="button"
                onClick={() => handleOpenOrderStage(order)}
                className="w-full text-right p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant/40 hover:border-light-primary flex items-center justify-between gap-2 transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-title text-label-lg text-light-on-surface">
                    طلب #{order.id}
                  </p>
                  <p className="font-body text-label-sm text-light-on-surface-variant truncate">
                    {ORDER_STATUS_LABELS[order.status]}
                  </p>
                </div>
                <span className="font-mono text-label-sm text-light-primary tabular-nums shrink-0">
                  {order.total.toFixed(0)} د.ل
                </span>
              </button>
            ))}
          </div>
        </aside>

        {/* Faithful 390px Mobile Viewport Container */}
        <div className="flex justify-center w-full">
          <div className="w-full max-w-[390px] min-h-[calc(100vh-52px)] lg:min-h-0 lg:h-[844px] bg-light-surface lg:rounded-[28px] lg:border lg:border-light-outline-variant/70 lg:shadow-xl relative lg:[transform:translateZ(0)] lg:overflow-hidden">
            <div className="w-full h-full lg:overflow-y-auto overflow-x-hidden">
              {renderScreen()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
