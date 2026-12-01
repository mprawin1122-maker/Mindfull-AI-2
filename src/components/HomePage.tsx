import { ArrowRight, Check, Lock, Sparkles, SlidersHorizontal, Truck } from 'lucide-react';
import { STUDIO_IMAGES } from '../data/catalogData';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/pricing';
import { ProductCard } from './ProductCard';
import { ResilientImage } from './ResilientImage';

export function HomePage() {
  const { navigate, products } = useStore();

  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const festiveCombos = products.filter((p) => p.category === 'combos').slice(0, 3);

  return (
    <div className="space-y-20 pb-10">
      {/* 1. HERO SECTION */}
      <section className="pt-8 sm:pt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Hero Copy */}
            <div className="lg:col-span-5 flex flex-col justify-between bg-white rounded-2xl border border-[#E8E6DF] p-7 sm:p-10">
              <div className="space-y-5">
                <p className="text-xs font-medium tracking-wide text-[#9E7B38]">
                  PIXORA Personalized Photo Studio · Your Photos. Your Choices. Your Memories.
                </p>

                <h1 className="font-display text-4xl sm:text-5xl xl:text-[3.4rem] font-bold tracking-tight text-[#123D2A] leading-[1.06]">
                  YOUR MOMENTS.
                  <br />
                  YOUR MEMORIES.
                  <br />
                  YOUR PIXORA.
                </h1>

                <p className="text-base text-[#52635A] leading-relaxed max-w-md">
                  Turn your favourite photographs into personalized prints, albums, frames, and gifts made to last forever.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate('studio')}
                    className="px-6 py-3 text-sm font-semibold rounded-lg bg-[#123D2A] text-[#F8F5EC] hover:bg-[#0C2B1D] transition-colors whitespace-nowrap min-h-[44px]"
                  >
                    Create Your Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('shop', { categoryFilter: 'all' })}
                    className="px-6 py-3 text-sm font-semibold rounded-lg border border-[#123D2A]/25 text-[#123D2A] hover:bg-[#F8F5EC] transition-colors whitespace-nowrap min-h-[44px]"
                  >
                    Explore Collections
                  </button>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-[#E8E6DF] grid grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="font-semibold text-[#123D2A]">Private Uploads</p>
                  <p className="text-[#52635A] mt-0.5">Order-only access</p>
                </div>
                <div>
                  <p className="font-semibold text-[#123D2A]">Archival Print</p>
                  <p className="text-[#52635A] mt-0.5">300–350 GSM stock</p>
                </div>
                <div>
                  <p className="font-semibold text-[#123D2A]">Studio Proofing</p>
                  <p className="text-[#52635A] mt-0.5">8-stage tracking</p>
                </div>
              </div>
            </div>

            {/* Hero Premium Collage */}
            <div className="lg:col-span-7 grid grid-cols-12 gap-4 items-stretch">
              <div className="col-span-12 sm:col-span-8 relative rounded-2xl overflow-hidden border border-[#E8E6DF] bg-[#E8E6DF] min-h-[300px] lg:h-full">
                <ResilientImage
                  src={STUDIO_IMAGES.hero}
                  alt="PIXORA personalized photo album, wooden frames, Polaroid prints, and desk calendar on travertine table"
                  fallbackLabel="PIXORA Studio Collage"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0C2B1D]/85 via-[#0C2B1D]/35 to-transparent p-5 text-[#F8F5EC]">
                  <p className="text-xs text-[#C6A15B] font-medium">
                    Heirloom Albums · Framed Portraits · Instant Polaroids
                  </p>
                  <p className="font-display text-xl font-semibold mt-0.5">
                    Custom-crafted from your private gallery
                  </p>
                </div>
              </div>

              <div className="col-span-12 sm:col-span-4 grid grid-cols-2 sm:grid-cols-1 gap-4">
                <button
                  type="button"
                  onClick={() => navigate('frames')}
                  className="group relative rounded-2xl overflow-hidden border border-[#E8E6DF] bg-white text-left min-h-[150px]"
                >
                  <ResilientImage
                    src={STUDIO_IMAGES.frames}
                    alt="Framed photographs in walnut, matte black, and brushed gold"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0C2B1D]/85 to-transparent p-3.5 text-[#F8F5EC]">
                    <p className="text-xs text-[#C6A15B]">From {formatINR(399)}</p>
                    <p className="font-display text-base font-semibold">Studio Frames</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('polaroids')}
                  className="group relative rounded-2xl overflow-hidden border border-[#E8E6DF] bg-white text-left min-h-[150px]"
                >
                  <ResilientImage
                    src={STUDIO_IMAGES.polaroids}
                    alt="Archival Polaroid prints with cotton twine"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0C2B1D]/85 to-transparent p-3.5 text-[#F8F5EC]">
                    <p className="text-xs text-[#C6A15B]">10 Prints · {formatINR(99)}</p>
                    <p className="font-display text-base font-semibold">Polaroid Sets</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED COLLECTIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E8E6DF]">
          <div>
            <p className="text-xs font-medium text-[#9E7B38]">Curated Studio Catalogue</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#123D2A] mt-1">
              Crafted for Every Memory
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Frames', route: 'frames' as const },
              { label: 'Polaroids', route: 'polaroids' as const },
              { label: 'Calendars', route: 'calendars' as const },
              { label: 'Albums', route: 'albums' as const },
              { label: 'Editing Studio', route: 'editing' as const },
            ].map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => navigate(item.route)}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-white border border-[#E8E6DF] text-[#123D2A] hover:border-[#123D2A] transition-colors whitespace-nowrap"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 3. INTERACTIVE STUDIO & PHOTO EDITING CALLOUT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#123D2A] text-[#F8F5EC] rounded-2xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-medium text-[#C6A15B]">
              Live Preview · Crop, Rotate, Frame & Price Calculator
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
              Design your print inside our interactive studio before you order.
            </h2>
            <p className="text-sm sm:text-base text-[#F8F5EC]/80 max-w-xl leading-relaxed">
              Upload multiple private photographs, adjust zoom, rotation, and framing, compare Glossy vs Matte finishes, and view an exact INR price breakdown instantly.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('studio')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg bg-[#C6A15B] text-[#123D2A] hover:bg-[#d4b06b] transition-colors min-h-[44px]"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Open Photo Studio
              </button>
              <button
                type="button"
                onClick={() => navigate('editing')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-lg border border-[#F8F5EC]/30 text-[#F8F5EC] hover:bg-white/10 transition-colors min-h-[44px]"
              >
                <Sparkles className="w-4 h-4" />
                Request Photo Editing
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                icon: Lock,
                title: 'Private by Default',
                desc: 'Customer photos are never published to public galleries.',
              },
              {
                icon: Check,
                title: 'Human Retouching',
                desc: 'Background edits, portrait polish, & vintage colour grading.',
              },
              {
                icon: Truck,
                title: 'Safe Packaging',
                desc: 'Corner-guarded frames & moisture-sealed archival wraps.',
              },
              {
                icon: ArrowRight,
                title: '8-Step Tracking',
                desc: 'Follow every stage from Editing to Customer Approval & Delivery.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-xl bg-[#0C2B1D] border border-white/10 p-4 space-y-1.5"
                >
                  <Icon className="w-4 h-4 text-[#C6A15B]" />
                  <h3 className="font-display text-lg font-semibold text-[#F8F5EC]">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-[#F8F5EC]/75 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. COMBO GIFT COLLECTIONS PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E8E6DF]">
          <div>
            <p className="text-xs font-medium text-[#9E7B38]">Personalized Gift Hampers</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#123D2A] mt-1">
              Signature Combo Collections
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('combos')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#123D2A] hover:text-[#9E7B38] transition-colors whitespace-nowrap"
          >
            View All 10 Collections
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          {festiveCombos.map((combo) => (
            <ProductCard key={combo.id} product={combo} />
          ))}
        </div>
      </section>
    </div>
  );
}
