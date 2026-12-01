import { useState } from 'react';
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PageRoute } from '../types/pixora';

const PRIMARY_LINKS: { label: string; route: PageRoute }[] = [
  { label: 'Home', route: 'home' },
  { label: 'Shop', route: 'shop' },
  { label: 'Photo Studio', route: 'studio' },
  { label: 'Albums', route: 'albums' },
  { label: 'Frames', route: 'frames' },
  { label: 'Combos', route: 'combos' },
  { label: 'My Orders', route: 'orders' },
];

export function Navbar() {
  const {
    route,
    navigate,
    cart,
    wishlistIds,
    account,
    searchQuery,
    setSearchQuery,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate('shop', { categoryFilter: 'all' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F5EC]/95 backdrop-blur-md border-b border-[#E8E6DF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => navigate('home')}
          className="font-display text-2xl font-bold tracking-tight text-[#123D2A] whitespace-nowrap shrink-0 text-left"
        >
          PIXORA
        </button>

        {/* Zone 2: Primary Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
          {PRIMARY_LINKS.map((link) => {
            const active = route === link.route;
            return (
              <button
                key={link.route}
                type="button"
                onClick={() =>
                  navigate(link.route, {
                    categoryFilter: link.route === 'shop' ? 'all' : undefined,
                  })
                }
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  active
                    ? 'text-[#123D2A] border-[#C6A15B]'
                    : 'text-[#52635A] border-transparent hover:text-[#123D2A] hover:border-[#123D2A]/30'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Utility Icons & Mobile Drawer Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Search products"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#123D2A] hover:bg-[#E8E6DF]/70 transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => navigate('account')}
            aria-label={`Wishlist (${wishlistIds.length} saved)`}
            className="relative w-10 h-10 rounded-lg flex items-center justify-center text-[#123D2A] hover:bg-[#E8E6DF]/70 transition-colors"
          >
            <Heart className="w-4 h-4" />
            {wishlistIds.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#C6A15B] text-[#123D2A] text-[10px] font-bold flex items-center justify-center tabular-nums">
                {wishlistIds.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate('cart')}
            aria-label={`Shopping cart (${cartCount} items)`}
            className="relative w-10 h-10 rounded-lg flex items-center justify-center text-[#123D2A] hover:bg-[#E8E6DF]/70 transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#123D2A] text-[#F8F5EC] text-[10px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate('account')}
            aria-label={account ? `Account (${account.name})` : 'Customer Account'}
            className="hidden sm:flex w-10 h-10 rounded-lg items-center justify-center text-[#123D2A] hover:bg-[#E8E6DF]/70 transition-colors"
          >
            <User className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden w-10 h-10 rounded-lg flex items-center justify-center text-[#123D2A] hover:bg-[#E8E6DF]/70 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E8E6DF] bg-white">
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3"
          >
            <Search className="w-4 h-4 text-[#52635A] shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search frames, Polaroids, calendars, albums, or gift combos..."
              className="w-full text-sm text-[#123D2A] placeholder:text-[#52635A] bg-transparent focus:outline-none"
              autoFocus
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs text-[#52635A] hover:text-[#123D2A] whitespace-nowrap shrink-0"
              >
                Clear
              </button>
            )}
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#123D2A] text-[#F8F5EC] whitespace-nowrap shrink-0"
            >
              Search Shop
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Sheet */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E8E6DF] bg-[#F8F5EC] px-4 py-4 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {PRIMARY_LINKS.map((link) => (
              <button
                key={link.route}
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  navigate(link.route);
                }}
                className={`px-3 py-2.5 text-left text-sm font-medium rounded-lg ${
                  route === link.route
                    ? 'bg-[#123D2A] text-[#F8F5EC]'
                    : 'bg-white text-[#123D2A] border border-[#E8E6DF]'
                }`}
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate('editing');
              }}
              className="px-3 py-2.5 text-left text-sm font-medium rounded-lg bg-white text-[#123D2A] border border-[#E8E6DF]"
            >
              Photo Editing
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate('tracking');
              }}
              className="px-3 py-2.5 text-left text-sm font-medium rounded-lg bg-white text-[#123D2A] border border-[#E8E6DF]"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate('account');
              }}
              className="px-3 py-2.5 text-left text-sm font-medium rounded-lg bg-white text-[#123D2A] border border-[#E8E6DF]"
            >
              Account
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate('admin');
              }}
              className="px-3 py-2.5 text-left text-sm font-medium rounded-lg bg-white text-[#123D2A] border border-[#E8E6DF]"
            >
              Admin Studio
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
