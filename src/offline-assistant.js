import { findOfflineKnowledge } from './offline-knowledge.js';
const round = value => Math.round(value * 1000) / 1000;

function deterministicAnswer(question) {
  const q = question.toLowerCase().trim();
  const temp = question.match(/(-?\d+(?:\.\d+)?)\s*°?\s*([cf])\b/i);
  if (temp && /convert|temperature|celsius|fahrenheit|to\s+[cf]\b/i.test(q)) {
    const n = Number(temp[1]);
    const result = temp[2].toLowerCase() === 'c' ? n * 9 / 5 + 32 : (n - 32) * 5 / 9;
    return temp[2].toLowerCase() === 'c' ? `${n}°C = ${round(result)}°F.` : `${n}°F = ${round(result)}°C.`;
  }
  const mass = question.match(/(\d+(?:\.\d+)?)\s*(kg|g|lb|lbs|oz)\b/i);
  if (mass && /convert|how many|in grams|in kg|in ounces|in pounds|to\s+(?:kg|g|oz|lb)/i.test(q)) {
    const n = Number(mass[1]); const unit = mass[2].toLowerCase();
    const grams = unit === 'kg' ? n * 1000 : unit === 'g' ? n : unit.startsWith('lb') ? n * 453.59237 : n * 28.349523125;
    const target = q.match(/\bto\s+(kg|g|oz|lb|lbs)\b/i)?.[1]?.toLowerCase();
    if (target === 'kg') return `${mass[0]} = ${round(grams / 1000)} kg.`;
    if (target === 'oz') return `${mass[0]} = ${round(grams / 28.349523125)} oz.`;
    if (target === 'lb' || target === 'lbs') return `${mass[0]} = ${round(grams / 453.59237)} lb.`;
    return `${mass[0]} is approximately ${round(grams)} g (${round(grams / 1000)} kg).`;
  }
  const volume = question.match(/(\d+(?:\.\d+)?)\s*(ml|l|litres?|liters?|tbsp|tablespoons?|tsp|teaspoons?|cups?)\b/i);
  if (volume && /convert|how many|in ml|in litres|in liters|to\s+(?:ml|l)\b/i.test(q)) {
    const n = Number(volume[1]); const u = volume[2].toLowerCase();
    const ml = u === 'l' || u.startsWith('lit') ? n * 1000 : u === 'tbsp' || u.startsWith('tablespoon') ? n * 15 : u === 'tsp' || u.startsWith('teaspoon') ? n * 5 : u.startsWith('cup') ? n * 240 : n;
    const target = q.match(/\bto\s+(ml|l)\b/i)?.[1]?.toLowerCase();
    return target === 'l' ? `${volume[0]} = ${round(ml / 1000)} litres.` : `${volume[0]} is approximately ${round(ml)} ml (${round(ml / 1000)} litres). Cup sizes vary by country; this uses a 240 ml cup.`;
  }
  const arithmetic = q.match(/^(?:please\s+)?(?:calculate|what is|work out)\s+(-?\d+(?:\.\d+)?)\s*(\+|plus|minus|-|\*|x|times|\/|divided by)\s*(-?\d+(?:\.\d+)?)\??$/i);
  if (arithmetic) {
    const a = Number(arithmetic[1]); const b = Number(arithmetic[3]); const op = arithmetic[2].toLowerCase();
    if ((op === '/' || op === 'divided by') && b === 0) return 'Division by zero is undefined.';
    const result = op === '+' || op === 'plus' ? a + b : op === '-' || op === 'minus' ? a - b : op === '*' || op === 'x' || op === 'times' ? a * b : a / b;
    return `${a} ${op} ${b} = ${round(result)}.`;
  }
  const ratio = question.match(/(?:from\s+)?(\d+)\s*(?:to|for)\s*(\d+)\s*(?:servings|people|portions)/i);
  if (ratio && /scale|servings|portions|people|recipe|ingredients/i.test(q)) {
    const from = Number(ratio[1]); const to = Number(ratio[2]);
    if (from > 0 && to > 0 && from <= 1000 && to <= 1000) return `To scale from ${from} to ${to} servings, multiply every ingredient by ${round(to / from)}. Cooking time does not automatically scale by the same factor; check doneness and safe centre temperatures.`;
  }
  return null;
}

export function answerOfflineIfSupported(messages) {
  const question = String([...messages].reverse().find(message => message.role === 'user')?.content || '').trim();
  return question ? deterministicAnswer(question) : null;
}

export function answerOffline(messages) {
  const question = String([...messages].reverse().find(m => m.role === 'user')?.content || '').trim();
  const q = question.toLowerCase();
  if (!question) return 'Tell me what you need help with.';
  const deterministic = deterministicAnswer(question);
  if (deterministic) return deterministic;
  const knowledge = findOfflineKnowledge(question);
  if (knowledge) return `**${knowledge.topic} · Offline reference**\\n\\n${knowledge.answer}\\n\\nThis is a bundled knowledge note, not a live search. For current developments or high-stakes decisions, verify with a trusted up-to-date source when connected.`;
  if (/safe|temperature|internal temp|cooked through|chicken/.test(q) && /cook|food|meat|temperature|chicken|pork|turkey/.test(q)) {
    return 'Use a clean food thermometer in the thickest part. Common UK time-and-temperature combinations are 70°C for 2 minutes, 75°C for 30 seconds, or 80°C for 6 seconds at the centre. Avoid touching bone with the probe. Colour alone cannot reliably show whether the centre is cooked.';
  }
  if (/what can i make|what should i cook|ingredients|in my fridge|using up/.test(q)) {
    const groups = [
      [/egg|eggs/, 'eggs: omelette, shakshuka, fried rice or savoury pancakes'],
      [/potato|potatoes/, 'potatoes: wedges, mash, soup, hash or cottage pie'],
      [/tomato|tomatoes/, 'tomatoes: shakshuka, tomato pasta, curry base or soup'],
      [/rice/, 'rice: egg fried rice, jollof-style rice or coconut rice and beans'],
      [/chickpea|chickpeas|lentil|lentils|beans/, 'beans or pulses: dal, chickpea curry, falafel or a hearty soup'],
      [/pasta|spaghetti|macaroni/, 'pasta: tomato pasta, macaroni cheese or carbonara-style pasta'],
      [/chicken/, 'chicken: tray bake, curry, soup or spiced wraps'],
      [/carrot|onion|pepper|courgette|aubergine/, 'vegetables: roast them, fold into a frittata, or simmer into soup or ratatouille'],
    ];
    const found = groups.filter(([re]) => re.test(q)).map(([,s]) => s);
    return found.length ? 'A few ideas from those ingredients:\n• ' + found.join('\n• ') + '\n\nTell me which ingredients you definitely have, plus any dietary restrictions, and narrow it down to practical dishes.' : 'List the ingredients you have, separated by commas. I’ll match them against the cookbook’s dishes and suggest combinations. Include any ingredients you want to use first.';
  }
  if (/substitut|instead of|replacement|no butter|no egg|out of/.test(q)) {
    return 'I can help with substitutions, but the right swap depends on the job the ingredient does. Tell me the recipe and the ingredient you’re missing. For example, yoghurt can replace some sour cream; oil can replace melted butter in some cakes, but not every pastry; and flax egg works in some bakes but not as a general egg replacement.';
  }
  if (/timer|how long|minutes|oven|bake|roast|boil|fry/.test(q)) {
    return 'Cooking time depends on food size, starting temperature, equipment and quantity. Use the recipe’s timing as a guide, check doneness, and use a thermometer for meat and poultry. Tell me exactly what you’re cooking, its weight or thickness, and whether your oven is fan-assisted or conventional for more useful guidance.';
  }
  if (/hello|hi there|hey red|good morning|good evening/.test(q)) {
    return 'Hello! I’m Red’s AI Helper. What would you like to make, solve, plan or explore today?';
  }
  const quotedQuestion = question.length > 180 ? question.slice(0, 177) + '…' : question;
  return `I have your question about “${quotedQuestion}”. I cannot give a reliable answer on that subject while the online AI is unreachable, and I will not make one up. Offline, I can still help with recipe matching, serving calculations, kitchen conversions and practical cooking guidance.`;
}
