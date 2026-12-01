import { ArrowRight, Lock, Minus, Plus, SlidersHorizontal, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/pricing';
import { ResilientImage } from './ResilientImage';

export function CartPage() {
  const {
    cart,
    removeFromCart,
    updateCartQuantity,
    updateCartItem,
    navigate,
    studioConfig,
  } = useStore();

  const hasUnconfirmedPricing = cart.some(
    (item) => item.priceBreakdown.requiresConfirmation || item.priceBreakdown.grandTotal === null
  );

  const subtotal = hasUnconfirmedPricing
    ? null
    : cart.reduce((sum, item) => {
        const unit = (item.priceBreakdown.grandTotal ?? 0) - item.priceBreakdown.deliveryFee;
        return sum + unit * item.quantity;
      }, 0);

  const deliveryFee =
    subtotal !== null && subtotal >= studioConfig.freeDeliveryThreshold
      ? 0
      : cart.length > 0
        ? studioConfig.standardDeliveryFee
        : 0;

  const grandTotal = subtotal !== null ? subtotal + deliveryFee : null;

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white rounded-2xl border border-[#E8E6DF] p-10 text-center space-y-4">
          <h1 className="font-display text-3xl font-bold text-[#123D2A]">
            Your PIXORA Cart is Empty
          </h1>
          <p className="text-sm text-[#52635A] max-w-md mx-auto">
            Start by uploading your photographs in our customization studio or browse ready-to-personalize frames, Polaroids, calendars, and albums.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('studio')}
              className="px-5 py-3 text-sm font-semibold rounded-lg bg-[#123D2A] text-[#F8F5EC]"
            >
              Open Photo Studio
            </button>
            <button
              type="button"
              onClick={() => navigate('shop', { categoryFilter: 'all' })}
              className="px-5 py-3 text-sm font-semibold rounded-lg border border-[#123D2A]/25 text-[#123D2A]"
            >
              Browse Shop
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="pb-6 border-b border-[#E8E6DF] flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9E7B38]">Review Customizations & Photos</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#123D2A] mt-1">
            Your Shopping Cart
          </h1>
        </div>
        <span className="text-sm text-[#52635A] tabular-nums">
          {cart.reduce((s, i) => s + i.quantity, 0)} item(s)
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item) => {
            const unitTotal =
              item.priceBreakdown.grandTotal !== null
                ? item.priceBreakdown.grandTotal - item.priceBreakdown.deliveryFee
                : null;
            const lineTotal = unitTotal !== null ? unitTotal * item.quantity : null;

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#E8E6DF] p-5 sm:p-6 flex flex-col sm:flex-row gap-5"
              >
                <div className="w-full sm:w-32 aspect-[4/3] sm:aspect-square rounded-xl overflow-hidden bg-[#F2EFE4] shrink-0 border border-[#E8E6DF]">
                  <ResilientImage
                    src={item.photos[0]?.dataUrl ?? item.image}
                    alt={item.productName}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-xl font-semibold text-[#123D2A]">
                        {item.productName}
                      </h2>
                      <p className="text-xs text-[#52635A] mt-0.5">
                        {item.customization.size} · {item.customization.orientation} ·{' '}
                        {item.customization.frameColour} · {item.customization.borderStyle} ·{' '}
                        {item.customization.finish}
                      </p>
                    </div>
                    <p
                      className={`font-semibold tabular-nums ${
                        lineTotal === null ? 'text-xs text-[#9E7B38]' : 'text-base text-[#123D2A]'
                      }`}
                    >
                      {formatINR(lineTotal)}
                    </p>
                  </div>

                  {/* Associated Private Photos */}
                  {item.photos.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-xs text-[#52635A] inline-flex items-center gap-1">
                        <Lock className="w-3 h-3 text-[#123D2A]" />
                        {item.photos.length} photo(s) attached:
                      </span>
                      {item.photos.slice(0, 5).map((ph) => (
                        <img
                          key={ph.id}
                          src={ph.dataUrl}
                          alt={ph.name}
                          className="w-8 h-8 rounded object-cover border border-[#E8E6DF]"
                        />
                      ))}
                    </div>
                  )}

                  {/* Quick Edit Gift Message */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <input
                      type="text"
                      value={item.customization.giftMessage}
                      onChange={(e) =>
                        updateCartItem({
                          ...item,
                          customization: {
                            ...item.customization,
                            giftMessage: e.target.value,
                          },
                        })
                      }
                      placeholder="Add or edit gift message..."
                      className="px-3 py-1.5 text-xs rounded-lg border border-[#E8E6DF] bg-[#F8F5EC]/40"
                    />
                    <input
                      type="text"
                      value={item.customization.specialEditing}
                      onChange={(e) =>
                        updateCartItem({
                          ...item,
                          customization: {
                            ...item.customization,
                            specialEditing: e.target.value,
                          },
                        })
                      }
                      placeholder="Special editing notes..."
                      className="px-3 py-1.5 text-xs rounded-lg border border-[#E8E6DF] bg-[#F8F5EC]/40"
                    />
                  </div>

                  {/* Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E8E6DF]">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center border border-[#E8E6DF] rounded-lg">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          className="p-2 text-[#123D2A] hover:bg-[#F8F5EC]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          className="p-2 text-[#123D2A] hover:bg-[#F8F5EC]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => navigate('studio')}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E8E6DF] text-[#123D2A] hover:bg-[#F8F5EC] inline-flex items-center gap-1"
                      >
                        <SlidersHorizontal className="w-3 h-3" />
                        Customize New
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="text-xs font-medium text-[#52635A] hover:text-red-700 inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-4 bg-white rounded-2xl border border-[#E8E6DF] p-6 space-y-4 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl font-semibold text-[#123D2A]">Order Summary</h2>

          <div className="space-y-2.5 text-sm border-y border-[#E8E6DF] py-4 tabular-nums">
            <div className="flex justify-between">
              <span className="text-[#52635A]">Subtotal</span>
              <span className="font-medium text-[#123D2A]">{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52635A]">Delivery Charges</span>
              <span className="font-medium text-[#123D2A]">
                {deliveryFee === 0 ? 'Free' : formatINR(deliveryFee)}
              </span>
            </div>
            {subtotal !== null && subtotal < studioConfig.freeDeliveryThreshold && (
              <p className="text-xs text-[#9E7B38]">
                Add {formatINR(studioConfig.freeDeliveryThreshold - subtotal)} more for free studio delivery.
              </p>
            )}
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-sm font-semibold text-[#123D2A]">Total Price</span>
            <span
              className={`font-display font-bold tabular-nums ${
                grandTotal === null ? 'text-sm text-[#9E7B38]' : 'text-2xl text-[#123D2A]'
              }`}
            >
              {formatINR(grandTotal)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate('checkout')}
            className="w-full py-3.5 px-5 rounded-lg bg-[#123D2A] text-[#F8F5EC] hover:bg-[#0C2B1D] font-semibold text-sm inline-flex items-center justify-center gap-2 min-h-[48px]"
          >
            Proceed to Checkout
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>
      </div>
    </div>
  );
}
