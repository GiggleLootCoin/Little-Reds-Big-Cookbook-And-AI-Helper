type Message = { role?: string; content?: string };

function answerOffline(messages: Message[], webSearch = false): string {
  const question = String([...messages].reverse().find(m => m.role === 'user')?.content || '').trim();
  const q = question.toLowerCase();
  if (!question) return 'Tell me what you need help with.';
  if (webSearch) return 'This version works without APIs or internet-based AI. Live web searching is therefore unavailable here. Open your browser separately for current information, then paste the details here and I can help you work through them.';
  const temp = question.match(/(-?\d+(?:\.\d+)?)\s*°?\s*([cf])\b/i);
  if (temp && /convert|temperature|celsius|fahrenheit|oven/i.test(q)) {
    const n = Number(temp[1]);
    const result = temp[2].toLowerCase() === 'c' ? (n * 9 / 5 + 32) : ((n - 32) * 5 / 9);
    return temp[2].toLowerCase() === 'c'
      ? `${n}°C = ${Math.round(result * 10) / 10}°F.`
      : `${n}°F = ${Math.round(result * 10) / 10}°C.`;
  }
  const mass = question.match(/(\d+(?:\.\d+)?)\s*(kg|g|lb|lbs|oz)\b/i);
  if (mass && /convert|how many|in grams|in kg|ounces|pounds/i.test(q)) {
    const n = Number(mass[1]); const unit = mass[2].toLowerCase();
    const grams = unit === 'kg' ? n * 1000 : unit === 'g' ? n : unit.startsWith('lb') ? n * 453.59237 : n * 28.349523125;
    return `${mass[0]} is approximately ${Math.round(grams)} g (${(grams / 1000).toFixed(3)} kg).`;
  }
  const volume = question.match(/(\d+(?:\.\d+)?)\s*(ml|l|litres?|liters?|tbsp|tablespoons?|tsp|teaspoons?|cups?)\b/i);
  if (volume && /convert|how many|in ml|in litres|in liters/i.test(q)) {
    const n = Number(volume[1]); const u = volume[2].toLowerCase();
    const ml = u === 'l' || u.startsWith('lit') ? n * 1000 : u === 'tbsp' || u.startsWith('tablespoon') ? n * 15 : u === 'tsp' || u.startsWith('teaspoon') ? n * 5 : u.startsWith('cup') ? n * 240 : n;
    return `${volume[0]} is approximately ${Math.round(ml)} ml (${(ml / 1000).toFixed(3)} litres). Cup sizes vary by country; this uses a 240 ml cup.`;
  }
  if (/safe|temperature|internal temp|cooked through|chicken/.test(q) && /cook|food|meat|temperature|chicken|pork|turkey/.test(q)) {
    return 'For food safety, use a clean food thermometer in the thickest part. UK guidance commonly uses 70°C for 2 minutes, 75°C for 30 seconds, or 80°C for 6 seconds as equivalent core-temperature combinations. Check the centre, avoid touching bone, and follow the packet or current official guidance for the specific food. Do not rely on colour alone.';
  }
  if (/scale|servings|portion|people|double|half|quantit/.test(q)) {
    const ratio = question.match(/(\d+)\s*(?:to|for)\s*(\d+)\s*(?:servings|people|portions)/i);
    if (ratio) return `To scale from ${ratio[1]} to ${ratio[2]} servings, multiply every ingredient by ${(Number(ratio[2]) / Number(ratio[1])).toFixed(2).replace(/0+$/,'').replace(/\.$/,'')}. Keep cooking time roughly similar for most dishes, but use visual doneness and the centre temperature rather than scaling the time mechanically.`;
    return 'For accurate scaling, open a recipe in the cookbook and change its servings control; the ingredient amounts update together. For a recipe from elsewhere, give me the original quantities and the number of servings you need, and I can calculate the multiplier.';
  }
  if (/what can i make|what should i cook|ingredients|in my fridge|using up/.test(q)) {
    const groups: [RegExp,string][] = [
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
    return 'Hello! I’m Red’s offline Kitchen Companion. I can help with ingredient ideas, recipe scaling, metric conversions and practical cooking guidance. I work locally without sending your questions to an AI service.';
  }
  return 'I’m the cookbook’s built-in offline helper, not a cloud-based general AI. I can reliably help with ingredient-led dish ideas, recipe scaling, kitchen conversions and practical cooking guidance. For something outside those areas, give me the exact details and I’ll help where I can; I won’t invent facts or pretend I’ve searched the web.';
}

export const api = {
  async post(path: string, payload: any) {
    if (path === '/api/ask') return { data: { answer: answerOffline(payload?.messages || [], Boolean(payload?.webSearch)) } };
    if (path === '/api/ask-image') throw new Error('Photo analysis needs a vision model. This no-API build does not upload your photo or pretend to understand it. You can still view the selected photo on your device.');
    if (path === '/api/generate-image') throw new Error('Image generation needs a generative image model. This no-API build does not send your prompt to an external service or fake a generated result.');
    throw new Error('That feature is not available in the offline helper.');
  },
};

export const image = {
  async resizeIfNeeded(file: File, options: any = {}) {
    const max = options.maxDimension || 1600;
    const quality = options.quality || 0.82;
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('This browser cannot prepare the photo.');
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob: Blob = await new Promise((resolve, reject) =>
      canvas.toBlob(result => result ? resolve(result) : reject(new Error('Could not resize photo.')), 'image/jpeg', quality)
    );
    const data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
      reader.onerror = () => reject(new Error('Could not read the photo.'));
      reader.readAsDataURL(blob);
    });
    return { data, mimeType: 'image/jpeg' };
  },
};
