import React, { useState } from 'react';
import { Heart, LogOut, MapPin, Package, Plus, Trash2, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/pricing';
import { ProductCard } from './ProductCard';

export function AccountPage() {
  const {
    account,
    signUp,
    signIn,
    signOut,
    updateProfile,
    saveAddress,
    deleteAddress,
    wishlistIds,
    products,
    orders,
    reorderToCart,
    navigate,
  } = useStore();

  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState(account?.name ?? '');
  const [email, setEmail] = useState(account?.email ?? '');
  const [phone, setPhone] = useState(account?.phone ?? '');

  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrPin, setAddrPin] = useState('');

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authTab === 'signup') {
      signUp(name.trim() || 'PIXORA Member', email.trim(), phone.trim());
    } else {
      signIn(email.trim(), phone.trim());
    }
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLine.trim() || !addrCity.trim() || !addrPin.trim()) return;
    saveAddress({
      label: addrLabel || 'Home',
      name: account?.name ?? 'Customer',
      phone: account?.phone ?? '',
      address: addrLine.trim(),
      city: addrCity.trim(),
      pincode: addrPin.trim(),
    });
    setAddrLine('');
    setAddrCity('');
    setAddrPin('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="pb-6 border-b border-[#E8E6DF] flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9E7B38]">
            Customer Account · Saved Addresses · Wishlist · Orders
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#123D2A] mt-1">
            {account ? `Welcome, ${account.name}` : 'Your PIXORA Account'}
          </h1>
        </div>
        {account && (
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-[#E8E6DF] bg-white text-[#123D2A] hover:bg-[#F8F5EC]"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        )}
      </div>

      {/* Authentication or Profile Section */}
      {!account ? (
        <section className="max-w-lg bg-white rounded-2xl border border-[#E8E6DF] p-6 sm:p-8 space-y-5">
          <div className="flex gap-2 p-1 rounded-xl bg-[#F8F5EC] border border-[#E8E6DF]">
            <button
              type="button"
              onClick={() => setAuthTab('login')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg ${
                authTab === 'login' ? 'bg-[#123D2A] text-[#F8F5EC]' : 'text-[#52635A]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('signup')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg ${
                authTab === 'signup' ? 'bg-[#123D2A] text-[#F8F5EC]' : 'text-[#52635A]'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authTab === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF]"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#52635A] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#52635A] mb-1">
                Mobile Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit phone number"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF] tabular-nums"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#123D2A] text-[#F8F5EC] text-sm font-semibold min-h-[44px]"
            >
              {authTab === 'login' ? 'Sign In to Demo Session' : 'Create Account'}
            </button>
            <p className="text-xs text-[#52635A]">
              Frontend demo session persisted locally; structured for future Firebase or Supabase authentication.
            </p>
          </form>
        </section>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Profile Editor */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E8E6DF] p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#123D2A] flex items-center gap-2">
              <User className="w-5 h-5 text-[#C6A15B]" />
              Profile Details
            </h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1">Name</label>
                <input
                  type="text"
                  defaultValue={account.name}
                  onBlur={(e) => updateProfile(e.target.value, account.email, account.phone)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#E8E6DF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1">Email</label>
                <input
                  type="email"
                  defaultValue={account.email}
                  onBlur={(e) => updateProfile(account.name, e.target.value, account.phone)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#E8E6DF]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1">Phone</label>
                <input
                  type="tel"
                  defaultValue={account.phone}
                  onBlur={(e) => updateProfile(account.name, account.email, e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#E8E6DF] tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* Saved Addresses */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E8E6DF] p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#123D2A] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#C6A15B]" />
              Saved Addresses
            </h2>

            {account.addresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {account.addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="p-3.5 rounded-xl bg-[#F8F5EC] border border-[#E8E6DF] flex justify-between gap-2"
                  >
                    <div className="text-xs space-y-0.5">
                      <p className="font-semibold text-[#123D2A]">{addr.label}</p>
                      <p className="text-[#52635A]">{addr.address}</p>
                      <p className="text-[#52635A]">
                        {addr.city} — {addr.pincode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteAddress(addr.id)}
                      aria-label="Delete saved address"
                      className="text-[#52635A] hover:text-red-700 self-start"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E8E6DF]">
              <input
                type="text"
                value={addrLabel}
                onChange={(e) => setAddrLabel(e.target.value)}
                placeholder="Label (e.g. Home, Studio)"
                className="px-3 py-2 text-xs rounded-lg border border-[#E8E6DF]"
              />
              <input
                type="text"
                value={addrPin}
                onChange={(e) => setAddrPin(e.target.value)}
                placeholder="Pincode"
                className="px-3 py-2 text-xs rounded-lg border border-[#E8E6DF] tabular-nums"
              />
              <input
                type="text"
                value={addrLine}
                onChange={(e) => setAddrLine(e.target.value)}
                placeholder="Street Address"
                className="sm:col-span-2 px-3 py-2 text-xs rounded-lg border border-[#E8E6DF]"
              />
              <input
                type="text"
                value={addrCity}
                onChange={(e) => setAddrCity(e.target.value)}
                placeholder="City"
                className="px-3 py-2 text-xs rounded-lg border border-[#E8E6DF]"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#123D2A] text-[#F8F5EC] inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Save Address
              </button>
            </form>
          </div>
        </section>
      )}

      {/* Wishlist */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#123D2A] flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#C6A15B]" />
            Saved Wishlist ({wishlistProducts.length})
          </h2>
          <button
            type="button"
            onClick={() => navigate('shop', { categoryFilter: 'all' })}
            className="text-xs font-semibold text-[#123D2A] underline"
          >
            Browse More
          </button>
        </div>

        {wishlistProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {wishlistProducts.map((p) => (
              <ProductCard key={`wish-${p.id}`} product={p} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#52635A] bg-white rounded-xl border border-[#E8E6DF] p-6">
            No items saved to your wishlist yet. Click the heart icon on any product card to save it here.
          </p>
        )}
      </section>

      {/* Previous Orders Quick Reorder */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#123D2A] flex items-center gap-2">
          <Package className="w-5 h-5 text-[#C6A15B]" />
          Previous Orders
        </h2>
        <div className="bg-white rounded-2xl border border-[#E8E6DF] divide-y divide-[#E8E6DF]">
          {orders.map((order) => (
            <div
              key={order.orderId}
              className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <p className="font-mono text-sm font-semibold text-[#123D2A]">{order.orderId}</p>
                <p className="text-xs text-[#52635A]">
                  {order.status} · {order.items.length} item(s) ·{' '}
                  <span className="tabular-nums">{formatINR(order.grandTotal)}</span>
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => navigate('tracking')}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E8E6DF]"
                >
                  Track
                </button>
                <button
                  type="button"
                  onClick={() => reorderToCart(order)}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#123D2A] text-[#F8F5EC]"
                >
                  Reorder
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
