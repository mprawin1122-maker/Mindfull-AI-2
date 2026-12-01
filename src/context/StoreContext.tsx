import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_ORDERS, INITIAL_PRODUCTS } from '../data/catalogData';
import { safeLoadJson, safeSaveJson } from '../services/storageService';
import {
  CartItem,
  CustomerDetails,
  EditingRequest,
  OrderRecord,
  OrderStatus,
  PageRoute,
  PaymentMethod,
  ProductCategory,
  ProductItem,
  SavedAddress,
  StudioConfig,
  UserAccount,
} from '../types/pixora';

interface ToastMessage {
  id: string;
  text: string;
  tone?: 'success' | 'info' | 'warning';
}

interface StoreContextValue {
  route: PageRoute;
  navigate: (next: PageRoute, options?: { productForStudio?: ProductItem; categoryFilter?: ProductCategory | 'all' }) => void;
  studioSeedProduct: ProductItem | null;
  setStudioSeedProduct: (p: ProductItem | null) => void;
  shopCategoryFilter: ProductCategory | 'all';
  setShopCategoryFilter: (c: ProductCategory | 'all') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  products: ProductItem[];
  addProduct: (product: ProductItem) => void;
  updateProduct: (product: ProductItem) => void;
  deleteProduct: (productId: string) => void;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  updateCartItem: (item: CartItem) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => void;
  recentlyViewedIds: string[];
  markProductViewed: (productId: string) => void;
  orders: OrderRecord[];
  lastPlacedOrder: OrderRecord | null;
  placeOrder: (params: {
    customer: CustomerDetails;
    paymentMethod: PaymentMethod;
  }) => OrderRecord;
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  reorderToCart: (order: OrderRecord) => void;
  editingRequests: EditingRequest[];
  submitEditingRequest: (req: Omit<EditingRequest, 'id' | 'createdAt' | 'status'>) => EditingRequest;
  updateEditingStatus: (id: string, status: EditingRequest['status']) => void;
  account: UserAccount | null;
  signUp: (name: string, email: string, phone: string) => void;
  signIn: (email: string, phone?: string) => void;
  signOut: () => void;
  updateProfile: (name: string, email: string, phone: string) => void;
  saveAddress: (address: Omit<SavedAddress, 'id'>) => void;
  deleteAddress: (addressId: string) => void;
  studioConfig: StudioConfig;
  updateStudioConfig: (next: Partial<StudioConfig>) => void;
  toasts: ToastMessage[];
  notify: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEYS = {
  products: 'pixora_products_v1',
  cart: 'pixora_cart_v1',
  wishlist: 'pixora_wishlist_v1',
  recentlyViewed: 'pixora_recent_v1',
  orders: 'pixora_orders_v1',
  editingRequests: 'pixora_editing_v1',
  account: 'pixora_account_v1',
  config: 'pixora_config_v1',
};

const VALID_ROUTES = new Set<PageRoute>([
  'home',
  'shop',
  'frames',
  'albums',
  'calendars',
  'polaroids',
  'combos',
  'studio',
  'editing',
  'cart',
  'checkout',
  'orders',
  'tracking',
  'account',
  'admin',
]);

function readInitialRoute(): PageRoute {
  const hash = window.location.hash.replace('#/', '').replace('#', '') as PageRoute;
  return VALID_ROUTES.has(hash) ? hash : 'home';
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<PageRoute>(readInitialRoute);
  const [studioSeedProduct, setStudioSeedProduct] = useState<ProductItem | null>(null);
  const [shopCategoryFilter, setShopCategoryFilter] = useState<ProductCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [products, setProducts] = useState<ProductItem[]>(() =>
    safeLoadJson<ProductItem[]>(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    safeLoadJson<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    safeLoadJson<string[]>(STORAGE_KEYS.wishlist, ['frame-12x8', 'combo-family-collection'])
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    safeLoadJson<string[]>(STORAGE_KEYS.recentlyViewed, ['frame-12x8', 'polaroid-10', 'calendar-3p'])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    safeLoadJson<OrderRecord[]>(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [lastPlacedOrder, setLastPlacedOrder] = useState<OrderRecord | null>(null);
  const [editingRequests, setEditingRequests] = useState<EditingRequest[]>(() =>
    safeLoadJson<EditingRequest[]>(STORAGE_KEYS.editingRequests, [])
  );
  const [account, setAccount] = useState<UserAccount | null>(() =>
    safeLoadJson<UserAccount | null>(STORAGE_KEYS.account, null)
  );
  const [studioConfig, setStudioConfig] = useState<StudioConfig>(() =>
    safeLoadJson<StudioConfig>(STORAGE_KEYS.config, {
      whatsappNumber: '',
      freeDeliveryThreshold: 999,
      standardDeliveryFee: 79,
    })
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const onHashChange = () => setRoute(readInitialRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => safeSaveJson(STORAGE_KEYS.products, products), [products]);
  useEffect(() => safeSaveJson(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => safeSaveJson(STORAGE_KEYS.wishlist, wishlistIds), [wishlistIds]);
  useEffect(() => safeSaveJson(STORAGE_KEYS.recentlyViewed, recentlyViewedIds), [recentlyViewedIds]);
  useEffect(() => safeSaveJson(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => safeSaveJson(STORAGE_KEYS.editingRequests, editingRequests), [editingRequests]);
  useEffect(() => safeSaveJson(STORAGE_KEYS.account, account), [account]);
  useEffect(() => safeSaveJson(STORAGE_KEYS.config, studioConfig), [studioConfig]);

  const notify = (text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const navigate = (
    next: PageRoute,
    options?: { productForStudio?: ProductItem; categoryFilter?: ProductCategory | 'all' }
  ) => {
    if (options?.productForStudio) {
      setStudioSeedProduct(options.productForStudio);
    }
    if (options?.categoryFilter) {
      setShopCategoryFilter(options.categoryFilter);
    }
    setRoute(next);
    window.location.hash = `#/${next}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addProduct = (product: ProductItem) => {
    setProducts((prev) => [product, ...prev]);
    notify(`Added "${product.name}" to catalogue.`);
  };

  const updateProduct = (updated: ProductItem) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    notify(`Updated "${updated.name}".`);
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    notify('Product removed from catalogue.', 'info');
  };

  const addToCart = (item: CartItem) => {
    setCart((prev) => [item, ...prev]);
    notify(`Added "${item.productName}" to cart.`);
  };

  const updateCartItem = (updated: CartItem) => {
    setCart((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    notify('Cart item updated.');
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
    notify('Removed item from cart.', 'info');
  };

  const updateCartQuantity = (itemId: string, quantity: number) => {
    const safeQty = Math.max(1, quantity);
    setCart((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, quantity: safeQty } : item))
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      notify(exists ? 'Removed from wishlist.' : 'Saved to wishlist.', 'info');
      return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
    });
  };

  const markProductViewed = (productId: string) => {
    setRecentlyViewedIds((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 6));
  };

  const placeOrder = ({
    customer,
    paymentMethod,
  }: {
    customer: CustomerDetails;
    paymentMethod: PaymentMethod;
  }): OrderRecord => {
    const orderId = `PXR-2026-${Math.floor(1050 + Math.random() * 8900)}`;
    const now = new Date().toISOString();
    const hasUnconfirmedPricing = cart.some(
      (item) => item.priceBreakdown.requiresConfirmation || item.priceBreakdown.grandTotal === null
    );

    const subtotal = hasUnconfirmedPricing
      ? null
      : cart.reduce((sum, item) => {
          const itemBase =
            (item.priceBreakdown.grandTotal ?? 0) - item.priceBreakdown.deliveryFee;
          return sum + itemBase * item.quantity;
        }, 0);

    const deliveryFee =
      subtotal !== null && subtotal >= studioConfig.freeDeliveryThreshold
        ? 0
        : studioConfig.standardDeliveryFee;

    const grandTotal = subtotal !== null ? subtotal + deliveryFee : null;

    const newOrder: OrderRecord = {
      orderId,
      createdAt: now,
      status: 'Order Placed',
      statusHistory: [
        {
          status: 'Order Placed',
          updatedAt: now,
          note:
            cart.some((i) => i.photos.length > 0)
              ? 'Order received with private customer photographs.'
              : 'Order received. Studio ready for photo confirmation.',
        },
      ],
      customer,
      items: cart,
      subtotal,
      deliveryFee,
      grandTotal,
      hasUnconfirmedPricing,
      paymentMethod,
      paymentStatus:
        paymentMethod === 'Cash on Delivery (COD)'
          ? 'COD Selected'
          : paymentMethod === 'Online Gateway (Integration Ready)'
            ? 'Awaiting Gateway'
            : 'Pending Confirmation',
      customerAccountId: account?.id,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setLastPlacedOrder(newOrder);
    clearCart();
    notify(`Order ${orderId} placed successfully.`);
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus, note?: string) => {
    const now = new Date().toISOString();
    setOrders((prev) =>
      prev.map((order) => {
        if (order.orderId !== orderId) return order;
        return {
          ...order,
          status,
          statusHistory: [
            ...order.statusHistory,
            { status, updatedAt: now, note: note || `Status updated to ${status}.` },
          ],
        };
      })
    );
    notify(`Order ${orderId} updated to ${status}.`);
  };

  const reorderToCart = (order: OrderRecord) => {
    const cloned = order.items.map((item) => ({
      ...item,
      id: `cart_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    }));
    setCart((prev) => [...cloned, ...prev]);
    notify(`Added ${cloned.length} item(s) from ${order.orderId} to cart.`);
    navigate('cart');
  };

  const submitEditingRequest = (
    req: Omit<EditingRequest, 'id' | 'createdAt' | 'status'>
  ): EditingRequest => {
    const newReq: EditingRequest = {
      ...req,
      id: `EDIT-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      status: 'Submitted',
    };
    setEditingRequests((prev) => [newReq, ...prev]);
    notify(`Editing request ${newReq.id} submitted to PIXORA retouchers.`);
    return newReq;
  };

  const updateEditingStatus = (id: string, status: EditingRequest['status']) => {
    setEditingRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
    notify(`Editing request ${id} marked as ${status}.`);
  };

  const signUp = (name: string, email: string, phone: string) => {
    const nextAcc: UserAccount = {
      id: `cust_${Date.now()}`,
      name,
      email,
      phone,
      addresses: [],
      createdAt: new Date().toISOString(),
    };
    setAccount(nextAcc);
    notify(`Welcome to PIXORA, ${name}.`);
  };

  const signIn = (email: string, phone = '') => {
    const existing = safeLoadJson<UserAccount | null>(STORAGE_KEYS.account, null);
    if (existing && existing.email.toLowerCase() === email.toLowerCase()) {
      setAccount(existing);
      notify(`Signed in as ${existing.name}.`);
      return;
    }
    const derivedName = email.split('@')[0].replace(/[._]/g, ' ');
    const prettyName = derivedName.charAt(0).toUpperCase() + derivedName.slice(1);
    setAccount({
      id: `cust_${Date.now()}`,
      name: prettyName || 'PIXORA Customer',
      email,
      phone: phone || '9820411290',
      addresses: [],
      createdAt: new Date().toISOString(),
    });
    notify(`Signed in to demo customer session.`);
  };

  const signOut = () => {
    setAccount(null);
    notify('Signed out.', 'info');
  };

  const updateProfile = (name: string, email: string, phone: string) => {
    setAccount((prev) => (prev ? { ...prev, name, email, phone } : null));
    notify('Profile details saved.');
  };

  const saveAddress = (address: Omit<SavedAddress, 'id'>) => {
    setAccount((prev) => {
      if (!prev) return null;
      const newAddr: SavedAddress = { ...address, id: `addr_${Date.now()}` };
      return { ...prev, addresses: [newAddr, ...prev.addresses] };
    });
    notify('Address saved to account.');
  };

  const deleteAddress = (addressId: string) => {
    setAccount((prev) =>
      prev ? { ...prev, addresses: prev.addresses.filter((a) => a.id !== addressId) } : null
    );
    notify('Address deleted.', 'info');
  };

  const updateStudioConfig = (next: Partial<StudioConfig>) => {
    setStudioConfig((prev) => ({ ...prev, ...next }));
    notify('Studio configuration saved.');
  };

  const value = useMemo<StoreContextValue>(
    () => ({
      route,
      navigate,
      studioSeedProduct,
      setStudioSeedProduct,
      shopCategoryFilter,
      setShopCategoryFilter,
      searchQuery,
      setSearchQuery,
      products,
      addProduct,
      updateProduct,
      deleteProduct,
      cart,
      addToCart,
      updateCartItem,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      wishlistIds,
      toggleWishlist,
      recentlyViewedIds,
      markProductViewed,
      orders,
      lastPlacedOrder,
      placeOrder,
      updateOrderStatus,
      reorderToCart,
      editingRequests,
      submitEditingRequest,
      updateEditingStatus,
      account,
      signUp,
      signIn,
      signOut,
      updateProfile,
      saveAddress,
      deleteAddress,
      studioConfig,
      updateStudioConfig,
      toasts,
      notify,
      dismissToast,
    }),
    [
      route,
      studioSeedProduct,
      shopCategoryFilter,
      searchQuery,
      products,
      cart,
      wishlistIds,
      recentlyViewedIds,
      orders,
      lastPlacedOrder,
      editingRequests,
      account,
      studioConfig,
      toasts,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
