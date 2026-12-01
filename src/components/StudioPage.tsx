import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Maximize2,
  RotateCcw,
  RotateCw,
  ShoppingBag,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { STUDIO_IMAGES } from '../data/catalogData';
import { useStore } from '../context/StoreContext';
import {
  BorderStyle,
  CustomizationConfig,
  FinishType,
  FrameColour,
  OrientationType,
  PrintSize,
  UploadedPhoto,
} from '../types/pixora';
import { calculateStudioPrice, formatINR } from '../utils/pricing';
import { PhotoUploadZone } from './PhotoUploadZone';

const PRINT_SIZES: PrintSize[] = ['4 × 6', '5 × 7', '8 × 10', '12 × 8', '12 × 18', 'Custom Size'];
const FRAME_COLOURS: FrameColour[] = [
  'Walnut Wood',
  'Matte Black',
  'Brushed Gold',
  'Cream Oak',
  'Forest Green',
  'Frameless',
];
const BORDER_STYLES: BorderStyle[] = [
  'Gallery Mat',
  'Thin White',
  'Full Bleed',
  'Polaroid Classic',
  'Gold Foil Trim',
];
const FINISHES: FinishType[] = ['Matte Fine Art', 'Glossy Archival'];
const PRODUCT_TYPES = [
  'Photo Frame',
  'Photo Print',
  'Polaroid Set',
  'Photo Album',
  'Photo Calendar',
  'Custom Gift Box',
];

const FRAME_SWATCH: Record<FrameColour, string> = {
  'Walnut Wood': 'border-[#5C3D28] bg-[#4A301F]',
  'Matte Black': 'border-[#1C1C1C] bg-[#171717]',
  'Brushed Gold': 'border-[#C6A15B] bg-[#B48E47]',
  'Cream Oak': 'border-[#D9CEB8] bg-[#CBBFA6]',
  'Forest Green': 'border-[#123D2A] bg-[#0F3323]',
  Frameless: 'border-transparent bg-transparent',
};

function getAspectDimensions(size: PrintSize, orientation: OrientationType, w?: number, h?: number) {
  let ratioW = 4;
  let ratioH = 6;
  switch (size) {
    case '4 × 6':
      ratioW = 4;
      ratioH = 6;
      break;
    case '5 × 7':
      ratioW = 5;
      ratioH = 7;
      break;
    case '8 × 10':
      ratioW = 8;
      ratioH = 10;
      break;
    case '12 × 8':
      ratioW = 12;
      ratioH = 8;
      break;
    case '12 × 18':
      ratioW = 12;
      ratioH = 18;
      break;
    case 'Custom Size':
      ratioW = Math.max(2, w || 10);
      ratioH = Math.max(2, h || 12);
      break;
  }
  const max = Math.max(ratioW, ratioH);
  const min = Math.min(ratioW, ratioH);
  return orientation === 'Landscape' ? { w: max, h: min } : { w: min, h: max };
}

export function StudioPage() {
  const {
    studioSeedProduct,
    setStudioSeedProduct,
    addToCart,
    navigate,
    studioConfig,
  } = useStore();

  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [selectedPhotoId, setSelectedPhotoId] = useState<string>('');
  const [dragState, setDragState] = useState<{ startX: number; startY: number } | null>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);

  const [config, setConfig] = useState<CustomizationConfig>({
    productType: 'Photo Frame',
    size: '12 × 8',
    customWidthIn: 10,
    customHeightIn: 12,
    orientation: 'Portrait',
    numberOfPhotos: 1,
    numberOfCopies: 1,
    frameColour: 'Walnut Wood',
    borderStyle: 'Gallery Mat',
    finish: 'Matte Fine Art',
    specialEditing: '',
    giftMessage: '',
    albumType: 'A4 Album',
    albumPhotoCount: 80,
    calendarType: 'Desk Brass Easel',
    calendarYear: 2027,
    editingIncluded: false,
  });

  useEffect(() => {
    if (!studioSeedProduct) return;
    const cat = studioSeedProduct.category;
    const mappedType =
      cat === 'frames'
        ? 'Photo Frame'
        : cat === 'polaroids'
          ? 'Polaroid Set'
          : cat === 'albums'
            ? 'Photo Album'
            : cat === 'calendars'
              ? 'Photo Calendar'
              : cat === 'combos'
                ? 'Custom Gift Box'
                : 'Photo Print';

    setConfig((prev) => ({
      ...prev,
      productType: mappedType,
      size: studioSeedProduct.defaultSize ?? prev.size,
      numberOfPhotos: studioSeedProduct.photoCountOptions
        ? studioSeedProduct.photoCountOptions[0]
        : 1,
      frameColour: cat === 'frames' ? 'Walnut Wood' : cat === 'polaroids' ? 'Frameless' : prev.frameColour,
      borderStyle: cat === 'polaroids' ? 'Polaroid Classic' : prev.borderStyle,
      selectedUpgradeId: undefined,
      selectedUpgradeLabel: undefined,
      selectedUpgradePrice: 0,
    }));
  }, [studioSeedProduct]);

  useEffect(() => {
    if (photos.length > 0 && !photos.some((p) => p.id === selectedPhotoId)) {
      setSelectedPhotoId(photos[0].id);
    }
  }, [photos, selectedPhotoId]);

  const activePhoto = photos.find((p) => p.id === selectedPhotoId) ?? photos[0] ?? null;

  const updateActiveTransform = (patch: Partial<UploadedPhoto['transform']>) => {
    if (!activePhoto) return;
    setPhotos((prev) =>
      prev.map((p) =>
        p.id === activePhoto.id ? { ...p, transform: { ...p.transform, ...patch } } : p
      )
    );
  };

  const updateActiveCaption = (caption: string) => {
    if (!activePhoto) return;
    setPhotos((prev) =>
      prev.map((p) => (p.id === activePhoto.id ? { ...p, caption } : p))
    );
  };

  const priceBreakdown = useMemo(
    () =>
      calculateStudioPrice({
        baseProductPrice: studioSeedProduct ? studioSeedProduct.price : undefined,
        useSizePricing: !studioSeedProduct,
        config,
        freeDeliveryThreshold: studioConfig.freeDeliveryThreshold,
        standardDeliveryFee: studioConfig.standardDeliveryFee,
      }),
    [studioSeedProduct, config, studioConfig]
  );

  const aspect = getAspectDimensions(
    config.size,
    config.orientation,
    config.customWidthIn,
    config.customHeightIn
  );

  const handleAddCreation = () => {
    const productName = studioSeedProduct
      ? `${studioSeedProduct.name} (Customized)`
      : `Custom ${config.productType} · ${config.size}`;

    addToCart({
      id: `cart_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      productId: studioSeedProduct?.id ?? `custom-${config.productType.toLowerCase().replace(/\s+/g, '-')}`,
      productName,
      category: studioSeedProduct?.category ?? 'prints',
      image: photos[0]?.dataUrl ?? studioSeedProduct?.image ?? STUDIO_IMAGES.frames,
      unitPrice: priceBreakdown.baseProductPrice,
      quantity: 1,
      customization: {
        ...config,
        numberOfPhotos: Math.max(config.numberOfPhotos, photos.length || 1),
      },
      photos,
      priceBreakdown,
    });
    navigate('cart');
  };

  const frameClass =
    config.productType === 'Polaroid Set' || config.frameColour === 'Frameless'
      ? 'p-0'
      : `p-3 sm:p-4 ${FRAME_SWATCH[config.frameColour]} shadow-xl`;

  const matClass =
    config.borderStyle === 'Gallery Mat'
      ? 'bg-[#F8F5EC] p-4 sm:p-6'
      : config.borderStyle === 'Thin White'
        ? 'bg-white p-2'
        : config.borderStyle === 'Gold Foil Trim'
          ? 'bg-[#F8F5EC] p-3 ring-2 ring-inset ring-[#C6A15B]'
          : config.borderStyle === 'Polaroid Classic'
            ? 'bg-white p-3 pb-10 shadow-md'
            : 'bg-transparent p-0';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E8E6DF]">
        <div>
          <p className="text-xs font-medium text-[#9E7B38]">
            PIXORA Interactive Customizer · Live Preview & Smart Pricing
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#123D2A] mt-1">
            {studioSeedProduct ? `Customize: ${studioSeedProduct.name}` : 'Photo Customization Studio'}
          </h1>
        </div>
        {studioSeedProduct && (
          <button
            type="button"
            onClick={() => setStudioSeedProduct(null)}
            className="px-4 py-2 text-xs font-semibold rounded-lg border border-[#123D2A]/25 text-[#123D2A] hover:bg-white transition-colors self-start"
          >
            Switch to Freeform Studio Mode
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: LIVE PRODUCT PREVIEW & CROPPER */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E8E6DF] p-5 sm:p-8">
            <div className="flex items-center justify-between text-xs text-[#52635A] mb-5">
              <span>
                Live Preview · {config.productType} · {config.size}
                {config.size === 'Custom Size' && ` (${config.customWidthIn}" × ${config.customHeightIn}")`}
              </span>
              <span>
                {config.orientation} · {config.finish}
              </span>
            </div>

            {/* Live Stage */}
            <div className="min-h-[360px] sm:min-h-[420px] rounded-xl bg-[#F2EFE4] border border-[#E8E6DF] flex items-center justify-center p-6 sm:p-10 overflow-hidden">
              <div
                className={`transition-all duration-200 max-w-full ${frameClass}`}
                style={{
                  width: config.orientation === 'Landscape' ? '340px' : '270px',
                }}
              >
                <div className={`relative transition-all duration-200 ${matClass}`}>
                  <div
                    ref={previewContainerRef}
                    onPointerDown={(e) => {
                      if (!activePhoto) return;
                      setDragState({ startX: e.clientX, startY: e.clientY });
                    }}
                    onPointerMove={(e) => {
                      if (!dragState || !activePhoto) return;
                      const dx = e.clientX - dragState.startX;
                      const dy = e.clientY - dragState.startY;
                      setDragState({ startX: e.clientX, startY: e.clientY });
                      updateActiveTransform({
                        panX: Math.max(-80, Math.min(80, activePhoto.transform.panX + dx)),
                        panY: Math.max(-80, Math.min(80, activePhoto.transform.panY + dy)),
                      });
                    }}
                    onPointerUp={() => setDragState(null)}
                    onPointerLeave={() => setDragState(null)}
                    className={`relative w-full overflow-hidden bg-[#E8E6DF] select-none ${
                      activePhoto ? 'cursor-grab active:cursor-grabbing' : ''
                    }`}
                    style={{
                      aspectRatio: `${aspect.w} / ${aspect.h}`,
                    }}
                  >
                    {activePhoto ? (
                      <img
                        src={activePhoto.dataUrl}
                        alt={activePhoto.name}
                        draggable={false}
                        className="w-full h-full object-cover pointer-events-none"
                        style={{
                          transform: `translate(${activePhoto.transform.panX}px, ${activePhoto.transform.panY}px) scale(${activePhoto.transform.zoom}) rotate(${activePhoto.transform.rotate}deg)`,
                          transition: dragState ? 'none' : 'transform 150ms ease-out',
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-center p-4 text-[#52635A]">
                        <Maximize2 className="w-6 h-6 text-[#C6A15B] mb-2" />
                        <p className="font-display text-lg font-semibold text-[#123D2A]">
                          Upload a Photo to Preview
                        </p>
                        <p className="text-xs mt-1">
                          Drag inside this frame to crop & position once uploaded.
                        </p>
                      </div>
                    )}

                    {/* Finish simulation */}
                    {config.finish === 'Glossy Archival' && (
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/25"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  {/* Polaroid Caption or Calendar Footer */}
                  {(config.borderStyle === 'Polaroid Classic' || config.productType === 'Polaroid Set') && (
                    <p className="text-center font-display italic text-sm text-[#123D2A] mt-3 min-h-[20px]">
                      {activePhoto?.caption || config.giftMessage || 'Your Polaroid Caption'}
                    </p>
                  )}

                  {config.productType === 'Photo Calendar' && (
                    <div className="mt-3 pt-2 border-t border-[#E8E6DF] flex items-center justify-between text-[11px] text-[#123D2A] tabular-nums">
                      <span className="font-semibold">JANUARY {config.calendarYear ?? 2027}</span>
                      <span className="text-[#52635A]">{config.calendarType}</span>
                    </div>
                  )}

                  {config.productType === 'Photo Album' && (
                    <div className="mt-3 pt-2 border-t border-[#E8E6DF] flex items-center justify-between text-[11px] text-[#123D2A]">
                      <span className="font-semibold">{config.albumType}</span>
                      <span className="text-[#52635A] tabular-nums">{config.albumPhotoCount} Photos</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Crop, Rotate & Zoom Toolbar */}
            <div className="mt-5 pt-5 border-t border-[#E8E6DF] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!activePhoto}
                    onClick={() =>
                      updateActiveTransform({
                        zoom: Math.max(1, Number((activePhoto!.transform.zoom - 0.15).toFixed(2))),
                      })
                    }
                    className="p-2 rounded-lg border border-[#E8E6DF] text-[#123D2A] disabled:opacity-40 hover:bg-[#F8F5EC]"
                    aria-label="Zoom out"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <input
                    type="range"
                    min={1}
                    max={2.5}
                    step={0.05}
                    disabled={!activePhoto}
                    value={activePhoto?.transform.zoom ?? 1}
                    onChange={(e) =>
                      updateActiveTransform({ zoom: parseFloat(e.target.value) })
                    }
                    className="w-24 sm:w-32 accent-[#123D2A]"
                    aria-label="Zoom level"
                  />
                  <button
                    type="button"
                    disabled={!activePhoto}
                    onClick={() =>
                      updateActiveTransform({
                        zoom: Math.min(2.5, Number((activePhoto!.transform.zoom + 0.15).toFixed(2))),
                      })
                    }
                    className="p-2 rounded-lg border border-[#E8E6DF] text-[#123D2A] disabled:opacity-40 hover:bg-[#F8F5EC]"
                    aria-label="Zoom in"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!activePhoto}
                    onClick={() =>
                      updateActiveTransform({
                        rotate: (activePhoto!.transform.rotate - 90 + 360) % 360,
                      })
                    }
                    className="px-3 py-2 text-xs font-medium rounded-lg border border-[#E8E6DF] text-[#123D2A] disabled:opacity-40 hover:bg-[#F8F5EC] inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Rotate Left
                  </button>
                  <button
                    type="button"
                    disabled={!activePhoto}
                    onClick={() =>
                      updateActiveTransform({
                        rotate: (activePhoto!.transform.rotate + 90) % 360,
                      })
                    }
                    className="px-3 py-2 text-xs font-medium rounded-lg border border-[#E8E6DF] text-[#123D2A] disabled:opacity-40 hover:bg-[#F8F5EC] inline-flex items-center gap-1"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    Rotate Right
                  </button>
                  <button
                    type="button"
                    disabled={!activePhoto}
                    onClick={() =>
                      updateActiveTransform({ zoom: 1, rotate: 0, panX: 0, panY: 0 })
                    }
                    className="px-3 py-2 text-xs font-medium rounded-lg border border-[#E8E6DF] text-[#52635A] disabled:opacity-40 hover:text-[#123D2A]"
                  >
                    Reset
                  </button>
                </div>
              </div>

              {activePhoto && (
                <div>
                  <label className="block text-xs font-medium text-[#52635A] mb-1">
                    Caption for selected photo ({activePhoto.name})
                  </label>
                  <input
                    type="text"
                    value={activePhoto.caption ?? ''}
                    onChange={(e) => updateActiveCaption(e.target.value)}
                    placeholder="Optional caption printed beneath Polaroid or album photo"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#E8E6DF] bg-[#F8F5EC]/50 text-[#123D2A]"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: UPLOAD, OPTIONS & SMART PRICE CALCULATOR */}
        <div className="lg:col-span-6 space-y-6">
          {/* Step 1: Private Upload */}
          <div className="bg-white rounded-2xl border border-[#E8E6DF] p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
              01. Upload Your Photographs
            </h2>
            <PhotoUploadZone
              photos={photos}
              onChange={(next) => {
                setPhotos(next);
                if (next.length > config.numberOfPhotos) {
                  setConfig((c) => ({ ...c, numberOfPhotos: next.length }));
                }
              }}
              selectedPhotoId={selectedPhotoId}
              onSelectPhoto={setSelectedPhotoId}
            />
          </div>

          {/* Step 2: Product & Size */}
          <div className="bg-white rounded-2xl border border-[#E8E6DF] p-6 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
              02. Choose Product, Size & Orientation
            </h2>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#52635A]">Product Type</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {PRODUCT_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      if (studioSeedProduct) setStudioSeedProduct(null);
                      setConfig((c) => ({ ...c, productType: type }));
                    }}
                    className={`px-3 py-2.5 text-xs font-semibold rounded-lg border transition-colors text-left ${
                      config.productType === type
                        ? 'bg-[#123D2A] text-[#F8F5EC] border-[#123D2A]'
                        : 'bg-[#F8F5EC]/50 text-[#123D2A] border-[#E8E6DF] hover:border-[#123D2A]/40'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#52635A]">Print Size (inches)</label>
              <div className="grid grid-cols-3 gap-2">
                {PRINT_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, size: sz }))}
                    className={`px-3 py-2.5 text-xs font-semibold rounded-lg border tabular-nums transition-colors ${
                      config.size === sz
                        ? 'bg-[#123D2A] text-[#F8F5EC] border-[#123D2A]'
                        : 'bg-[#F8F5EC]/50 text-[#123D2A] border-[#E8E6DF] hover:border-[#123D2A]/40'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>

              {config.size === 'Custom Size' && (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-xs text-[#52635A] mb-1">Custom Width (in)</label>
                    <input
                      type="number"
                      min={4}
                      max={48}
                      value={config.customWidthIn ?? 10}
                      onChange={(e) =>
                        setConfig((c) => ({ ...c, customWidthIn: Number(e.target.value) || 4 }))
                      }
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#E8E6DF] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#52635A] mb-1">Custom Height (in)</label>
                    <input
                      type="number"
                      min={4}
                      max={48}
                      value={config.customHeightIn ?? 12}
                      onChange={(e) =>
                        setConfig((c) => ({ ...c, customHeightIn: Number(e.target.value) || 4 }))
                      }
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#E8E6DF] tabular-nums"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1.5">
                  Orientation
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['Portrait', 'Landscape'] as OrientationType[]).map((ori) => (
                    <button
                      key={ori}
                      type="button"
                      onClick={() => setConfig((c) => ({ ...c, orientation: ori }))}
                      className={`py-2 text-xs font-semibold rounded-lg border ${
                        config.orientation === ori
                          ? 'bg-[#123D2A] text-[#F8F5EC] border-[#123D2A]'
                          : 'bg-white text-[#123D2A] border-[#E8E6DF]'
                      }`}
                    >
                      {ori}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1.5">
                  Number of Photos
                </label>
                <div className="flex items-center border border-[#E8E6DF] rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((c) => ({ ...c, numberOfPhotos: Math.max(1, c.numberOfPhotos - 1) }))
                    }
                    className="px-3 py-2 text-sm font-bold text-[#123D2A] hover:bg-[#F8F5EC]"
                  >
                    −
                  </button>
                  <span className="flex-1 text-center text-sm font-semibold tabular-nums">
                    {config.numberOfPhotos}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((c) => ({ ...c, numberOfPhotos: c.numberOfPhotos + 1 }))
                    }
                    className="px-3 py-2 text-sm font-bold text-[#123D2A] hover:bg-[#F8F5EC]"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1.5">
                  Number of Copies
                </label>
                <div className="flex items-center border border-[#E8E6DF] rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((c) => ({ ...c, numberOfCopies: Math.max(1, c.numberOfCopies - 1) }))
                    }
                    className="px-3 py-2 text-sm font-bold text-[#123D2A] hover:bg-[#F8F5EC]"
                  >
                    −
                  </button>
                  <span className="flex-1 text-center text-sm font-semibold tabular-nums">
                    {config.numberOfCopies}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((c) => ({ ...c, numberOfCopies: c.numberOfCopies + 1 }))
                    }
                    className="px-3 py-2 text-sm font-bold text-[#123D2A] hover:bg-[#F8F5EC]"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Step 3: Frame, Border & Finish */}
          <div className="bg-white rounded-2xl border border-[#E8E6DF] p-6 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
              03. Frame Colour, Border & Finish
            </h2>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#52635A]">Frame Colour</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {FRAME_COLOURS.map((colour) => (
                  <button
                    key={colour}
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, frameColour: colour }))}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border text-left ${
                      config.frameColour === colour
                        ? 'bg-[#123D2A] text-[#F8F5EC] border-[#123D2A]'
                        : 'bg-[#F8F5EC]/50 text-[#123D2A] border-[#E8E6DF]'
                    }`}
                  >
                    {colour}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1.5">
                  Border Style
                </label>
                <select
                  value={config.borderStyle}
                  onChange={(e) =>
                    setConfig((c) => ({ ...c, borderStyle: e.target.value as BorderStyle }))
                  }
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#E8E6DF] bg-white text-[#123D2A]"
                >
                  {BORDER_STYLES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1.5">
                  Paper Finish
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {FINISHES.map((fin) => (
                    <button
                      key={fin}
                      type="button"
                      onClick={() => setConfig((c) => ({ ...c, finish: fin }))}
                      className={`py-2.5 px-2 text-xs font-semibold rounded-lg border whitespace-nowrap ${
                        config.finish === fin
                          ? 'bg-[#123D2A] text-[#F8F5EC] border-[#123D2A]'
                          : 'bg-white text-[#123D2A] border-[#E8E6DF]'
                      }`}
                    >
                      {fin.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Product-specific upgrade options if seeded */}
            {studioSeedProduct?.upgradeOptions && studioSeedProduct.upgradeOptions.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#E8E6DF]">
                <label className="block text-xs font-semibold text-[#52635A]">
                  Optional Studio Upgrade
                </label>
                <div className="space-y-2">
                  {studioSeedProduct.upgradeOptions.map((up) => {
                    const selected = config.selectedUpgradeId === up.id;
                    return (
                      <button
                        key={up.id}
                        type="button"
                        onClick={() =>
                          setConfig((c) => ({
                            ...c,
                            selectedUpgradeId: selected ? undefined : up.id,
                            selectedUpgradeLabel: selected ? undefined : up.label,
                            selectedUpgradePrice: selected ? 0 : up.addPrice,
                          }))
                        }
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-xs font-medium ${
                          selected
                            ? 'border-[#C6A15B] bg-[#C6A15B]/10 text-[#123D2A]'
                            : 'border-[#E8E6DF] text-[#123D2A] hover:bg-[#F8F5EC]'
                        }`}
                      >
                        <span>{up.label}</span>
                        <span className="tabular-nums font-semibold">+{formatINR(up.addPrice)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-3 pt-2 border-t border-[#E8E6DF]">
              <label className="flex items-center justify-between p-3 rounded-lg bg-[#F8F5EC] border border-[#E8E6DF] cursor-pointer">
                <div>
                  <p className="text-xs font-semibold text-[#123D2A]">
                    Add Studio Retouching & Colour Calibration
                  </p>
                  <p className="text-xs text-[#52635A]">
                    Manual studio skin/exposure balancing before printing (+{formatINR(199)})
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(config.editingIncluded)}
                  onChange={(e) =>
                    setConfig((c) => ({ ...c, editingIncluded: e.target.checked }))
                  }
                  className="w-4 h-4 accent-[#123D2A]"
                />
              </label>

              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1">
                  Special Editing Requirements
                </label>
                <textarea
                  rows={2}
                  value={config.specialEditing}
                  onChange={(e) => setConfig((c) => ({ ...c, specialEditing: e.target.value }))}
                  placeholder="e.g. Soften background distraction, brighten faces, warm vintage tone..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#E8E6DF] bg-[#F8F5EC]/40"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#52635A] mb-1">
                  Custom Gift Message Card
                </label>
                <input
                  type="text"
                  value={config.giftMessage}
                  onChange={(e) => setConfig((c) => ({ ...c, giftMessage: e.target.value }))}
                  placeholder="Optional handwritten-style card message included in box"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#E8E6DF] bg-[#F8F5EC]/40"
                />
              </div>
            </div>
          </div>

          {/* Step 4: Smart Price Calculator */}
          <div className="bg-[#123D2A] text-[#F8F5EC] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">Smart Price Calculator</h2>
              <span className="text-xs text-[#C6A15B] tabular-nums">
                Free delivery above {formatINR(studioConfig.freeDeliveryThreshold)}
              </span>
            </div>

            <div className="space-y-2 text-sm border-y border-white/15 py-4 tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#F8F5EC]/80">Product Base Price</span>
                <span className="font-medium">{formatINR(priceBreakdown.baseProductPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#F8F5EC]/80">Customization & Finish</span>
                <span className="font-medium">{formatINR(priceBreakdown.customizationPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#F8F5EC]/80">
                  Additional Copies ({Math.max(0, config.numberOfCopies - 1)})
                </span>
                <span className="font-medium">{formatINR(priceBreakdown.additionalCopiesPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#F8F5EC]/80">Add-ons & Extra Photos</span>
                <span className="font-medium">{formatINR(priceBreakdown.addonsPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#F8F5EC]/80">Delivery Fee</span>
                <span className="font-medium">
                  {priceBreakdown.deliveryFee === 0 ? 'Free' : formatINR(priceBreakdown.deliveryFee)}
                </span>
              </div>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-[#C6A15B]">Estimated Grand Total</span>
              <span className="font-display text-3xl font-bold tabular-nums">
                {priceBreakdown.requiresConfirmation
                  ? 'Price confirmation required'
                  : formatINR(priceBreakdown.grandTotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleAddCreation}
              className="w-full py-3.5 px-6 rounded-lg bg-[#C6A15B] text-[#123D2A] hover:bg-[#d4b06b] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors min-h-[48px]"
            >
              <ShoppingBag className="w-4 h-4" />
              {photos.length > 0 ? 'Add Custom Creation to Cart' : 'Add to Cart (Upload Photos Later)'}
            </button>
            <p className="text-xs text-[#F8F5EC]/75 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A15B] shrink-0" />
              Studio proofing confirmation is shared before final printing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
