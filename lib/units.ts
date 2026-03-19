// Unit conversion utilities

export type UnitType = 'weight' | 'volume' | 'count';

export interface ConversionFactor {
  [unit: string]: number;
}

// Weight conversions (base unit: grams)
export const WEIGHT_CONVERSIONS: ConversionFactor = {
  g: 1,
  kg: 1000,
  oz: 28.3495,
  lb: 453.592,
  mg: 0.001,
};

// Volume conversions (base unit: milliliters)
export const VOLUME_CONVERSIONS: ConversionFactor = {
  ml: 1,
  l: 1000,
  cup: 236.588,
  tbsp: 14.7868,
  tsp: 4.92892,
  'fl oz': 29.5735,
  pint: 473.176,
  quart: 946.353,
  gallon: 3785.41,
};

// Count units (no conversion needed)
export const COUNT_UNITS = ['piece', 'clove', 'slice', 'whole', 'can', 'package'];

/**
 * Determine the type of unit
 */
export function getUnitType(unit: string): UnitType {
  if (unit in WEIGHT_CONVERSIONS) return 'weight';
  if (unit in VOLUME_CONVERSIONS) return 'volume';
  return 'count';
}

/**
 * Check if two units are compatible for conversion
 */
export function areUnitsCompatible(unit1: string, unit2: string): boolean {
  const type1 = getUnitType(unit1);
  const type2 = getUnitType(unit2);
  return type1 === type2;
}

/**
 * Convert quantity from one unit to another
 * Returns null if units are incompatible
 */
export function convertUnit(
  quantity: number,
  fromUnit: string,
  toUnit: string
): number | null {
  // If units are the same, no conversion needed
  if (fromUnit === toUnit) return quantity;

  // Check if units are compatible
  if (!areUnitsCompatible(fromUnit, toUnit)) {
    return null;
  }

  const unitType = getUnitType(fromUnit);

  // Count units cannot be converted
  if (unitType === 'count') {
    return fromUnit === toUnit ? quantity : null;
  }

  // Get conversion factors
  const conversions = unitType === 'weight' ? WEIGHT_CONVERSIONS : VOLUME_CONVERSIONS;

  // Convert to base unit, then to target unit
  const baseQuantity = quantity * conversions[fromUnit];
  const convertedQuantity = baseQuantity / conversions[toUnit];

  // Round to 2 decimal places
  return Math.round(convertedQuantity * 100) / 100;
}

/**
 * Format quantity with unit for display
 */
export function formatQuantity(quantity: number, unit: string): string {
  // Round to 2 decimal places for display
  const rounded = Math.round(quantity * 100) / 100;
  
  // Remove trailing zeros
  const formatted = rounded.toString().replace(/\.?0+$/, '');
  
  return `${formatted} ${unit}`;
}

/**
 * Get all available units for a given unit type
 */
export function getUnitsForType(unitType: UnitType): string[] {
  switch (unitType) {
    case 'weight':
      return Object.keys(WEIGHT_CONVERSIONS);
    case 'volume':
      return Object.keys(VOLUME_CONVERSIONS);
    case 'count':
      return COUNT_UNITS;
    default:
      return [];
  }
}

/**
 * Get all available units
 */
export function getAllUnits(): string[] {
  return [
    ...Object.keys(WEIGHT_CONVERSIONS),
    ...Object.keys(VOLUME_CONVERSIONS),
    ...COUNT_UNITS,
  ];
}

/**
 * Suggest best unit for a given quantity and unit type
 * For example, 1000g -> 1kg, 1000ml -> 1l
 */
export function suggestBestUnit(quantity: number, currentUnit: string): { quantity: number; unit: string } {
  const unitType = getUnitType(currentUnit);
  
  if (unitType === 'count') {
    return { quantity, unit: currentUnit };
  }

  const conversions = unitType === 'weight' ? WEIGHT_CONVERSIONS : VOLUME_CONVERSIONS;
  const baseQuantity = quantity * conversions[currentUnit];

  // Define preferred units in order of preference
  const preferredUnits = unitType === 'weight' 
    ? ['kg', 'g', 'oz', 'lb']
    : ['l', 'ml', 'cup', 'tbsp', 'tsp'];

  // Find the best unit (largest unit where quantity >= 1)
  for (const unit of preferredUnits) {
    const converted = baseQuantity / conversions[unit];
    if (converted >= 1) {
      return {
        quantity: Math.round(converted * 100) / 100,
        unit,
      };
    }
  }

  // If no suitable unit found, return original
  return { quantity, unit: currentUnit };
}

// Made with Bob
