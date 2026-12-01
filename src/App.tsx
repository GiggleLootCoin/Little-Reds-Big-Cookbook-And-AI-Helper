import { useEffect, useMemo, useRef, useState } from 'react';
import { api, image as imageTools, isRedAIBrainReady, loadRedAIBrain } from './platform';
import { scaledIngredient } from './recipe-utils';
import {
  ChefHat,
  Search,
  Sparkles,
  Bookmark,
  Send,
  Plus,
  Minus,
  ArrowLeft,
  Clock,
  Users,
  Mic,
  Download,
  ImagePlus,
  Globe2,
  WandSparkles,
  Camera,
  X,
  Eye,
  Images,
  Trash2,
  FileDown,
} from 'lucide-react';

const data = [
  {
    id: 'pie',
    name: 'Proper Cottage Pie',
    region: 'British',
    time: 60,
    servings: 4,
    image:
      'https://images.unsplash.com/photo-1547592180-85f173990554?w=1000&q=85',
    intro: 'Rich beef and vegetable filling under buttery golden mash.',
    ingredients: [
      '500 g beef mince',
      '1 onion',
      '1 carrot',
      '2 tbsp tomato purée',
      '1 tbsp flour',
      '300 ml beef stock',
      '700 g potatoes',
      '40 g butter',
      '60 ml milk',
    ],
    steps: [
      'Boil potatoes until tender.',
      'Brown mince, then add onion and carrot.',
      'Stir in tomato purée and flour; add stock and simmer until thick.',
      'Mash potatoes with butter and milk.',
      'Top the mince with mash and bake at 200°C conventional / 180°C fan for 20–25 minutes.',
    ],
    tags: ['beef', 'potato', 'onion', 'carrot'],
  },
  {
    id: 'fish',
    name: 'Fish and Chips',
    region: 'British',
    time: 45,
    servings: 4,
    image:
      'https://images.unsplash.com/photo-1579208030886-b937da0925dc?w=1000&q=85',
    intro: 'Crisp battered white fish with chunky chips and lemon.',
    ingredients: [
      '4 white fish fillets',
      '150 g flour',
      '1 tsp baking powder',
      '200 ml sparkling water',
      '1 kg potatoes',
      'Oil',
      'Lemon',
    ],
    steps: [
      'Cut potatoes into chunky chips, rinse and dry.',
      'Parboil 5 minutes, drain and steam-dry.',
      'Cook chips until crisp.',
      'Whisk flour, baking powder and sparkling water into batter.',
      'Coat dry fish and fry until golden and cooked through.',
    ],
    tags: ['fish', 'potato', 'flour', 'lemon'],
  },
  {
    id: 'bangers',
    name: 'Bangers and Mash',
    region: 'British',
    time: 35,
    servings: 4,
    image:
      'https://images.unsplash.com/photo-1547592180-85f173990554?w=1000&q=85',
    intro: 'Sausages, buttery mash and rich onion gravy.',
    ingredients: [
      '8 sausages',
      '800 g potatoes',
      '40 g butter',
      '100 ml milk',
      '2 onions',
      '1 tbsp flour',
      '450 ml stock',
    ],
    steps: [
      'Cook sausages thoroughly.',
      'Boil potatoes and mash with butter and milk.',
      'Fry onions until golden.',
      'Stir in flour, gradually add stock and simmer until thick.',
      'Serve gravy over sausages and mash.',
    ],
    tags: ['sausage', 'potato', 'onion', 'milk'],
  },
  {
    id: 'carbonara',
    name: 'Spaghetti Carbonara',
    region: 'Italy',
    time: 25,
    servings: 4,
    image:
      'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=1000&q=85',
    intro: 'Silky pasta with egg, cheese, pepper and crisp pancetta.',
    ingredients: [
      '400 g spaghetti',
      '150 g pancetta',
      '3 eggs',
      '75 g Parmesan',
      'Black pepper',
    ],
    steps: [
      'Cook spaghetti until al dente.',
      'Fry pancetta until crisp.',
      'Beat eggs with cheese and pepper.',
      'Reserve pasta water, drain pasta and toss with pancetta off the heat.',
      'Add egg mixture, tossing quickly; loosen with pasta water.',
    ],
    tags: ['pasta', 'egg', 'cheese', 'bacon'],
  },
  {
    id: 'dal',
    name: 'Indian Red Lentil Dal',
    region: 'India',
    time: 35,
    servings: 4,
    image:
      'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=1000&q=85',
    intro: 'Comforting red lentils simmered with warming spices.',
    ingredients: [
      '250 g red lentils',
      '1 onion',
      '2 garlic cloves',
      '1 tbsp ginger',
      '1 tsp turmeric',
      '1 tsp cumin',
      '750 ml stock',
      '200 g chopped tomatoes',
    ],
    steps: [
      'Rinse lentils. Fry onion until soft.',
      'Add garlic, ginger and spices.',
      'Add tomatoes, lentils and stock.',
      'Simmer 20–25 minutes until soft.',
      'Season and finish with lemon or coriander.',
    ],
    tags: ['lentils', 'onion', 'tomato', 'garlic', 'ginger'],
  },
  {
    id: 'chickpea',
    name: 'Chickpea Coconut Curry',
    region: 'India',
    time: 30,
    servings: 4,
    image:
      'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=1000&q=85',
    intro: 'Chickpeas in a gently spiced coconut tomato sauce.',
    ingredients: [
      '2 tins chickpeas',
      '1 onion',
      '2 garlic cloves',
      '1 tbsp curry paste',
      '400 ml coconut milk',
      '200 g chopped tomatoes',
    ],
    steps: [
      'Fry onion and garlic.',
      'Add curry paste and cook briefly.',
      'Add tomatoes and coconut milk.',
      'Stir in chickpeas and simmer 15–20 minutes.',
      'Finish with coriander and serve with rice.',
    ],
    tags: ['chickpeas', 'coconut', 'tomato', 'onion'],
  },
  {
    id: 'friedrice',
    name: 'Egg Fried Rice',
    region: 'China',
    time: 15,
    servings: 2,
    image:
      'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=1000&q=85',
    intro: 'A quick wok meal with chilled rice, egg and vegetables.',
    ingredients: [
      '400 g cooked chilled rice',
      '2 eggs',
      '100 g peas',
      '2 spring onions',
      '1 tbsp soy sauce',
      'Sesame oil',
    ],
    steps: [
      'Scramble eggs in a hot wok and set aside.',
      'Fry peas and spring onions.',
      'Add chilled rice and break up clumps.',
      'Add soy sauce and sesame oil.',
      'Return eggs and toss until steaming hot throughout.',
    ],
    tags: ['rice', 'egg', 'peas', 'spring onion'],
  },
  {
    id: 'jollof',
    name: 'West African-Inspired Jollof Rice',
    region: 'West Africa',
    time: 45,
    servings: 4,
    image:
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=1000&q=85',
    intro: 'Rice cooked in a rich tomato and pepper base.',
    ingredients: [
      '300 g long-grain rice',
      '400 g tomatoes',
      '1 red pepper',
      '1 onion',
      '2 garlic cloves',
      '1 tsp thyme',
      '500 ml stock',
      'Tomato purée',
    ],
    steps: [
      'Blend tomatoes and pepper. Fry onion and garlic.',
      'Add tomato purée and blended mixture; cook down until thick.',
      'Add thyme, rice and stock.',
      'Cover and cook gently until rice is tender, checking liquid.',
      'Rest before serving.',
    ],
    tags: ['rice', 'tomato', 'pepper', 'onion'],
  },
  {
    id: 'ricepeas',
    name: 'Caribbean Coconut Rice and Peas',
    region: 'Jamaica',
    time: 35,
    servings: 4,
    image:
      'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=1000&q=85',
    intro: 'Rice and kidney beans simmered with coconut and thyme.',
    ingredients: [
      '300 g rice',
      '1 tin kidney beans',
      '200 ml coconut milk',
      '250 ml water',
      '2 spring onions',
      '2 garlic cloves',
      'Thyme',
    ],
    steps: [
      'Rinse rice. Add rice, beans, coconut milk, water and seasoning to a pan.',
      'Add spring onions, garlic and thyme.',
      'Cover and simmer gently until rice is tender.',
      'Fluff and serve.',
    ],
    tags: ['rice', 'beans', 'coconut', 'garlic'],
  },
  {
    id: 'shakshuka',
    name: 'Shakshuka',
    region: 'North Africa',
    time: 25,
    servings: 2,
    image:
      'https://images.unsplash.com/photo-1590412200988-a436970781fa?w=1000&q=85',
    intro: 'Eggs gently cooked in spiced tomato and pepper sauce.',
    ingredients: [
      '4 eggs',
      '1 onion',
      '1 red pepper',
      '400 g chopped tomatoes',
      '1 tsp cumin',
      '1 tsp paprika',
      '2 garlic cloves',
    ],
    steps: [
      'Fry onion, pepper and garlic.',
      'Add spices and tomatoes; simmer until thick.',
      'Make wells and crack in eggs.',
      'Cover and cook until whites are set.',
    ],
    tags: ['egg', 'tomato', 'pepper', 'onion'],
  },
  {
    id: 'shawarma',
    name: 'Chicken Shawarma-Style Wraps',
    region: 'Levant',
    time: 35,
    servings: 4,
    image:
      'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=1000&q=85',
    intro: 'Spiced yoghurt-marinated chicken in warm flatbreads.',
    ingredients: [
      '500 g chicken thighs',
      '150 g yoghurt',
      '1 tsp cumin',
      '1 tsp paprika',
      '½ tsp turmeric',
      '2 garlic cloves',
      'Lemon',
      'Flatbreads',
    ],
    steps: [
      'Mix yoghurt, spices, garlic and lemon. Coat chicken and marinate in the fridge.',
      'Roast or grill until thoroughly cooked.',
      'Rest, slice and serve in flatbreads with salad.',
    ],
    tags: ['chicken', 'yoghurt', 'garlic', 'lemon'],
  },
  {
    id: 'apple',
    name: 'Classic Apple Crumble',
    region: 'British',
    time: 50,
    servings: 6,
    image:
      'https://images.unsplash.com/photo-1501446529957-6226bd447c46?w=1000&q=85',
    intro: 'Tender cinnamon apples beneath a buttery golden crumble.',
    ingredients: [
      '5 apples',
      '2 tbsp sugar',
      '1 tsp cinnamon',
      '150 g flour',
      '100 g butter',
      '80 g sugar',
    ],
    steps: [
      'Heat oven to 190°C conventional / 170°C fan.',
      'Slice apples and toss with sugar and cinnamon.',
      'Rub butter into flour until crumbly, then stir in sugar.',
      'Cover apples with crumble.',
      'Bake 30–40 minutes until golden.',
    ],
    tags: ['apple', 'flour', 'butter', 'sugar'],
  },
  {
    id: 'mac',
    name: 'Creamy Macaroni Cheese',
    region: 'United States',
    time: 30,
    servings: 4,
    image:
      'https://images.unsplash.com/photo-1543339494-b4cd4f7ba686?w=1000&q=85',
    intro: 'Cheddar sauce wrapped around tender macaroni.',
    ingredients: [
      '300 g macaroni',
      '40 g butter',
      '40 g flour',
      '500 ml milk',
      '200 g cheddar',
      '1 tsp mustard',
    ],
    steps: [
      'Cook macaroni.',
      'Melt butter, stir in flour and cook one minute.',
      'Whisk in milk gradually and simmer until thick.',
      'Stir in cheese and mustard.',
      'Combine with pasta and serve or bake until golden.',
    ],
    tags: ['pasta', 'cheese', 'milk', 'butter'],
  },
  {
    id: 'falafel',
    name: 'Chickpea Falafel',
    region: 'Middle East',
    time: 35,
    servings: 4,
    image:
      'https://images.unsplash.com/photo-1593001874117-c99c800e3eb8?w=1000&q=85',
    intro: 'Herby chickpea patties for wraps and salads.',
    ingredients: [
      '2 tins chickpeas, well drained',
      '1 onion',
      '2 garlic cloves',
      '1 tsp cumin',
      'Parsley',
      '2 tbsp flour',
    ],
    steps: [
      'Pulse chickpeas, onion, garlic, cumin and parsley until coarse.',
      'Mix in flour and chill for 20 minutes.',
      'Shape into patties.',
      'Shallow-fry or bake until browned and hot throughout.',
    ],
    tags: ['chickpeas', 'onion', 'garlic', 'parsley'],
  },
  {
    id: 'ratatouille',
    name: 'French Ratatouille',
    region: 'France',
    time: 50,
    servings: 4,
    image:
      'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=1000&q=85',
    intro: 'Rustic vegetable stew with tomato, aubergine and courgette.',
    ingredients: [
      '1 aubergine',
      '2 courgettes',
      '1 red pepper',
      '1 onion',
      '400 g tomatoes',
      '2 garlic cloves',
      'Thyme',
    ],
    steps: [
      'Chop vegetables evenly.',
      'Brown aubergine and courgette in batches.',
      'Soften onion and pepper; add garlic and thyme.',
      'Add tomatoes and vegetables.',
      'Cover and simmer until tender.',
    ],
    tags: ['aubergine', 'courgette', 'pepper', 'tomato'],
  },
  {
    id: 'pancakes',
    name: 'Fluffy American Pancakes',
    region: 'United States',
    time: 20,
    servings: 4,
    image:
      'https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=1000&q=85',
    intro: 'Soft pancakes for fruit, syrup or savoury toppings.',
    ingredients: [
      '200 g flour',
      '2 tsp baking powder',
      '1 egg',
      '250 ml milk',
      '2 tbsp sugar',
      '30 g melted butter',
    ],
    steps: [
      'Mix dry ingredients.',
      'Whisk egg, milk and butter separately.',
      'Combine gently without overmixing.',
      'Cook small pancakes in a lightly greased pan; flip when bubbles form.',
    ],
    tags: ['flour', 'egg', 'milk', 'butter'],
  },
  {
    id: 'greekpotatoes',
    name: 'Greek Lemon Potatoes',
    region: 'Greece',
    time: 60,
    servings: 4,
    image:
      'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=1000&q=85',
    intro: 'Golden wedges roasted with lemon, garlic and oregano.',
    ingredients: [
      '1 kg potatoes',
      '100 ml stock',
      '1 lemon',
      '3 tbsp olive oil',
      '2 garlic cloves',
      'Oregano',
    ],
    steps: [
      'Heat oven to 200°C conventional / 180°C fan.',
      'Cut potatoes into wedges.',
      'Toss with stock, lemon, oil, garlic and oregano.',
      'Roast 45–60 minutes, turning occasionally.',
    ],
    tags: ['potato', 'lemon', 'garlic'],
  },
  {
    id: 'tagine',
    name: 'Moroccan Chickpea Tagine',
    region: 'Morocco',
    time: 40,
    servings: 4,
    image:
      'https://images.unsplash.com/photo-1547592180-85f173990554?w=1000&q=85',
    intro: 'A gently spiced chickpea and vegetable stew with apricots.',
    ingredients: [
      '2 tins chickpeas',
      '1 onion',
      '2 carrots',
      '1 courgette',
      '400 g tomatoes',
      '300 ml stock',
      'Cumin',
      'Cinnamon',
      'Dried apricots',
    ],
    steps: [
      'Fry onion with cumin and cinnamon.',
      'Add carrots and courgette.',
      'Stir in tomatoes, stock and chickpeas.',
      'Add chopped apricots and simmer 25 minutes.',
      'Serve with couscous.',
    ],
    tags: ['chickpeas', 'carrot', 'courgette', 'tomato'],
  },
];
const kitchenHacks = [
  ['Keep herbs fresh', 'Trim the stems, stand soft herbs in a glass with a little water, cover loosely and refrigerate. Change the water regularly.'],
  ['Rescue stale bread', 'Sprinkle lightly with water and warm in a 180°C oven for 5–8 minutes. Best eaten straight away.'],
  ['Stop pasta sticking', 'Use plenty of boiling water, stir during the first minute and cook until just tender. A little oil is not a substitute for stirring.'],
  ['Make onions easier to slice', 'Chill them for 10–15 minutes first and use a sharp knife. A fan or good ventilation can help with fumes.'],
  ['Get more lemon juice', 'Roll a room-temperature lemon firmly under your palm before cutting and squeezing.'],
  ['Keep avocado from browning', 'Press food-safe wrap directly against the cut surface or store in an airtight container in the fridge. Use promptly.'],
  ['Crisp roast potatoes', 'Parboil, drain, let steam escape, rough up the edges, then roast in preheated hot fat with space around each piece.'],
  ['Thicken a sauce', 'Mix a little cornflour with cold water to make a smooth slurry, then whisk gradually into a simmering sauce.'],
  ['Fix an oversalted soup', 'Dilute with unsalted stock or water, then add more vegetables, beans or grains. A potato does not magically absorb salt.'],
  ['Keep salad leaves crisp', 'Wash, dry thoroughly and store in a container with a clean dry towel to absorb excess moisture.'],
  ['Freeze leftover tomato paste', 'Spoon tablespoon portions onto a lined tray, freeze, then transfer to a labelled freezer container.'],
  ['Use up ripe bananas', 'Peel and freeze in portions for smoothies, baking or porridge.'],
  ['Stop cheese drying out', 'Wrap it well, keep it refrigerated and store away from strong-smelling foods. Follow the pack guidance.'],
  ['Make rice fluffy', 'Rinse if the variety benefits from it, measure liquid carefully, keep the lid on while cooking and rest before fluffing.'],
  ['Peel garlic quickly', 'Separate the cloves and press each gently with the flat side of a knife before removing the skin.'],
  ['Avoid watery mushrooms', 'Cook in a hot pan in batches so moisture can evaporate instead of steaming them.'],
  ['Save pasta water', 'Before draining, reserve a mug of starchy cooking water to loosen and help bind a pasta sauce.'],
  ['Keep brown sugar soft', 'Store airtight. If it hardens, place a small piece of fresh bread in the sealed container briefly, then remove it.'],
  ['Make buttermilk in a pinch', 'For many baking recipes, add 1 tablespoon lemon juice or vinegar to 240 ml milk and leave for 5–10 minutes. Results vary by recipe.'],
  ['Cool food safely', 'Divide large batches into shallow containers and refrigerate promptly; do not leave cooked food sitting out for hours.'],
  ['Reheat leftovers safely', 'Reheat until steaming hot throughout, stirring where needed. Only reheat once and follow local food-safety guidance.'],
  ['Stop herbs burning in a pan', 'Add delicate fresh herbs near the end; add woody herbs earlier so they have time to release flavour.'],
  ['Balance a sharp tomato sauce', 'Simmer longer to mellow it, or add a small amount of sweetness or fat gradually and taste as you go.'],
  ['Make better scrambled eggs', 'Use gentle heat, stir slowly and remove the pan while the eggs are still slightly glossy; residual heat finishes them.'],
  ['Measure sticky ingredients', 'Lightly oil the measuring spoon for syrup or honey so it slides out more easily.'],
];

const nav = [
  ['home', 'Home'],
  ['discover', 'Discover'],
  ['ingredients', 'Ingredients'],
  ['hacks', 'Kitchen Hacks'],
  ['assistant', 'Kitchen Companion'],
  ['gallery', 'Gallery'],
  ['saved', 'Saved'],
];

type GalleryImage = { id: string; dataUrl: string; prompt: string; createdAt: number };
const GALLERY_DB = 'little-red-big-cookbook-gallery';
function openGalleryDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) { reject(new Error('This browser does not support a saved gallery.')); return; }
    const request = indexedDB.open(GALLERY_DB, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains('images')) request.result.createObjectStore('images', { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open your image gallery.'));
  });
}
async function readGalleryImages(): Promise<GalleryImage[]> {
  const db = await openGalleryDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('images', 'readonly');
    const request = tx.objectStore('images').getAll();
    request.onsuccess = () => resolve((request.result as GalleryImage[]).sort((a,b) => b.createdAt-a.createdAt));
    request.onerror = () => reject(request.error || new Error('Could not read your image gallery.'));
    tx.oncomplete = () => db.close();
    tx.onerror = () => { db.close(); reject(tx.error || new Error('Could not read your image gallery.')); };
    tx.onabort = () => { db.close(); reject(tx.error || new Error('The gallery read was interrupted.')); };
  });
}
async function writeGalleryImage(item: GalleryImage): Promise<void> {
  const db = await openGalleryDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('images', 'readwrite');
    tx.objectStore('images').put(item);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error || new Error('Could not save this image.')); };
    tx.onabort = () => { db.close(); reject(tx.error || new Error('The image save was interrupted.')); };
  });
}
async function eraseGalleryImage(id: string): Promise<void> {
  const db = await openGalleryDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('images', 'readwrite');
    tx.objectStore('images').delete(id);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error || new Error('Could not remove this image.')); };
    tx.onabort = () => { db.close(); reject(tx.error || new Error('The image removal was interrupted.')); };
  });
}
function downloadTextFile(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url; link.download = filename; document.body.appendChild(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function safeFileName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0,60) || 'cookbook-download';
}
function loadLocal(key: string, fallback: any) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null');
    if (Array.isArray(fallback)) {
      if (!Array.isArray(value)) return fallback;
      if (key === 'red-cookbook-saved') return value.filter(item => typeof item === 'string').slice(0, 500);
      if (key === 'red-cookbook-chat') return value.filter(item => item && (item.role === 'user' || item.role === 'assistant') && typeof item.content === 'string').slice(-60);
    }
    return value ?? fallback;
  } catch { return fallback; }
}
function App() {
  const [installPrompt, setInstallPrompt] = useState<any>(null),
    [installed, setInstalled] = useState(false),
    [language, setLanguage] = useState(() => { try { return localStorage.getItem('red-cookbook-language') || 'auto'; } catch { return 'auto'; } }),
    [page, setPage] = useState('home'),
    [gallery, setGallery] = useState<GalleryImage[]>([]),
    [galleryReady, setGalleryReady] = useState(false),
    [query, setQuery] = useState(''),
    [region, setRegion] = useState('All'),
    [ingredients, setIngredients] = useState(''),
    [active, setActive] = useState<any>(null),
    [servings, setServings] = useState(4),
    [saved, setSaved] = useState<string[]>(loadLocal('red-cookbook-saved', [])),
    [input, setInput] = useState(''),
    [busy, setBusy] = useState(false),
    [voice, setVoice] = useState(true),
    [voiceChoice, setVoiceChoice] = useState(() => { try { return localStorage.getItem('red-cookbook-voice') || ''; } catch { return ''; } }),
    [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]),
    [handsFree, setHandsFree] = useState(false),
    [listening, setListening] = useState(false),
    [webSearch, setWebSearch] = useState(false),
    [redAiReady, setRedAiReady] = useState(() => isRedAIBrainReady()),
    [redAiLoading, setRedAiLoading] = useState(false),
    [redAiProgress, setRedAiProgress] = useState(0),
    [redAiError, setRedAiError] = useState(''),
    [imagePrompt, setImagePrompt] = useState(''),
    [generatedImage, setGeneratedImage] = useState(''),
    [imageBusy, setImageBusy] = useState(false),
    [imageError, setImageError] = useState(''),
    [cameraFile, setCameraFile] = useState<File | null>(null),
    [cameraPreview, setCameraPreview] = useState(''),
    [cameraBusy, setCameraBusy] = useState(false),
    [cameraQuestion, setCameraQuestion] = useState('What ingredients and items can you identify? What can I make with them?'),
    [chat, setChat] = useState<any[]>(loadLocal('red-cookbook-chat', [
      {
        role: 'assistant',
        content:
          'Hello! I’m Red’s Kitchen Companion. Tell me what ingredients you have, what you fancy, or ask me anything about cooking. I can calculate quantities, scale servings and explain techniques.',
      },
    ]));
  useEffect(() => { try { localStorage.setItem('red-cookbook-saved', JSON.stringify(saved)); } catch {} }, [saved]);
  useEffect(() => {
    const compact = chat.slice(-60).map(({ image, ...message }) => ({
      ...message,
      ...(typeof image === 'string' && !image.startsWith('data:') ? { image } : {}),
    }));
    try { localStorage.setItem('red-cookbook-chat', JSON.stringify(compact)); } catch {}
  }, [chat]);
  useEffect(() => {
    const captureInstall = (event: any) => { event.preventDefault(); setInstallPrompt(event); };
    const markInstalled = () => { setInstalled(true); setInstallPrompt(null); };
    window.addEventListener('beforeinstallprompt', captureInstall);
    window.addEventListener('appinstalled', markInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', captureInstall);
      window.removeEventListener('appinstalled', markInstalled);
    };
  }, []);
  const messagesRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight; }, [chat, busy]);
  useEffect(() => {
    readGalleryImages().then(setGallery).catch(() => setGallery([])).finally(() => setGalleryReady(true));
    const loadVoices = () => setAvailableVoices('speechSynthesis' in window ? speechSynthesis.getVoices() : []);
    loadVoices();
    if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => { if ('speechSynthesis' in window) speechSynthesis.removeEventListener('voiceschanged', loadVoices); };
  }, []);
  useEffect(() => { try { localStorage.setItem('red-cookbook-voice', voiceChoice); } catch {} }, [voiceChoice]);
  useEffect(() => { try { localStorage.setItem('red-cookbook-language', language); } catch {} }, [language]);
  const recognitionRef = useRef<any>(null);
  const handsFreeRef = useRef(false);
  useEffect(() => { handsFreeRef.current = handsFree; }, [handsFree]);
  useEffect(() => { if (cameraPreview) return () => URL.revokeObjectURL(cameraPreview); }, [cameraPreview]);
  useEffect(() => () => { try { recognitionRef.current?.stop(); } catch {} if ('speechSynthesis' in window) speechSynthesis.cancel(); }, []);
  function startHandsFreeListening(force = false) {
    if (!handsFree && !force) return;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setHandsFree(false); setListening(false); alert(tr('Hands-free speech recognition is not available here. Try Chrome on Android.', 'El reconocimiento de voz manos libres no está disponible aquí. Prueba Chrome en Android.')); return; }
    try { recognitionRef.current?.stop(); } catch {}
    const rec = new SR(); recognitionRef.current = rec; rec.lang = speechLocale; rec.continuous = false; rec.interimResults = false;
    rec.onstart = () => setListening(true);
    rec.onresult = (event: any) => { const transcript = Array.from(event.results as any).filter((result: any) => result.isFinal).map((result: any) => result[0]?.transcript || '').join(' ').trim(); if (transcript) { setListening(false); try { rec.stop(); } catch {} ask(transcript); } };
    rec.onerror = () => { setListening(false); setHandsFree(false); if (recognitionRef.current === rec) recognitionRef.current = null; };
    rec.onend = () => { setListening(false); if (recognitionRef.current === rec) recognitionRef.current = null; };
    try { rec.start(); } catch { setListening(false); setHandsFree(false); }
  }
  function stopHandsFree() { setHandsFree(false); setListening(false); try { recognitionRef.current?.stop(); } catch {} recognitionRef.current = null; if ('speechSynthesis' in window) speechSynthesis.cancel(); }
  const es = language === 'es' || (language === 'auto' && (navigator.language || '').toLowerCase().startsWith('es'));
  const speechLocale = language === 'es' ? 'es-ES' : language === 'en' ? 'en-GB' : (navigator.language || 'en-GB');
  const tr = (en: string, spanish: string) => es ? spanish : en;
  function speakReply(text: string) {
    if (!voice || !('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const selected = availableVoices.find(v => v.name === voiceChoice);
    const voicePrefix = speechLocale.split('-')[0];
    const preferred = availableVoices.find(v => v.lang.toLowerCase().startsWith(voicePrefix) && /female|woman|susan|serena|hazel|sonia|libby|kate/i.test(v.name));
    const preferredLanguageVoice = availableVoices.find(v => v.lang.toLowerCase().startsWith(voicePrefix));
    utterance.lang = speechLocale;
    utterance.voice = selected || preferred || preferredLanguageVoice || availableVoices[0] || null;
    utterance.lang = utterance.voice?.lang || (es ? 'es-ES' : 'en-GB');
    utterance.onend = () => { if (handsFreeRef.current) window.setTimeout(() => startHandsFreeListening(), 450); };
    utterance.onerror = () => { if (handsFreeRef.current) window.setTimeout(() => startHandsFreeListening(), 700); };
    speechSynthesis.speak(utterance);
  }
  const filtered = useMemo(
    () =>
      data.filter(
        r =>
          (region === 'All' ||
            r.region.toLowerCase().includes(region.toLowerCase())) &&
          (r.name + ' ' + r.region + ' ' + r.intro + ' ' + r.tags.join(' ') + ' ' + r.ingredients.join(' '))
            .toLowerCase()
            .includes(query.toLowerCase())
      ),
    [region, query]
  );
  const matches = useMemo(() => {
    const words = ingredients
      .toLowerCase()
      .split(/[, ]+/)
      .filter(x => x.length > 2);
    return data
      .map(r => {
        const searchable = [...r.tags, ...r.ingredients].join(' ').toLowerCase();
        return {
          ...r,
          matched: words.filter(w => searchable.includes(w) || (w.endsWith('s') && searchable.includes(w.slice(0, -1)))),
        };
      })
      .filter(r => r.matched.length)
      .sort((a, b) => b.matched.length - a.matched.length);
  }, [ingredients]);
  async function activateRedAIBrain() {
    if (redAiLoading || redAiReady) return;
    setRedAiLoading(true); setRedAiError(''); setRedAiProgress(0);
    try {
      await loadRedAIBrain(percent => setRedAiProgress(percent));
      setRedAiReady(true);
    } catch (error: any) {
      setRedAiError(error?.message || 'Could not load the RedAI brain.');
    } finally { setRedAiLoading(false); }
  }
  async function ask(text = input) {
    if (!text.trim() || busy) return;
    if (webSearch) window.open('https://www.google.com/search?q=' + encodeURIComponent(text.trim()), '_blank', 'noopener,noreferrer');
    const msgs = [...chat, { role: 'user', content: text }];
    setChat(msgs);
    setInput('');
    setBusy(true);
    try {
      // A question about whether the assistant CAN create images is not an image-generation command.
      // Only generate when the user actually asks for a picture, preferably with a subject.
      const directImageRequest = /\b(show|give|make|create|generate|draw|render|produce|paint|illustrate)\s+(me\s+)?(an?\s+)?(image|picture|photo|illustration|artwork|portrait|wallpaper|graphic|visual)\b/i.test(text);
      const describedImageRequest = /\b(generate|create|draw|make|render|paint|illustrate)\s+(me\s+)?(an?\s+)?(image|picture|photo|illustration|artwork|portrait|wallpaper|graphic|visual)\s+(of|showing|with|for)\s+\S+/i.test(text);
      const capabilityOnlyQuestion = /\b(can|could|would|do)\s+you\s+(also\s+)?(generate|create|draw|make|render|paint|illustrate)\s+(an?\s+)?(images?|pictures?|photos?|illustrations?|artworks?|portraits?|wallpapers?|graphics?|visuals?)\s*[?!.]*$/i.test(text.trim());
      const wantsImage = !capabilityOnlyQuestion && (directImageRequest || describedImageRequest);
      if (wantsImage) {
        setImageBusy(true);
        const imageResult = await api.post('/api/generate-image', { prompt: text.trim() });
        const imageUrl = imageResult.data?.imageUrl;
        if (!imageUrl) throw new Error(imageResult.data?.error || 'The image service returned no image.');
        setGeneratedImage(imageUrl);
        try {
          const savedImage: GalleryImage = { id: String(Date.now()) + '-' + Math.random().toString(36).slice(2,8), dataUrl: imageUrl, prompt: text.trim(), createdAt: Date.now() };
          await writeGalleryImage(savedImage);
          const allImages = await readGalleryImages();
          if (allImages.length > 30) for (const oldImage of allImages.slice(30)) await eraseGalleryImage(oldImage.id);
          setGallery(allImages.slice(0,30));
        } catch (galleryError) { console.warn('Image generated but could not be saved to the local gallery.', galleryError); }
        const imageReply = 'Your image has been created. You can view it here, download it, or find it in My Gallery.';
        setChat(m => [...m, { role: 'assistant', content: imageReply, image: imageUrl }]);
        speakReply(imageReply);
        return;
      }
      const languageInstruction = language === 'auto' ? 'Detect the language of the latest user message and reply naturally in that same language. Follow language changes.' : es ? 'Responde siempre en español claro y natural, salvo que el usuario pida otro idioma.' : 'Reply in clear, natural English unless the user asks for another language.';
      const companionRules = 'You are Red’s Kitchen Companion, a capable, thoughtful general-purpose assistant created for LittleRedBigSmile. Answer the exact question first, clearly and naturally. Help with cooking, ingredient ideas, quantities, unit conversions, recipe scaling, practical instructions, directions and everyday questions. Show calculations step by step when useful; use metric units by default and state assumptions. If asked whether you are working, say you are available and answer the specific capabilities accurately. Image creation is available through the Create Image feature; do not start image generation just because the user asks whether you can generate images. Web search currently opens Google results in a separate browser tab; do not pretend you have read those results or cite pages you have not seen. Never output interface labels, download instructions, random numbers, rate limits or irrelevant fragments as an answer. Never claim a search, image or action succeeded unless it actually did. Be honest about limitations and ask one concise question only when needed. For food safety and allergies, be cautious and recommend authoritative checks.';
      const bilingualMessages = [{ role: 'system', content: languageInstruction + ' ' + companionRules }, ...msgs.slice(-12)];
      // Prefer the stronger online assistant for normal conversation. The local GGUF is retained as a fallback.
      const r = await api.post('/api/ask', { messages: bilingualMessages, webSearch, language });
      const answer =
        r.data?.answer ||
        'I could not get a response just now. Please try again.';
      setChat(m => [...m, { role: 'assistant', content: answer }]);
      speakReply(answer);
    } catch (e) {
      setChat(m => [
        ...m,
        {
          role: 'assistant',
          content:
            e?.response?.data?.error || e?.message || 'The companion could not complete that response.',
        },
      ]);
    } finally {
      setBusy(false);
      setImageBusy(false);
      if (handsFreeRef.current && (!voice || !('speechSynthesis' in window))) window.setTimeout(() => startHandsFreeListening(), 650);
    }
  }
  function chooseCameraPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = '';
    const looksLikeImage = file.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|heic|heif|avif)$/i.test(file.name);
    if (!looksLikeImage) { alert('Please choose an image from your camera or gallery.'); return; }
    if (cameraPreview) URL.revokeObjectURL(cameraPreview);
    setCameraFile(file); setCameraPreview(URL.createObjectURL(file));
  }
  function clearCameraPhoto() {
    if (cameraPreview) URL.revokeObjectURL(cameraPreview);
    setCameraFile(null); setCameraPreview('');
  }
  async function analyseCameraPhoto() {
    if (!cameraFile || cameraBusy) return;
    setCameraBusy(true);
    try {
      const prepared = await imageTools.resizeIfNeeded(cameraFile, { maxDimension:1600, maxPixels:2000000, quality:0.82, mimeType:'image/jpeg' });
      const r = await api.post('/api/ask-image', { image:prepared.data, mimeType:prepared.mimeType, question:cameraQuestion.trim() || 'Identify what is visible and suggest practical next steps.', language });
      const answer = r.data?.answer || r.data?.error || 'I could not analyse that photo.';
      setChat(m => [...m, {role:'user',content:'📷 Photo shared: '+cameraQuestion},{role:'assistant',content:answer}]);
      setPage('assistant'); clearCameraPhoto();
      speakReply(answer);
    } catch(e) { alert(e?.response?.data?.error || e?.message || 'The photo could not be analysed. Please try again.'); }
    finally { setCameraBusy(false); }
  }
  async function removeGalleryImage(id: string) {
    try { await eraseGalleryImage(id); setGallery(await readGalleryImages()); }
    catch { alert('That image could not be removed. Please try again.'); }
  }
  function downloadRecipeFile() {
    if (!active) return;
    const content = [active.name, active.region + ' · ' + active.time + ' minutes', active.intro, '', 'INGREDIENTS · ' + servings + ' SERVINGS', ...active.ingredients.map((x: string) => '• ' + scaledIngredient(x, active.servings, servings)), '', 'METHOD', ...active.steps.map((x: string, i: number) => (i+1) + '. ' + x)].join('\n');
    downloadTextFile(safeFileName(active.name) + '.txt', content);
  }
  function downloadConversation() {
    downloadTextFile('red-kitchen-companion-conversation.txt', chat.map(m => (m.role === 'user' ? 'YOU' : 'RED’S KITCHEN AI') + '\n' + m.content).join('\n\n'));
  }
  async function makeImage() {
    if (!imagePrompt.trim() || imageBusy) return;
    setImageBusy(true);
    setImageError('');
    try {
      const r = await api.post('/api/generate-image', { prompt: imagePrompt.trim() });
      const dataUrl = r.data?.imageUrl;
      if (!dataUrl) throw new Error(r.data?.error || 'No image was returned.');
      setGeneratedImage(dataUrl);
      try {
        const savedImage: GalleryImage = { id: String(Date.now()) + '-' + Math.random().toString(36).slice(2,8), dataUrl, prompt: imagePrompt.trim(), createdAt: Date.now() };
        await writeGalleryImage(savedImage);
        const allImages = await readGalleryImages();
        if (allImages.length > 30) for (const oldImage of allImages.slice(30)) await eraseGalleryImage(oldImage.id);
        setGallery(allImages.slice(0,30));
      } catch (galleryError) { console.warn('Image generated but could not be saved to the local gallery.', galleryError); }
    } catch (e) {
      setImageError(e?.response?.data?.error || e?.message || 'Image generation could not complete. Please try again.');
    } finally {
      setImageBusy(false);
    }
  }
  function mic() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert('Voice input is not supported in this browser. Try Chrome.'); return; }
    if (handsFree) stopHandsFree();
    try { recognitionRef.current?.stop(); } catch {}
    const rec = new SR();
    recognitionRef.current = rec;
    rec.lang = speechLocale; rec.continuous = false; rec.interimResults = false;
    rec.onresult = (e: any) => { const transcript = e.results?.[0]?.[0]?.transcript; if (transcript) setInput(transcript); };
    rec.onerror = () => alert('The microphone could not hear you. Check microphone permission and try again.');
    rec.onend = () => { if (recognitionRef.current === rec) recognitionRef.current = null; };
    try { rec.start(); } catch { recognitionRef.current = null; alert('The microphone could not start. Check browser microphone permission and try again.'); }
  }
  async function installApp() {
    if (!installPrompt) { alert('To install, open your browser menu and choose Install app or Add to Home screen.'); return; }
    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
      setInstallPrompt(null);
    } catch {
      setInstallPrompt(null);
      alert('Your browser could not start installation. Use its menu and choose Add to Home screen.');
    }
  }
  function card(r: any) {
    return (
      <article className="card" key={r.id}>
        <div
          className="photo"
          onClick={() => {
            setActive(r);
            setServings(r.servings);
          }}
        >
          <img src={r.image} alt={r.name} />
          <span>{r.region}</span>
        </div>
        <button
          className="bookmark"
          onClick={() =>
            setSaved(s =>
              s.includes(r.id) ? s.filter(x => x !== r.id) : [...s, r.id]
            )
          }
        >
          {saved.includes(r.id) ? '♥' : '♡'}
        </button>
        <div
          className="cardbody"
          onClick={() => {
            setActive(r);
            setServings(r.servings);
          }}
        >
          <small>
            {r.time} MIN · {r.region.toUpperCase()}
          </small>
          <h3>{r.name}</h3>
          <p>{r.intro}</p>
          <b>VIEW RECIPE →</b>
        </div>
      </article>
    );
  }
  return (
    <div className="app">
      <header>
        <div className="logo">LR</div>
        <div className="brand">
          <b>LITTLE RED’S</b>
          <span>BIG COOKBOOK</span>
        </div>
        <label className="language-switch" aria-label="Language / Idioma"><span>LANG / IDIOMA</span><select value={language} onChange={e => setLanguage(e.target.value)}><option value="auto">Auto-detect / Detectar idioma</option><option value="en">English</option><option value="es">Español</option></select></label>
        <nav>
          {nav.map(n => (
            <button
              key={n[0]}
              className={page === n[0] ? 'on' : ''}
              onClick={() => {
                setPage(n[0]);
                setActive(null);
              }}
            >
              {language === 'es' ? ({ home: 'Inicio', discover: 'Descubrir', ingredients: 'Ingredientes', assistant: 'Asistente IA', gallery: 'Galería', saved: 'Guardadas', hacks: 'Trucos de cocina' } as any)[n[0]] : n[1]}
            </button>
          ))}
        </nav>
        <button className="install" onClick={installApp} disabled={installed}>
          <Download size={15} /> {installed ? 'INSTALLED' : 'INSTALL'}
        </button>
      </header>
      {active ? (
        <main className="detail">
          <button className="back" onClick={() => setActive(null)}>
            <ArrowLeft size={16} /> Back to recipes
          </button>
          <div
            className="detailhero"
            style={{
              backgroundImage:
                'linear-gradient(90deg,#150b0df0,transparent),url(' +
                active.image +
                ')',
            }}
          >
            <span>{active.region}</span>
            <h1>{active.name}</h1>
            <p>{active.intro}</p>
            <small>
              <Clock size={15} /> {active.time} minutes　 <Users size={15} />{' '}
              {active.servings} servings
            </small>
          </div>
          <div className="detail-download-row">
            <button className="redbtn" onClick={downloadRecipeFile}><FileDown size={17}/> DOWNLOAD THIS RECIPE</button>
          </div>
          <div className="columns">
            <section>
              <div className="row">
                <h2>Ingredients</h2>
                <div className="serves">
                  <button
                    onClick={() => setServings(Math.max(1, servings - 1))}
                  >
                    <Minus size={14} />
                  </button>
                  {servings} servings
                  <button
                    onClick={() => setServings(Math.min(20, servings + 1))}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
              <ul>
                {active.ingredients.map((x: string) => (
                  <li key={x}>{scaledIngredient(x, active.servings, servings)}</li>
                ))}
              </ul>
              <p className="muted">
                Need exact scaled quantities? Change the servings above to scale every ingredient
                recipe from {active.servings} to {servings} servings.
              </p>
              <button
                className="redbtn"
                onClick={() => {
                  setPage('assistant');
                  setInput(
                    'Scale ' +
                      active.name +
                      ' from ' +
                      active.servings +
                      ' to ' +
                      servings +
                      ' servings and give me every adjusted metric quantity.'
                  );
                }}
              >
                <Sparkles size={16} /> Scale ingredients
              </button>
            </section>
            <section>
              <h2>Method</h2>
              <ol>
                {active.steps.map((x: string, index: number) => (
                  <li key={index}>{x}</li>
                ))}
              </ol>
            </section>
          </div>
        </main>
      ) : page === 'home' ? (
        <main>
          <section className="hero">
            <div className="heroimage" />
            <div className="herotext">
              <span>GOOD FOOD. BIG FLAVOURS.</span>
              <h1>
                Find your next
                <br />
                <i>favourite dish.</i>
              </h1>
              <p>
                A world of recipes, clever ingredient ideas and your AI kitchen companion
                kitchen companion.
              </p>
              <button className="redbtn" onClick={() => setPage('discover')}>
                EXPLORE THE COOKBOOK →
              </button>
              <button
                className="outline"
                onClick={() => setPage('ingredients')}
              >
                COOK WITH WHAT YOU HAVE
              </button>
            </div>
            <div className="signature">BY LittleRedBigSmile</div>
          </section>
          <section className="intro">
            <div>
              <small>MORE THAN A RECIPE BOOK</small>
              <h2>Your kitchen, your way.</h2>
              <p>
                No rigid meal plans. Find dishes that fit the ingredients, time
                and appetite you have today.
              </p>
            </div>
            <div>
              <ChefHat />
              <b>World recipes</b>
              <span>Flavours from many kitchens</span>
            </div>
            <div>
              <Sparkles />
              <b>Kitchen help</b>
              <span>Ask, calculate and learn</span>
            </div>
            <div>
              <Search />
              <b>Ingredient finder</b>
              <span>Make the most of your cupboard</span>
            </div>
          </section>
          <section className="section">
            <div className="row">
              <div>
                <small>START SOMEWHERE DELICIOUS</small>
                <h2>Popular from the collection</h2>
              </div>
              <button className="link" onClick={() => setPage('discover')}>
                VIEW ALL →
              </button>
            </div>
            <div className="grid">{data.slice(0, 4).map(card)}</div>
          </section>
          <section className="banner">
            <Sparkles />
            <div>
              <small>MEET YOUR KITCHEN COMPANION</small>
              <h2>“What can I make with what I’ve got?”</h2>
              <p>
                Ask about ingredients, measurements, substitutions or anything
                else.
              </p>
            </div>
            <button className="redbtn" onClick={() => setPage('assistant')}>
              OPEN AI COMPANION →
            </button>
          </section>
        </main>
      ) : page === 'discover' ? (
        <main className="content">
          <small>THE RECIPE COLLECTION</small>
          <h1>{tr('Explore the cookbook.', 'Explora el recetario.')}</h1>
          <p>{tr('Browse dishes by country, craving or ingredient.', 'Explora platos por país, antojo o ingrediente.')}</p>
          <div className="filters">
            <div>
              <Search />
              <input
                placeholder="Search dishes or ingredients…"
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>
            <select value={region} onChange={e => setRegion(e.target.value)}>
              {[
                'All',
                'British',
                'Italy',
                'India',
                'China',
                'West Africa',
                'Jamaica',
                'Mexico',
                'United States',
                'Middle East',
                'France',
                'Greece',
                'Morocco',
              ].map(x => (
                <option key={x} value={x}>{x}</option>
              ))}
            </select>
          </div>
          <div className="grid">{filtered.map(card)}</div>
        </main>
      ) : page === 'hacks' ? (
        <main className="content">
          <small>RED'S LITTLE KITCHEN SHORTCUTS</small>
          <h1>25 kitchen hacks.</h1>
          <p>Simple, useful tricks for less waste, easier prep and better results. Food safety always comes first.</p>
          <div className="grid">
            {kitchenHacks.map(([title, detail], index) => (
              <article className="card" key={title} style={{ padding: 20 }}>
                <small>HACK {String(index + 1).padStart(2, '0')}</small>
                <h3>{title}</h3>
                <p>{detail}</p>
              </article>
            ))}
          </div>
        </main>
      ) : page === 'ingredients' ? (
        <main className="content">
          <small>THE CUPBOARD RESCUE</small>
          <h1>{tr('What have you got?', '¿Qué ingredientes tienes?')}</h1>
          <p>
            Enter ingredients separated by commas. Find dishes that use them.
          </p>
          <div className="finder">
            <textarea
              value={ingredients}
              onChange={e => setIngredients(e.target.value)}
              placeholder="For example: potatoes, eggs, spinach, chickpeas, tomatoes…"
            />
            <div className="chips">
              {[
                'potato, onion, egg',
                'chickpeas, tomato, coconut milk',
                'chicken, rice, peppers',
                'pasta, garlic, spinach',
              ].map(x => (
                <button key={x} onClick={() => setIngredients(x)}>{x}</button>
              ))}
            </div>
          </div>
          {ingredients && (
            <>
              <h2>{matches.length} recipe ideas</h2>
              <div className="grid">{matches.map(card)}</div>
            </>
          )}
        </main>
      ) : page === 'saved' ? (
        <main className="content">
          <small>YOUR PERSONAL COLLECTION</small>
          <h1>{tr('Saved recipes.', 'Recetas guardadas.')}</h1>
          <div className="grid">
            {data.filter(r => saved.includes(r.id)).map(card)}
          </div>
          {!saved.length && (
            <p className="muted">
              Tap the heart on any recipe to save it here on this device.
            </p>
          )}
        </main>
      ) : page === 'gallery' ? (
        <main className="content gallery-page">
          <div className="gallery-title-row">
            <div><small>YOUR PRIVATE IMAGE COLLECTION</small><h1>My Gallery.</h1><p>Every image you generate is saved here automatically on this device.</p></div>
            <Images size={42}/>
          </div>
          <div className="gallery-toolbar"><span>{gallery.length} saved {gallery.length === 1 ? 'image' : 'images'}</span><span>Stored in this browser · not uploaded to a public gallery</span></div>
          {!galleryReady ? <p className="muted">Opening your gallery…</p> : gallery.length ? (
            <div className="gallery-grid">
              {gallery.map(item => (
                <article className="gallery-card" key={item.id}>
                  <img src={item.dataUrl} alt={item.prompt || 'Saved image'}/>
                  <div className="gallery-card-info"><p>{item.prompt}</p><small>{new Date(item.createdAt).toLocaleDateString()}</small>
                    <div className="gallery-actions"><a href={item.dataUrl} download={'little-red-image-' + item.id + '.png'}><Download size={15}/> DOWNLOAD</a>
                      <button onClick={() => removeGalleryImage(item.id)} aria-label="Delete saved image"><Trash2 size={15}/> DELETE</button></div>
                  </div>
                </article>
              ))}
            </div>
          ) : <div className="gallery-empty"><Images size={48}/><h2>Your gallery is ready.</h2><p>This gallery is stored on your device. Images created by the companion appear here.</p><button className="redbtn" onClick={() => setPage('assistant')}><WandSparkles size={16}/> OPEN KITCHEN HELPER</button></div>}
        </main>
      ) : (
        <main className="content chatpage">
          <small>YOUR COOKING SIDEKICK</small>
          <h1>{tr('Ask Red’s Kitchen Companion.', 'Pregúntale a la IA de cocina de Red.')}</h1>
          <p>
            General AI chat, cooking calculations, ingredient ideas, photo understanding and image creation.
          </p>
          <section className="image-studio">
            <div className="image-studio-heading">
              <div>
                <small>IMAGE CREATION</small>
                <h2>Create an image from your words.</h2>
                <p>Requests are sent to volunteer-powered AI workers. Free anonymous requests can queue or be temporarily unavailable.</p>
              </div>
              <ImagePlus size={30} />
            </div>
            <div className="image-prompt-row"><input value={imagePrompt} onChange={e => setImagePrompt(e.target.value)} placeholder="Describe the image you want to create…"/><button className="redbtn" type="button" disabled={!imagePrompt.trim() || imageBusy} onClick={makeImage}>{imageBusy ? 'CREATING…' : 'CREATE IMAGE'}</button></div>
            {imageError && <p className="image-error" role="alert">{imageError}</p>}
            {generatedImage && (
              <div className="generated-image-wrap">
                <img src={generatedImage} alt="AI-generated image" />
                <div className="image-action-row"><a className="image-download" href={generatedImage} download="little-red-ai-image.png"><Download size={16}/> DOWNLOAD IMAGE</a><button className="image-download-button" onClick={() => setPage('gallery')}><Images size={16}/> OPEN MY GALLERY</button></div>
                <p className="gallery-saved-note">Image ready · saving to your device gallery is best-effort</p>
              </div>
            )}
          </section>
          <section className="camera-studio">
            <div className="camera-studio-heading">
              <div><small>PHOTO UNDERSTANDING</small><h2>Ask about a photo.</h2>
                <p>Choose a picture and ask the companion to describe it or help you understand what is shown. Photo interpretation depends on an available vision worker. Never rely on an AI image check for food safety or allergens.</p></div>
              <Camera size={30}/>
            </div>
            <label className="camera-pick"><Camera size={18}/> TAKE A PHOTO OR CHOOSE FROM GALLERY<input type="file" accept="image/*" capture="environment" onChange={chooseCameraPhoto}/></label>
            {cameraPreview && <div className="camera-preview"><img src={cameraPreview} alt="Selected photo"/><button type="button" className="camera-remove" onClick={clearCameraPhoto} aria-label="Remove photo"><X size={18}/></button></div>}
            <textarea className="camera-question" value={cameraQuestion} onChange={e=>setCameraQuestion(e.target.value)} placeholder="What would you like to know about this photo?"/>
            <button className="redbtn" type="button" disabled={!cameraFile || cameraBusy} onClick={analyseCameraPhoto}><Eye size={17}/>{cameraBusy ? 'ANALYSING…' : 'ANALYSE PHOTO'}</button>
            <p className="camera-note">Your selected photo is sent to the community AI service for analysis. Do not upload private or sensitive images. AI can misidentify objects and ingredients.</p>
          </section>
          <div className="web-search-control">
            <label>
              <input type="checkbox" checked={webSearch} onChange={e => setWebSearch(e.target.checked)} />
              <Globe2 size={17} /> Open Google web results in another tab
            </label>
            <span>Google opens a separate tab. The assistant does not automatically read those search results yet.</span>
          </div>
          <div className="chatlayout">
            <aside>
              <div className="aiicon">
                <Sparkles />
              </div>
              <h3>Red’s Kitchen Companion</h3>
              <p>{redAiReady ? 'RedAI local brain · running on this device' : 'Online AI first · local fallback when loaded'}</p>
              <div className="handsfree-control">
                <button type="button" className="redbtn" onClick={activateRedAIBrain} disabled={redAiReady || redAiLoading}>{redAiReady ? 'REDAI BRAIN READY' : redAiLoading ? `LOADING REDAI ${redAiProgress}%` : 'LOAD REDAI BRAIN'}</button>
                <small>{redAiReady ? 'Your existing RedAI GGUF is connected. The local model is available as a fallback when online AI is unavailable.' : redAiLoading ? 'Downloading and preparing the 429 MB model. Keep this page open and use Wi-Fi.' : 'Optional one-time download: about 429 MB. The model is loaded only when you tap this button.'}</small>
                {redAiError && <small role="alert">{redAiError}</small>}
              </div>
              <h4>Things I can help with</h4>
              {[
                'Find dishes from your ingredients',
                'Scale recipes and calculate quantities',
                'Convert weights, volumes and temperatures',
                'Suggest swaps and budget alternatives',
                'Explain techniques step by step',
                'Give practical cooking guidance with clear limitations',
              ].map(x => (
                <p key={x} className="cap">✓　{x}</p>
              ))}
              <label>
                <input
                  type="checkbox"
                  checked={voice}
                  onChange={e => setVoice(e.target.checked)}
                />{' '}
                Read replies aloud
              </label>
              <label className="voice-choice-label">{tr('Choose a voice', 'Elige una voz')}
                <select value={voiceChoice} onChange={e => setVoiceChoice(e.target.value)} disabled={!availableVoices.length}>
                  <option value="">Automatic English voice</option>
                  {availableVoices.map(v => <option key={v.name + v.lang} value={v.name}>{v.name} · {v.lang}</option>)}
                </select>
              </label>
              <p className="muted">Voice choices are supplied by your Android device or browser. Add more voices in Android text-to-speech settings.</p>
              <div className="handsfree-control"><button type="button" className="redbtn" onClick={() => { if (handsFree) stopHandsFree(); else { setHandsFree(true); startHandsFreeListening(true); } }}><Mic size={16}/>{handsFree ? tr('STOP HANDS-FREE', 'DETENER MANOS LIBRES') : tr('START HANDS-FREE', 'INICIAR MANOS LIBRES')}</button><small aria-live="polite">{handsFree ? (listening ? tr('Listening… speak naturally.', 'Escuchando… habla con naturalidad.') : tr('Hands-free on · waiting for reply.', 'Manos libres activado · esperando respuesta.')) : tr('Off · microphone only activates when you choose.', 'Desactivado · el micrófono solo se activa cuando tú lo eliges.')}</small></div>
            </aside>
            <section className="chat">
              <div className="chathead">
                <div><b>● Kitchen Companion</b><span>Ask in your own words</span></div>
                <button className="chat-download" onClick={downloadConversation}><FileDown size={15}/> DOWNLOAD CHAT</button>
              </div>
              <div className="messages" ref={messagesRef} aria-live="polite">
                {chat.map((m, index) => (
                  <div className={'msg ' + m.role} key={index}>{m.content}{m.image && <div className="chat-generated-image"><img src={m.image} alt="Image generated by Red’s Kitchen Companion" style={{display:'block',width:'100%',maxWidth:520,height:'auto',borderRadius:14,marginTop:12}}/><a className="image-download" href={m.image} download="little-red-generated-image.png"><Download size={15}/> DOWNLOAD IMAGE</a></div>}{m.role === 'assistant' && <button className="answer-download" onClick={() => downloadTextFile('red-kitchen-answer.txt', m.content)}><Download size={13}/> DOWNLOAD ANSWER</button>}</div>
                ))}
                {busy && <div className="msg assistant">Thinking…</div>}
              </div>
              <div className="quick">
                {[
                  'What can I make with eggs and potatoes?',
                  'Scale a recipe to 6 people',
                  'How many grams are in 2 cups of flour?',
                ].map(x => (
                  <button key={x} onClick={() => ask(x)}>{x}</button>
                ))}
              </div>
              <form
                onSubmit={e => {
                  e.preventDefault();
                  ask();
                }}
              >
                <button type="button" onClick={mic}>
                  <Mic size={18} />
                </button>
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder={tr('Ask anything…', 'Pregunta lo que quieras…')}
                />
                <button className="send" disabled={busy || !input.trim()}>
                  <Send size={18} />
                </button>
              </form>
              <small className="disclaimer">
                This AI companion is not a substitute for checking critical allergy and food-safety
                advice against trusted guidance.
              </small>
            </section>
          </div>
        </main>
      )}
      <footer>
        <b>LITTLE RED’S BIG COOKBOOK · AI COMPANION</b>
        <span>By LittleRedBigSmile</span>
        <span>{tr('Good food. Big flavours. Your kitchen, your way.', 'Buena comida. Grandes sabores. Tu cocina, a tu manera.')}</span>
      </footer>
    </div>
  );
}
export default App;
