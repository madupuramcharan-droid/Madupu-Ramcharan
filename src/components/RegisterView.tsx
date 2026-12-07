import React, {useMemo, useState} from 'react';
import {Minus, Plus, Search, ShoppingBag, SlidersHorizontal, Trash2, X} from 'lucide-react';
import {TAX_RATE} from '../data/initialCatalog';
import {
  CartItem,
  ItemModifiers,
  MenuCategory,
  MenuItem,
  PaymentMethod,
  ServiceType,
} from '../types/cafe';
import {
  buildDefaultModifiers,
  formatCurrency,
  formatModifierSummary,
} from '../utils/formatters';
import {CustomizationModal} from './CustomizationModal';
import {MenuVisual} from './ItemIllustration';
import {PWAInstallButton} from './PWAInstallButton';

interface RegisterViewProps {
  menu: MenuItem[];
  cart: CartItem[];
  nextTicketNumber: number;
  serviceType: ServiceType;
  customerName: string;
  tableNumber: string;
  tipPercent: number;
  paymentMethod: PaymentMethod;
  cashTenderedInput: string;
  onChangeServiceType: (type: ServiceType) => void;
  onChangeCustomerName: (name: string) => void;
  onChangeTableNumber: (table: string) => void;
  onChangeTipPercent: (percent: number) => void;
  onChangePaymentMethod: (method: PaymentMethod) => void;
  onChangeCashTendered: (value: string) => void;
  onAddToCart: (item: MenuItem, modifiers: ItemModifiers, quantity: number) => void;
  onUpdateCartQuantity: (lineId: string, delta: number) => void;
  onRemoveCartLine: (lineId: string) => void;
  onClearCart: () => void;
  onPlaceOrder: () => void;
}

export const RegisterView: React.FC<RegisterViewProps> = ({
  menu,
  cart,
  nextTicketNumber,
  serviceType,
  customerName,
  tableNumber,
  tipPercent,
  paymentMethod,
  cashTenderedInput,
  onChangeServiceType,
  onChangeCustomerName,
  onChangeTableNumber,
  onChangeTipPercent,
  onChangePaymentMethod,
  onChangeCashTendered,
  onAddToCart,
  onUpdateCartQuantity,
  onRemoveCartLine,
  onClearCart,
  onPlaceOrder,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>(MenuCategory.ALL);
  const [searchQuery, setSearchQuery] = useState('');
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [mobileTicketOpen, setMobileTicketOpen] = useState(false);

  const categories = Object.values(MenuCategory);

  const cartQtyByItemId = useMemo(() => {
    const map: Record<string, number> = {};
    for (const line of cart) {
      map[line.menuItemId] = (map[line.menuItemId] ?? 0) + line.quantity;
    }
    return map;
  }, [cart]);

  const filteredMenu = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return menu.filter((item) => {
      const matchesCat =
        selectedCategory === MenuCategory.ALL || item.category === selectedCategory;
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchesCat && matchesSearch;
    });
  }, [menu, selectedCategory, searchQuery]);

  const subtotal = useMemo(
    () => cart.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
    [cart]
  );
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const tip = Math.round(subtotal * (tipPercent / 100) * 100) / 100;
  const total = Math.round((subtotal + tax + tip) * 100) / 100;
  const totalCount = cart.reduce((sum, line) => sum + line.quantity, 0);

  const parsedCash = parseFloat(cashTenderedInput);
  const cashValid =
    paymentMethod === PaymentMethod.CARD ||
    (!Number.isNaN(parsedCash) && parsedCash >= total);
  const changeDue =
    paymentMethod === PaymentMethod.CASH && !Number.isNaN(parsedCash)
      ? Math.max(0, parsedCash - total)
      : 0;

  const canSubmit = cart.length > 0 && cashValid;

  const handleQuickAdd = (item: MenuItem) => {
    const inCart = cartQtyByItemId[item.id] ?? 0;
    if (!item.available || item.stock - inCart <= 0) return;
    onAddToCart(item, buildDefaultModifiers(item), 1);
  };

  const renderTicketContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-4 border-b border-[#ECEAE4] flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#181715]">
            Ticket <span className="font-mono tabular-nums">#{nextTicketNumber}</span>
          </h2>
          <p className="text-xs text-[#6B6862]">
            {totalCount === 0
              ? 'No items selected'
              : `${totalCount} ${totalCount === 1 ? 'item' : 'items'} on ticket`}
          </p>
        </div>
        {cart.length > 0 && (
          <button
            type="button"
            onClick={onClearCart}
            className="text-xs font-medium text-[#6B6862] hover:text-[#B91C1C] px-2.5 py-1.5 rounded-md hover:bg-[#FEF2F2] transition-colors whitespace-nowrap"
          >
            Clear Ticket
          </button>
        )}
      </div>

      <div className="px-5 py-3.5 border-b border-[#ECEAE4] space-y-3 bg-[#FAF9F7]">
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#ECEAE4] rounded-lg">
          {Object.values(ServiceType).map((type) => {
            const active = serviceType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => onChangeServiceType(type)}
                className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#181715] shadow-xs'
                    : 'text-[#6B6862] hover:text-[#181715]'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>

        <div className="flex gap-2">
          <div className="flex-1">
            <label htmlFor="guest-name-input" className="sr-only">
              Guest Name
            </label>
            <input
              id="guest-name-input"
              type="text"
              value={customerName}
              onChange={(e) => onChangeCustomerName(e.target.value)}
              placeholder="Guest name (optional)"
              maxLength={40}
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5E4E0] rounded-lg text-[#181715] placeholder:text-[#9C978E] focus:outline-none focus:border-[#1B4332]"
            />
          </div>
          {serviceType === ServiceType.DINE_IN && (
            <div className="w-24 shrink-0">
              <label htmlFor="table-num-input" className="sr-only">
                Table Number
              </label>
              <input
                id="table-num-input"
                type="text"
                value={tableNumber}
                onChange={(e) => onChangeTableNumber(e.target.value)}
                placeholder="Table #"
                maxLength={10}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5E4E0] rounded-lg text-[#181715] placeholder:text-[#9C978E] focus:outline-none focus:border-[#1B4332]"
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 min-h-[180px] max-h-[340px]">
        {cart.length === 0 ? (
          <div className="h-full min-h-[150px] flex flex-col items-center justify-center text-center px-4">
            <ShoppingBag className="w-7 h-7 text-[#9C978E] mb-2" />
            <p className="text-sm font-medium text-[#181715]">Ticket is empty</p>
            <p className="text-xs text-[#6B6862] mt-1">
              Select drinks or pastries from the menu to start ringing up an order.
            </p>
          </div>
        ) : (
          cart.map((line) => {
            const summary = formatModifierSummary(line.modifiers);
            const menuItem = menu.find((m) => m.id === line.menuItemId);
            const totalInCartForItem = cartQtyByItemId[line.menuItemId] ?? 0;
            const canIncrement = menuItem ? totalInCartForItem < menuItem.stock : true;

            return (
              <div
                key={line.lineId}
                className="pb-3 border-b border-[#ECEAE4] last:border-b-0 last:pb-0"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#181715] leading-snug">
                      {line.name}
                    </p>
                    {summary && (
                      <p className="text-xs text-[#6B6862] mt-0.5">{summary}</p>
                    )}
                    {line.modifiers.note && (
                      <p className="text-xs text-[#57534E] italic mt-0.5">
                        Note: {line.modifiers.note}
                      </p>
                    )}
                  </div>
                  <span className="font-mono text-sm font-medium text-[#181715] tabular-nums shrink-0">
                    {formatCurrency(line.unitPrice * line.quantity)}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between">
                  <div className="inline-flex items-center border border-[#E5E4E0] rounded-md bg-[#FAF9F7]">
                    <button
                      type="button"
                      onClick={() => onUpdateCartQuantity(line.lineId, -1)}
                      aria-label={`Decrease ${line.name}`}
                      className="p-1.5 text-[#181715] hover:bg-[#ECEAE4] rounded-l-md transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center font-mono text-xs font-medium tabular-nums">
                      {line.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={!canIncrement}
                      onClick={() => onUpdateCartQuantity(line.lineId, 1)}
                      aria-label={`Increase ${line.name}`}
                      className="p-1.5 text-[#181715] hover:bg-[#ECEAE4] disabled:opacity-40 disabled:cursor-not-allowed rounded-r-md transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveCartLine(line.lineId)}
                    aria-label={`Remove ${line.name}`}
                    className="p-1.5 text-[#9C978E] hover:text-[#B91C1C] transition-colors rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="px-5 py-4 border-t border-[#ECEAE4] bg-[#FAF9F7] space-y-4">
        <div>
          <span className="block text-xs font-medium text-[#6B6862] mb-1.5">
            Barista Tip
          </span>
          <div className="grid grid-cols-4 gap-1 p-1 bg-[#ECEAE4] rounded-lg">
            {[0, 10, 15, 20].map((pct) => {
              const active = tipPercent === pct;
              return (
                <button
                  key={pct}
                  type="button"
                  onClick={() => onChangeTipPercent(pct)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors font-mono tabular-nums whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#181715] shadow-xs'
                      : 'text-[#6B6862] hover:text-[#181715]'
                  }`}
                >
                  {pct === 0 ? 'None' : `${pct}%`}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-[#6B6862] mb-1.5">
            Payment Method
          </span>
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#ECEAE4] rounded-lg">
            {Object.values(PaymentMethod).map((method) => {
              const active = paymentMethod === method;
              return (
                <button
                  key={method}
                  type="button"
                  onClick={() => onChangePaymentMethod(method)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#181715] shadow-xs'
                      : 'text-[#6B6862] hover:text-[#181715]'
                  }`}
                >
                  {method}
                </button>
              );
            })}
          </div>

          {paymentMethod === PaymentMethod.CASH && cart.length > 0 && (
            <div className="mt-2.5 space-y-2">
              <div className="flex items-center gap-1.5">
                {[
                  {label: 'Exact', val: total.toFixed(2)},
                  {label: '₹200', val: '200'},
                  {label: '₹500', val: '500'},
                  {label: '₹1,000', val: '1000'},
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => onChangeCashTendered(preset.val)}
                    className="flex-1 py-1 text-xs font-mono font-medium bg-white border border-[#E5E4E0] hover:bg-[#F2F1ED] rounded text-[#181715] tabular-nums transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between gap-2">
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={cashTenderedInput}
                  onChange={(e) => onChangeCashTendered(e.target.value)}
                  placeholder={`Tendered (${formatCurrency(total)})`}
                  aria-label="Cash tendered amount"
                  className="w-full px-3 py-1.5 text-sm font-mono tabular-nums bg-white border border-[#E5E4E0] rounded-lg text-[#181715] focus:outline-none focus:border-[#1B4332]"
                />
                {!Number.isNaN(parsedCash) && parsedCash >= total && (
                  <span className="text-xs font-mono font-medium text-[#1B4332] whitespace-nowrap tabular-nums">
                    Change {formatCurrency(changeDue)}
                  </span>
                )}
              </div>
              {!cashValid && (
                <p className="text-xs text-[#B91C1C]">
                  Enter cash amount of at least {formatCurrency(total)}.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="space-y-1.5 pt-2 border-t border-[#ECEAE4] text-sm">
          <div className="flex justify-between text-[#6B6862]">
            <span>Subtotal</span>
            <span className="font-mono tabular-nums">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-[#6B6862]">
            <span>GST (5%)</span>
            <span className="font-mono tabular-nums">{formatCurrency(tax)}</span>
          </div>
          {tip > 0 && (
            <div className="flex justify-between text-[#6B6862]">
              <span>Tip ({tipPercent}%)</span>
              <span className="font-mono tabular-nums">{formatCurrency(tip)}</span>
            </div>
          )}
          <div className="flex justify-between pt-2 border-t border-[#E5E4E0] text-base font-semibold text-[#181715]">
            <span>Total</span>
            <span className="font-mono tabular-nums">{formatCurrency(total)}</span>
          </div>
        </div>

        <button
          type="button"
          disabled={!canSubmit}
          onClick={() => {
            onPlaceOrder();
            setMobileTicketOpen(false);
          }}
          className="w-full py-3 px-4 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] disabled:bg-[#CFCBC2] disabled:text-[#6B6862] disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap tabular-nums"
        >
          {cart.length === 0
            ? 'Add Items to Place Order'
            : `Place Order · ${formatCurrency(total)}`}
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-24 lg:pb-10">
      <div className="flex flex-col lg:flex-row items-start gap-8">
        <section className="flex-1 min-w-0 w-full" aria-label="Cafe Menu Catalog">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181715] tracking-tight">
                Counter Register
              </h1>
              <p className="text-sm text-[#6B6862] mt-1">
                Select an item for quick add or open customization for milk, size, and barista notes.
              </p>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
              <div className="relative flex-1 sm:w-60">
                <Search className="w-4 h-4 text-[#9C978E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search drinks or pastries"
                  aria-label="Search menu"
                  className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-[#E5E4E0] rounded-lg text-[#181715] placeholder:text-[#9C978E] focus:outline-none focus:border-[#1B4332]"
                />
              </div>
              <PWAInstallButton />
            </div>
          </div>

          <div
            className="flex items-center gap-1.5 p-1 bg-[#ECEAE4] rounded-lg overflow-x-auto mb-6"
            role="tablist"
            aria-label="Menu categories"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#181715] shadow-xs'
                      : 'text-[#6B6862] hover:text-[#181715]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {filteredMenu.length === 0 ? (
            <div className="bg-white border border-[#E5E4E0] rounded-xl py-16 px-6 text-center">
              <p className="text-base font-medium text-[#181715]">
                No menu items match your filter
              </p>
              <p className="text-sm text-[#6B6862] mt-1">
                Try clearing your search or switching back to all categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory(MenuCategory.ALL);
                  setSearchQuery('');
                }}
                className="mt-4 px-4 py-2 text-sm font-medium text-[#1B4332] bg-[#E8F0EC] hover:bg-[#DCE7E1] rounded-lg transition-colors"
              >
                Show All Items
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredMenu.map((item) => {
                const inCart = cartQtyByItemId[item.id] ?? 0;
                const remaining = Math.max(0, item.stock - inCart);
                const isSoldOut = !item.available || remaining === 0;

                return (
                  <article
                    key={item.id}
                    className={`group bg-white border border-[#E5E4E0] rounded-xl overflow-hidden flex flex-col transition-all duration-150 ${
                      isSoldOut
                        ? 'opacity-65'
                        : 'hover:-translate-y-0.5 hover:shadow-md'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={isSoldOut}
                      onClick={() => setCustomizingItem(item)}
                      className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B4332] disabled:cursor-not-allowed"
                    >
                      <MenuVisual
                        imageUrl={item.imageUrl}
                        illustration={item.illustration}
                        name={item.name}
                        category={item.category}
                      />
                    </button>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#6B6862] flex items-center gap-1.5">
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              isSoldOut
                                ? 'font-medium text-[#B91C1C]'
                                : remaining <= 5
                                  ? 'font-medium text-[#B45309]'
                                  : ''
                            }
                          >
                            {!item.available || item.stock === 0
                              ? 'Out of Stock'
                              : remaining === 0
                                ? 'Max in Ticket'
                                : `${remaining} available`}
                          </span>
                        </p>

                        <h3 className="text-base font-semibold text-[#181715] mt-1 leading-snug">
                          {item.name}
                        </h3>
                        <p className="text-sm text-[#6B6862] mt-1 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#F2F1ED]">
                        <span className="font-mono text-[15px] font-semibold text-[#181715] tabular-nums">
                          {formatCurrency(item.price)}
                        </span>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isSoldOut}
                            onClick={() => setCustomizingItem(item)}
                            aria-label={`Customize ${item.name}`}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#181715] bg-[#F7F6F3] border border-[#E5E4E0] hover:bg-[#ECEAE4] disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            Options
                          </button>

                          <button
                            type="button"
                            disabled={isSoldOut}
                            onClick={() => handleQuickAdd(item)}
                            aria-label={`Quick add ${item.name}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#1B4332] hover:bg-[#143326] disabled:bg-[#CFCBC2] disabled:text-[#6B6862] disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <aside
          className="hidden lg:block w-[390px] xl:w-[410px] shrink-0 sticky top-6 bg-white border border-[#E5E4E0] rounded-xl overflow-hidden"
          aria-label="Current Order Ticket"
        >
          {renderTicketContent()}
        </aside>
      </div>

      {/* Mobile compact bottom checkout bar (<= 15% viewport height) */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-white border-t border-[#E5E4E0] px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#6B6862]">
            Ticket #{nextTicketNumber} · {totalCount}{' '}
            {totalCount === 1 ? 'item' : 'items'}
          </p>
          <p className="font-mono text-base font-semibold text-[#181715] tabular-nums">
            {formatCurrency(total)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileTicketOpen(true)}
          className="px-4 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors whitespace-nowrap"
        >
          Review Ticket
        </button>
      </div>

      {mobileTicketOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/40 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Order Ticket Drawer"
        >
          <div className="w-full max-w-md bg-white h-full flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-[#ECEAE4] flex items-center justify-between">
              <span className="text-sm font-semibold text-[#181715]">
                Order Ticket
              </span>
              <button
                type="button"
                onClick={() => setMobileTicketOpen(false)}
                aria-label="Close ticket drawer"
                className="p-2 text-[#6B6862] hover:text-[#181715] rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{renderTicketContent()}</div>
          </div>
        </div>
      )}

      {customizingItem && (
        <CustomizationModal
          item={customizingItem}
          onClose={() => setCustomizingItem(null)}
          onConfirm={(item, modifiers, qty) => {
            onAddToCart(item, modifiers, qty);
            setCustomizingItem(null);
          }}
        />
      )}
    </div>
  );
};
