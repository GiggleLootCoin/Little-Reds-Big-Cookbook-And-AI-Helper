export type KitchenKnowledgeCategory = 'food-safety' | 'substitution' | 'technique' | 'ingredients' | 'international';

type KnowledgeEntry = {
  id: string;
  category: KitchenKnowledgeCategory;
  keywords: string[];
  guidance: string;
};

const KNOWLEDGE: KnowledgeEntry[] = [
  { id: 'poultry-safety', category: 'food-safety', keywords: ['chicken','poultry','turkey','duck','safe temperature','internal temperature','food thermometer'], guidance: 'Poultry safety: use a clean food thermometer in the thickest part, away from bone. UK guidance commonly uses 70°C for 2 minutes, 75°C for 30 seconds or 80°C for 6 seconds at the centre. Colour alone is not a reliable safety check. Prevent raw juices touching ready-to-eat food and wash hands and equipment after handling raw poultry.' },
  { id: 'rice-safety', category: 'food-safety', keywords: ['rice','leftover rice','fried rice','cool rice','bacillus cereus'], guidance: 'Cooked rice safety: cool leftovers as quickly as possible, ideally within one hour; refrigerate promptly, keep cold and use within 24 hours. Reheat only once until steaming hot throughout. Do not leave cooked rice sitting at room temperature. When in doubt about how it was stored, discard it.' },
  { id: 'leftovers-safety', category: 'food-safety', keywords: ['leftovers','reheat','refrigerator','fridge','storage','cooling'], guidance: 'Leftovers: cool promptly, refrigerate in covered shallow containers, keep the fridge at 5°C or below, and reheat until steaming hot throughout. Reheat only once. Follow shorter, food-specific storage advice where applicable; smell and appearance cannot prove food is safe.' },
  { id: 'cross-contamination', category: 'food-safety', keywords: ['cross contamination','raw meat','raw chicken','chopping board','food hygiene'], guidance: 'Prevent cross-contamination: keep raw meat, poultry and fish separate from ready-to-eat foods; use separate or thoroughly washed boards and utensils; wash hands after handling raw ingredients; and store raw items covered below ready-to-eat food in the fridge.' },
  { id: 'buttermilk-swap', category: 'substitution', keywords: ['buttermilk','milk','lemon juice','vinegar','sour milk'], guidance: 'Buttermilk substitute for many quick breads, pancakes and cakes: stir about 15 ml lemon juice or vinegar into 250 ml milk, leave for 5–10 minutes, then use in place of 250 ml buttermilk. It is not identical to cultured buttermilk and may not suit every recipe.' },
  { id: 'baking-powder-soda', category: 'substitution', keywords: ['baking powder','bicarbonate','baking soda','raising agent'], guidance: 'Baking powder and bicarbonate of soda are not interchangeable one-for-one. Bicarbonate needs an acidic ingredient to react; baking powder already contains an acid. A swap changes flavour and rise, so use a recipe-specific conversion rather than guessing.' },
  { id: 'egg-substitute', category: 'substitution', keywords: ['egg substitute','no eggs','flax egg','chia egg','egg replacement'], guidance: 'A flax or chia egg (1 tablespoon finely ground seed mixed with 3 tablespoons water, rested until gelled) can bind some biscuits, pancakes and muffins. It does not replace eggs reliably in omelettes, custards, meringues or recipes that depend on egg foam. The best substitute depends on the egg’s job.' },
  { id: 'butter-oil', category: 'substitution', keywords: ['butter','oil','replace butter','instead of butter'], guidance: 'Oil can replace melted butter in some cakes and quick breads, but it does not behave the same in creamed cakes, pastry or biscuits where butter provides structure and flavour. Use a recipe-specific ratio; do not assume a straight swap will work.' },
  { id: 'bloom-spices', category: 'technique', keywords: ['spices','bloom','tempering','tadka','curry'], guidance: 'To bloom whole or ground spices, warm them briefly in oil or ghee over moderate heat until fragrant, then add aromatics or liquid before they scorch. Whole spices generally need a little longer than ground spices. If they smell burnt, start again rather than trying to hide the bitterness.' },
  { id: 'pasta-water', category: 'technique', keywords: ['pasta','pasta water','sauce','emulsify'], guidance: 'Reserve a little starchy pasta water before draining. Add it gradually to the sauce while tossing; starch helps the water and fat form a glossy coating. Add only enough to loosen the sauce, and season after tasting.' },
  { id: 'legumes', category: 'ingredients', keywords: ['beans','chickpeas','lentils','pulses','dried beans'], guidance: 'Dried beans and pulses vary. Follow the packet or a trusted recipe for soaking and cooking times. Some beans, especially kidney beans, require a proper vigorous boil before simmering; a slow cooker alone may not reach a safe preparation temperature. Canned beans are already cooked and need thorough heating.' },
  { id: 'international-flavour', category: 'international', keywords: ['international','flavour','seasoning','spice blend','global dishes','world cuisine'], guidance: 'Build flavour in layers: start with aromatics, add whole spices or dry seasonings at the stage suited to the dish, develop the base, then balance salt, acidity, heat and richness near the end. Regional traditions differ; avoid treating one spice blend or technique as universal.' },
];

const STOP = new Set(['what','how','can','could','should','please','tell','me','about','the','and','for','with','from','this','that','are','is','do','does','make','use','using','safe']);

export function getKitchenKnowledgeContext(query: string): string {
  const q = String(query || '').toLowerCase();
  const tokens = q.split(/[^a-z0-9]+/).filter(token => token.length > 2 && !STOP.has(token));
  if (!tokens.length) return '';
  const ranked = KNOWLEDGE.map(entry => {
    const score = entry.keywords.reduce((sum, keyword) => {
      const key = keyword.toLowerCase();
      return sum + (q.includes(key) ? (key.includes(' ') ? 5 : 2) : tokens.includes(key) ? 1 : 0);
    }, 0);
    return { entry, score };
  }).filter(item => item.score > 0).sort((a, b) => b.score - a.score);
  const selected = ranked.slice(0, 4);
  if (!selected.length) return '';
  return 'CURATED KITCHEN KNOWLEDGE — RELEVANT NOTES\nUse only the notes relevant to the question. Treat them as practical guidance, not a substitute for the exact product label or local food-safety authority. Explain uncertainty and recipe-specific limits. Do not force these notes into unrelated answers.\n' +
    selected.map(({ entry }) => '[' + entry.category + '] ' + entry.guidance).join('\n');
}

export function getKitchenKnowledgeEntryCount(): number {
  return KNOWLEDGE.length;
}
