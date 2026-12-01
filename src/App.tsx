import { MotionConfig } from 'motion/react';
import { X } from 'lucide-react';
import { AccountPage } from './components/AccountPage';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { CartPage } from './components/CartPage';
import { CheckoutPage } from './components/CheckoutPage';
import { CombosPage } from './components/CombosPage';
import { EditingStudioPage } from './components/EditingStudioPage';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { Navbar } from './components/Navbar';
import { OrdersAndTrackingPage } from './components/OrdersAndTrackingPage';
import { ShopPage } from './components/ShopPage';
import { StudioPage } from './components/StudioPage';
import { StoreProvider, useStore } from './context/StoreContext';

function PixoraShell() {
  const { route, toasts, dismissToast } = useStore();

  const renderPage = () => {
    switch (route) {
      case 'home':
        return <HomePage />;
      case 'shop':
        return <ShopPage mode="all" />;
      case 'frames':
        return <ShopPage mode="frames" />;
      case 'albums':
        return <ShopPage mode="albums" />;
      case 'calendars':
        return <ShopPage mode="calendars" />;
      case 'polaroids':
        return <ShopPage mode="polaroids" />;
      case 'combos':
        return <CombosPage />;
      case 'studio':
        return <StudioPage />;
      case 'editing':
        return <EditingStudioPage />;
      case 'cart':
        return <CartPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'orders':
        return <OrdersAndTrackingPage mode="orders" />;
      case 'tracking':
        return <OrdersAndTrackingPage mode="tracking" />;
      case 'account':
        return <AccountPage />;
      case 'admin':
        return <AdminDashboardPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5EC] text-[#123D2A]">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />

      {/* Accessible Toast Notifications */}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm w-full px-4 sm:px-0"
          role="status"
          aria-live="polite"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="bg-[#123D2A] text-[#F8F5EC] border border-[#C6A15B]/40 rounded-xl px-4 py-3 shadow-lg flex items-center justify-between gap-3 text-xs font-medium"
            >
              <span>{toast.text}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-[#C6A15B] hover:text-white shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <PixoraShell />
      </StoreProvider>
    </MotionConfig>
  );
}
