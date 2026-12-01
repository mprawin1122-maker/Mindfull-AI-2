import { OrderRecord, StudioConfig } from '../types/pixora';
import { formatINR } from './pricing';

export function buildWhatsAppOrderMessage(order: OrderRecord): string {
  const lines: string[] = [
    'Hello PIXORA Studio,',
    'I would like to share my custom photo order details:',
    '',
    `Order ID: ${order.orderId}`,
    `Customer Name: ${order.customer.name}`,
    `Phone: ${order.customer.phone}`,
    `Delivery City: ${order.customer.city} (${order.customer.pincode})`,
    '',
    'Ordered Items:',
  ];

  order.items.forEach((item, index) => {
    const c = item.customization;
    const itemTotal =
      item.priceBreakdown.grandTotal !== null
        ? formatINR(item.priceBreakdown.grandTotal)
        : 'Price confirmation required';
    lines.push(
      `${index + 1}. ${item.productName} (Qty: ${item.quantity})`,
      `   - Size: ${c.size}${c.size === 'Custom Size' && c.customWidthIn && c.customHeightIn ? ` (${c.customWidthIn}" x ${c.customHeightIn}")` : ''}`,
      `   - Orientation: ${c.orientation}`,
      `   - Photos Uploaded: ${item.photos.length > 0 ? item.photos.length : c.numberOfPhotos}`,
      `   - Copies: ${c.numberOfCopies}`,
      `   - Frame / Border / Finish: ${c.frameColour} / ${c.borderStyle} / ${c.finish}`,
      c.giftMessage ? `   - Gift Message: "${c.giftMessage}"` : '',
      c.specialEditing ? `   - Editing Notes: ${c.specialEditing}` : '',
      `   - Item Estimate: ${itemTotal}`
    );
  });

  lines.push(
    '',
    `Payment Selection: ${order.paymentMethod}`,
    `Total Amount: ${
      order.hasUnconfirmedPricing || order.grandTotal === null
        ? 'Price confirmation required'
        : formatINR(order.grandTotal)
    }`,
    '',
    'Thank you!'
  );

  return lines.filter(Boolean).join('\n');
}

export function buildWhatsAppUrl(config: StudioConfig, message: string): string | null {
  const cleaned = config.whatsappNumber.replace(/[^\d]/g, '');
  if (!cleaned) {
    return null;
  }
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}
