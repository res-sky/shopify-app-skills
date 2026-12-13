export const catalog = [
  { id: 'gid://shopify/Product/101', title: 'Linen shirt' },
  { id: 'gid://shopify/Product/102', title: 'Canvas bag' },
  { id: 'gid://shopify/Product/103', title: 'Wool scarf' },
];

export function normalizeSettings(input) {
  if (!input || typeof input !== 'object' || typeof input.title !== 'string') throw new Error('A title is required');
  const title = input.title.trim();
  if (!title || title.length > 80) throw new Error('Title must contain 1–80 characters');
  if (
    !Array.isArray(input.productIds) ||
    input.productIds.length > 3 ||
    !input.productIds.every((id) => catalog.some((product) => product.id === id))
  )
    throw new Error('Choose at most three fixture products');
  return { title, productIds: [...new Set(input.productIds)] };
}
