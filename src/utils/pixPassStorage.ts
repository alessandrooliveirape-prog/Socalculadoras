export interface StoredPixUnlock {
  unlockToken: string;
  productId: string;
  resourceId: string;
  protocol: string;
  orderId: string;
  expiresAt: number;
  unlocksAll?: boolean;
  savedAt: number;
}

const STORAGE_KEY = 'bc_pix_unlocks_v1';
const PREFILL_KEY = 'bc_doc_prefill_v1';
const DEFAULT_UNLOCK_TTL_MS = 24 * 60 * 60 * 1000;
const VIP_UNLOCK_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function canUseStorage(kind: 'local' | 'session'): boolean {
  try {
    if (typeof window === 'undefined') return false;
    return kind === 'local' ? Boolean(window.localStorage) : Boolean(window.sessionStorage);
  } catch {
    return false;
  }
}

export function clearExpiredUnlocks(nowMs = Date.now()): StoredPixUnlock[] {
  if (!canUseStorage('local')) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = parsed.filter(
      (item): item is StoredPixUnlock =>
        Boolean(item) &&
        typeof item.unlockToken === 'string' &&
        typeof item.productId === 'string' &&
        typeof item.expiresAt === 'number' &&
        item.expiresAt > nowMs
    );
    if (valid.length !== parsed.length) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(valid));
    }
    return valid;
  } catch {
    return [];
  }
}

export function savePixUnlock(record: {
  unlockToken: string;
  productId: string;
  resourceId?: string;
  protocol: string;
  orderId: string;
  expiresAt?: number;
  unlocksAll?: boolean;
}): StoredPixUnlock {
  const nowMs = Date.now();
  const ttl =
    record.productId === 'passe_documentos_30d' || record.unlocksAll
      ? VIP_UNLOCK_TTL_MS
      : DEFAULT_UNLOCK_TTL_MS;

  const entry: StoredPixUnlock = {
    unlockToken: record.unlockToken,
    productId: record.productId,
    resourceId: record.resourceId || 'default',
    protocol: record.protocol,
    orderId: record.orderId,
    expiresAt: typeof record.expiresAt === 'number' && record.expiresAt > nowMs ? record.expiresAt : nowMs + ttl,
    unlocksAll: Boolean(record.unlocksAll || record.productId === 'passe_documentos_30d'),
    savedAt: nowMs,
  };

  if (!canUseStorage('local')) return entry;
  try {
    const existing = clearExpiredUnlocks(nowMs).filter(
      (item) => !(item.productId === entry.productId && item.resourceId === entry.resourceId)
    );
    const updated = [entry, ...existing].slice(0, 30);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage quota errors
  }
  return entry;
}

export function getActiveVipPass(nowMs = Date.now()): StoredPixUnlock | null {
  const list = clearExpiredUnlocks(nowMs);
  return list.find((u) => u.productId === 'passe_documentos_30d' || u.unlocksAll) || null;
}

export function getStoredUnlockFor(
  expectedProductId: string,
  resourceId?: string,
  nowMs = Date.now()
): StoredPixUnlock | null {
  const vip = getActiveVipPass(nowMs);
  if (vip) return vip;

  const list = clearExpiredUnlocks(nowMs);
  // Check exact match or combo match for same resource
  const exact = list.find(
    (u) =>
      (u.productId === expectedProductId || u.productId === 'combo_laudo_documento') &&
      (!resourceId || u.resourceId === resourceId || u.productId === 'combo_laudo_documento')
  );
  return exact || null;
}

export async function verifyStoredUnlockWithServer(
  record: StoredPixUnlock,
  expectedProductId: string
): Promise<boolean> {
  try {
    const res = await fetch('/api/pix/verify-unlock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        unlockToken: record.unlockToken,
        productId: expectedProductId,
      }),
    });
    if (!res.ok) return false;
    const data = await res.json().catch(() => ({}));
    return Boolean(data?.valid);
  } catch {
    return false;
  }
}

export interface CalculatorDocPrefill {
  sourceCalcId: string;
  sourceCalcName: string;
  summaryText: string;
  suggestedValues: Record<string, string>;
  createdAt: number;
}

export function saveCalculatorPrefill(prefill: Omit<CalculatorDocPrefill, 'createdAt'>): void {
  if (!canUseStorage('session')) return;
  try {
    window.sessionStorage.setItem(
      PREFILL_KEY,
      JSON.stringify({ ...prefill, createdAt: Date.now() })
    );
  } catch {
    // ignore
  }
}

export function consumeCalculatorPrefill(maxAgeMs = 15 * 60 * 1000): CalculatorDocPrefill | null {
  if (!canUseStorage('session')) return null;
  try {
    const raw = window.sessionStorage.getItem(PREFILL_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(PREFILL_KEY);
    const parsed = JSON.parse(raw) as CalculatorDocPrefill;
    if (!parsed || Date.now() - Number(parsed.createdAt || 0) > maxAgeMs) return null;
    return parsed;
  } catch {
    return null;
  }
}
