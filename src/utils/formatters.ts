import {
  EXTRA_SHOT_PRICE,
  MILK_UPCHARGE,
  SIZE_UPCHARGE,
  VANILLA_SYRUP_PRICE,
} from '../data/initialCatalog';
import {
  DrinkSize,
  ItemModifiers,
  MenuItem,
  MilkOption,
} from '../types/cafe';

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(amount: number): string {
  return inrFormatter.format(amount);
}

export function calculateUnitPrice(item: MenuItem, modifiers: ItemModifiers): number {
  let price = item.price;

  if (item.customizable && modifiers.size) {
    const defaultSizeCost = item.defaultSize ? SIZE_UPCHARGE[item.defaultSize] : 0;
    const selectedSizeCost = SIZE_UPCHARGE[modifiers.size] ?? 0;
    price += Math.max(0, selectedSizeCost - defaultSizeCost);
  }

  if (item.supportsMilk && modifiers.milk) {
    const defaultMilkCost = item.defaultMilk ? MILK_UPCHARGE[item.defaultMilk] : 0;
    const selectedMilkCost = MILK_UPCHARGE[modifiers.milk] ?? 0;
    price += Math.max(0, selectedMilkCost - defaultMilkCost);
  }

  if (modifiers.extraShot) {
    price += EXTRA_SHOT_PRICE;
  }
  if (modifiers.vanillaSyrup) {
    price += VANILLA_SYRUP_PRICE;
  }

  return Math.round(price * 100) / 100;
}

export function formatModifierSummary(modifiers: ItemModifiers): string {
  const parts: string[] = [];
  if (modifiers.size) parts.push(modifiers.size);
  if (modifiers.temperature) parts.push(modifiers.temperature);
  if (modifiers.milk && modifiers.milk !== MilkOption.NONE) {
    parts.push(modifiers.milk);
  }
  if (modifiers.extraShot) parts.push('Extra Shot');
  if (modifiers.vanillaSyrup) parts.push('Vanilla Syrup');
  if (modifiers.decaf) parts.push('Decaf');
  if (modifiers.halfSweet) parts.push('Half Sweet');
  if (modifiers.warmed) parts.push('Warmed');
  return parts.join(' · ');
}

export function formatElapsedMinutes(isoDate: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(isoDate).getTime());
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hrs}h ${remMins}m ago`;
}

export function formatTimeOfDay(isoDate: string): string {
  return new Date(isoDate).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function buildDefaultModifiers(item: MenuItem): ItemModifiers {
  if (!item.customizable) {
    return {};
  }
  return {
    size: item.defaultSize ?? DrinkSize.MEDIUM,
    temperature: item.defaultTemp,
    milk: item.supportsMilk ? item.defaultMilk ?? MilkOption.WHOLE : MilkOption.NONE,
  };
}
