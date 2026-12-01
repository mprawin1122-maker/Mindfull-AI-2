import { Lock } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function Footer() {
  const { navigate } = useStore();

  return (
    <footer className="bg-[#123D2A] text-[#F8F5EC] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-display text-3xl font-bold tracking-tight text-[#F8F5EC]"
          >
            PIXORA
          </button>
          <p className="text-sm text-[#F8F5EC]/80 leading-relaxed">
            Your Photos. Your Choices. Your Memories. Handcrafted photo prints, archival albums, frames, and curated keepsakes.
          </p>
          <div className="flex items-start gap-2 pt-2 text-xs text-[#C6A15B]">
            <Lock className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>
              Customer photographs are private, encrypted in transit, and never shown in public galleries.
            </span>
          </div>
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold text-[#C6A15B] mb-3">
            Studio Collections
          </h3>
          <ul className="space-y-2 text-sm text-[#F8F5EC]/85">
            <li>
              <button type="button" onClick={() => navigate('frames')} className="hover:text-[#C6A15B]">
                Photo Frames
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('polaroids')} className="hover:text-[#C6A15B]">
                Polaroid Prints
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('calendars')} className="hover:text-[#C6A15B]">
                Photo Calendars
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('albums')} className="hover:text-[#C6A15B]">
                Photo Albums
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('combos')} className="hover:text-[#C6A15B]">
                Combo Collections
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold text-[#C6A15B] mb-3">
            Create & Services
          </h3>
          <ul className="space-y-2 text-sm text-[#F8F5EC]/85">
            <li>
              <button type="button" onClick={() => navigate('studio')} className="hover:text-[#C6A15B]">
                Photo Customization Studio
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('editing')} className="hover:text-[#C6A15B]">
                Photo Editing Services
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('shop')} className="hover:text-[#C6A15B]">
                Shop All Products
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('cart')} className="hover:text-[#C6A15B]">
                Shopping Cart
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold text-[#C6A15B] mb-3">
            Orders & Studio Console
          </h3>
          <ul className="space-y-2 text-sm text-[#F8F5EC]/85">
            <li>
              <button type="button" onClick={() => navigate('tracking')} className="hover:text-[#C6A15B]">
                Track Your Order
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('orders')} className="hover:text-[#C6A15B]">
                My Orders
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('account')} className="hover:text-[#C6A15B]">
                Customer Account & Wishlist
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('admin')} className="hover:text-[#C6A15B]">
                Admin Dashboard
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F8F5EC]/70">
          <p>© {new Date().getFullYear()} PIXORA Personalized Photo Studio. All rights reserved.</p>
          <p>Archival Printing · Private Photo Handling · Made in India</p>
        </div>
      </div>
    </footer>
  );
}
