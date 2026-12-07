import {useEffect, useMemo, useState} from 'react';
import {BaristaQueueView} from './components/BaristaQueueView';
import {DailyLedgerView} from './components/DailyLedgerView';
import {MenuStockView} from './components/MenuStockView';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PWAInstallButton} from './components/PWAInstallButton';
import {ReceiptModal} from './components/ReceiptModal';
import {RegisterView} from './components/RegisterView';
import {TopBar} from './components/TopBar';
import {INITIAL_MENU, INITIAL_ORDERS, TAX_RATE} from './data/initialCatalog';
import {
  AppView,
  CafeOrder,
  CartItem,
  ItemModifiers,
  MenuItem,
  OrderStatus,
  PaymentMethod,
  ServiceType,
} from './types/cafe';
import {calculateUnitPrice} from './utils/formatters';

const STORAGE_KEYS = {
  menu: 'sorel_cafe_menu_inr_v1',
  orders: 'sorel_cafe_orders_inr_v1',
};

function loadStoredMenu(): MenuItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.menu);
    if (!raw) return INITIAL_MENU;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_MENU;
  } catch {
    return INITIAL_MENU;
  }
}

function loadStoredOrders(): CafeOrder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.orders);
    if (!raw) return INITIAL_ORDERS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_ORDERS;
  } catch {
    return INITIAL_ORDERS;
  }
}

function modifiersSignature(modifiers: ItemModifiers): string {
  return JSON.stringify({
    size: modifiers.size ?? null,
    temperature: modifiers.temperature ?? null,
    milk: modifiers.milk ?? null,
    extraShot: Boolean(modifiers.extraShot),
    vanillaSyrup: Boolean(modifiers.vanillaSyrup),
    decaf: Boolean(modifiers.decaf),
    halfSweet: Boolean(modifiers.halfSweet),
    warmed: Boolean(modifiers.warmed),
    note: (modifiers.note ?? '').trim(),
  });
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('register');
  const [menu, setMenu] = useState<MenuItem[]>(loadStoredMenu);
  const [orders, setOrders] = useState<CafeOrder[]>(loadStoredOrders);

  // Active ticket state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [serviceType, setServiceType] = useState<ServiceType>(ServiceType.TAKEOUT);
  const [customerName, setCustomerName] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [tipPercent, setTipPercent] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.UPI);
  const [cashTenderedInput, setCashTenderedInput] = useState('');

  // Receipt modal state
  const [receiptOrder, setReceiptOrder] = useState<CafeOrder | null>(null);
  const [justPlacedOrder, setJustPlacedOrder] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.menu, JSON.stringify(menu));
    } catch {
      // Ignore storage quota errors
    }
  }, [menu]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const nextTicketNumber = useMemo(() => {
    const maxNum = orders.reduce(
      (max, o) => Math.max(max, o.ticketNumber),
      100
    );
    return maxNum + 1;
  }, [orders]);

  const activeQueueCount = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status === OrderStatus.QUEUED ||
          o.status === OrderStatus.PREPARING ||
          o.status === OrderStatus.READY
      ).length,
    [orders]
  );

  const handleAddToCart = (
    item: MenuItem,
    modifiers: ItemModifiers,
    quantity: number
  ) => {
    const unitPrice = calculateUnitPrice(item, modifiers);
    const sig = modifiersSignature(modifiers);

    setCart((prev) => {
      const currentItemTotal = prev
        .filter((l) => l.menuItemId === item.id)
        .reduce((sum, l) => sum + l.quantity, 0);
      const allowedAdd = Math.min(quantity, Math.max(0, item.stock - currentItemTotal));
      if (allowedAdd <= 0) return prev;

      const existingIdx = prev.findIndex(
        (l) =>
          l.menuItemId === item.id &&
          modifiersSignature(l.modifiers) === sig
      );

      if (existingIdx !== -1) {
        return prev.map((line, idx) =>
          idx === existingIdx
            ? {...line, quantity: line.quantity + allowedAdd}
            : line
        );
      }

      const newLine: CartItem = {
        lineId: `line-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        menuItemId: item.id,
        name: item.name,
        category: item.category,
        unitPrice,
        quantity: allowedAdd,
        modifiers: {
          ...modifiers,
          note: modifiers.note?.trim() || undefined,
        },
      };
      return [...prev, newLine];
    });
  };

  const handleUpdateCartQuantity = (lineId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((line) => {
          if (line.lineId !== lineId) return line;
          if (delta > 0) {
            const menuItem = menu.find((m) => m.id === line.menuItemId);
            const totalInCart = prev
              .filter((l) => l.menuItemId === line.menuItemId)
              .reduce((sum, l) => sum + l.quantity, 0);
            if (menuItem && totalInCart >= menuItem.stock) {
              return line;
            }
          }
          return {...line, quantity: line.quantity + delta};
        })
        .filter((line) => line.quantity > 0)
    );
  };

  const handleRemoveCartLine = (lineId: string) => {
    setCart((prev) => prev.filter((l) => l.lineId !== lineId));
  };

  const handleClearCart = () => {
    setCart([]);
    setCustomerName('');
    setTableNumber('');
    setCashTenderedInput('');
  };

  const handlePlaceOrder = () => {
    if (cart.length === 0) return;

    const subtotal =
      Math.round(
        cart.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0) * 100
      ) / 100;
    const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
    const tip = Math.round(subtotal * (tipPercent / 100) * 100) / 100;
    const total = Math.round((subtotal + tax + tip) * 100) / 100;

    const cashTendered =
      paymentMethod === PaymentMethod.CASH
        ? parseFloat(cashTenderedInput) || total
        : undefined;

    const newOrder: CafeOrder = {
      id: `ord-${Date.now()}`,
      ticketNumber: nextTicketNumber,
      createdAt: new Date().toISOString(),
      status: OrderStatus.QUEUED,
      serviceType,
      customerName: customerName.trim() || 'Walk-in Guest',
      tableNumber:
        serviceType === ServiceType.DINE_IN && tableNumber.trim()
          ? tableNumber.trim()
          : undefined,
      items: cart,
      subtotal,
      tax,
      tip,
      total,
      paymentMethod,
      cashTendered,
    };

    // Decrement stock for ordered items
    const qtyUsed: Record<string, number> = {};
    for (const line of cart) {
      qtyUsed[line.menuItemId] = (qtyUsed[line.menuItemId] ?? 0) + line.quantity;
    }

    setMenu((prev) =>
      prev.map((item) => {
        const used = qtyUsed[item.id];
        if (!used) return item;
        const nextStock = Math.max(0, item.stock - used);
        return {
          ...item,
          stock: nextStock,
          available: nextStock > 0 ? item.available : false,
        };
      })
    );

    setOrders((prev) => [newOrder, ...prev]);
    handleClearCart();
    setJustPlacedOrder(true);
    setReceiptOrder(newOrder);
  };

  const handleUpdateOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? {...o, status: nextStatus} : o))
    );
  };

  const handleRefundOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? {...o, status: OrderStatus.REFUNDED} : o
      )
    );
  };

  const handleAddMenuItem = (newItem: MenuItem) => {
    setMenu((prev) => [newItem, ...prev]);
  };

  const handleUpdateMenuItem = (updated: MenuItem) => {
    setMenu((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const handleDeleteMenuItem = (itemId: string) => {
    setMenu((prev) => prev.filter((item) => item.id !== itemId));
    setCart((prev) => prev.filter((line) => line.menuItemId !== itemId));
  };

  const handleResetShift = () => {
    setMenu(INITIAL_MENU);
    setOrders(INITIAL_ORDERS);
    handleClearCart();
  };

  const handleNewOrderAction = () => {
    setActiveView('register');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F3] text-[#181715]">
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        activeQueueCount={activeQueueCount}
        onNewOrder={handleNewOrderAction}
      />

      <main className="flex-1">
        {activeView === 'register' && (
          <RegisterView
            menu={menu}
            cart={cart}
            nextTicketNumber={nextTicketNumber}
            serviceType={serviceType}
            customerName={customerName}
            tableNumber={tableNumber}
            tipPercent={tipPercent}
            paymentMethod={paymentMethod}
            cashTenderedInput={cashTenderedInput}
            onChangeServiceType={setServiceType}
            onChangeCustomerName={setCustomerName}
            onChangeTableNumber={setTableNumber}
            onChangeTipPercent={setTipPercent}
            onChangePaymentMethod={setPaymentMethod}
            onChangeCashTendered={setCashTenderedInput}
            onAddToCart={handleAddToCart}
            onUpdateCartQuantity={handleUpdateCartQuantity}
            onRemoveCartLine={handleRemoveCartLine}
            onClearCart={handleClearCart}
            onPlaceOrder={handlePlaceOrder}
          />
        )}

        {activeView === 'queue' && (
          <BaristaQueueView
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onInspectReceipt={(order) => {
              setJustPlacedOrder(false);
              setReceiptOrder(order);
            }}
            onGoToRegister={() => setActiveView('register')}
          />
        )}

        {activeView === 'menu' && (
          <MenuStockView
            menu={menu}
            onAddItem={handleAddMenuItem}
            onUpdateItem={handleUpdateMenuItem}
            onDeleteItem={handleDeleteMenuItem}
          />
        )}

        {activeView === 'ledger' && (
          <DailyLedgerView
            orders={orders}
            onInspectReceipt={(order) => {
              setJustPlacedOrder(false);
              setReceiptOrder(order);
            }}
            onRefundOrder={handleRefundOrder}
            onResetShift={handleResetShift}
          />
        )}
      </main>

      <footer className="hidden lg:block border-t border-[#E5E4E0] bg-white/60">
        <div className="max-w-[1440px] mx-auto px-8 py-4 flex items-center justify-between text-xs text-[#6B6862]">
          <span>Sorel Coffee House · Counter Operations</span>
          <div className="flex items-center gap-4">
            <span>Works offline · Changes saved locally</span>
            <PWAInstallButton />
          </div>
        </div>
      </footer>

      <OfflineIndicator />

      {receiptOrder && (
        <ReceiptModal
          order={receiptOrder}
          onClose={() => {
            setReceiptOrder(null);
            setJustPlacedOrder(false);
          }}
          onGoToQueue={
            justPlacedOrder
              ? () => {
                  setReceiptOrder(null);
                  setJustPlacedOrder(false);
                  setActiveView('queue');
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
