import React, { useState } from 'react';
import { CheckCircle2, CreditCard, MessageCircle, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CustomerDetails, OrderRecord, PaymentMethod } from '../types/pixora';
import { formatINR } from '../utils/pricing';
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from '../utils/whatsapp';

export function CheckoutPage() {
  const {
    cart,
    account,
    placeOrder,
    navigate,
    studioConfig,
  } = useStore();

  const [customer, setCustomer] = useState<CustomerDetails>({
    name: account?.name ?? '',
    phone: account?.phone ?? '',
    email: account?.email ?? '',
    address: account?.addresses[0]?.address ?? '',
    city: account?.addresses[0]?.city ?? '',
    pincode: account?.addresses[0]?.pincode ?? '',
    deliveryInstructions: '',
  });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery (COD)');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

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
      : studioConfig.standardDeliveryFee;

  const grandTotal = subtotal !== null ? subtotal + deliveryFee : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!customer.name.trim() || !customer.phone.trim() || !customer.address.trim() || !customer.city.trim() || !customer.pincode.trim()) {
      setFormError('Please complete all required delivery fields.');
      return;
    }
    const order = placeOrder({ customer, paymentMethod });
    setConfirmedOrder(order);
  };

  if (confirmedOrder) {
    const waMessage = buildWhatsAppOrderMessage(confirmedOrder);
    const waUrl = buildWhatsAppUrl(studioConfig, waMessage);

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <div className="bg-white rounded-2xl border border-[#E8E6DF] p-8 space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#123D2A] text-[#C6A15B] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#9E7B38]">Order Confirmed</p>
              <h1 className="font-display text-3xl font-bold text-[#123D2A] mt-0.5">
                Thank you, {confirmedOrder.customer.name}
              </h1>
              <p className="text-sm text-[#52635A] mt-1">
                Order <span className="font-mono font-semibold text-[#123D2A]">{confirmedOrder.orderId}</span> has been placed. Current status: <span className="font-semibold text-[#123D2A]">{confirmedOrder.status}</span>.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-[#F8F5EC] border border-[#E8E6DF] p-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-[#52635A]">Order ID</span>
              <span className="font-mono font-semibold text-[#123D2A]">{confirmedOrder.orderId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52635A]">Payment Option</span>
              <span className="font-medium text-[#123D2A]">{confirmedOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52635A]">Delivery Address</span>
              <span className="font-medium text-[#123D2A] text-right">
                {confirmedOrder.customer.address}, {confirmedOrder.customer.city} — {confirmedOrder.customer.pincode}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E8E6DF] font-semibold">
              <span className="text-[#123D2A]">Total Amount</span>
              <span className="tabular-nums text-[#123D2A]">
                {formatINR(confirmedOrder.grandTotal)}
              </span>
            </div>
          </div>

          {/* WhatsApp Order Support */}
          <div className="rounded-xl border border-[#123D2A]/20 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#123D2A]">
              <MessageCircle className="w-4 h-4 text-[#123D2A]" />
              Send Order Details via WhatsApp
            </div>
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#123D2A] text-[#F8F5EC] text-sm font-semibold hover:bg-[#0C2B1D]"
              >
                <MessageCircle className="w-4 h-4 text-[#C6A15B]" />
                Send Order on WhatsApp
              </a>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-[#52635A]">
                  Business WhatsApp number is not configured yet. Store owners can add their WhatsApp number in Admin Dashboard → Studio Settings. Here is your ready-to-send order summary:
                </p>
                <pre className="text-xs bg-[#F8F5EC] border border-[#E8E6DF] rounded-lg p-3 whitespace-pre-wrap font-mono text-[#123D2A]">
                  {waMessage}
                </pre>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('tracking')}
              className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#123D2A] text-[#F8F5EC]"
            >
              Track Order Status
            </button>
            <button
              type="button"
              onClick={() => navigate('orders')}
              className="px-5 py-2.5 text-sm font-semibold rounded-lg border border-[#123D2A]/25 text-[#123D2A]"
            >
              View My Orders
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#123D2A]">No Items in Cart</h1>
        <p className="text-sm text-[#52635A]">Add customized photo products before checking out.</p>
        <button
          type="button"
          onClick={() => navigate('studio')}
          className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#123D2A] text-[#F8F5EC]"
        >
          Go to Photo Studio
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="pb-6 border-b border-[#E8E6DF]">
        <p className="text-xs font-medium text-[#9E7B38]">Delivery & Order Confirmation</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#123D2A] mt-1">
          Checkout
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Customer Details */}
          <div className="bg-white rounded-2xl border border-[#E8E6DF] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
                01. Customer & Delivery Details
              </h2>
              {account && account.addresses.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const saved = account.addresses[0];
                    setCustomer((c) => ({
                      ...c,
                      name: saved.name,
                      phone: saved.phone,
                      address: saved.address,
                      city: saved.city,
                      pincode: saved.pincode,
                    }));
                  }}
                  className="text-xs font-semibold text-[#9E7B38] underline"
                >
                  Use Saved Address
                </button>
              )}
            </div>

            {formError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={customer.name}
                  onChange={(e) => setCustomer((c) => ({ ...c, name: e.target.value }))}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={customer.phone}
                  onChange={(e) => setCustomer((c) => ({ ...c, phone: e.target.value }))}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF] tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#52635A] mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={customer.email}
                onChange={(e) => setCustomer((c) => ({ ...c, email: e.target.value }))}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#52635A] mb-1">
                Street Address *
              </label>
              <textarea
                rows={2}
                required
                value={customer.address}
                onChange={(e) => setCustomer((c) => ({ ...c, address: e.target.value }))}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={customer.city}
                  onChange={(e) => setCustomer((c) => ({ ...c, city: e.target.value }))}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1">Pincode *</label>
                <input
                  type="text"
                  required
                  value={customer.pincode}
                  onChange={(e) => setCustomer((c) => ({ ...c, pincode: e.target.value }))}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF] tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#52635A] mb-1">
                Delivery Instructions (Optional)
              </label>
              <input
                type="text"
                value={customer.deliveryInstructions}
                onChange={(e) =>
                  setCustomer((c) => ({ ...c, deliveryInstructions: e.target.value }))
                }
                placeholder="Landmark, preferred delivery timing, or gift wrap note"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF]"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl border border-[#E8E6DF] p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
              02. Payment Method
            </h2>
            <p className="text-xs text-[#52635A]">
              Select your preferred payment method. No online card charge is processed automatically in this storefront; order & payment confirmation is handled cleanly with the studio.
            </p>

            <div className="space-y-2.5">
              {(
                [
                  {
                    method: 'Cash on Delivery (COD)' as PaymentMethod,
                    desc: 'Pay in cash or UPI upon delivery after quality check.',
                    icon: Truck,
                  },
                  {
                    method: 'UPI Payment (Confirmation Pending)' as PaymentMethod,
                    desc: 'UPI ID / QR shared by studio upon order & proof verification.',
                    icon: ShieldCheck,
                  },
                  {
                    method: 'Online Gateway (Integration Ready)' as PaymentMethod,
                    desc: 'Prepared for Razorpay / Stripe gateway integration.',
                    icon: CreditCard,
                  },
                ]
              ).map((opt) => {
                const Icon = opt.icon;
                const active = paymentMethod === opt.method;
                return (
                  <label
                    key={opt.method}
                    className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${
                      active
                        ? 'border-[#123D2A] bg-[#F8F5EC]'
                        : 'border-[#E8E6DF] hover:border-[#123D2A]/30'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment-method"
                      checked={active}
                      onChange={() => setPaymentMethod(opt.method)}
                      className="mt-1 accent-[#123D2A]"
                    />
                    <Icon className="w-4 h-4 text-[#123D2A] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#123D2A]">{opt.method}</p>
                      <p className="text-xs text-[#52635A]">{opt.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5 bg-white rounded-2xl border border-[#E8E6DF] p-6 space-y-4 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl font-semibold text-[#123D2A]">Order Summary</h2>
          <div className="divide-y divide-[#E8E6DF]">
            {cart.map((item) => (
              <div key={item.id} className="py-3 flex justify-between gap-3 text-sm">
                <div>
                  <p className="font-semibold text-[#123D2A]">
                    {item.productName} × {item.quantity}
                  </p>
                  <p className="text-xs text-[#52635A]">
                    {item.customization.size} · {item.photos.length} photo(s) attached
                  </p>
                </div>
                <span className="tabular-nums font-medium text-[#123D2A] shrink-0">
                  {formatINR(
                    item.priceBreakdown.grandTotal !== null
                      ? (item.priceBreakdown.grandTotal - item.priceBreakdown.deliveryFee) *
                          item.quantity
                      : null
                  )}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm border-t border-[#E8E6DF] pt-4 tabular-nums">
            <div className="flex justify-between">
              <span className="text-[#52635A]">Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#52635A]">Delivery</span>
              <span>{deliveryFee === 0 ? 'Free' : formatINR(deliveryFee)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E8E6DF] font-semibold text-base">
              <span>Grand Total</span>
              <span className={grandTotal === null ? 'text-xs text-[#9E7B38]' : ''}>
                {formatINR(grandTotal)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-5 rounded-lg bg-[#123D2A] text-[#F8F5EC] hover:bg-[#0C2B1D] font-semibold text-sm min-h-[48px]"
          >
            Place Custom Order
          </button>
        </aside>
      </form>
    </div>
  );
}
