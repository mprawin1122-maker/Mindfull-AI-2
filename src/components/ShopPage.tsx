import { useMemo, useState } from 'react';
import { Search, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { STUDIO_IMAGES } from '../data/catalogData';
import { useStore } from '../context/StoreContext';
import {
  BorderStyle,
  FrameColour,
  OrientationType,
  ProductCategory,
  UploadedPhoto,
} from '../types/pixora';
import { formatINR } from '../utils/pricing';
import { PhotoUploadZone } from './PhotoUploadZone';
import { ProductCard } from './ProductCard';

interface ShopPageProps {
  mode: 'all' | 'frames' | 'albums' | 'calendars' | 'polaroids';
}

const CATEGORY_TABS: { id: ProductCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Products' },
  { id: 'frames', label: 'Photo Frames' },
  { id: 'polaroids', label: 'Polaroid Prints' },
  { id: 'calendars', label: 'Calendars' },
  { id: 'albums', label: 'Photo Albums' },
  { id: 'combos', label: 'Combo Gifts' },
];

export function ShopPage({ mode }: ShopPageProps) {
  const {
    products,
    shopCategoryFilter,
    setShopCategoryFilter,
    searchQuery,
    setSearchQuery,
    recentlyViewedIds,
    addToCart,
    navigate,
    studioConfig,
  } = useStore();

  // Interactive quick-configurator state for dedicated category pages
  const [quickPhotos, setQuickPhotos] = useState<UploadedPhoto[]>([]);
  const [frameSize, setFrameSize] = useState<'12 × 8' | '12 × 18'>('12 × 8');
  const [frameColour, setFrameColour] = useState<FrameColour>('Walnut Wood');
  const [frameOrientation, setFrameOrientation] = useState<OrientationType>('Portrait');
  const [frameQty, setFrameQty] = useState(1);
  const [frameMessage, setFrameMessage] = useState('');

  const [polaroidPackCount, setPolaroidPackCount] = useState<10 | 20 | 30 | 50>(10);
  const [polaroidBorder, setPolaroidBorder] = useState<BorderStyle>('Polaroid Classic');

  const [calendarPages, setCalendarPages] = useState<'3-Page' | '6-Page'>('3-Page');
  const [calendarType, setCalendarType] = useState<'Desk Brass Easel' | 'Wall Archival Hanging'>(
    'Desk Brass Easel'
  );
  const [calendarYear, setCalendarYear] = useState<number>(2027);
  const [calendarNote, setCalendarNote] = useState('');

  const [albumType, setAlbumType] = useState<'A4 Album' | 'A3 Premium Album' | 'Signature Album'>(
    'A4 Album'
  );
  const [albumPhotosCount, setAlbumPhotosCount] = useState<80 | 100 | 150 | 200>(80);
  const [albumUpgradeId, setAlbumUpgradeId] = useState<string>('');

  const activeCategory: ProductCategory | 'all' = mode === 'all' ? shopCategoryFilter : mode;

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const catMatch = activeCategory === 'all' || p.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const queryMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [products, activeCategory, searchQuery]);

  const recentlyViewedProducts = products.filter((p) => recentlyViewedIds.includes(p.id)).slice(0, 3);

  const pageMeta = {
    all: {
      eyebrow: 'PIXORA Complete Catalogue',
      title: 'Shop All Personalized Photo Creations',
      desc: 'Explore archival frames, Polaroid prints, custom calendars, heirloom albums, and curated gift combos.',
    },
    frames: {
      eyebrow: 'A. Photo Frames · 12 × 8 (₹399) & 12 × 18 (₹599)',
      title: 'Custom Framed Photographs',
      desc: 'Museum-grade prints mounted in Walnut, Matte Black, Brushed Gold, or Cream Oak frames with custom gift inscriptions.',
    },
    polaroids: {
      eyebrow: 'B. Polaroid Prints · 10 Prints for ₹99',
      title: 'Archival Polaroid Prints',
      desc: 'Tactile 300 GSM instant prints with customizable border styles and personalized captions.',
    },
    calendars: {
      eyebrow: 'C. Photo Calendars · 3-Page (₹349) & 6-Page (₹649)',
      title: 'Personalized Photo Calendars',
      desc: 'Design a desk brass easel or hanging wall calendar with your favourite photographs and special year.',
    },
    albums: {
      eyebrow: 'D. Photo Albums · A4, A3 Premium & Signature Editions',
      title: 'Heirloom Photo Albums',
      desc: 'Choose your album format, 80 to 200 photo capacity, and luxury binding upgrades.',
    },
  }[mode];

  const handleQuickFrameOrder = () => {
    const unitPrice = frameSize === '12 × 8' ? 399 : 599;
    const subtotal = unitPrice * frameQty;
    const deliveryFee =
      subtotal >= studioConfig.freeDeliveryThreshold ? 0 : studioConfig.standardDeliveryFee;

    addToCart({
      id: `cart_${Date.now()}`,
      productId: frameSize === '12 × 8' ? 'frame-12x8' : 'frame-12x18',
      productName: `${frameSize} Studio Photo Frame`,
      category: 'frames',
      image: quickPhotos[0]?.dataUrl ?? STUDIO_IMAGES.frames,
      unitPrice,
      quantity: frameQty,
      customization: {
        productType: 'Photo Frame',
        size: frameSize,
        orientation: frameOrientation,
        numberOfPhotos: Math.max(1, quickPhotos.length),
        numberOfCopies: frameQty,
        frameColour,
        borderStyle: 'Gallery Mat',
        finish: 'Matte Fine Art',
        specialEditing: '',
        giftMessage: frameMessage,
      },
      photos: quickPhotos,
      priceBreakdown: {
        baseProductPrice: unitPrice,
        customizationPrice: 0,
        additionalCopiesPrice: 0,
        addonsPrice: 0,
        deliveryFee,
        grandTotal: unitPrice + deliveryFee,
        requiresConfirmation: false,
      },
    });
    navigate('cart');
  };

  const handleQuickPolaroidOrder = () => {
    const packs = polaroidPackCount / 10;
    const unitPrice = 99;
    const subtotal = unitPrice * packs;
    const deliveryFee =
      subtotal >= studioConfig.freeDeliveryThreshold ? 0 : studioConfig.standardDeliveryFee;

    addToCart({
      id: `cart_${Date.now()}`,
      productId: 'polaroid-10',
      productName: `${polaroidPackCount} Polaroid Prints Set`,
      category: 'polaroids',
      image: quickPhotos[0]?.dataUrl ?? STUDIO_IMAGES.polaroids,
      unitPrice,
      quantity: packs,
      customization: {
        productType: 'Polaroid Set',
        size: '4 × 6',
        orientation: 'Portrait',
        numberOfPhotos: polaroidPackCount,
        numberOfCopies: packs,
        frameColour: 'Frameless',
        borderStyle: polaroidBorder,
        finish: 'Matte Fine Art',
        specialEditing: '',
        giftMessage: quickPhotos.map((p) => p.caption).filter(Boolean).join(' | '),
      },
      photos: quickPhotos,
      priceBreakdown: {
        baseProductPrice: unitPrice,
        customizationPrice: 0,
        additionalCopiesPrice: 0,
        addonsPrice: 0,
        deliveryFee,
        grandTotal: unitPrice + deliveryFee,
        requiresConfirmation: false,
      },
    });
    navigate('cart');
  };

  const handleQuickCalendarOrder = () => {
    const unitPrice = calendarPages === '3-Page' ? 349 : 649;
    const deliveryFee =
      unitPrice >= studioConfig.freeDeliveryThreshold ? 0 : studioConfig.standardDeliveryFee;

    addToCart({
      id: `cart_${Date.now()}`,
      productId: calendarPages === '3-Page' ? 'calendar-3p' : 'calendar-6p',
      productName: `${calendarPages} Photo Calendar (${calendarYear})`,
      category: 'calendars',
      image: quickPhotos[0]?.dataUrl ?? STUDIO_IMAGES.calendar,
      unitPrice,
      quantity: 1,
      customization: {
        productType: 'Photo Calendar',
        size: '8 × 10',
        orientation: 'Landscape',
        numberOfPhotos: calendarPages === '3-Page' ? 3 : 6,
        numberOfCopies: 1,
        frameColour: 'Frameless',
        borderStyle: 'Thin White',
        finish: 'Matte Fine Art',
        specialEditing: '',
        giftMessage: calendarNote,
        calendarType,
        calendarYear,
      },
      photos: quickPhotos,
      priceBreakdown: {
        baseProductPrice: unitPrice,
        customizationPrice: 0,
        additionalCopiesPrice: 0,
        addonsPrice: 0,
        deliveryFee,
        grandTotal: unitPrice + deliveryFee,
        requiresConfirmation: false,
      },
    });
    navigate('cart');
  };

  const handleQuickAlbumOrder = () => {
    const targetProduct =
      products.find(
        (p) =>
          p.category === 'albums' &&
          ((albumType === 'A4 Album' && p.id === 'album-a4') ||
            (albumType === 'A3 Premium Album' && p.id === 'album-a3') ||
            (albumType === 'Signature Album' && p.id === 'album-signature'))
      ) ?? products.find((p) => p.category === 'albums');

    const selectedUpgrade = targetProduct?.upgradeOptions?.find((u) => u.id === albumUpgradeId);
    const basePrice = targetProduct?.price ?? null;
    const addonsPrice = selectedUpgrade?.addPrice ?? 0;

    addToCart({
      id: `cart_${Date.now()}`,
      productId: targetProduct?.id ?? 'album-a4',
      productName: `${albumType} · ${albumPhotosCount} Photos`,
      category: 'albums',
      image: quickPhotos[0]?.dataUrl ?? STUDIO_IMAGES.albums,
      unitPrice: basePrice,
      quantity: 1,
      customization: {
        productType: 'Photo Album',
        size: albumType === 'A3 Premium Album' ? '12 × 18' : '12 × 8',
        orientation: 'Landscape',
        numberOfPhotos: albumPhotosCount,
        numberOfCopies: 1,
        frameColour: 'Forest Green',
        borderStyle: 'Gallery Mat',
        finish: 'Matte Fine Art',
        specialEditing: '',
        giftMessage: '',
        albumType,
        albumPhotoCount: albumPhotosCount,
        selectedUpgradeId: selectedUpgrade?.id,
        selectedUpgradeLabel: selectedUpgrade?.label,
        selectedUpgradePrice: selectedUpgrade?.addPrice,
      },
      photos: quickPhotos,
      priceBreakdown: {
        baseProductPrice: basePrice,
        customizationPrice: 0,
        additionalCopiesPrice: 0,
        addonsPrice,
        deliveryFee: studioConfig.standardDeliveryFee,
        grandTotal:
          basePrice !== null ? basePrice + addonsPrice + studioConfig.standardDeliveryFee : null,
        requiresConfirmation: basePrice === null,
      },
    });
    navigate('cart');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header */}
      <div className="pb-6 border-b border-[#E8E6DF] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9E7B38]">{pageMeta.eyebrow}</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#123D2A] mt-1">
            {pageMeta.title}
          </h1>
          <p className="text-sm text-[#52635A] mt-2 max-w-2xl">{pageMeta.desc}</p>
        </div>

        <button
          type="button"
          onClick={() => navigate('studio')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg border border-[#123D2A]/25 text-[#123D2A] hover:bg-white transition-colors whitespace-nowrap self-start"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Open Full Studio Customizer
        </button>
      </div>

      {/* Category Interactive Builder Panels */}
      {mode === 'frames' && (
        <section className="bg-white rounded-2xl border border-[#E8E6DF] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
              Configure Your Photo Frame
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {(['12 × 8', '12 × 18'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFrameSize(sz)}
                  className={`p-3.5 rounded-xl border text-left ${
                    frameSize === sz
                      ? 'bg-[#123D2A] text-[#F8F5EC] border-[#123D2A]'
                      : 'bg-[#F8F5EC]/60 text-[#123D2A] border-[#E8E6DF]'
                  }`}
                >
                  <p className="text-xs opacity-80">{sz} Frame</p>
                  <p className="font-display text-xl font-bold tabular-nums mt-0.5">
                    {formatINR(sz === '12 × 8' ? 399 : 599)}
                  </p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1">
                  Frame Colour
                </label>
                <select
                  value={frameColour}
                  onChange={(e) => setFrameColour(e.target.value as FrameColour)}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#E8E6DF] bg-white"
                >
                  {(['Walnut Wood', 'Matte Black', 'Brushed Gold', 'Cream Oak', 'Forest Green'] as FrameColour[]).map(
                    (c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1">
                  Photo Orientation
                </label>
                <select
                  value={frameOrientation}
                  onChange={(e) => setFrameOrientation(e.target.value as OrientationType)}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#E8E6DF] bg-white"
                >
                  <option value="Portrait">Portrait</option>
                  <option value="Landscape">Landscape</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1">Quantity</label>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={frameQty}
                  onChange={(e) => setFrameQty(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#E8E6DF] tabular-nums"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-[#52635A] mb-1">
                  Custom Message
                </label>
                <input
                  type="text"
                  value={frameMessage}
                  onChange={(e) => setFrameMessage(e.target.value)}
                  placeholder="Optional dedication card text"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#E8E6DF]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleQuickFrameOrder}
              className="w-full py-3 px-5 rounded-lg bg-[#123D2A] text-[#F8F5EC] hover:bg-[#0C2B1D] text-sm font-semibold inline-flex items-center justify-center gap-2 min-h-[44px]"
            >
              <ShoppingBag className="w-4 h-4" />
              Add {frameSize} Frame to Cart · {formatINR((frameSize === '12 × 8' ? 399 : 599) * frameQty)}
            </button>
          </div>

          <div className="lg:col-span-6">
            <PhotoUploadZone
              photos={quickPhotos}
              onChange={setQuickPhotos}
              multiple={false}
              label="Upload photograph for this frame"
            />
          </div>
        </section>
      )}

      {mode === 'polaroids' && (
        <section className="bg-white rounded-2xl border border-[#E8E6DF] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
              Build Your Polaroid Pack
            </h2>
            <div className="grid grid-cols-4 gap-2">
              {([10, 20, 30, 50] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setPolaroidPackCount(cnt)}
                  className={`p-3 rounded-xl border text-center ${
                    polaroidPackCount === cnt
                      ? 'bg-[#123D2A] text-[#F8F5EC] border-[#123D2A]'
                      : 'bg-[#F8F5EC]/60 text-[#123D2A] border-[#E8E6DF]'
                  }`}
                >
                  <p className="text-xs font-semibold tabular-nums">{cnt} Prints</p>
                  <p className="text-xs opacity-80 tabular-nums mt-0.5">
                    {formatINR((cnt / 10) * 99)}
                  </p>
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#52635A] mb-1.5">
                Border Style
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(['Polaroid Classic', 'Thin White', 'Gold Foil Trim'] as BorderStyle[]).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setPolaroidBorder(b)}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border ${
                      polaroidBorder === b
                        ? 'bg-[#123D2A] text-[#F8F5EC] border-[#123D2A]'
                        : 'bg-white text-[#123D2A] border-[#E8E6DF]'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            {quickPhotos.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#E8E6DF]">
                <p className="text-xs font-semibold text-[#52635A]">Polaroid Captions</p>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {quickPhotos.map((photo, idx) => (
                    <div key={photo.id} className="flex items-center gap-2">
                      <img
                        src={photo.dataUrl}
                        alt={photo.name}
                        className="w-10 h-10 rounded object-cover shrink-0 border border-[#E8E6DF]"
                      />
                      <input
                        type="text"
                        value={photo.caption ?? ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setQuickPhotos((prev) =>
                            prev.map((p) => (p.id === photo.id ? { ...p, caption: val } : p))
                          );
                        }}
                        placeholder={`Caption for Polaroid #${idx + 1}`}
                        className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[#E8E6DF]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleQuickPolaroidOrder}
              className="w-full py-3 px-5 rounded-lg bg-[#123D2A] text-[#F8F5EC] hover:bg-[#0C2B1D] text-sm font-semibold inline-flex items-center justify-center gap-2 min-h-[44px]"
            >
              <ShoppingBag className="w-4 h-4" />
              Add {polaroidPackCount} Polaroids to Cart · {formatINR((polaroidPackCount / 10) * 99)}
            </button>
          </div>

          <div className="lg:col-span-6">
            <PhotoUploadZone
              photos={quickPhotos}
              onChange={setQuickPhotos}
              multiple
              maxPhotos={50}
              label={`Upload up to ${polaroidPackCount} photographs`}
            />
          </div>
        </section>
      )}

      {mode === 'calendars' && (
        <section className="bg-white rounded-2xl border border-[#E8E6DF] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
              Personalize Your Photo Calendar
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {(['3-Page', '6-Page'] as const).map((pg) => (
                <button
                  key={pg}
                  type="button"
                  onClick={() => setCalendarPages(pg)}
                  className={`p-3.5 rounded-xl border text-left ${
                    calendarPages === pg
                      ? 'bg-[#123D2A] text-[#F8F5EC] border-[#123D2A]'
                      : 'bg-[#F8F5EC]/60 text-[#123D2A] border-[#E8E6DF]'
                  }`}
                >
                  <p className="text-xs opacity-80">{pg} Calendar</p>
                  <p className="font-display text-xl font-bold tabular-nums mt-0.5">
                    {formatINR(pg === '3-Page' ? 349 : 649)}
                  </p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1">
                  Calendar Type
                </label>
                <select
                  value={calendarType}
                  onChange={(e) =>
                    setCalendarType(e.target.value as 'Desk Brass Easel' | 'Wall Archival Hanging')
                  }
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#E8E6DF] bg-white"
                >
                  <option value="Desk Brass Easel">Desk Brass Easel</option>
                  <option value="Wall Archival Hanging">Wall Archival Hanging</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1">Year</label>
                <select
                  value={calendarYear}
                  onChange={(e) => setCalendarYear(Number(e.target.value))}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#E8E6DF] bg-white tabular-nums"
                >
                  <option value={2026}>2026</option>
                  <option value={2027}>2027</option>
                  <option value={2028}>2028</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#52635A] mb-1">
                Personalization & Important Dates
              </label>
              <input
                type="text"
                value={calendarNote}
                onChange={(e) => setCalendarNote(e.target.value)}
                placeholder="e.g. Highlight 14 Feb & 22 Oct, cover title 'The Rao Family'"
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#E8E6DF]"
              />
            </div>

            <button
              type="button"
              onClick={handleQuickCalendarOrder}
              className="w-full py-3 px-5 rounded-lg bg-[#123D2A] text-[#F8F5EC] hover:bg-[#0C2B1D] text-sm font-semibold inline-flex items-center justify-center gap-2 min-h-[44px]"
            >
              <ShoppingBag className="w-4 h-4" />
              Add {calendarPages} Calendar to Cart · {formatINR(calendarPages === '3-Page' ? 349 : 649)}
            </button>
          </div>

          <div className="lg:col-span-6">
            <PhotoUploadZone
              photos={quickPhotos}
              onChange={setQuickPhotos}
              multiple
              maxPhotos={6}
              label={`Upload ${calendarPages === '3-Page' ? '3' : '6'} photos for your calendar`}
            />
          </div>
        </section>
      )}

      {mode === 'albums' && (
        <section className="bg-white rounded-2xl border border-[#E8E6DF] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
              Configure Your Heirloom Photo Album
            </h2>

            <div>
              <label className="block text-xs font-semibold text-[#52635A] mb-1.5">
                Album Edition
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(['A4 Album', 'A3 Premium Album', 'Signature Album'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setAlbumType(t);
                      setAlbumUpgradeId('');
                    }}
                    className={`p-3 rounded-xl border text-left text-xs font-semibold ${
                      albumType === t
                        ? 'bg-[#123D2A] text-[#F8F5EC] border-[#123D2A]'
                        : 'bg-[#F8F5EC]/60 text-[#123D2A] border-[#E8E6DF]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#52635A] mb-1.5">
                Photo Count
              </label>
              <div className="grid grid-cols-4 gap-2">
                {([80, 100, 150, 200] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setAlbumPhotosCount(cnt)}
                    className={`py-2.5 px-2 rounded-lg border text-xs font-semibold tabular-nums ${
                      albumPhotosCount === cnt
                        ? 'bg-[#123D2A] text-[#F8F5EC] border-[#123D2A]'
                        : 'bg-white text-[#123D2A] border-[#E8E6DF]'
                    }`}
                  >
                    {cnt} Photos
                  </button>
                ))}
              </div>
            </div>

            {(() => {
              const target = products.find(
                (p) =>
                  p.category === 'albums' &&
                  ((albumType === 'A4 Album' && p.id === 'album-a4') ||
                    (albumType === 'A3 Premium Album' && p.id === 'album-a3') ||
                    (albumType === 'Signature Album' && p.id === 'album-signature'))
              );
              return (
                <div className="space-y-2 pt-2 border-t border-[#E8E6DF]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#52635A]">Album Base Rate</span>
                    <span className="font-semibold text-[#9E7B38] tabular-nums">
                      {formatINR(target?.price ?? null)}
                    </span>
                  </div>
                  {target?.upgradeOptions?.map((u) => (
                    <label
                      key={u.id}
                      className="flex items-center justify-between p-2.5 rounded-lg border border-[#E8E6DF] text-xs cursor-pointer"
                    >
                      <span className="flex items-center gap-2 font-medium text-[#123D2A]">
                        <input
                          type="radio"
                          name="album-upgrade"
                          checked={albumUpgradeId === u.id}
                          onChange={() => setAlbumUpgradeId(u.id)}
                          className="accent-[#123D2A]"
                        />
                        {u.label}
                      </span>
                      <span className="tabular-nums font-semibold text-[#123D2A]">
                        +{formatINR(u.addPrice)}
                      </span>
                    </label>
                  ))}
                </div>
              );
            })()}

            <button
              type="button"
              onClick={handleQuickAlbumOrder}
              className="w-full py-3 px-5 rounded-lg bg-[#123D2A] text-[#F8F5EC] hover:bg-[#0C2B1D] text-sm font-semibold inline-flex items-center justify-center gap-2 min-h-[44px]"
            >
              <ShoppingBag className="w-4 h-4" />
              Add {albumType} ({albumPhotosCount} Photos) to Cart
            </button>
          </div>

          <div className="lg:col-span-6">
            <PhotoUploadZone
              photos={quickPhotos}
              onChange={setQuickPhotos}
              multiple
              maxPhotos={30}
              label="Upload cover & sample album photos now (or share full batch after order)"
            />
          </div>
        </section>
      )}

      {/* Search & Category Tabs for Shop All */}
      {mode === 'all' && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-xl border border-[#E8E6DF]">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setShopCategoryFilter(tab.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  shopCategoryFilter === tab.id
                    ? 'bg-[#123D2A] text-[#F8F5EC]'
                    : 'text-[#52635A] hover:text-[#123D2A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#52635A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter catalogue..."
              className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-[#E8E6DF] bg-white text-[#123D2A]"
            />
          </div>
        </div>
      )}

      {/* Product Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)
        ) : (
          <div className="col-span-full bg-white rounded-2xl border border-[#E8E6DF] p-10 text-center space-y-3">
            <p className="font-display text-2xl font-semibold text-[#123D2A]">
              No matching products found
            </p>
            <p className="text-sm text-[#52635A]">
              Try clearing your search or switching product categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setShopCategoryFilter('all');
              }}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#123D2A] text-[#F8F5EC]"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* Recently Viewed */}
      {recentlyViewedProducts.length > 0 && mode === 'all' && (
        <section className="pt-8 border-t border-[#E8E6DF] space-y-5">
          <h2 className="font-display text-2xl font-semibold text-[#123D2A]">Recently Viewed</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recentlyViewedProducts.map((p) => (
              <ProductCard key={`recent-${p.id}`} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
