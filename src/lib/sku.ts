/** Returns a Shopify variant SKU fit to show, or null. Never a Shopify GID or empty value. */
export function getDisplaySku(sku: unknown): string | null {
  if (typeof sku !== "string") return null;
  const value = sku.trim();
  if (!value || value.startsWith("gid://")) return null;
  return value;
}
