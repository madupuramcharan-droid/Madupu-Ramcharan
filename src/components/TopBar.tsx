import React from 'react';
import {AppView} from '../types/cafe';

interface TopBarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  activeQueueCount: number;
  onNewOrder: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onSelectView,
  activeQueueCount,
  onNewOrder,
}) => {
  const navItems: {id: AppView; label: string}[] = [
    {id: 'register', label: 'Register'},
    {
      id: 'queue',
      label: activeQueueCount > 0 ? `Barista Queue (${activeQueueCount})` : 'Barista Queue',
    },
    {id: 'menu', label: 'Menu & Stock'},
    {id: 'ledger', label: 'Daily Ledger'},
  ];

  return (
    <header className="bg-white border-b border-[#E5E4E0]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectView('register')}
          className="font-display text-xl font-semibold tracking-tight text-[#181715] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] rounded"
        >
          Sorel Coffee
        </button>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary workspace navigation">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] rounded ${
                  isActive
                    ? 'text-[#181715]'
                    : 'text-[#6B6862] hover:text-[#181715]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[13px] h-[2px] bg-[#1B4332]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNewOrder}
            className="px-4 py-2 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B4332]"
          >
            New Order
          </button>
        </div>
      </div>

      <nav
        className="md:hidden border-t border-[#ECEAE4] px-4 py-2 flex items-center gap-4 overflow-x-auto"
        aria-label="Mobile workspace navigation"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors duration-150 ${
                isActive
                  ? 'bg-[#E8F0EC] text-[#1B4332]'
                  : 'text-[#6B6862] hover:text-[#181715]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
