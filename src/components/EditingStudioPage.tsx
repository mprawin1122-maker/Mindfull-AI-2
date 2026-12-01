import React, { useState } from 'react';
import { CheckCircle2, Info, SlidersHorizontal, Sparkles } from 'lucide-react';
import { EDITING_STYLES, STUDIO_IMAGES } from '../data/catalogData';
import { useStore } from '../context/StoreContext';
import { EditingRequest, EditingStyle, UploadedPhoto } from '../types/pixora';
import { PhotoUploadZone } from './PhotoUploadZone';

export function EditingStudioPage() {
  const { submitEditingRequest, account, editingRequests } = useStore();

  const [selectedStyle, setSelectedStyle] = useState<EditingStyle>('Portrait enhancement');
  const [originalPhotos, setOriginalPhotos] = useState<UploadedPhoto[]>([]);
  const [referencePhotos, setReferencePhotos] = useState<UploadedPhoto[]>([]);
  const [instructions, setInstructions] = useState('');
  const [customerName, setCustomerName] = useState(account?.name ?? '');
  const [customerPhone, setCustomerPhone] = useState(account?.phone ?? '');
  const [sliderPos, setSliderPos] = useState(50);
  const [submittedRequest, setSubmittedRequest] = useState<EditingRequest | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const activeStyleMeta = EDITING_STYLES.find((s) => s.style === selectedStyle)!;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (originalPhotos.length === 0) {
      setFormError('Please upload your original photograph before submitting.');
      return;
    }
    if (!customerName.trim() || !customerPhone.trim()) {
      setFormError('Please enter your name and mobile number so our editors can share proofs.');
      return;
    }
    if (!instructions.trim()) {
      setFormError('Please describe the exact editing changes you would like.');
      return;
    }

    const req = submitEditingRequest({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      style: selectedStyle,
      instructions: instructions.trim(),
      originalPhoto: originalPhotos[0],
      referencePhoto: referencePhotos[0],
    });

    setSubmittedRequest(req);
    setOriginalPhotos([]);
    setReferencePhotos([]);
    setInstructions('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="pb-6 border-b border-[#E8E6DF]">
        <p className="text-xs font-medium text-[#9E7B38]">
          PIXORA Retouching & Restoration Studio · Human-Guided Craft
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#123D2A] mt-1">
          Photo Editing Services
        </h1>
        <p className="text-sm text-[#52635A] mt-2 max-w-2xl">
          Submit your original photograph, choose an editing style, optionally attach a reference image, and explain every detail you want perfected before printing.
        </p>
      </div>

      {/* Transparency Notice + Before/After Demo Comparison */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E8E6DF] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
              Sample Editing Preview (Demo Reference)
            </h2>
            <span className="text-xs font-medium text-[#9E7B38]">Sample Preview Only</span>
          </div>

          <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[#E8E6DF] select-none bg-[#E8E6DF]">
            {/* After layer (graded studio look) */}
            <img
              src={STUDIO_IMAGES.frames}
              alt="Sample graded studio portrait demonstration"
              className="w-full h-full object-cover"
              style={{ filter: 'contrast(1.08) saturate(1.12) brightness(1.03)' }}
            />
            {/* Before layer (clipped) */}
            <div
              className="absolute inset-y-0 left-0 overflow-hidden"
              style={{ width: `${sliderPos}%` }}
            >
              <img
                src={STUDIO_IMAGES.frames}
                alt="Sample original unedited photograph demonstration"
                className="w-full h-full object-cover max-w-none"
                style={{
                  width: '100%',
                  filter: 'grayscale(0.35) contrast(0.9) brightness(0.92)',
                }}
              />
            </div>

            {/* Divider line */}
            <div
              className="absolute inset-y-0 w-0.5 bg-white shadow"
              style={{ left: `${sliderPos}%` }}
            />

            <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#0C2B1D]/80 text-[#F8F5EC] text-[11px] font-medium">
              Sample Original
            </div>
            <div className="absolute top-3 right-3 px-2.5 py-1 rounded bg-[#123D2A]/90 text-[#C6A15B] text-[11px] font-medium">
              Sample Edited Tone
            </div>
          </div>

          <div className="flex items-center gap-3">
            <SlidersHorizontal className="w-4 h-4 text-[#123D2A] shrink-0" />
            <input
              type="range"
              min={5}
              max={95}
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              aria-label="Slide before and after sample comparison"
              className="w-full accent-[#123D2A]"
            />
          </div>

          <div className="rounded-xl bg-[#F8F5EC] border border-[#E8E6DF] p-3.5 flex items-start gap-2.5 text-xs text-[#52635A]">
            <Info className="w-4 h-4 text-[#123D2A] shrink-0 mt-0.5" />
            <p>
              Note: This slider displays a studio sample demonstration. Your uploaded photographs are not auto-altered by AI in the browser—each submitted request is queued for dedicated retouching (with architecture ready for future AI editing API connection).
            </p>
          </div>
        </div>

        {/* Style Selector Grid */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E8E6DF] p-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
            Select Editing Style
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {EDITING_STYLES.map((item) => {
              const active = selectedStyle === item.style;
              return (
                <button
                  key={item.style}
                  type="button"
                  onClick={() => setSelectedStyle(item.style)}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    active
                      ? 'bg-[#123D2A] text-[#F8F5EC] border-[#123D2A]'
                      : 'bg-[#F8F5EC]/50 text-[#123D2A] border-[#E8E6DF] hover:border-[#123D2A]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{item.style}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        active ? 'text-[#C6A15B]' : 'text-[#52635A]'
                      }`}
                    >
                      {item.turnaround}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl bg-[#F8F5EC] border border-[#E8E6DF] p-4 space-y-1">
            <p className="text-xs font-semibold text-[#123D2A]">
              Selected Style: {activeStyleMeta.style}
            </p>
            <p className="text-xs text-[#52635A]">{activeStyleMeta.summary}</p>
          </div>
        </div>
      </section>

      {/* Editing Request Submission Form */}
      <section className="bg-white rounded-2xl border border-[#E8E6DF] p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E8E6DF]">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#123D2A]">
                Submit Photo Editing Request
              </h2>
              <p className="text-xs text-[#52635A] mt-0.5">
                Upload your original image, optional reference image, and clear editing instructions.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#123D2A]">
              Style: {selectedStyle}
            </span>
          </div>

          {submittedRequest && (
            <div className="rounded-xl bg-[#123D2A] text-[#F8F5EC] p-4 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#C6A15B] shrink-0 mt-0.5" />
              <div className="text-sm space-y-1">
                <p className="font-semibold">
                  Editing Request {submittedRequest.id} Submitted
                </p>
                <p className="text-xs text-[#F8F5EC]/80">
                  Our retouching team has logged your request for "{submittedRequest.style}". You can inspect queued requests in the Admin Dashboard.
                </p>
              </div>
            </div>
          )}

          {formError && (
            <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PhotoUploadZone
              photos={originalPhotos}
              onChange={setOriginalPhotos}
              multiple={false}
              label="Original Photograph (Required)"
              helperText="Upload the high-resolution image to be edited."
            />
            <PhotoUploadZone
              photos={referencePhotos}
              onChange={setReferencePhotos}
              multiple={false}
              label="Reference Image (Optional)"
              helperText="Upload a style, background, or colour tone reference."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#52635A] mb-1">
                Your Name
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Full name"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#52635A] mb-1">
                Mobile Number (for proof approval)
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF] tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#52635A] mb-1">
              Detailed Editing Instructions
            </label>
            <textarea
              rows={4}
              required
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Explain exactly what you want edited (e.g. remove people in background, brighten warm sunset lighting, keep natural skin texture, prepare for 12 × 18 print)..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E8E6DF]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-[#52635A]">
              {editingRequests.length} active request(s) currently stored in studio queue.
            </p>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-lg bg-[#123D2A] text-[#F8F5EC] hover:bg-[#0C2B1D] transition-colors min-h-[44px]"
            >
              <Sparkles className="w-4 h-4 text-[#C6A15B]" />
              Submit Editing Request
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
