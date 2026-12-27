export function normalizeProduct(text) {
  return String(text ?? '').normalize('NFKC').toLocaleLowerCase()
    .replace(/\b(?:uh|um|erm|please)\b/gu, ' ')
    .replace(/(\d+)\s*(?:watts?|watt|w)\b/gu, '$1w')
    .replace(/\bbulbs\b/gu, 'bulb')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
}

export function productCandidates(products, phrase) {
  const query = normalizeProduct(phrase);
  if (!query) return [];
  const tokens = query.split(' ');
  const ranked = products.map(product => {
    const fields = [product.sku, product.name, product.category, ...String(product.aliases ?? '').split('|')]
      .map(normalizeProduct).filter(Boolean);
    const exact = fields.some(field => field === query);
    const contains = fields.some(field => field.includes(query));
    const tokenMatch = fields.some(field => tokens.every(token => field.split(' ').includes(token)));
    return {product, score: exact ? 3 : contains ? 2 : tokenMatch ? 1 : 0};
  }).filter(entry => entry.score);
  const best = Math.max(0, ...ranked.map(entry => entry.score));
  return ranked.filter(entry => entry.score === best).map(entry => entry.product);
}
