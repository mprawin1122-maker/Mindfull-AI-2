import { CustomizationConfig, PriceBreakdown, PrintSize } from '../types/pixora';

export function formatINR(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'Price confirmation required';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

const SIZE_BASE_PRICES: Record<PrintSize, number> = {
  '4 × 6': 99,
  '5 × 7': 149,
  '8 × 10': 249,
  '12 × 8': 399,
  '12 × 18': 599,
  'Custom Size': 449,
};

const PRODUCT_TYPE_SURCHARGE: Record<string, number> = {
  'Photo Print': 0,
  'Photo Frame': 150,
  'Polaroid Set': 0,
  'Photo Calendar': 200,
  'Photo Album': 0,
  'Custom Gift Box': 250,
};

export function calculateStudioPrice(params: {
  baseProductPrice?: number | null;
  useSizePricing?: boolean;
  config: CustomizationConfig;
  freeDeliveryThreshold: number;
  standardDeliveryFee: number;
}): PriceBreakdown {
  const {
    baseProductPrice,
    useSizePricing = false,
    config,
    freeDeliveryThreshold,
    standardDeliveryFee,
  } = params;

  const resolvedBase = useSizePricing
    ? SIZE_BASE_PRICES[config.size] ?? 299
    : baseProductPrice ?? null;

  if (resolvedBase === null) {
    // Base item price is not specified in the catalogue and requires confirmation
    const addonsOnly =
      (config.selectedUpgradePrice ?? 0) +
      (config.editingIncluded ? 199 : 0) +
      (config.borderStyle === 'Gold Foil Trim' ? 79 : 0);

    return {
      baseProductPrice: null,
      customizationPrice: config.finish === 'Matte Fine Art' ? 40 : 0,
      additionalCopiesPrice: 0,
      addonsPrice: addonsOnly,
      deliveryFee: standardDeliveryFee,
      grandTotal: null,
      requiresConfirmation: true,
    };
  }

  let customizationPrice = 0;

  if (useSizePricing) {
    customizationPrice += PRODUCT_TYPE_SURCHARGE[config.productType] ?? 0;
    if (config.size === 'Custom Size' && config.customWidthIn && config.customHeightIn) {
      const area = Math.max(24, config.customWidthIn * config.customHeightIn);
      customizationPrice += Math.round((area - 24) * 3.5);
    }
  }

  if (config.frameColour !== 'Frameless' && useSizePricing && config.productType !== 'Photo Frame') {
    customizationPrice += 140;
  }

  if (config.borderStyle === 'Gold Foil Trim') {
    customizationPrice += 79;
  } else if (config.borderStyle === 'Gallery Mat') {
    customizationPrice += 60;
  }

  if (config.finish === 'Matte Fine Art') {
    customizationPrice += 40;
  }

  const perUnitTotal = resolvedBase + customizationPrice;
  const copies = Math.max(1, config.numberOfCopies);
  const additionalCopiesPrice = copies > 1 ? perUnitTotal * (copies - 1) : 0;

  const extraPhotosCost =
    useSizePricing && config.numberOfPhotos > 1
      ? (config.numberOfPhotos - 1) * (config.productType === 'Polaroid Set' ? 12 : 45)
      : 0;

  const addonsPrice =
    (config.selectedUpgradePrice ?? 0) +
    (config.editingIncluded ? 199 : 0) +
    extraPhotosCost;

  const subtotal = perUnitTotal + additionalCopiesPrice + addonsPrice;
  const deliveryFee = subtotal >= freeDeliveryThreshold ? 0 : standardDeliveryFee;
  const grandTotal = subtotal + deliveryFee;

  return {
    baseProductPrice: resolvedBase,
    customizationPrice,
    additionalCopiesPrice,
    addonsPrice,
    deliveryFee,
    grandTotal,
    requiresConfirmation: false,
  };
}
