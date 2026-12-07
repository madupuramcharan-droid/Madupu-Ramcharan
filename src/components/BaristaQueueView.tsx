import React, {useMemo, useState} from 'react';
import {Check, Clock, Coffee, Receipt} from 'lucide-react';
import {CafeOrder, OrderStatus} from '../types/cafe';
import {
  formatElapsedMinutes,
  formatModifierSummary,
  formatTimeOfDay,
} from '../utils/formatters';

interface BaristaQueueViewProps {
  orders: CafeOrder[];
  onUpdateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onInspectReceipt: (order: CafeOrder) => void;
  onGoToRegister: () => void;
}

export const BaristaQueueView: React.FC<BaristaQueueViewProps> = ({
  orders,
  onUpdateOrderStatus,
  onInspectReceipt,
  onGoToRegister,
}) => {
  const [showCompleted, setShowCompleted] = useState(false);

  const queuedOrders = useMemo(
    () =>
      orders
        .filter((o) => o.status === OrderStatus.QUEUED)
        .sort((a, b) => a.ticketNumber - b.ticketNumber),
    [orders]
  );

  const preparingOrders = useMemo(
    () =>
      orders
        .filter((o) => o.status === OrderStatus.PREPARING)
        .sort((a, b) => a.ticketNumber - b.ticketNumber),
    [orders]
  );

  const readyOrders = useMemo(
    () =>
      orders
        .filter((o) => o.status === OrderStatus.READY)
        .sort((a, b) => a.ticketNumber - b.ticketNumber),
    [orders]
  );

  const completedOrders = useMemo(
    () =>
      orders
        .filter((o) => o.status === OrderStatus.COMPLETED)
        .sort((a, b) => b.ticketNumber - a.ticketNumber)
        .slice(0, 8),
    [orders]
  );

  const activeTotal =
    queuedOrders.length + preparingOrders.length + readyOrders.length;

  const renderTicketCard = (order: CafeOrder) => {
    const isQueued = order.status === OrderStatus.QUEUED;
    const isPreparing = order.status === OrderStatus.PREPARING;
    const isReady = order.status === OrderStatus.READY;

    const statusTextColor = isReady
      ? 'text-[#15803D]'
      : isPreparing
        ? 'text-[#B45309]'
        : 'text-[#57534E]';

    return (
      <article
        key={order.id}
        className="bg-white border border-[#E5E4E0] rounded-xl p-4 flex flex-col justify-between gap-4"
      >
        <div>
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F2F1ED]">
            <div className="text-xs text-[#6B6862] flex items-center gap-1.5 flex-wrap">
              <span className="font-mono font-semibold text-[#181715] tabular-nums">
                #{order.ticketNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {order.serviceType}
                {order.tableNumber ? ` (${order.tableNumber})` : ''}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatElapsedMinutes(order.createdAt)}</span>
            </div>

            <span className={`text-xs font-semibold whitespace-nowrap ${statusTextColor}`}>
              {order.status}
            </span>
          </div>

          <p className="text-sm font-semibold text-[#181715] mt-3">
            {order.customerName}
          </p>

          <ul className="mt-2.5 space-y-2.5">
            {order.items.map((line) => {
              const summary = formatModifierSummary(line.modifiers);
              return (
                <li key={line.lineId} className="text-sm">
                  <div className="font-medium text-[#181715]">
                    <span className="font-mono tabular-nums mr-1.5">
                      {line.quantity}×
                    </span>
                    {line.name}
                  </div>
                  {summary && (
                    <p className="text-xs text-[#6B6862] pl-5 mt-0.5">{summary}</p>
                  )}
                  {line.modifiers.note && (
                    <p className="text-xs text-[#B45309] font-medium pl-5 mt-0.5">
                      Note: {line.modifiers.note}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="pt-3 border-t border-[#F2F1ED] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onInspectReceipt(order)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B6862] hover:text-[#181715] py-1.5 px-2 rounded hover:bg-[#F7F6F3] transition-colors whitespace-nowrap"
          >
            <Receipt className="w-3.5 h-3.5" />
            Receipt
          </button>

          {isQueued && (
            <button
              type="button"
              onClick={() => onUpdateOrderStatus(order.id, OrderStatus.PREPARING)}
              className="px-3.5 py-2 text-xs font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors whitespace-nowrap"
            >
              Start Prep
            </button>
          )}

          {isPreparing && (
            <button
              type="button"
              onClick={() => onUpdateOrderStatus(order.id, OrderStatus.READY)}
              className="px-3.5 py-2 text-xs font-medium text-white bg-[#B45309] hover:bg-[#92400E] rounded-lg transition-colors whitespace-nowrap"
            >
              Mark Ready
            </button>
          )}

          {isReady && (
            <button
              type="button"
              onClick={() => onUpdateOrderStatus(order.id, OrderStatus.COMPLETED)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#15803D] hover:bg-[#166534] rounded-lg transition-colors whitespace-nowrap"
            >
              <Check className="w-3.5 h-3.5" />
              Complete Pickup
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181715] tracking-tight">
            Barista Queue
          </h1>
          <p className="text-sm text-[#6B6862] mt-1">
            {activeTotal} active {activeTotal === 1 ? 'ticket' : 'tickets'} across espresso, filter, and pickup stations.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#ECEAE4] rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setShowCompleted(false)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              !showCompleted
                ? 'bg-white text-[#181715] shadow-xs'
                : 'text-[#6B6862] hover:text-[#181715]'
            }`}
          >
            Active Board ({activeTotal})
          </button>
          <button
            type="button"
            onClick={() => setShowCompleted(true)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              showCompleted
                ? 'bg-white text-[#181715] shadow-xs'
                : 'text-[#6B6862] hover:text-[#181715]'
            }`}
          >
            Recently Completed ({completedOrders.length})
          </button>
        </div>
      </div>

      {!showCompleted ? (
        activeTotal === 0 ? (
          <div className="bg-white border border-[#E5E4E0] rounded-xl py-16 px-6 text-center">
            <Coffee className="w-8 h-8 text-[#9C978E] mx-auto mb-3" />
            <h2 className="text-base font-semibold text-[#181715]">
              All bar tickets are clear
            </h2>
            <p className="text-sm text-[#6B6862] mt-1 max-w-md mx-auto">
              New orders placed at the counter register will appear here automatically for preparation.
            </p>
            <button
              type="button"
              onClick={onGoToRegister}
              className="mt-5 px-4 py-2 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors"
            >
              Open Register
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <section className="space-y-3" aria-label="Queued Orders">
              <div className="flex items-center justify-between px-1 pb-2 border-b border-[#E5E4E0]">
                <h2 className="text-sm font-semibold text-[#181715]">
                  Queued
                </h2>
                <span className="font-mono text-xs text-[#6B6862] tabular-nums">
                  {queuedOrders.length}
                </span>
              </div>
              {queuedOrders.length === 0 ? (
                <div className="border border-dashed border-[#D8D5CD] rounded-xl py-10 px-4 text-center text-xs text-[#6B6862]">
                  No tickets waiting to start
                </div>
              ) : (
                queuedOrders.map(renderTicketCard)
              )}
            </section>

            <section className="space-y-3" aria-label="Preparing Orders">
              <div className="flex items-center justify-between px-1 pb-2 border-b border-[#E5E4E0]">
                <h2 className="text-sm font-semibold text-[#181715]">
                  Preparing
                </h2>
                <span className="font-mono text-xs text-[#6B6862] tabular-nums">
                  {preparingOrders.length}
                </span>
              </div>
              {preparingOrders.length === 0 ? (
                <div className="border border-dashed border-[#D8D5CD] rounded-xl py-10 px-4 text-center text-xs text-[#6B6862]">
                  No drinks currently on bar
                </div>
              ) : (
                preparingOrders.map(renderTicketCard)
              )}
            </section>

            <section className="space-y-3" aria-label="Ready for Pickup">
              <div className="flex items-center justify-between px-1 pb-2 border-b border-[#E5E4E0]">
                <h2 className="text-sm font-semibold text-[#181715]">
                  Ready for Pickup
                </h2>
                <span className="font-mono text-xs text-[#6B6862] tabular-nums">
                  {readyOrders.length}
                </span>
              </div>
              {readyOrders.length === 0 ? (
                <div className="border border-dashed border-[#D8D5CD] rounded-xl py-10 px-4 text-center text-xs text-[#6B6862]">
                  No orders waiting at handoff counter
                </div>
              ) : (
                readyOrders.map(renderTicketCard)
              )}
            </section>
          </div>
        )
      ) : (
        <div className="bg-white border border-[#E5E4E0] rounded-xl overflow-hidden">
          {completedOrders.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-[#6B6862]">
              No completed orders recorded yet this shift.
            </div>
          ) : (
            <div className="divide-y divide-[#ECEAE4]">
              {completedOrders.map((order) => (
                <div
                  key={order.id}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF9F7] transition-colors"
                >
                  <div>
                    <div className="text-xs text-[#6B6862] flex items-center gap-1.5">
                      <span className="font-mono font-semibold text-[#181715] tabular-nums">
                        #{order.ticketNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{order.customerName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{order.serviceType}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatTimeOfDay(order.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-[#181715] mt-1">
                      {order.items
                        .map((i) => `${i.quantity}× ${i.name}`)
                        .join(', ')}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => onInspectReceipt(order)}
                      className="text-xs font-medium text-[#6B6862] hover:text-[#181715] px-2.5 py-1.5 rounded hover:bg-[#ECEAE4] transition-colors"
                    >
                      Receipt
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateOrderStatus(order.id, OrderStatus.READY)}
                      className="text-xs font-medium text-[#1B4332] bg-[#E8F0EC] hover:bg-[#DCE7E1] px-3 py-1.5 rounded-lg transition-colors"
                    >
                      Recall to Ready
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
