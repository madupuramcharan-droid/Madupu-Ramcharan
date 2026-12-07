import React, {useMemo, useState} from 'react';
import {RotateCcw, Search} from 'lucide-react';
import {
  CafeOrder,
  MenuCategory,
  OrderStatus,
  PaymentMethod,
} from '../types/cafe';
import {formatCurrency, formatTimeOfDay} from '../utils/formatters';

interface DailyLedgerViewProps {
  orders: CafeOrder[];
  onInspectReceipt: (order: CafeOrder) => void;
  onRefundOrder: (orderId: string) => void;
  onResetShift: () => void;
}

export const DailyLedgerView: React.FC<DailyLedgerViewProps> = ({
  orders,
  onInspectReceipt,
  onRefundOrder,
  onResetShift,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PAID' | 'REFUNDED'>('ALL');

  const validOrders = useMemo(
    () => orders.filter((o) => o.status !== OrderStatus.REFUNDED),
    [orders]
  );

  const metrics = useMemo(() => {
    const grossRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
    const totalTips = validOrders.reduce((sum, o) => sum + o.tip, 0);
    const count = validOrders.length;
    const avgTicket = count > 0 ? grossRevenue / count : 0;

    const itemCounts: Record<string, number> = {};
    const categoryRevenue: Record<string, number> = {
      [MenuCategory.ESPRESSO]: 0,
      [MenuCategory.FILTER_COLD]: 0,
      [MenuCategory.TEA_MATCHA]: 0,
      [MenuCategory.BAKERY]: 0,
    };

    let upiTotal = 0;
    let cardTotal = 0;
    let cashTotal = 0;

    for (const order of validOrders) {
      if (order.paymentMethod === PaymentMethod.UPI) {
        upiTotal += order.total;
      } else if (order.paymentMethod === PaymentMethod.CARD) {
        cardTotal += order.total;
      } else {
        cashTotal += order.total;
      }
      for (const line of order.items) {
        itemCounts[line.name] = (itemCounts[line.name] ?? 0) + line.quantity;
        categoryRevenue[line.category] =
          (categoryRevenue[line.category] ?? 0) + line.unitPrice * line.quantity;
      }
    }

    let topSellerName = '—';
    let topSellerQty = 0;
    for (const [name, qty] of Object.entries(itemCounts)) {
      if (qty > topSellerQty) {
        topSellerName = name;
        topSellerQty = qty;
      }
    }

    const maxCategoryRev = Math.max(
      1,
      ...Object.values(categoryRevenue)
    );

    return {
      grossRevenue,
      totalTips,
      count,
      avgTicket,
      topSellerName,
      topSellerQty,
      categoryRevenue,
      maxCategoryRev,
      upiTotal,
      cardTotal,
      cashTotal,
    };
  }, [validOrders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...orders]
      .sort((a, b) => b.ticketNumber - a.ticketNumber)
      .filter((order) => {
        const statusOk =
          statusFilter === 'ALL' ||
          (statusFilter === 'REFUNDED' && order.status === OrderStatus.REFUNDED) ||
          (statusFilter === 'PAID' && order.status !== OrderStatus.REFUNDED);

        const qOk =
          !q ||
          String(order.ticketNumber).includes(q) ||
          order.customerName.toLowerCase().includes(q) ||
          order.items.some((i) => i.name.toLowerCase().includes(q));

        return statusOk && qOk;
      });
  }, [orders, searchQuery, statusFilter]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181715] tracking-tight">
            Daily Ledger
          </h1>
          <p className="text-sm text-[#6B6862] mt-1">
            Live shift revenue, category mix, and itemized ticket audit trail.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetShift}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#181715] bg-white border border-[#E5E4E0] hover:bg-[#F2F1ED] rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <RotateCcw className="w-4 h-4" />
          Reset Shift Data
        </button>
      </div>

      {/* Unified 4-cell KPI strip */}
      <section
        className="bg-white border border-[#E5E4E0] rounded-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#ECEAE4]"
        aria-label="Shift Key Metrics"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-[#6B6862]">Gross Sales (incl. tip)</p>
          <p className="font-mono text-2xl font-semibold text-[#181715] tabular-nums mt-1.5">
            {formatCurrency(metrics.grossRevenue)}
          </p>
          <p className="text-xs text-[#6B6862] mt-1 font-mono tabular-nums">
            Tips collected: {formatCurrency(metrics.totalTips)}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-[#6B6862]">Active &amp; Paid Orders</p>
          <p className="font-mono text-2xl font-semibold text-[#181715] tabular-nums mt-1.5">
            {metrics.count}
          </p>
          <p className="text-xs text-[#6B6862] mt-1">
            Excludes refunded tickets
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-[#6B6862]">Average Ticket</p>
          <p className="font-mono text-2xl font-semibold text-[#181715] tabular-nums mt-1.5">
            {formatCurrency(metrics.avgTicket)}
          </p>
          <p className="text-xs text-[#6B6862] mt-1">
            Per customer order
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-[#6B6862]">Top Selling Item</p>
          <p className="text-lg font-semibold text-[#181715] mt-1.5 truncate">
            {metrics.topSellerName}
          </p>
          <p className="text-xs text-[#6B6862] mt-1 font-mono tabular-nums">
            {metrics.topSellerQty > 0
              ? `${metrics.topSellerQty} sold this shift`
              : 'No items sold yet'}
          </p>
        </div>
      </section>

      {/* Category Revenue & Payment Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <section className="lg:col-span-2 bg-white border border-[#E5E4E0] rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-[#181715]">
              Pre-Tax Revenue by Category
            </h2>
            <span className="text-xs text-[#6B6862]">Current Shift</span>
          </div>

          <div className="space-y-3.5">
            {Object.entries(metrics.categoryRevenue).map(([cat, amount]) => {
              const widthPct = Math.round((amount / metrics.maxCategoryRev) * 100);
              return (
                <div key={cat} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#181715]">{cat}</span>
                    <span className="font-mono tabular-nums text-[#57534E]">
                      {formatCurrency(amount)}
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-[#F2F1ED] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1B4332] rounded-full transition-all duration-300"
                      style={{width: `${widthPct}%`}}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white border border-[#E5E4E0] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#181715]">
              Tender Breakdown
            </h2>
            <p className="text-xs text-[#6B6862] mt-1">
              UPI, card, and cash drawer reconciliation
            </p>
          </div>

          <div className="space-y-4 my-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#ECEAE4]">
              <div>
                <p className="text-sm font-medium text-[#181715]">UPI / QR</p>
                <p className="text-xs text-[#6B6862]">
                  {metrics.grossRevenue > 0
                    ? `${Math.round((metrics.upiTotal / metrics.grossRevenue) * 100)}% of shift`
                    : '0% of shift'}
                </p>
              </div>
              <span className="font-mono text-base font-semibold text-[#181715] tabular-nums">
                {formatCurrency(metrics.upiTotal)}
              </span>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-[#ECEAE4]">
              <div>
                <p className="text-sm font-medium text-[#181715]">Card Terminal</p>
                <p className="text-xs text-[#6B6862]">
                  {metrics.grossRevenue > 0
                    ? `${Math.round((metrics.cardTotal / metrics.grossRevenue) * 100)}% of shift`
                    : '0% of shift'}
                </p>
              </div>
              <span className="font-mono text-base font-semibold text-[#181715] tabular-nums">
                {formatCurrency(metrics.cardTotal)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[#181715]">Cash Drawer</p>
                <p className="text-xs text-[#6B6862]">
                  {metrics.grossRevenue > 0
                    ? `${Math.round((metrics.cashTotal / metrics.grossRevenue) * 100)}% of shift`
                    : '0% of shift'}
                </p>
              </div>
              <span className="font-mono text-base font-semibold text-[#181715] tabular-nums">
                {formatCurrency(metrics.cashTotal)}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-[#ECEAE4] flex items-center justify-between text-xs text-[#6B6862]">
            <span>Reconciled Total</span>
            <span className="font-mono font-semibold text-[#181715] tabular-nums">
              {formatCurrency(metrics.grossRevenue)}
            </span>
          </div>
        </section>
      </div>

      {/* Order History Table */}
      <section className="bg-white border border-[#E5E4E0] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#ECEAE4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#ECEAE4] rounded-lg self-start">
            {(
              [
                {id: 'ALL', label: 'All Tickets'},
                {id: 'PAID', label: 'Paid'},
                {id: 'REFUNDED', label: 'Refunded'},
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-white text-[#181715] shadow-xs'
                    : 'text-[#6B6862] hover:text-[#181715]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#9C978E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ticket #, guest, item"
              aria-label="Search order ledger"
              className="w-full pl-9 pr-3 py-1.5 text-sm bg-[#FAF9F7] border border-[#E5E4E0] rounded-lg text-[#181715] placeholder:text-[#9C978E] focus:outline-none focus:border-[#1B4332]"
            />
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="py-12 px-6 text-center text-sm text-[#6B6862]">
            No tickets match your current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#ECEAE4] bg-[#FAF9F7] text-xs font-semibold text-[#6B6862]">
                  <th className="py-3 px-5">Ticket</th>
                  <th className="py-3 px-4">Time</th>
                  <th className="py-3 px-4">Guest</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEAE4] text-sm">
                {filteredOrders.map((order) => {
                  const isRefunded = order.status === OrderStatus.REFUNDED;
                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-[#FAF9F7] transition-colors"
                    >
                      <td className="py-3.5 px-5 font-mono font-medium text-[#181715] tabular-nums whitespace-nowrap">
                        #{order.ticketNumber}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#6B6862] tabular-nums whitespace-nowrap">
                        {formatTimeOfDay(order.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 text-[#181715] whitespace-nowrap">
                        {order.customerName}{' '}
                        <span className="text-xs text-[#6B6862]">
                          · {order.serviceType}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[#57534E] max-w-xs truncate">
                        {order.items
                          .map((i) => `${i.quantity}× ${i.name}`)
                          .join(', ')}
                      </td>
                      <td className="py-3.5 px-4 text-[#57534E] whitespace-nowrap">
                        {order.paymentMethod}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            isRefunded
                              ? 'text-[#B91C1C]'
                              : order.status === OrderStatus.COMPLETED
                                ? 'text-[#15803D]'
                                : 'text-[#B45309]'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-mono tabular-nums whitespace-nowrap ${
                          isRefunded
                            ? 'text-[#9C978E] line-through'
                            : 'font-medium text-[#181715]'
                        }`}
                      >
                        {formatCurrency(order.total)}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onInspectReceipt(order)}
                            className="text-xs font-medium text-[#1B4332] hover:underline"
                          >
                            Receipt
                          </button>
                          {!isRefunded && (
                            <button
                              type="button"
                              onClick={() => onRefundOrder(order.id)}
                              className="text-xs font-medium text-[#B91C1C] hover:underline"
                            >
                              Refund
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
