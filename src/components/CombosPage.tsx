import { useState } from 'react';
import { Check, Gift, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductItem } from '../types/pixora';
import { formatINR } from '../utils/pricing';
import { ResilientImage } from './ResilientImage';

export function CombosPage() {
  const { products, addToCart, navigate, markProductViewed, studioConfig } = useStore();
  const combos = products.filter((p) => p.category === 'combos');

  const [selectedUpgrades, setSelectedUpgrades] = useState<Record<string, string>>({});

  const handleAddCombo = (combo: ProductItem) => {
    markProductViewed(combo.id);
    const chosenUpgradeId = selectedUpgrades[combo.id];
    const upgrade = combo.upgradeOptions?.find((u) => u.id === chosenUpgradeId);
    const base = combo.price;
    const addonsPrice = upgrade?.addPrice ?? 0;

    addToCart({
      id: `cart_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      productId: combo.id,
      productName: combo.name,
      category: 'combos',
      image: combo.image,
      unitPrice: base,
      quantity: 1,
      customization: {
        productType: 'Custom Gift Box',
        size: '12 × 8',
        orientation: 'Portrait',
        numberOfPhotos: 10,
        numberOfCopies: 1,
        frameColour: 'Walnut Wood',
        borderStyle: 'Gallery Mat',
        finish: 'Matte Fine Art',
        specialEditing: '',
        giftMessage: '',
        selectedUpgradeId: upgrade?.id,
        selectedUpgradeLabel: upgrade?.label,
        selectedUpgradePrice: upgrade?.addPrice,
      },
      photos: [],
      priceBreakdown: {
        baseProductPrice: base,
        customizationPrice: 0,
        additionalCopiesPrice: 0,
        addonsPrice,
        deliveryFee:
          base !== null && base + addonsPrice >= studioConfig.freeDeliveryThreshold
            ? 0
            : studioConfig.standardDeliveryFee,
        grandTotal:
          base !== null
            ? base +
              addonsPrice +
              (base + addonsPrice >= studioConfig.freeDeliveryThreshold
                ? 0
                : studioConfig.standardDeliveryFee)
            : null,
        requiresConfirmation: base === null,
      },
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="pb-6 border-b border-[#E8E6DF] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9E7B38]">
            Personalized Gift Hampers · Festive & Milestone Collections
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#123D2A] mt-1">
            PIXORA Combo Collections
          </h1>
          <p className="text-sm text-[#52635A] mt-2 max-w-2xl">
            Curated multi-product gift bundles bringing together framed prints, albums, Polaroids, and calendars. Prices can be configured or updated anytime in the Admin Dashboard.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('studio')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#123D2A] text-[#F8F5EC] hover:bg-[#0C2B1D] whitespace-nowrap self-start"
        >
          <Gift className="w-4 h-4 text-[#C6A15B]" />
          Build Custom Gift Box
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {combos.map((combo) => {
          const chosenUpgradeId = selectedUpgrades[combo.id] ?? '';
          const upgrade = combo.upgradeOptions?.find((u) => u.id === chosenUpgradeId);
          const effectivePrice =
            combo.price !== null ? combo.price + (upgrade?.addPrice ?? 0) : null;

          return (
            <article
              key={combo.id}
              className="bg-white rounded-2xl border border-[#E8E6DF] overflow-hidden grid grid-cols-1 sm:grid-cols-12"
            >
              <div className="sm:col-span-5 bg-[#F2EFE4] aspect-[4/3] sm:aspect-auto">
                <ResilientImage
                  src={combo.image}
                  alt={combo.name}
                  fallbackLabel={combo.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-medium text-[#9E7B38]">{combo.subtitle}</p>
                    <h2 className="font-display text-2xl font-bold text-[#123D2A] mt-0.5">
                      {combo.name}
                    </h2>
                  </div>

                  <p className="text-xs text-[#52635A] leading-relaxed">{combo.description}</p>

                  {combo.includedItems && (
                    <div className="pt-2 border-t border-[#E8E6DF] space-y-1.5">
                      <p className="text-xs font-semibold text-[#123D2A]">Included in Combo</p>
                      <ul className="space-y-1">
                        {combo.includedItems.map((item) => (
                          <li
                            key={item}
                            className="text-xs text-[#52635A] flex items-start gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5 text-[#C6A15B] mt-0.5 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {combo.upgradeOptions && combo.upgradeOptions.length > 0 && (
                    <div className="pt-2 space-y-1.5">
                      <p className="text-xs font-semibold text-[#123D2A]">Upgrade Options</p>
                      {combo.upgradeOptions.map((up) => {
                        const isSelected = chosenUpgradeId === up.id;
                        return (
                          <button
                            key={up.id}
                            type="button"
                            onClick={() =>
                              setSelectedUpgrades((prev) => ({
                                ...prev,
                                [combo.id]: isSelected ? '' : up.id,
                              }))
                            }
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-xs ${
                              isSelected
                                ? 'border-[#C6A15B] bg-[#C6A15B]/10 text-[#123D2A] font-semibold'
                                : 'border-[#E8E6DF] text-[#52635A] hover:text-[#123D2A]'
                            }`}
                          >
                            <span className="truncate">{up.label}</span>
                            <span className="tabular-nums shrink-0 ml-2">+{formatINR(up.addPrice)}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#E8E6DF] space-y-3">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-[#52635A]">Combo Price</span>
                    <span
                      className={`tabular-nums font-semibold ${
                        effectivePrice === null ? 'text-xs text-[#9E7B38]' : 'text-lg text-[#123D2A]'
                      }`}
                    >
                      {formatINR(effectivePrice)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        markProductViewed(combo.id);
                        navigate('studio', { productForStudio: combo });
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-lg border border-[#123D2A]/25 text-[#123D2A] hover:bg-[#F8F5EC] min-h-[40px]"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      Customize
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddCombo(combo)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-lg bg-[#123D2A] text-[#F8F5EC] hover:bg-[#0C2B1D] min-h-[40px]"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
