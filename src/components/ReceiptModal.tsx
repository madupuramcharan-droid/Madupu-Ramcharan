import React from 'react';
import {Printer, X} from 'lucide-react';
import {CafeOrder, PaymentMethod} from '../types/cafe';
import {
  formatCurrency,
  formatModifierSummary,
  formatTimeOfDay,
} from '../utils/formatters';

interface ReceiptModalProps {
  order: CafeOrder;
  onClose: () => void;
  onGoToQueue?: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  order,
  onClose,
  onGoToQueue,
}) => {
  const changeDue =
    order.paymentMethod === PaymentMethod.CASH && order.cashTendered
      ? Math.max(0, order.cashTendered - order.total)
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="bg-white border border-[#E5E4E0] rounded-xl w-full max-w-md overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-[#ECEAE4] flex items-center justify-between">
          <h2
            id="receipt-modal-title"
            className="font-display text-lg font-semibold text-[#181715]"
          >
            Order Receipt #{order.ticketNumber}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="p-2 text-[#6B6862] hover:text-[#181715] hover:bg-[#F2F1ED] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="text-center border-b border-dashed border-[#D8D5CD] pb-4">
            <p className="font-display text-lg font-semibold text-[#181715]">
              Sorel Coffee House
            </p>
            <p className="text-xs text-[#6B6862] mt-1">
              Ticket #{order.ticketNumber} · {order.serviceType}
              {order.tableNumber ? ` (${order.tableNumber})` : ''} ·{' '}
              {formatTimeOfDay(order.createdAt)}
            </p>
            <p className="text-sm font-medium text-[#181715] mt-2">
              Guest: {order.customerName}
            </p>
            <p className="text-xs font-medium text-[#1B4332] mt-1">
              Status: {order.status}
            </p>
          </div>

          <div className="space-y-3 border-b border-dashed border-[#D8D5CD] pb-4">
            {order.items.map((line) => {
              const summary = formatModifierSummary(line.modifiers);
              return (
                <div key={line.lineId} className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#181715]">
                      <span className="font-mono tabular-nums mr-1.5">
                        {line.quantity}×
                      </span>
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
                  <span className="font-mono text-sm text-[#181715] tabular-nums shrink-0">
                    {formatCurrency(line.unitPrice * line.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-[#6B6862]">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">
                {formatCurrency(order.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-[#6B6862]">
              <span>GST (5%)</span>
              <span className="font-mono tabular-nums">
                {formatCurrency(order.tax)}
              </span>
            </div>
            <div className="flex justify-between text-[#6B6862]">
              <span>Tip</span>
              <span className="font-mono tabular-nums">
                {formatCurrency(order.tip)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#ECEAE4] text-base font-semibold text-[#181715]">
              <span>Total Paid ({order.paymentMethod})</span>
              <span className="font-mono tabular-nums">
                {formatCurrency(order.total)}
              </span>
            </div>
            {order.paymentMethod === PaymentMethod.CASH && order.cashTendered && (
              <>
                <div className="flex justify-between text-xs text-[#6B6862] pt-1">
                  <span>Cash Tendered</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrency(order.cashTendered)}
                  </span>
                </div>
                <div className="flex justify-between text-xs font-medium text-[#181715]">
                  <span>Change Due</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrency(changeDue)}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="px-6 py-4 bg-[#FAF9F7] border-t border-[#ECEAE4] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#181715] bg-white border border-[#E5E4E0] hover:bg-[#F2F1ED] rounded-lg transition-colors whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
          <div className="flex items-center gap-2">
            {onGoToQueue && (
              <button
                type="button"
                onClick={onGoToQueue}
                className="px-4 py-2 text-sm font-medium text-[#1B4332] bg-[#E8F0EC] hover:bg-[#DCE7E1] rounded-lg transition-colors whitespace-nowrap"
              >
                View Queue
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors whitespace-nowrap"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
