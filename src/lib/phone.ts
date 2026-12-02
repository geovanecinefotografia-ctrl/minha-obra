/**
 * Normalizes a Brazilian phone number for WhatsApp:
 * - Keeps digits only
 * - Prefixes "55" when missing (e.g. 10 or 11 digit local numbers)
 * Returns null if no digits remain.
 */
export function normalizeWhatsAppNumber(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("55") && digits.length >= 12) {
    return digits;
  }
  return `55${digits}`;
}

export function getWhatsAppUrl(raw: string | null | undefined): string | null {
  const normalized = normalizeWhatsAppNumber(raw);
  return normalized ? `https://wa.me/${normalized}` : null;
}

export function getTelUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  return digits ? `tel:${digits}` : null;
}