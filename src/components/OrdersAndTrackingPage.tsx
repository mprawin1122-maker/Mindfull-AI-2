import React, { useState } from 'react';
import { Check, MessageCircle, Package, RefreshCw, Search } from 'lucide-react';
import { ORDER_STATUS_PIPELINE } from '../data/catalogData';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/pricing';
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from '../utils/whatsapp';

interface OrdersAndTrackingPageProps {
  mode: 'orders' | 'tracking';
}

export function OrdersAndTrackingPage({ mode }: OrdersAndTrackingPageProps) {
  const { orders, reorderToCart, studioConfig, navigate } = useStore();
  const [orderIdQuery, setOrderIdQuery] = useState(orders[0]?.orderId ?? '');
  const [phoneQuery, setPhoneQuery] = useState(orders[0]?.customer.phone ?? '');
  const [trackedOrderId, setTrackedOrderId] = useState<string>(orders[0]?.orderId ?? '');
  const [lookupError, setLookupError] = useState<string | null>(null);

  const handleTrackSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    const idNorm = orderIdQuery.trim().toUpperCase();
    const phoneNorm = phoneQuery.replace(/\D/g, '');
    const found = orders.find(
      (o) =>
        o.orderId.toUpperCase() === idNorm &&
        o.customer.phone.replace(/\D/g, '') === phoneNorm
    );
    if (!found) {
      setLookupError('No matching order found. Please verify both Order ID and customer mobile number.');
      return;
    }
    setTrackedOrderId(found.orderId);
  };

  const trackedOrder = orders.find((o) => o.orderId === trackedOrderId) ?? orders[0] ?? null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="pb-6 border-b border-[#E8E6DF] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9E7B38]">
            8-Stage Studio Production & Delivery Tracking
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#123D2A] mt-1">
            {mode === 'tracking' ? 'Track Your Order' : 'My Orders'}
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => navigate('orders')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg border ${
              mode === 'orders'
                ? 'bg-[#123D2A] text-[#F8F5EC] border-[#123D2A]'
                : 'bg-white text-[#123D2A] border-[#E8E6DF]'
            }`}
          >
            All Orders
          </button>
          <button
            type="button"
            onClick={() => navigate('tracking')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg border ${
              mode === 'tracking'
                ? 'bg-[#123D2A] text-[#F8F5EC] border-[#123D2A]'
                : 'bg-white text-[#123D2A] border-[#E8E6DF]'
            }`}
          >
            Order Lookup
          </button>
        </div>
      </div>

      {/* Order Lookup Form */}
      <section className="bg-white rounded-2xl border border-[#E8E6DF] p-6 space-y-5">
        <form onSubmit={handleTrackSearch} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-[#52635A] mb-1">Order ID</label>
            <input
              type="text"
              value={orderIdQuery}
              onChange={(e) => setOrderIdQuery(e.target.value)}
              placeholder="e.g. PXR-2026-1042"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF] font-mono"
            />
          </div>
          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-[#52635A] mb-1">
              Customer Mobile Number
            </label>
            <input
              type="tel"
              value={phoneQuery}
              onChange={(e) => setPhoneQuery(e.target.value)}
              placeholder="e.g. 9820411290"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF] tabular-nums"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-[#123D2A] text-[#F8F5EC] text-sm font-semibold inline-flex items-center justify-center gap-1.5 min-h-[42px]"
            >
              <Search className="w-4 h-4" />
              Track
            </button>
          </div>
        </form>

        {lookupError && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2">
            {lookupError}
          </p>
        )}

        {/* Active 8-Stage Tracker */}
        {trackedOrder && (
          <div className="pt-4 border-t border-[#E8E6DF] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#52635A]">
                  Tracking Order <span className="font-mono font-semibold text-[#123D2A]">{trackedOrder.orderId}</span> · {trackedOrder.customer.name}
                </p>
                <p className="font-display text-2xl font-bold text-[#123D2A]">
                  Current Stage: {trackedOrder.status}
                </p>
              </div>
              <span className="text-sm font-semibold tabular-nums text-[#123D2A]">
                {formatINR(trackedOrder.grandTotal)}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
              {ORDER_STATUS_PIPELINE.map((stage, idx) => {
                const currentIdx = ORDER_STATUS_PIPELINE.indexOf(trackedOrder.status);
                const done = idx <= currentIdx;
                const isCurrent = idx === currentIdx;
                return (
                  <div
                    key={stage}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      isCurrent
                        ? 'bg-[#123D2A] text-[#F8F5EC] border-[#123D2A]'
                        : done
                          ? 'bg-[#F8F5EC] text-[#123D2A] border-[#C6A15B]'
                          : 'bg-white text-[#52635A] border-[#E8E6DF]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                      <span>0{idx + 1}</span>
                      {done && <Check className="w-3.5 h-3.5 text-[#C6A15B]" />}
                    </div>
                    <p className="text-xs font-semibold leading-snug">{stage}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Orders List */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
          Recent & Submitted Orders
        </h2>

        {orders.map((order) => {
          const waMsg = buildWhatsAppOrderMessage(order);
          const waUrl = buildWhatsAppUrl(studioConfig, waMsg);

          return (
            <article
              key={order.orderId}
              className="bg-white rounded-2xl border border-[#E8E6DF] p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E8E6DF]">
                <div className="flex items-center gap-3">
                  <Package className="w-5 h-5 text-[#123D2A]" />
                  <div>
                    <p className="font-mono text-sm font-semibold text-[#123D2A]">
                      {order.orderId}
                    </p>
                    <p className="text-xs text-[#52635A]">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}{' '}
                      · {order.customer.name} · {order.status}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold tabular-nums text-[#123D2A] mr-2">
                    {formatINR(order.grandTotal)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderIdQuery(order.orderId);
                      setPhoneQuery(order.customer.phone);
                      setTrackedOrderId(order.orderId);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E8E6DF] text-[#123D2A] hover:bg-[#F8F5EC]"
                  >
                    Track Progress
                  </button>
                  <button
                    type="button"
                    onClick={() => reorderToCart(order)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#123D2A]/25 text-[#123D2A] hover:bg-[#F8F5EC] inline-flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Reorder
                  </button>
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#123D2A] text-[#F8F5EC] inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3 h-3 text-[#C6A15B]" />
                      WhatsApp
                    </a>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 p-3 rounded-xl bg-[#F8F5EC]/60 border border-[#E8E6DF]"
                  >
                    <img
                      src={item.photos[0]?.dataUrl ?? item.image}
                      alt={item.productName}
                      className="w-14 h-14 rounded-lg object-cover border border-[#E8E6DF] shrink-0"
                    />
                    <div className="text-xs space-y-0.5">
                      <p className="font-semibold text-[#123D2A]">
                        {item.productName} × {item.quantity}
                      </p>
                      <p className="text-[#52635A]">
                        {item.customization.size} · {item.customization.frameColour} ·{' '}
                        {item.customization.finish}
                      </p>
                      {item.customization.giftMessage && (
                        <p className="text-[#9E7B38] italic">
                          "{item.customization.giftMessage}"
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
