import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Image as ImageIcon,
  Layers,
  Package,
  Plus,
  Search,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ORDER_STATUS_PIPELINE, STUDIO_IMAGES } from '../data/catalogData';
import { useStore } from '../context/StoreContext';
import { OrderStatus, ProductCategory, ProductItem } from '../types/pixora';
import { formatINR } from '../utils/pricing';

type AdminTab = 'overview' | 'orders' | 'catalogue' | 'editing' | 'settings';

export function AdminDashboardPage() {
  const {
    orders,
    updateOrderStatus,
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    editingRequests,
    updateEditingStatus,
    studioConfig,
    updateStudioConfig,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'All'>('All');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(orders[0]?.orderId ?? '');

  // Catalogue Editor state
  const [categoryFilter, setCategoryFilter] = useState<ProductCategory | 'all'>('all');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState<string>('');
  const [nameDraft, setNameDraft] = useState<string>('');

  // Add Product/Combo Form
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ProductCategory>('combos');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newIncluded, setNewIncluded] = useState('');

  // Settings draft
  const [waNumberDraft, setWaNumberDraft] = useState(studioConfig.whatsappNumber);
  const [freeThresholdDraft, setFreeThresholdDraft] = useState(
    String(studioConfig.freeDeliveryThreshold)
  );
  const [stdDeliveryDraft, setStdDeliveryDraft] = useState(
    String(studioConfig.standardDeliveryFee)
  );

  const metrics = useMemo(() => {
    const total = orders.length;
    const completed = orders.filter((o) => o.status === 'Delivered').length;
    const pending = total - completed;
    const revenue = orders.reduce((sum, o) => sum + (o.grandTotal ?? 0), 0);
    return { total, completed, pending, revenue };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      const matchStatus = statusFilter === 'All' || o.status === statusFilter;
      const matchQ =
        !q ||
        o.orderId.toLowerCase().includes(q) ||
        o.customer.name.toLowerCase().includes(q) ||
        o.customer.phone.includes(q);
      return matchStatus && matchQ;
    });
  }, [orders, orderSearch, statusFilter]);

  const inspectedOrder = orders.find((o) => o.orderId === selectedOrderId) ?? filteredOrders[0] ?? null;

  const filteredProducts = products.filter(
    (p) => categoryFilter === 'all' || p.category === categoryFilter
  );

  const handleSaveProductEdit = (product: ProductItem) => {
    const parsedPrice = priceDraft.trim() === '' ? null : Number(priceDraft);
    updateProduct({
      ...product,
      name: nameDraft.trim() || product.name,
      price: parsedPrice !== null && !Number.isNaN(parsedPrice) ? parsedPrice : null,
    });
    setEditingProductId(null);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const parsedPrice = newPrice.trim() === '' ? null : Number(newPrice);
    const created: ProductItem = {
      id: `${newCategory}-${Date.now()}`,
      name: newName.trim(),
      category: newCategory,
      subtitle: newSubtitle.trim() || 'PIXORA Studio Edition',
      description: newDesc.trim() || 'Custom personalized photo product crafted to order.',
      price: parsedPrice !== null && !Number.isNaN(parsedPrice) ? parsedPrice : null,
      image:
        newCategory === 'combos'
          ? STUDIO_IMAGES.combo
          : newCategory === 'albums'
            ? STUDIO_IMAGES.albums
            : newCategory === 'calendars'
              ? STUDIO_IMAGES.calendar
              : newCategory === 'polaroids'
                ? STUDIO_IMAGES.polaroids
                : STUDIO_IMAGES.frames,
      includedItems: newIncluded.trim()
        ? newIncluded
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined,
    };
    addProduct(created);
    setNewName('');
    setNewSubtitle('');
    setNewDesc('');
    setNewPrice('');
    setNewIncluded('');
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateStudioConfig({
      whatsappNumber: waNumberDraft.trim(),
      freeDeliveryThreshold: Number(freeThresholdDraft) || 999,
      standardDeliveryFee: Number(stdDeliveryDraft) || 79,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-[#E8E6DF] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9E7B38]">
            PIXORA Operations Console · Orders, Pricing & Photo Proofs
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#123D2A] mt-1">
            Studio Admin Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-xl border border-[#E8E6DF]">
          {(
            [
              { id: 'overview', label: 'Overview', icon: Layers },
              { id: 'orders', label: 'Orders', icon: Package },
              { id: 'catalogue', label: 'Products & Prices', icon: Edit3 },
              { id: 'editing', label: 'Editing Queue', icon: Sparkles },
              { id: 'settings', label: 'Settings', icon: Settings },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap ${
                  tab === item.id
                    ? 'bg-[#123D2A] text-[#F8F5EC]'
                    : 'text-[#52635A] hover:text-[#123D2A]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB: OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Orders', value: String(metrics.total) },
              { label: 'Pending / Active', value: String(metrics.pending) },
              { label: 'Delivered Orders', value: String(metrics.completed) },
              { label: 'Confirmed Revenue', value: formatINR(metrics.revenue) },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="bg-white rounded-2xl border border-[#E8E6DF] p-5 space-y-1"
              >
                <p className="text-xs text-[#52635A] font-medium">{kpi.label}</p>
                <p className="font-display text-3xl font-bold text-[#123D2A] tabular-nums">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-[#E8E6DF] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E8E6DF] flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#123D2A]">Recent Orders</h2>
              <button
                type="button"
                onClick={() => setTab('orders')}
                className="text-xs font-semibold text-[#123D2A] underline"
              >
                Manage All Orders
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F8F5EC] text-xs text-[#52635A] border-b border-[#E8E6DF]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Order ID</th>
                    <th className="py-3 px-4 font-semibold">Customer</th>
                    <th className="py-3 px-4 font-semibold">Items</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E6DF]">
                  {orders.slice(0, 6).map((o) => (
                    <tr
                      key={o.orderId}
                      onClick={() => {
                        setSelectedOrderId(o.orderId);
                        setTab('orders');
                      }}
                      className="hover:bg-[#F8F5EC]/60 cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono text-xs font-semibold">{o.orderId}</td>
                      <td className="py-3 px-4">{o.customer.name}</td>
                      <td className="py-3 px-4 text-xs text-[#52635A]">
                        {o.items.map((i) => i.productName).join(', ')}
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-[#123D2A]">{o.status}</td>
                      <td className="py-3 px-4 text-right tabular-nums font-semibold">
                        {formatINR(o.grandTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: ORDERS MANAGER */}
      {tab === 'orders' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E8E6DF] p-5 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[#52635A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search by Order ID, name, or phone..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#E8E6DF]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'All')}
              className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-[#E8E6DF] bg-white"
            >
              <option value="All">All Order Statuses</option>
              {ORDER_STATUS_PIPELINE.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <div className="divide-y divide-[#E8E6DF] max-h-[520px] overflow-y-auto">
              {filteredOrders.map((o) => {
                const active = inspectedOrder?.orderId === o.orderId;
                return (
                  <button
                    key={o.orderId}
                    type="button"
                    onClick={() => setSelectedOrderId(o.orderId)}
                    className={`w-full text-left py-3 px-3 rounded-lg transition-colors ${
                      active ? 'bg-[#123D2A] text-[#F8F5EC]' : 'hover:bg-[#F8F5EC]'
                    }`}
                  >
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="font-mono">{o.orderId}</span>
                      <span className="tabular-nums">{formatINR(o.grandTotal)}</span>
                    </div>
                    <p className={`text-xs mt-0.5 ${active ? 'text-[#F8F5EC]/80' : 'text-[#52635A]'}`}>
                      {o.customer.name} · {o.status}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E8E6DF] p-6 space-y-5">
            {inspectedOrder ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E8E6DF]">
                  <div>
                    <p className="font-mono text-sm font-bold text-[#123D2A]">
                      {inspectedOrder.orderId}
                    </p>
                    <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
                      {inspectedOrder.customer.name}
                    </h2>
                    <p className="text-xs text-[#52635A] mt-0.5 tabular-nums">
                      {inspectedOrder.customer.phone} · {inspectedOrder.customer.email}
                    </p>
                    <p className="text-xs text-[#52635A] mt-0.5">
                      {inspectedOrder.customer.address}, {inspectedOrder.customer.city} —{' '}
                      {inspectedOrder.customer.pincode}
                    </p>
                  </div>

                  <div className="space-y-1.5 min-w-[210px]">
                    <label className="block text-xs font-semibold text-[#52635A]">
                      Update Order Status
                    </label>
                    <select
                      value={inspectedOrder.status}
                      onChange={(e) =>
                        updateOrderStatus(inspectedOrder.orderId, e.target.value as OrderStatus)
                      }
                      className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-[#123D2A] bg-[#F8F5EC] text-[#123D2A]"
                    >
                      {ORDER_STATUS_PIPELINE.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-[#123D2A]">
                    Ordered Items, Customization Specs & Private Uploaded Photos
                  </h3>
                  {inspectedOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[#E8E6DF] bg-[#F8F5EC]/50 p-4 space-y-3"
                    >
                      <div className="flex justify-between text-sm font-semibold text-[#123D2A]">
                        <span>
                          {item.productName} × {item.quantity}
                        </span>
                        <span className="tabular-nums">
                          {formatINR(item.priceBreakdown.grandTotal)}
                        </span>
                      </div>
                      <p className="text-xs text-[#52635A]">
                        Size: {item.customization.size} · Orientation: {item.customization.orientation} ·
                        Copies: {item.customization.numberOfCopies} · Frame:{' '}
                        {item.customization.frameColour} · Border: {item.customization.borderStyle} ·
                        Finish: {item.customization.finish}
                      </p>
                      {item.customization.specialEditing && (
                        <p className="text-xs text-[#123D2A]">
                          Editing Request: {item.customization.specialEditing}
                        </p>
                      )}
                      {item.customization.giftMessage && (
                        <p className="text-xs text-[#9E7B38]">
                          Gift Message: "{item.customization.giftMessage}"
                        </p>
                      )}
                      {item.photos.length > 0 ? (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {item.photos.map((ph) => (
                            <div key={ph.id} className="space-y-1">
                              <img
                                src={ph.dataUrl}
                                alt={ph.name}
                                className="w-20 h-20 rounded-lg object-cover border border-[#E8E6DF]"
                              />
                              <p className="text-[10px] text-[#52635A] max-w-[80px] truncate">
                                {ph.name}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-[#52635A] italic">
                          No digital photos attached to this item yet.
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-[#52635A]">Select an order to inspect details.</p>
            )}
          </div>
        </div>
      )}

      {/* TAB: PRODUCTS, COMBOS & PRICING */}
      {tab === 'catalogue' && (
        <div className="space-y-8">
          {/* Add New Product / Combo */}
          <form
            onSubmit={handleCreateProduct}
            className="bg-white rounded-2xl border border-[#E8E6DF] p-6 space-y-4"
          >
            <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
              Add Product or Combo Collection
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Product / Combo Name"
                className="px-3 py-2 text-sm rounded-lg border border-[#E8E6DF]"
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as ProductCategory)}
                className="px-3 py-2 text-sm rounded-lg border border-[#E8E6DF] bg-white"
              >
                <option value="frames">Frames</option>
                <option value="polaroids">Polaroids</option>
                <option value="calendars">Calendars</option>
                <option value="albums">Albums</option>
                <option value="combos">Combos</option>
                <option value="prints">Prints</option>
              </select>
              <input
                type="number"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="INR Price (blank = Confirm)"
                className="px-3 py-2 text-sm rounded-lg border border-[#E8E6DF] tabular-nums"
              />
              <input
                type="text"
                value={newSubtitle}
                onChange={(e) => setNewSubtitle(e.target.value)}
                placeholder="Subtitle (e.g. Curated Gift Box)"
                className="px-3 py-2 text-sm rounded-lg border border-[#E8E6DF]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Short description..."
                className="px-3 py-2 text-sm rounded-lg border border-[#E8E6DF]"
              />
              <input
                type="text"
                value={newIncluded}
                onChange={(e) => setNewIncluded(e.target.value)}
                placeholder="Included items (comma-separated, for combos)"
                className="px-3 py-2 text-sm rounded-lg border border-[#E8E6DF]"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#123D2A] text-[#F8F5EC] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add to Catalogue
            </button>
          </form>

          {/* Editable Product Table */}
          <div className="bg-white rounded-2xl border border-[#E8E6DF] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E8E6DF] flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
                Manage Products & Combo Prices ({filteredProducts.length})
              </h2>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as ProductCategory | 'all')}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E8E6DF] bg-white"
              >
                <option value="all">All Categories</option>
                <option value="frames">Frames</option>
                <option value="polaroids">Polaroids</option>
                <option value="calendars">Calendars</option>
                <option value="albums">Albums</option>
                <option value="combos">Combo Collections</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F8F5EC] text-xs text-[#52635A] border-b border-[#E8E6DF]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Product Name</th>
                    <th className="py-3 px-4 font-semibold">Category</th>
                    <th className="py-3 px-4 font-semibold">INR Price</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E6DF]">
                  {filteredProducts.map((p) => {
                    const isEditing = editingProductId === p.id;
                    return (
                      <tr key={p.id}>
                        <td className="py-3 px-4">
                          {isEditing ? (
                            <input
                              type="text"
                              value={nameDraft}
                              onChange={(e) => setNameDraft(e.target.value)}
                              className="w-full px-2.5 py-1 text-sm rounded border border-[#123D2A]"
                            />
                          ) : (
                            <span className="font-medium text-[#123D2A]">{p.name}</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#52635A] capitalize">
                          {p.category}
                        </td>
                        <td className="py-3 px-4 tabular-nums">
                          {isEditing ? (
                            <input
                              type="number"
                              value={priceDraft}
                              onChange={(e) => setPriceDraft(e.target.value)}
                              placeholder="Blank = Confirm"
                              className="w-36 px-2.5 py-1 text-sm rounded border border-[#123D2A]"
                            />
                          ) : (
                            <span
                              className={
                                p.price === null ? 'text-xs text-[#9E7B38]' : 'font-semibold'
                              }
                            >
                              {formatINR(p.price)}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleSaveProductEdit(p)}
                                className="px-3 py-1 text-xs font-semibold rounded bg-[#123D2A] text-[#F8F5EC]"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingProductId(null)}
                                className="px-2.5 py-1 text-xs rounded border border-[#E8E6DF]"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProductId(p.id);
                                  setNameDraft(p.name);
                                  setPriceDraft(p.price !== null ? String(p.price) : '');
                                }}
                                className="px-3 py-1 text-xs font-semibold rounded border border-[#E8E6DF] hover:bg-[#F8F5EC]"
                              >
                                Edit Price
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteProduct(p.id)}
                                aria-label={`Delete ${p.name}`}
                                className="p-1.5 text-[#52635A] hover:text-red-700 align-middle"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: EDITING QUEUE */}
      {tab === 'editing' && (
        <div className="bg-white rounded-2xl border border-[#E8E6DF] p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
            Photo Editing Requests ({editingRequests.length})
          </h2>
          {editingRequests.length === 0 ? (
            <div className="py-8 text-center text-sm text-[#52635A] space-y-2">
              <ImageIcon className="w-6 h-6 text-[#C6A15B] mx-auto" />
              <p>No custom editing requests submitted yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {editingRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-xl border border-[#E8E6DF] bg-[#F8F5EC]/50 flex flex-col md:flex-row gap-4 justify-between"
                >
                  <div className="flex gap-3">
                    <img
                      src={req.originalPhoto.dataUrl}
                      alt={req.originalPhoto.name}
                      className="w-20 h-20 rounded-lg object-cover border border-[#E8E6DF] shrink-0"
                    />
                    {req.referencePhoto && (
                      <img
                        src={req.referencePhoto.dataUrl}
                        alt="Reference"
                        className="w-20 h-20 rounded-lg object-cover border border-[#C6A15B] shrink-0"
                      />
                    )}
                    <div className="text-xs space-y-1">
                      <p className="font-mono font-semibold text-[#123D2A]">
                        {req.id} · {req.style}
                      </p>
                      <p className="text-[#52635A]">
                        {req.customerName} ({req.customerPhone})
                      </p>
                      <p className="text-[#123D2A]">{req.instructions}</p>
                    </div>
                  </div>
                  <div className="self-start">
                    <select
                      value={req.status}
                      onChange={(e) =>
                        updateEditingStatus(req.id, e.target.value as 'Submitted' | 'In Review' | 'Completed')
                      }
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E8E6DF] bg-white"
                    >
                      <option value="Submitted">Submitted</option>
                      <option value="In Review">In Review</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: SETTINGS */}
      {tab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="max-w-xl bg-white rounded-2xl border border-[#E8E6DF] p-6 space-y-4"
        >
          <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
            Studio & WhatsApp Configuration
          </h2>
          <div>
            <label className="block text-xs font-semibold text-[#52635A] mb-1">
              Business WhatsApp Number (with country code, e.g. 9198XXXXXXXX)
            </label>
            <input
              type="text"
              value={waNumberDraft}
              onChange={(e) => setWaNumberDraft(e.target.value)}
              placeholder="Leave blank if not yet configured"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF] font-mono"
            />
            <p className="text-xs text-[#52635A] mt-1">
              Customer WhatsApp order buttons use this configured business number without hardcoding placeholder numbers.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#52635A] mb-1">
                Free Delivery Threshold (INR)
              </label>
              <input
                type="number"
                value={freeThresholdDraft}
                onChange={(e) => setFreeThresholdDraft(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#52635A] mb-1">
                Standard Delivery Fee (INR)
              </label>
              <input
                type="number"
                value={stdDeliveryDraft}
                onChange={(e) => setStdDeliveryDraft(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF] tabular-nums"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#123D2A] text-[#F8F5EC] text-sm font-semibold inline-flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-[#C6A15B]" />
            Save Studio Settings
          </button>
        </form>
      )}
    </div>
  );
}
