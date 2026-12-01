import { Heart, SlidersHorizontal, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductItem } from '../types/pixora';
import { formatINR } from '../utils/pricing';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: ProductItem;
  onQuickAdd?: (product: ProductItem) => void;
}

export function ProductCard({ product, onQuickAdd }: ProductCardProps) {
  const { navigate, wishlistIds, toggleWishlist, markProductViewed, addToCart, studioConfig } =
    useStore();
  const isWishlisted = wishlistIds.includes(product.id);

  const handleCustomize = () => {
    markProductViewed(product.id);
    navigate('studio', { productForStudio: product });
  };

  const handleDirectAdd = () => {
    markProductViewed(product.id);
    if (onQuickAdd) {
      onQuickAdd(product);
      return;
    }

    const defaultSize = product.defaultSize ?? '12 × 8';
    addToCart({
      id: `cart_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      productId: product.id,
      productName: product.name,
      category: product.category,
      image: product.image,
      unitPrice: product.price,
      quantity: 1,
      customization: {
        productType:
          product.category === 'frames'
            ? 'Photo Frame'
            : product.category === 'polaroids'
              ? 'Polaroid Set'
              : product.category === 'calendars'
                ? 'Photo Calendar'
                : product.category === 'albums'
                  ? 'Photo Album'
                  : 'Custom Gift Box',
        size: defaultSize,
        orientation: 'Portrait',
        numberOfPhotos: product.photoCountOptions ? product.photoCountOptions[0] : 1,
        numberOfCopies: 1,
        frameColour: product.category === 'frames' ? 'Walnut Wood' : 'Frameless',
        borderStyle: product.category === 'polaroids' ? 'Polaroid Classic' : 'Gallery Mat',
        finish: 'Matte Fine Art',
        specialEditing: '',
        giftMessage: '',
      },
      photos: [],
      priceBreakdown: {
        baseProductPrice: product.price,
        customizationPrice: 0,
        additionalCopiesPrice: 0,
        addonsPrice: 0,
        deliveryFee:
          product.price !== null && product.price >= studioConfig.freeDeliveryThreshold
            ? 0
            : studioConfig.standardDeliveryFee,
        grandTotal:
          product.price !== null
            ? product.price +
              (product.price >= studioConfig.freeDeliveryThreshold
                ? 0
                : studioConfig.standardDeliveryFee)
            : null,
        requiresConfirmation: product.price === null,
      },
    });
  };

  return (
    <article className="group bg-white rounded-xl border border-[#E8E6DF] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] bg-[#F2EFE4] overflow-hidden">
        <ResilientImage
          src={product.image}
          alt={product.name}
          fallbackLabel={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/95 border border-[#E8E6DF] flex items-center justify-center text-[#123D2A] hover:border-[#C6A15B] transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${isWishlisted ? 'fill-[#C6A15B] text-[#C6A15B]' : 'text-[#123D2A]'}`}
          />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <p className="text-xs text-[#52635A] font-medium">
            {product.category.charAt(0).toUpperCase() + product.category.slice(1)}
            <span aria-hidden="true"> · </span>
            <span>{product.subtitle}</span>
          </p>
          <h3 className="font-display text-xl font-semibold text-[#123D2A] mt-1 leading-snug">
            {product.name}
          </h3>
          <p className="text-sm text-[#52635A] mt-2 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="pt-3 border-t border-[#E8E6DF] space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs text-[#52635A]">Studio Price</span>
            <span
              className={`tabular-nums font-semibold ${
                product.price === null ? 'text-xs text-[#9E7B38]' : 'text-base text-[#123D2A]'
              }`}
            >
              {formatINR(product.price)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCustomize}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-lg border border-[#123D2A]/25 text-[#123D2A] hover:bg-[#F8F5EC] transition-colors whitespace-nowrap min-h-[40px]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Customize
            </button>
            <button
              type="button"
              onClick={handleDirectAdd}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-lg bg-[#123D2A] text-[#F8F5EC] hover:bg-[#0C2B1D] transition-colors whitespace-nowrap min-h-[40px]"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
