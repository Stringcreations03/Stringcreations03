import { CATALOG_TAXONOMY, resolveSelection } from "./catalogTaxonomy";

export function buildCatalogSelection(input = {}) {
  const resolved = resolveSelection(input);
  const cat = CATALOG_TAXONOMY.categories.find((c) => c.id === resolved.categoryId) || CATALOG_TAXONOMY.categories[0];
  const sub = cat.subcategories.find((s) => s.id === resolved.subcategoryId) || cat.subcategories[0];
  return {
    ...resolved,
    categoryLabel: cat.label,
    subcategoryLabel: sub.label,
    frameLabel: CATALOG_TAXONOMY.frames[resolved.frameId] || resolved.frameId,
    pinPresets: sub.pinPresets,
    frameOptions: sub.frames.map((id) => ({ id, label: CATALOG_TAXONOMY.frames[id] || id }))
  };
}

export function buildInquiryMessage(productTitle, selection) {
  const s = buildCatalogSelection(selection);
  return `String Creations 03 Inquiry: ${productTitle} | ${s.categoryLabel} > ${s.subcategoryLabel} | ${s.pinPreset} Pins | ${s.frameLabel}`;
}
