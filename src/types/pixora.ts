export type PageRoute =
  | 'home'
  | 'shop'
  | 'frames'
  | 'albums'
  | 'calendars'
  | 'polaroids'
  | 'combos'
  | 'studio'
  | 'editing'
  | 'cart'
  | 'checkout'
  | 'orders'
  | 'tracking'
  | 'account'
  | 'admin';

export type ProductCategory =
  | 'frames'
  | 'polaroids'
  | 'calendars'
  | 'albums'
  | 'prints'
  | 'combos';

export type OrderStatus =
  | 'Order Placed'
  | 'Photos Received'
  | 'Editing'
  | 'Customer Approval'
  | 'Printing'
  | 'Quality Check'
  | 'Ready for Delivery'
  | 'Delivered';

export type PrintSize =
  | '4 × 6'
  | '5 × 7'
  | '8 × 10'
  | '12 × 8'
  | '12 × 18'
  | 'Custom Size';

export type FrameColour =
  | 'Walnut Wood'
  | 'Matte Black'
  | 'Brushed Gold'
  | 'Cream Oak'
  | 'Forest Green'
  | 'Frameless';

export type BorderStyle =
  | 'Gallery Mat'
  | 'Thin White'
  | 'Full Bleed'
  | 'Polaroid Classic'
  | 'Gold Foil Trim';

export type FinishType = 'Glossy Archival' | 'Matte Fine Art';

export type OrientationType = 'Portrait' | 'Landscape';

export type EditingStyle =
  | 'Background removal'
  | 'Background replacement'
  | 'Portrait enhancement'
  | 'Colour correction'
  | 'Cinematic editing'
  | 'Vintage photo style'
  | 'Couple photo editing'
  | 'Family photo enhancement'
  | 'Birthday photo editing'
  | 'Professional portrait editing'
  | 'Custom editing';

export interface UploadedPhoto {
  id: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  dataUrl: string;
  caption?: string;
  transform: {
    zoom: number;
    rotate: number;
    panX: number;
    panY: number;
  };
  uploadedAt: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category: ProductCategory;
  subtitle: string;
  description: string;
  /** null means "Price confirmation required" per catalogue rules */
  price: number | null;
  image: string;
  sizes?: PrintSize[];
  defaultSize?: PrintSize;
  photoCountOptions?: number[];
  includedItems?: string[];
  upgradeOptions?: { id: string; label: string; addPrice: number }[];
  featured?: boolean;
  festive?: boolean;
  tags?: string[];
}

export interface CustomizationConfig {
  productType: string;
  size: PrintSize;
  customWidthIn?: number;
  customHeightIn?: number;
  orientation: OrientationType;
  numberOfPhotos: number;
  numberOfCopies: number;
  frameColour: FrameColour;
  borderStyle: BorderStyle;
  finish: FinishType;
  specialEditing: string;
  giftMessage: string;
  albumType?: 'A4 Album' | 'A3 Premium Album' | 'Signature Album';
  albumPhotoCount?: 80 | 100 | 150 | 200;
  calendarType?: 'Desk Brass Easel' | 'Wall Archival Hanging';
  calendarYear?: number;
  selectedUpgradeId?: string;
  selectedUpgradeLabel?: string;
  selectedUpgradePrice?: number;
  editingIncluded?: boolean;
}

export interface PriceBreakdown {
  baseProductPrice: number | null;
  customizationPrice: number;
  additionalCopiesPrice: number;
  addonsPrice: number;
  deliveryFee: number;
  grandTotal: number | null;
  requiresConfirmation: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  category: ProductCategory;
  image: string;
  unitPrice: number | null;
  quantity: number;
  customization: CustomizationConfig;
  photos: UploadedPhoto[];
  priceBreakdown: PriceBreakdown;
}

export interface CustomerDetails {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  pincode: string;
  deliveryInstructions: string;
}

export type PaymentMethod =
  | 'Cash on Delivery (COD)'
  | 'UPI Payment (Confirmation Pending)'
  | 'Online Gateway (Integration Ready)';

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  status: OrderStatus;
  statusHistory: { status: OrderStatus; updatedAt: string; note?: string }[];
  customer: CustomerDetails;
  items: CartItem[];
  subtotal: number | null;
  deliveryFee: number;
  grandTotal: number | null;
  hasUnconfirmedPricing: boolean;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Pending Confirmation' | 'COD Selected' | 'Awaiting Gateway';
  customerAccountId?: string;
}

export interface EditingRequest {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  style: EditingStyle;
  instructions: string;
  originalPhoto: UploadedPhoto;
  referencePhoto?: UploadedPhoto;
  status: 'Submitted' | 'In Review' | 'Completed';
}

export interface SavedAddress {
  id: string;
  label: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  addresses: SavedAddress[];
  createdAt: string;
}

export interface StudioConfig {
  whatsappNumber: string;
  freeDeliveryThreshold: number;
  standardDeliveryFee: number;
}
