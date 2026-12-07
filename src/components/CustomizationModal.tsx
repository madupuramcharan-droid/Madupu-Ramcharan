import React, {useState} from 'react';
import {Minus, Plus, X} from 'lucide-react';
import {
  EXTRA_SHOT_PRICE,
  MILK_UPCHARGE,
  SIZE_UPCHARGE,
  VANILLA_SYRUP_PRICE,
} from '../data/initialCatalog';
import {
  DrinkSize,
  ItemModifiers,
  MenuCategory,
  MenuItem,
  MilkOption,
  TemperatureOption,
} from '../types/cafe';
import {
  buildDefaultModifiers,
  calculateUnitPrice,
  formatCurrency,
} from '../utils/formatters';

interface CustomizationModalProps {
  item: MenuItem;
  onClose: () => void;
  onConfirm: (item: MenuItem, modifiers: ItemModifiers, quantity: number) => void;
}

export const CustomizationModal: React.FC<CustomizationModalProps> = ({
  item,
  onClose,
  onConfirm,
}) => {
  const [modifiers, setModifiers] = useState<ItemModifiers>(() =>
    buildDefaultModifiers(item)
  );
  const [quantity, setQuantity] = useState(1);

  const unitPrice = calculateUnitPrice(item, modifiers);
  const lineTotal = unitPrice * quantity;
  const maxQty = Math.max(1, item.stock);
  const isBakery = item.category === MenuCategory.BAKERY;

  const toggleExtra = (key: 'extraShot' | 'vanillaSyrup' | 'decaf' | 'halfSweet' | 'warmed') => {
    setModifiers((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-item-title"
    >
      <div className="bg-white border border-[#E5E4E0] rounded-xl w-full max-w-lg overflow-hidden shadow-xl">
        <div className="px-6 py-5 border-b border-[#ECEAE4] flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#6B6862]">
              {item.category} · {item.prepMinutes} min prep
            </p>
            <h2
              id="customize-item-title"
              className="font-display text-xl font-semibold text-[#181715] mt-1"
            >
              {item.name}
            </h2>
            <p className="text-sm text-[#6B6862] mt-1">{item.description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customization dialog"
            className="p-2 text-[#6B6862] hover:text-[#181715] hover:bg-[#F2F1ED] rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto">
          {item.customizable && (
            <div>
              <label className="block text-xs font-semibold text-[#181715] mb-2">
                Cup Size
              </label>
              <div className="grid grid-cols-3 gap-2">
                {Object.values(DrinkSize).map((size) => {
                  const selected = modifiers.size === size;
                  const defaultCost = item.defaultSize
                    ? SIZE_UPCHARGE[item.defaultSize]
                    : 0;
                  const delta = Math.max(0, SIZE_UPCHARGE[size] - defaultCost);
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setModifiers((prev) => ({...prev, size}))}
                      className={`px-3 py-2.5 text-sm font-medium rounded-lg border text-center transition-colors whitespace-nowrap ${
                        selected
                          ? 'bg-[#1B4332] text-white border-[#1B4332]'
                          : 'bg-white text-[#181715] border-[#E5E4E0] hover:bg-[#F7F6F3]'
                      }`}
                    >
                      {size}
                      {delta > 0 ? ` (+${formatCurrency(delta)})` : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {item.customizable && item.supportsIced && (
            <div>
              <label className="block text-xs font-semibold text-[#181715] mb-2">
                Temperature
              </label>
              <div className="grid grid-cols-2 gap-2">
                {Object.values(TemperatureOption).map((temp) => {
                  const selected = modifiers.temperature === temp;
                  return (
                    <button
                      key={temp}
                      type="button"
                      onClick={() =>
                        setModifiers((prev) => ({...prev, temperature: temp}))
                      }
                      className={`px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap ${
                        selected
                          ? 'bg-[#1B4332] text-white border-[#1B4332]'
                          : 'bg-white text-[#181715] border-[#E5E4E0] hover:bg-[#F7F6F3]'
                      }`}
                    >
                      {temp}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {item.customizable && item.supportsMilk && (
            <div>
              <label className="block text-xs font-semibold text-[#181715] mb-2">
                Milk Choice
              </label>
              <div className="grid grid-cols-2 gap-2">
                {Object.values(MilkOption).map((milk) => {
                  const selected = modifiers.milk === milk;
                  const defaultCost = item.defaultMilk
                    ? MILK_UPCHARGE[item.defaultMilk]
                    : 0;
                  const delta = Math.max(0, MILK_UPCHARGE[milk] - defaultCost);
                  return (
                    <button
                      key={milk}
                      type="button"
                      onClick={() => setModifiers((prev) => ({...prev, milk}))}
                      className={`px-3 py-2 text-sm font-medium rounded-lg border text-left flex items-center justify-between transition-colors ${
                        selected
                          ? 'bg-[#1B4332] text-white border-[#1B4332]'
                          : 'bg-white text-[#181715] border-[#E5E4E0] hover:bg-[#F7F6F3]'
                      }`}
                    >
                      <span className="truncate">{milk}</span>
                      {delta > 0 && (
                        <span
                          className={`font-mono text-xs tabular-nums ml-2 ${
                            selected ? 'text-white/90' : 'text-[#6B6862]'
                          }`}
                        >
                          +{formatCurrency(delta)}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#181715] mb-2">
              Preparation Options
            </label>
            <div className="grid grid-cols-2 gap-2">
              {isBakery ? (
                <button
                  type="button"
                  onClick={() => toggleExtra('warmed')}
                  className={`px-3 py-2 text-sm font-medium rounded-lg border text-left transition-colors ${
                    modifiers.warmed
                      ? 'bg-[#E8F0EC] text-[#1B4332] border-[#1B4332]'
                      : 'bg-white text-[#181715] border-[#E5E4E0] hover:bg-[#F7F6F3]'
                  }`}
                >
                  Warmed in Oven
                </button>
              ) : (
                <>
                  {item.category === MenuCategory.ESPRESSO && (
                    <button
                      type="button"
                      onClick={() => toggleExtra('extraShot')}
                      className={`px-3 py-2 text-sm font-medium rounded-lg border flex items-center justify-between transition-colors ${
                        modifiers.extraShot
                          ? 'bg-[#E8F0EC] text-[#1B4332] border-[#1B4332]'
                          : 'bg-white text-[#181715] border-[#E5E4E0] hover:bg-[#F7F6F3]'
                      }`}
                    >
                      <span>Extra Shot</span>
                      <span className="font-mono text-xs tabular-nums">
                        +{formatCurrency(EXTRA_SHOT_PRICE)}
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleExtra('vanillaSyrup')}
                    className={`px-3 py-2 text-sm font-medium rounded-lg border flex items-center justify-between transition-colors ${
                      modifiers.vanillaSyrup
                        ? 'bg-[#E8F0EC] text-[#1B4332] border-[#1B4332]'
                        : 'bg-white text-[#181715] border-[#E5E4E0] hover:bg-[#F7F6F3]'
                    }`}
                  >
                    <span>Vanilla Syrup</span>
                    <span className="font-mono text-xs tabular-nums">
                      +{formatCurrency(VANILLA_SYRUP_PRICE)}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleExtra('halfSweet')}
                    className={`px-3 py-2 text-sm font-medium rounded-lg border text-left transition-colors ${
                      modifiers.halfSweet
                        ? 'bg-[#E8F0EC] text-[#1B4332] border-[#1B4332]'
                        : 'bg-white text-[#181715] border-[#E5E4E0] hover:bg-[#F7F6F3]'
                    }`}
                  >
                    Half Sweet
                  </button>
                  {item.category === MenuCategory.ESPRESSO && (
                    <button
                      type="button"
                      onClick={() => toggleExtra('decaf')}
                      className={`px-3 py-2 text-sm font-medium rounded-lg border text-left transition-colors ${
                        modifiers.decaf
                          ? 'bg-[#E8F0EC] text-[#1B4332] border-[#1B4332]'
                          : 'bg-white text-[#181715] border-[#E5E4E0] hover:bg-[#F7F6F3]'
                      }`}
                    >
                      Decaf Roast
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="barista-note-input"
              className="block text-xs font-semibold text-[#181715] mb-2"
            >
              Barista Note
            </label>
            <input
              id="barista-note-input"
              type="text"
              value={modifiers.note ?? ''}
              onChange={(e) =>
                setModifiers((prev) => ({...prev, note: e.target.value}))
              }
              placeholder="e.g. Light ice, extra hot foam, cup sleeve"
              maxLength={80}
              className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5E4E0] rounded-lg text-[#181715] placeholder:text-[#9C978E] focus:outline-none focus:border-[#1B4332]"
            />
          </div>
        </div>

        <div className="px-6 py-4 bg-[#FAF9F7] border-t border-[#ECEAE4] flex items-center justify-between gap-4">
          <div className="flex items-center border border-[#E5E4E0] bg-white rounded-lg">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="p-2.5 text-[#181715] hover:bg-[#F2F1ED] rounded-l-lg transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-10 text-center font-mono text-sm font-medium tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              aria-label="Increase quantity"
              className="p-2.5 text-[#181715] hover:bg-[#F2F1ED] rounded-r-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onConfirm(item, modifiers, quantity)}
            className="flex-1 px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors whitespace-nowrap tabular-nums"
          >
            Add to Ticket · {formatCurrency(lineTotal)}
          </button>
        </div>
      </div>
    </div>
  );
};
