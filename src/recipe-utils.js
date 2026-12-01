const FRACTIONS = { '½': 0.5, '⅓': 1/3, '⅔': 2/3, '¼': 0.25, '¾': 0.75, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875 };

function parseAmount(value) {
  const text = value.trim();
  if (FRACTIONS[text] !== undefined) return FRACTIONS[text];
  const spacedMixed = text.match(/^(\d+)\s+([½⅓⅔¼¾⅛⅜⅝⅞])$/);
  if (spacedMixed) return Number(spacedMixed[1]) + FRACTIONS[spacedMixed[2]];
  const compactMixed = text.match(/^(\d+)([½⅓⅔¼¾⅛⅜⅝⅞])$/);
  if (compactMixed) return Number(compactMixed[1]) + FRACTIONS[compactMixed[2]];
  if (/^\d+\s+\d+\/\d+$/.test(text)) {
    const [whole, fraction] = text.split(/\s+/);
    const [numerator, denominator] = fraction.split('/').map(Number);
    return denominator ? Number(whole) + numerator / denominator : NaN;
  }
  if (/^\d+\/\d+$/.test(text)) {
    const [numerator, denominator] = text.split('/').map(Number);
    return denominator ? numerator / denominator : NaN;
  }
  return Number(text);
}

export function scaledIngredient(line, baseServings, targetServings) {
  if (!Number.isFinite(baseServings) || baseServings <= 0 || !Number.isFinite(targetServings) || targetServings <= 0) return line;
  const match = String(line).match(/^(\d+\s+\d+\/\d+|\d+\s*[½⅓⅔¼¾⅛⅜⅝⅞]|\d+\/\d+|\d+(?:\.\d+)?|[½⅓⅔¼¾⅛⅜⅝⅞])(\s+.*)$/);
  if (!match) return line;
  const amount = parseAmount(match[1]);
  if (!Number.isFinite(amount)) return line;
  const scaled = Math.round(amount * targetServings / baseServings * 100) / 100;
  const display = Number.isInteger(scaled) ? String(scaled) : String(scaled).replace(/0+$/, '').replace(/\.$/, '');
  return display + match[2];
}

const INGREDIENT_ALIASES = {
  aubergine: ['eggplant'], eggplant: ['aubergine'],
  courgette: ['zucchini'], zucchini: ['courgette'],
  coriander: ['cilantro'], cilantro: ['coriander'],
  chickpea: ['garbanzo bean'], 'garbanzo bean': ['chickpea'], garbanzo: ['chickpea'],
  prawn: ['shrimp'], shrimp: ['prawn', 'prawns'],
  scallion: ['spring onion', 'green onion'],
  'spring onion': ['scallion', 'green onion'],
  'green onion': ['scallion', 'spring onion'],
  capsicum: ['bell pepper', 'sweet pepper', 'pepper'],
  'bell pepper': ['capsicum', 'sweet pepper', 'pepper'],
  mince: ['minced beef', 'ground beef', 'beef mince'],
  'minced beef': ['mince', 'ground beef', 'beef mince'],
  'ground beef': ['mince', 'minced beef', 'beef mince'],
  'beef mince': ['mince', 'minced beef', 'ground beef'],
  chilli: ['chili'], chili: ['chilli'],
};

function normaliseIngredient(value) {
  return String(value).toLowerCase()
    .replace(/^\s*\d+(?:\.\d+|\/\d+)?\s*(?:g|kg|ml|l|tbsp|tsp|cups?|oz|lb)?\s*/i, ' ')
    .replace(/[½⅓⅔¼¾⅛⅜⅝⅞]/g, ' ')
    .replace(/\b(tins?|cans?|fresh|frozen|chopped|dried|large|small|medium|boneless|skinless|peeled|grated|crushed|finely|roughly|sliced|diced|toasted|cooked|raw|plain|unsalted|optional)\b/g, ' ')
    .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}

function singulariseIngredient(value) {
  return value.split(' ').map(word =>
    word.length > 4 && word.endsWith('ies') ? word.slice(0, -3) + 'y'
      : word.length > 4 && word.endsWith('oes') ? word.slice(0, -2)
      : word.length > 3 && word.endsWith('s') ? word.slice(0, -1)
      : word
  ).join(' ');
}

export function findIngredientMatches(recipes, ingredientInput) {
  const requested = String(ingredientInput || '').split(/[,;\n]+/)
    .map(item => singulariseIngredient(normaliseIngredient(item)))
    .filter(item => item.length > 1);
  if (!requested.length) return [];
  return recipes.map(recipe => {
    const searchable = singulariseIngredient(normaliseIngredient([
      ...(recipe.tags || []), ...(recipe.ingredients || [])
    ].join(' ')));
    const words = new Set(searchable.split(' '));
    const padded = ' ' + searchable + ' ';
    const matched = requested.filter(item => {
      const variants = [item, ...(INGREDIENT_ALIASES[item] || []).map(alias =>
        singulariseIngredient(normaliseIngredient(alias))
      )];
      return variants.some(variant => {
        if (!variant || variant.length < 2) return false;
        return variant.includes(' ')
          ? padded.includes(' ' + variant + ' ')
          : words.has(variant);
      });
    });
    return { ...recipe, matched, matchCount: matched.length, requestedCount: requested.length };
  }).filter(recipe => recipe.matchCount > 0)
    .sort((a, b) => b.matchCount - a.matchCount || a.time - b.time);
}

/**
 * Screening aid for the 14 UK-regulated allergen groups. This checks named
 * ingredients only; compound products and cross-contact still need label checks.
 */
export function getRecipeAllergens(recipe) {
  const ingredients = (Array.isArray(recipe?.ingredients) ? recipe.ingredients : []).join(' ').toLowerCase();
  const checks = [
    ['Cereals containing gluten (wheat)', /\b(wheat|plain flour|self[- ]raising flour|bread|pasta|lasagne|couscous|flatbreads?|macaroni|spaghetti|barley|rye|oats?)\b/],
    ['Crustaceans', /\b(prawns?|shrimp|crab|lobster|crayfish)\b/],
    ['Eggs', /\beggs?\b/],
    ['Fish', /\b(fish|cod|haddock|salmon|tuna|anchov(?:y|ies)|sardines?)\b/],
    ['Peanuts', /\b(peanuts?|groundnuts?)\b/],
    ['Soybeans', /\b(soy|soya|soybeans?|soy sauce)\b/],
    ['Milk', /\b(milk|butter|cheese|cheddar|parmesan|yoghurt|yogurt|cream)\b/],
    ['Tree nuts', /\b(almonds?|hazelnuts?|walnuts?|cashews?|pecans?|pistachios?|brazil nuts?|macadamias?)\b/],
    ['Celery', /\bcelery\b/],
    ['Mustard', /\bmustard\b/],
    ['Sesame', /\bsesame\b/],
    ['Sulphites', /\b(sulphur dioxide|sulfur dioxide|sulphites?|sulfites?|e220|e221|e222|e223|e224|e226|e227|e228)\b/],
    ['Lupin', /\blupin\b/],
    ['Molluscs', /\b(mussels?|oysters?|squid|octopus|clams?|cockles?|scallops?)\b/],
  ];
  const found = checks.filter(([, pattern]) => pattern.test(ingredients)).map(([name]) => name);
  if (/\bdried apricots?\b/.test(ingredients) && !found.includes('Sulphites')) found.push('Possible sulphites — check dried-fruit label');
  return found;
}
