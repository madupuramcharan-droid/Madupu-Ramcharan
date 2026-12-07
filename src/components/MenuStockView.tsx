import React, {useMemo, useState} from 'react';
import {Edit3, Minus, Plus, Search, Trash2, X} from 'lucide-react';
import {
  DrinkSize,
  MenuCategory,
  MenuItem,
  MilkOption,
  TemperatureOption,
} from '../types/cafe';
import {formatCurrency} from '../utils/formatters';

interface MenuStockViewProps {
  menu: MenuItem[];
  onAddItem: (item: MenuItem) => void;
  onUpdateItem: (item: MenuItem) => void;
  onDeleteItem: (itemId: string) => void;
}

type EditableMenuCategory = Exclude<MenuCategory, MenuCategory.ALL>;

interface ItemFormState {
  name: string;
  category: EditableMenuCategory;
  price: string;
  stock: string;
  prepMinutes: string;
  description: string;
  customizable: boolean;
  supportsIced: boolean;
  supportsMilk: boolean;
}

const DEFAULT_FORM: ItemFormState = {
  name: '',
  category: MenuCategory.ESPRESSO,
  price: '220',
  stock: '20',
  prepMinutes: '3',
  description: '',
  customizable: true,
  supportsIced: true,
  supportsMilk: true,
};

export const MenuStockView: React.FC<MenuStockViewProps> = ({
  menu,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>(
    MenuCategory.ALL
  );
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<ItemFormState>(DEFAULT_FORM);
  const [formError, setFormError] = useState('');

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menu.filter((item) => {
      const catMatch =
        selectedCategory === MenuCategory.ALL || item.category === selectedCategory;
      const qMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [menu, searchQuery, selectedCategory]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(DEFAULT_FORM);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      category: item.category,
      price: item.price.toFixed(2),
      stock: String(item.stock),
      prepMinutes: String(item.prepMinutes),
      description: item.description,
      customizable: item.customizable,
      supportsIced: item.supportsIced,
      supportsMilk: item.supportsMilk,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const parsedPrice = parseFloat(form.price);
    const parsedStock = parseInt(form.stock, 10);
    const parsedPrep = parseInt(form.prepMinutes, 10);

    if (!trimmedName) {
      setFormError('Please enter an item name.');
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setFormError('Price must be greater than ₹0.00.');
      return;
    }
    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      setFormError('Stock must be 0 or higher.');
      return;
    }

    const isBakery = form.category === MenuCategory.BAKERY;
    if (editingItem) {
      onUpdateItem({
        ...editingItem,
        name: trimmedName,
        category: form.category,
        price: Math.round(parsedPrice * 100) / 100,
        stock: parsedStock,
        available: parsedStock > 0 ? editingItem.available : false,
        prepMinutes: Number.isNaN(parsedPrep) ? 2 : Math.max(1, parsedPrep),
        description:
          form.description.trim() || `${form.category} prepared to order.`,
        customizable: isBakery ? false : form.customizable,
        supportsIced: isBakery ? false : form.supportsIced,
        supportsMilk: isBakery ? false : form.supportsMilk,
      });
    } else {
      const slug = trimmedName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const newItem: MenuItem = {
        id: `${slug || 'item'}-${Date.now()}`,
        name: trimmedName,
        category: form.category,
        price: Math.round(parsedPrice * 100) / 100,
        stock: parsedStock,
        available: parsedStock > 0,
        prepMinutes: Number.isNaN(parsedPrep) ? 2 : Math.max(1, parsedPrep),
        description:
          form.description.trim() || `${form.category} prepared to order.`,
        customizable: isBakery ? false : form.customizable,
        supportsIced: isBakery ? false : form.supportsIced,
        supportsMilk: isBakery ? false : form.supportsMilk,
        illustration: isBakery ? 'generic-pastry' : 'generic-cup',
        defaultSize: isBakery ? undefined : DrinkSize.MEDIUM,
        defaultTemp: isBakery ? undefined : TemperatureOption.HOT,
        defaultMilk: isBakery
          ? undefined
          : form.supportsMilk
            ? MilkOption.WHOLE
            : MilkOption.NONE,
      };
      onAddItem(newItem);
    }

    setIsModalOpen(false);
  };

  const adjustStock = (item: MenuItem, delta: number) => {
    const nextStock = Math.max(0, item.stock + delta);
    onUpdateItem({
      ...item,
      stock: nextStock,
      available: nextStock > 0 ? (item.stock === 0 ? true : item.available) : false,
    });
  };

  const toggleAvailability = (item: MenuItem) => {
    const nextAvail = !item.available;
    onUpdateItem({
      ...item,
      available: nextAvail,
      stock: nextAvail && item.stock === 0 ? 10 : item.stock,
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#181715] tracking-tight">
            Menu &amp; Stock
          </h1>
          <p className="text-sm text-[#6B6862] mt-1">
            Manage menu pricing, daily batch counts, and instant 86 / out-of-stock status.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Menu Item
        </button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-1.5 p-1 bg-[#ECEAE4] rounded-lg overflow-x-auto">
          {Object.values(MenuCategory).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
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

        <div className="relative w-full md:w-64 shrink-0">
          <Search className="w-4 h-4 text-[#9C978E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter inventory..."
            aria-label="Filter menu inventory"
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-[#E5E4E0] rounded-lg text-[#181715] placeholder:text-[#9C978E] focus:outline-none focus:border-[#1B4332]"
          />
        </div>
      </div>

      <div className="bg-white border border-[#E5E4E0] rounded-xl overflow-hidden">
        {filteredMenu.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <p className="text-base font-medium text-[#181715]">No items found</p>
            <p className="text-sm text-[#6B6862] mt-1">
              Add a new menu item or clear your category filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#ECEAE4] bg-[#FAF9F7] text-xs font-semibold text-[#6B6862]">
                  <th className="py-3 px-5">Item</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Price</th>
                  <th className="py-3 px-4 text-center">Stock Count</th>
                  <th className="py-3 px-4">Availability</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEAE4] text-sm">
                {filteredMenu.map((item) => {
                  const lowStock = item.available && item.stock > 0 && item.stock <= 5;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#FAF9F7] transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <p className="font-medium text-[#181715]">{item.name}</p>
                        <p className="text-xs text-[#6B6862] line-clamp-1 max-w-md">
                          {item.description}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-[#57534E] whitespace-nowrap">
                        {item.category}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#181715]">
                        {formatCurrency(item.price)}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => adjustStock(item, -1)}
                            aria-label={`Decrease stock for ${item.name}`}
                            className="p-1.5 border border-[#E5E4E0] rounded hover:bg-[#ECEAE4] text-[#181715] transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span
                            className={`w-9 text-center font-mono tabular-nums font-medium ${
                              item.stock === 0
                                ? 'text-[#B91C1C]'
                                : lowStock
                                  ? 'text-[#B45309]'
                                  : 'text-[#181715]'
                            }`}
                          >
                            {item.stock}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustStock(item, 1)}
                            aria-label={`Increase stock for ${item.name}`}
                            className="p-1.5 border border-[#E5E4E0] rounded hover:bg-[#ECEAE4] text-[#181715] transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleAvailability(item)}
                          className={`px-3 py-1 text-xs font-medium rounded-md border transition-colors ${
                            item.available && item.stock > 0
                              ? 'bg-[#E8F0EC] text-[#1B4332] border-[#C6D8CE] hover:bg-[#DCE7E1]'
                              : 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA] hover:bg-[#FEE2E2]'
                          }`}
                        >
                          {item.available && item.stock > 0
                            ? 'In Stock'
                            : 'Out of Stock'}
                        </button>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            aria-label={`Edit ${item.name}`}
                            className="p-2 text-[#6B6862] hover:text-[#181715] hover:bg-[#ECEAE4] rounded-lg transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteItem(item.id)}
                            aria-label={`Delete ${item.name}`}
                            className="p-2 text-[#9C978E] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="menu-item-modal-title"
        >
          <div className="bg-white border border-[#E5E4E0] rounded-xl w-full max-w-lg overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-[#ECEAE4] flex items-center justify-between">
              <h2
                id="menu-item-modal-title"
                className="font-display text-lg font-semibold text-[#181715]"
              >
                {editingItem ? `Edit ${editingItem.name}` : 'Add Menu Item'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="p-2 text-[#6B6862] hover:text-[#181715] rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {formError && (
                <p className="text-xs font-medium text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}

              <div>
                <label
                  htmlFor="item-name-field"
                  className="block text-xs font-semibold text-[#181715] mb-1.5"
                >
                  Item Name
                </label>
                <input
                  id="item-name-field"
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({...prev, name: e.target.value}))
                  }
                  placeholder="e.g. Maple Oat Cortado"
                  className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5E4E0] rounded-lg focus:outline-none focus:border-[#1B4332]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="item-cat-field"
                    className="block text-xs font-semibold text-[#181715] mb-1.5"
                  >
                    Category
                  </label>
                  <select
                    id="item-cat-field"
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as EditableMenuCategory,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E5E4E0] rounded-lg focus:outline-none focus:border-[#1B4332]"
                  >
                    <option value={MenuCategory.ESPRESSO}>Espresso</option>
                    <option value={MenuCategory.FILTER_COLD}>Filter &amp; Cold</option>
                    <option value={MenuCategory.TEA_MATCHA}>Tea &amp; Matcha</option>
                    <option value={MenuCategory.BAKERY}>Bakery</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="item-price-field"
                    className="block text-xs font-semibold text-[#181715] mb-1.5"
                  >
                    Price (INR)
                  </label>
                  <input
                    id="item-price-field"
                    type="number"
                    step="1"
                    min="10"
                    value={form.price}
                    onChange={(e) =>
                      setForm((prev) => ({...prev, price: e.target.value}))
                    }
                    className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-white border border-[#E5E4E0] rounded-lg focus:outline-none focus:border-[#1B4332]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="item-stock-field"
                    className="block text-xs font-semibold text-[#181715] mb-1.5"
                  >
                    Starting Stock
                  </label>
                  <input
                    id="item-stock-field"
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) =>
                      setForm((prev) => ({...prev, stock: e.target.value}))
                    }
                    className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-white border border-[#E5E4E0] rounded-lg focus:outline-none focus:border-[#1B4332]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="item-prep-field"
                    className="block text-xs font-semibold text-[#181715] mb-1.5"
                  >
                    Prep Minutes
                  </label>
                  <input
                    id="item-prep-field"
                    type="number"
                    min="1"
                    max="20"
                    value={form.prepMinutes}
                    onChange={(e) =>
                      setForm((prev) => ({...prev, prepMinutes: e.target.value}))
                    }
                    className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-white border border-[#E5E4E0] rounded-lg focus:outline-none focus:border-[#1B4332]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="item-desc-field"
                  className="block text-xs font-semibold text-[#181715] mb-1.5"
                >
                  Tasting / Ingredient Note
                </label>
                <textarea
                  id="item-desc-field"
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({...prev, description: e.target.value}))
                  }
                  placeholder="Short tasting notes for staff and guests..."
                  className="w-full px-3.5 py-2 text-sm bg-white border border-[#E5E4E0] rounded-lg focus:outline-none focus:border-[#1B4332]"
                />
              </div>

              {form.category !== MenuCategory.BAKERY && (
                <div className="flex flex-wrap gap-4 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs text-[#181715]">
                    <input
                      type="checkbox"
                      checked={form.customizable}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          customizable: e.target.checked,
                        }))
                      }
                      className="rounded border-[#D4D0C7] accent-[#1B4332]"
                    />
                    Size options
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs text-[#181715]">
                    <input
                      type="checkbox"
                      checked={form.supportsIced}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          supportsIced: e.target.checked,
                        }))
                      }
                      className="rounded border-[#D4D0C7] accent-[#1B4332]"
                    />
                    Hot / Iced toggle
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs text-[#181715]">
                    <input
                      type="checkbox"
                      checked={form.supportsMilk}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          supportsMilk: e.target.checked,
                        }))
                      }
                      className="rounded border-[#D4D0C7] accent-[#1B4332]"
                    />
                    Milk selector
                  </label>
                </div>
              )}

              <div className="pt-4 border-t border-[#ECEAE4] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-[#181715] bg-white border border-[#E5E4E0] hover:bg-[#F7F6F3] rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors"
                >
                  {editingItem ? 'Save Changes' : 'Create Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
