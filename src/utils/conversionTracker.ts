export type ConversionEventName =
  | 'calc_result_viewed'
  | 'monetization_cta_click'
  | 'pix_modal_opened'
  | 'pix_order_bump_toggled'
  | 'pix_qr_generated'
  | 'pix_paid_unlocked'
  | 'document_preview_ready'
  | 'document_downloaded';

export function trackConversionEvent(
  eventName: ConversionEventName,
  params: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === 'undefined') return;
  try {
    const win = window as any;
    const payload = {
      ...params,
      timestamp: Date.now(),
    };
    if (typeof win.gtag === 'function') {
      win.gtag('event', eventName, payload);
    }
    if (Array.isArray(win.dataLayer)) {
      win.dataLayer.push({
        event: eventName,
        ...payload,
      });
    }
  } catch {
    // never break UI on analytics failure
  }
}
