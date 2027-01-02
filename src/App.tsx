import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import redPortrait from '../20260724_184533.jpg';
import { api, image as imageTools } from './platform';
import { supabase } from './supabase';
import { CommunityHub, CommunityStatsStrip, KitchenStudio } from './CommunityKitchen';
import YourKitchen from './YourKitchen';
import PublicKitchenProfile from './PublicKitchenProfile';
import KitchenSocialFeed from './KitchenSocialFeed';
import TestimonialsAndTruths from './TestimonialsAndTruths';
import CommunityModeration from './CommunityModeration';
import ReportIssue from './ReportIssue';
import AuthScreen from './AuthScreen';
import { scaledIngredient, findIngredientMatches } from './recipe-utils.js';
import { answerOfflineIfSupported, answerOffline } from './offline-assistant.js';
import KitchenTools from './KitchenTools';
import { stuffedDishes } from './stuffed-dishes';
import { foodImage as appImage } from './food-images';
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
  WandSparkles,
  Camera,
  X,
  Eye,
  Images,
  Trash2,
  FileDown,
  Copy,
  Check,
  Share2,
  QrCode,
  MessageCircle,
} from 'lucide-react';




const GEMINI_TTS_VOICES = [
  { name: 'Aoede', character: 'Breezy' },
  { name: 'Achernar', character: 'Soft' },
  { name: 'Achird', character: 'Friendly' },
  { name: 'Algenib', character: 'Gravelly' },
  { name: 'Algieba', character: 'Smooth' },
  { name: 'Alnilam', character: 'Firm' },
  { name: 'Autonoe', character: 'Bright' },
  { name: 'Callirrhoe', character: 'Easy-going' },
  { name: 'Charon', character: 'Informative' },
  { name: 'Despina', character: 'Smooth' },
  { name: 'Enceladus', character: 'Breathy' },
  { name: 'Erinome', character: 'Clear' },
  { name: 'Fenrir', character: 'Excitable' },
  { name: 'Gacrux', character: 'Mature' },
  { name: 'Iapetus', character: 'Clear' },
  { name: 'Kore', character: 'Firm' },
  { name: 'Laomedeia', character: 'Upbeat' },
  { name: 'Leda', character: 'Youthful' },
  { name: 'Orus', character: 'Firm' },
  { name: 'Puck', character: 'Upbeat' },
  { name: 'Pulcherrima', character: 'Forward' },
  { name: 'Rasalgethi', character: 'Informative' },
  { name: 'Sadachbia', character: 'Lively' },
  { name: 'Sadaltager', character: 'Knowledgeable' },
  { name: 'Schedar', character: 'Even' },
  { name: 'Sulafat', character: 'Warm' },
  { name: 'Umbriel', character: 'Easy-going' },
  { name: 'Vindemiatrix', character: 'Gentle' },
  { name: 'Zephyr', character: 'Bright' },
  { name: 'Zubenelgenubi', character: 'Casual' },
] as const;
const GEMINI_TTS_VOICE_IDS = new Set<string>(GEMINI_TTS_VOICES.map(({ name }) => name));


function showFoodFallback(event: React.SyntheticEvent<HTMLImageElement>) {
  // Never replace a missing dish photograph with an unrelated stock image or illustration.
  const image = event.currentTarget;
  image.hidden = true;
  image.setAttribute('aria-hidden', 'true');
  image.closest('.photo, .feature-main, .side-recipe, .collection-image, .place-card, .opening-slide-frame')?.classList.add('image-unavailable');
}
function showDailyDishFallback(event: React.SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget;
  image.hidden = true;
  image.setAttribute('aria-hidden', 'true');
  image.closest('.daily-pick-photo')?.classList.add('image-unavailable');
}
const recipeData = [
  {
    id: 'pie',
    name: 'Proper Cottage Pie',
    region: 'British',
    time: 60,
    servings: 4,
    image: appImage('images/food/recipe-pie.jpg'),
    intro: 'Rich beef and vegetable filling under buttery golden mash.',
    chefTip: "For a golden top, let the filling stop bubbling before you spread on the mash. Rough the surface with a fork so the ridges turn golden.",
    ingredients: [
      '500 g beef mince',
      '1 onion, finely diced',
      '1 carrot, finely diced',
      '2 tbsp tomato purée',
      '1 tbsp plain flour',
      '300 ml beef stock',
      '700 g floury potatoes',
      '40 g butter',
      '60 ml milk',
      '1 tbsp cooking oil',
      'Salt and black pepper, to taste',
    ],
    steps: [
      'Heat the oven to 200°C conventional / 180°C fan. Peel and cut the potatoes into even chunks, then boil in salted water for 15–20 minutes until completely tender.',
      'Meanwhile, heat a little oil in a large pan. Brown the beef mince thoroughly, breaking it up. Add the finely diced onion and carrot and cook for 6–8 minutes until softened.',
      'Stir in the tomato purée and flour for 1 minute. Gradually add the beef stock, scraping the pan, then simmer for 10–15 minutes until the filling is thick but still moist. Season to taste.',
      'Drain the potatoes well and let them steam-dry for 2 minutes. Mash with the butter and warm milk; season with salt and pepper.',
      'Spoon the filling into an ovenproof dish, spread the mash evenly over it and rough up the top with a fork. Bake for 20–25 minutes until bubbling at the edges and golden on top. Rest for 5 minutes before serving.',
    ],
    tags: ['beef', 'potato', 'onion', 'carrot'],
  },
  {
    id: 'fish',
    name: 'Fish and Chips',
    region: 'British',
    time: 60,
    servings: 4,
    image: appImage('images/food/recipe-fish-and-chips.jpg'),
    intro: 'Golden battered white fish with chunky chips and lemon.',
    chefTip: "Keep the batter very cold and the fish dry. Fry in small batches so the oil temperature stays steady and the coating stays light and golden.",
    ingredients: [
      "4 skinless white fish fillets (about 150 g each)",
      "150 g plain flour, plus 2 tbsp for dusting",
      "1 tsp baking powder",
      "200 ml very cold sparkling water",
      "1 kg floury potatoes",
      "Neutral oil for deep-frying (follow the fryer fill line; if using a saucepan, never fill it more than one-third full)",
      "1 lemon, cut into wedges",
      "Salt and black pepper, to taste",
    ],
    steps: [
      "Cut the potatoes into chunky, even chips. Rinse in cold water to remove excess surface starch, then drain.",
      "Put the chips in a pan of cold salted water. Bring to a gentle boil and cook for 7–8 minutes until the outside is just beginning to soften but the centres still hold. Drain carefully, roughen the edges by shaking the colander gently and leave to steam-dry until completely dry.",
      "Heat the deep-frying oil to 140°C, following the fryer fill line; if using a saucepan, never fill it more than one-third full. Fry the chips in small batches for 5–7 minutes until pale and tender but not coloured. Lift out and drain on a rack. Keep batches separate so they do not steam.",
      "Just before frying the fish, whisk the flour and baking powder together. Gradually whisk in the very cold sparkling water until you have a smooth coating batter. Keep the batter cold.",
      "Raise the oil to 180°C. Fry the chips again in batches for 2–4 minutes until golden and cooked through. Drain on a rack and season lightly. Keep warm in a low oven while you cook the fish.",
      "Pat the fish completely dry and season. Dust lightly with the reserved flour, then dip in the batter. Fry at 180°C in small batches for about 5–8 minutes, depending on thickness, until golden and the centre reaches 63°C. Lift out carefully, drain on a rack and serve immediately with the chips and lemon. Never leave hot oil unattended or add water to it.",
    ],
    tags: ['fish', 'potato', 'flour', 'lemon'],
  },
  {
    id: 'bangers',
    name: 'Bangers and Mash',
    region: 'British',
    time: 35,
    servings: 4,
    image: appImage('images/food/recipe-bangers-and-mash.jpg'),
    intro: 'Sausages, buttery mash and rich onion gravy.',
    chefTip: "Give the onions time to soften and turn golden before adding flour. That slow cooking is where the gravy gets its sweetness.",
    ingredients: [
      '8 good-quality pork sausages',
      '800 g floury potatoes',
      '40 g butter',
      '100 ml milk',
      '2 onions, thinly sliced',
      '1 tbsp plain flour',
      '450 ml beef or chicken stock',
      '1 tbsp cooking oil',
      'Salt and black pepper, to taste',
    ],
    steps: [
      "Heat the oil in a large frying pan over medium heat. Add the sausages and cook for 12–15 minutes, turning regularly, until browned and the centre reaches 75°C.",
      "Peel and cut the potatoes into even chunks. Boil in salted water for 15–20 minutes until tender, then drain well and mash with the butter and warm milk. Season to taste.",
      "In the same pan, cook the sliced onions over medium-low heat for 10–12 minutes until soft and golden, adding a splash of water if they catch.",
      "Stir the flour into the onions and cook for 1 minute. Gradually whisk in the stock, bring to a simmer and cook for 5–8 minutes until smooth and thickened. Taste and season.",
      "Serve the sausages over the mash and spoon the onion gravy over the top.",
    ],
    tags: ['sausage', 'potato', 'onion', 'milk'],
  },
  {
    id: 'irish-stew',
    name: 'Traditional Irish Lamb Stew',
    region: 'Irish',
    time: 110,
    servings: 4,
    image: appImage('images/food/recipe-irish-stew.jpg'),
    intro: 'A comforting one-pot stew with tender lamb, potatoes, carrots and herbs.',
    chefTip: 'Keep the stew at a gentle simmer rather than a hard boil. The lamb becomes tender and the broth stays clear.',
    ingredients: [
      '700 g stewing lamb, cut into chunks',
      '1 tbsp cooking oil',
      '1 large onion, roughly chopped',
      '3 carrots, cut into chunks',
      '700 g potatoes, peeled and cut into chunks',
      '750 ml lamb or beef stock',
      '2 bay leaves',
      '1 tsp fresh thyme leaves, or ½ tsp dried thyme',
      '2 tbsp chopped fresh parsley',
      'Salt and black pepper, to taste',
    ],
    steps: [
      'Heat the oil in a large heavy-based pot. Brown the lamb in batches, then set it aside.',
      'Add the onion and carrots to the pot and cook for 5 minutes, stirring to soften.',
      'Return the lamb to the pot. Add the stock, bay leaves and thyme. Bring to a gentle simmer, cover and cook for 45 minutes.',
      'Add the potatoes, cover again and simmer gently for 35–45 minutes until the lamb is tender and the potatoes are cooked through.',
      'Taste and season with salt and black pepper. Remove the bay leaves, stir through the parsley and serve hot.',
    ],
    tags: ['lamb', 'potato', 'carrot', 'onion', 'stew', 'parsley'],
  },
  {
    id: 'carbonara',
    name: 'Spaghetti Carbonara',
    region: 'Italy',
    time: 25,
    servings: 4,
    image: appImage('images/food/recipe-carbonara.jpg'),
    intro: 'Silky pasta with egg, cheese, pepper and well-browned pancetta.',
    chefTip: "Take the pan off the heat before adding the egg mixture. A little hot pasta water at a time makes the sauce silky rather than scrambled.",
    ingredients: [
      '400 g spaghetti',
      '150 g pancetta',
      '3 eggs',
      '75 g Parmesan',
      'Black pepper, to taste',
      'Salt, for the pasta water',
    ],
    steps: [
      'Bring a large pan of salted water to the boil. Cook the spaghetti until just al dente, following the packet timing.',
      'Fry the pancetta over medium heat for 5–7 minutes until golden and well browned. Remove the pan from the heat.',
      'Whisk the eggs with finely grated Parmesan and plenty of black pepper until combined.',
      'Reserve at least 150 ml pasta water. Drain the spaghetti and add it to the pancetta pan off the heat. Toss, then add the egg mixture while stirring continuously. Add pasta water a splash at a time until glossy and creamy; do not return to direct heat or the eggs may scramble.',
    ],
    tags: ['pasta', 'egg', 'cheese', 'bacon'],
  },
  {
    id: 'dal',
    name: 'Indian Red Lentil Dal',
    region: 'India',
    time: 35,
    servings: 4,
    image: appImage('images/food/recipe-red-lentil-dal.jpg'),
    intro: 'Comforting red lentils simmered with warming spices.',
    chefTip: "Red lentils thicken as they stand. Keep a little hot water nearby and loosen the dal just before serving if it has become too thick.",
    ingredients: [
      "250 g red lentils",
      "1 onion, finely diced",
      "2 garlic cloves, finely chopped",
      "1 tbsp fresh ginger, finely grated",
      "1 tsp ground turmeric",
      "1 tsp ground cumin",
      "750 ml vegetable stock or water",
      "200 g chopped tomatoes",
      "1 tbsp neutral oil",
      "½ lemon, juiced, to finish",
      "15 g fresh coriander, chopped (optional)",
      "Salt and black pepper, to taste",
    ],
    steps: [
      'Rinse the lentils in a sieve until the water runs mostly clear. Finely chop the onion and cook in 1 tbsp oil over medium heat for 5–7 minutes until soft.',
      'Add the garlic, ginger, turmeric and cumin. Stir for 30 seconds until fragrant.',
      'Add the chopped tomatoes, rinsed lentils and stock. Stir well and bring to a gentle boil.',
      'Simmer gently for 18–22 minutes, stirring regularly, until the lentils have broken down and are soft. Add a little hot water if it becomes thicker than you like.',
      'Season with salt and black pepper. Finish with lemon juice and chopped coriander, if available.'
    ],
    tags: ['lentils', 'onion', 'tomato', 'garlic', 'ginger'],
  },
  {
    id: 'chickpea',
    name: 'Chickpea Coconut Curry',
    region: 'India',
    time: 30,
    servings: 4,
    image: appImage('images/food/recipe-chickpea-curry.jpg'),
    intro: 'Chickpeas in a gently spiced coconut tomato sauce.',
    chefTip: "Keep the curry at a gentle simmer once the coconut milk is added. Finish by tasting for salt and a little acidity rather than adding more curry paste blindly.",
    ingredients: [
      "2 x 400 g tins chickpeas, drained and rinsed",
      "1 onion, finely diced",
      "2 garlic cloves, finely chopped",
      "1 tbsp curry paste",
      "1 tbsp neutral oil",
      "400 ml coconut milk",
      "200 g chopped tomatoes",
      "4 flatbreads, to serve",
      "Fresh coriander, to finish (optional)",
      "Salt and black pepper, to taste",
    ],
    steps: [
      "Heat the oil in a saucepan over medium heat. Add the onion and cook for 5–6 minutes until soft. Add the garlic and cook for 30 seconds.",
      "Stir in the curry paste and cook for 1 minute, adding a splash of water if it begins to stick.",
      "Add the chopped tomatoes and coconut milk. Stir, bring to a gentle simmer and cook for 5 minutes.",
      "Drain and rinse the chickpeas, then stir them into the sauce. Simmer gently for 15–20 minutes until thickened and the chickpeas are hot throughout.",
      "Taste and adjust the seasoning. Warm the flatbreads in a dry pan for 20–30 seconds per side. Finish with chopped coriander, if using, and serve.",
    ],
    tags: ['chickpeas', 'coconut', 'tomato', 'onion'],
  },
  {
    id: 'friedrice',
    name: 'Egg Fried Rice',
    region: 'China',
    time: 15,
    servings: 2,
    image: appImage('images/food/recipe-egg-fried-rice.jpg'),
    intro: 'A quick wok meal with chilled rice, egg and vegetables.',
    chefTip: "Cold, separated rice is the secret. Break up clumps before it hits the wok and cook in batches if your pan is small.",
    ingredients: [
      '400 g cooked chilled rice',
      '2 eggs',
      '100 g peas',
      '2 spring onions',
      '1 tbsp soy sauce',
      '1 tsp sesame oil',
      '2 tsp neutral oil',
    ],
    steps: [
      'Heat 1 tsp neutral oil in a wok over medium-high heat. Beat the eggs, pour them in and scramble until just set. Transfer to a plate.',
      'Add another teaspoon of oil if needed. Stir-fry the peas and sliced spring onions for 2–3 minutes.',
      'Add the cold, cooked rice and break up any clumps. Toss for 3–4 minutes until piping hot throughout.',
      'Add the soy sauce and 1 tsp sesame oil; toss to coat. Taste before adding any extra salt.',
      'Return the scrambled eggs and toss until everything is steaming hot. Serve immediately. Use rice that was cooled promptly and kept refrigerated; do not leave cooked rice at room temperature.'
    ],
    tags: ['rice', 'egg', 'peas', 'spring onion'],
  },
  {
    id: 'jollof',
    name: 'West African-Inspired Jollof Rice',
    region: 'West Africa',
    time: 45,
    servings: 4,
    image: appImage('images/food/recipe-jollof-rice.jpg'),
    intro: 'Rice cooked in a rich tomato and pepper base.',
    chefTip: "Let the tomato and pepper base reduce until concentrated before adding the rice. Once covered, keep the heat low and resist frequent stirring.",
    ingredients: [
      '300 g long-grain rice',
      '400 g tomatoes',
      '1 red pepper',
      '1 onion',
      '2 garlic cloves',
      '1 tsp dried thyme',
      '500 ml chicken or vegetable stock',
      '2 tbsp tomato purée',
      '1 tbsp cooking oil',
      'Salt and black pepper, to taste',
    ],
    steps: [
      'Blend the tomatoes and red pepper until smooth. Heat 1 tbsp oil in a wide, heavy-based pan and cook the chopped onion for 5 minutes. Add the garlic and cook for 30 seconds.',
      'Stir in 2 tbsp tomato purée and cook for 1 minute. Add the blended tomato and pepper mixture and simmer uncovered for 10–15 minutes, stirring, until reduced and rich.',
      'Stir in the thyme, rinsed rice and hot stock. Season lightly, remembering the stock may already contain salt.',
      'Cover tightly and cook over the lowest heat for 20–25 minutes, until the rice is tender. Check once or twice; if the pan is dry before the rice is cooked, add a small splash of hot water. Avoid stirring repeatedly.',
      'Turn off the heat and leave covered for 5–10 minutes. Fluff gently with a fork and serve.'
    ],
    tags: ['rice', 'tomato', 'pepper', 'onion'],
  },
  {
    id: 'ricepeas',
    name: 'Jamaican Coconut Rice and Peas',
    region: 'Jamaica',
    time: 35,
    servings: 4,
    image: appImage('images/food/recipe-rice-and-peas.jpg'),
    intro: 'Rice and kidney beans simmered with coconut and thyme.',
    chefTip: "Keep the Scotch bonnet whole and unpierced for gentle fragrance. Remove it before fluffing; breaking it can make the rice unexpectedly hot.",
    ingredients: [
      '300 g long-grain rice',
      '1 x 400 g tin kidney beans, drained and rinsed',
      '200 ml coconut milk',
      '250 ml water or unsalted stock',
      '2 spring onions, sliced',
      '2 garlic cloves, crushed',
      '1 tsp dried thyme',
      '½ tsp ground allspice',
      '1 whole Scotch bonnet pepper (optional; keep whole)',
      '1 tbsp neutral oil',
      'Salt and black pepper, to taste',
    ],
    steps: [
      'Rinse the rice under cold water until the water runs mostly clear, then drain well.',
      'Heat the oil in a heavy-based saucepan. Add the spring onions and garlic and cook for 1 minute without browning.',
      'Stir in the rice, kidney beans, thyme, allspice, coconut milk and water. Nestle in the whole Scotch bonnet, if using, without piercing it. Season lightly and bring just to a simmer.',
      'Cover tightly, reduce the heat to its lowest setting and cook for 15–18 minutes, until the rice is tender and the liquid has been absorbed. If the rice is still firm, add 2 tbsp hot water and cook for another 3–5 minutes.',
      'Turn off the heat and leave covered for 10 minutes. Remove and discard the Scotch bonnet if used, then fluff the rice gently with a fork and adjust the seasoning.',
    ],
    tags: ['rice', 'beans', 'coconut', 'garlic'],
  },
  {
    id: 'shakshuka',
    name: 'Shakshuka',
    region: 'North Africa',
    time: 25,
    servings: 2,
    image: appImage('images/food/recipe-shakshuka.jpg'),
    intro: 'Eggs gently cooked in spiced tomato and pepper sauce.',
    chefTip: "Reduce the tomato sauce until it can hold the eggs in place. That prevents the whites spreading thinly and overcooking before they set.",
    ingredients: [
      '4 eggs',
      '1 onion, finely sliced',
      '1 red pepper, diced',
      '400 g chopped tomatoes',
      '1 tsp ground cumin',
      '1 tsp paprika',
      '2 garlic cloves, finely chopped',
      '1 tbsp olive oil',
      'Salt and black pepper, to taste',
    ],
    steps: [
      'Heat the olive oil in a wide lidded frying pan over medium heat. Add the onion and pepper and cook for 6–8 minutes until softened.',
      'Add the garlic, cumin and paprika and stir for 30 seconds. Pour in the tomatoes, season and simmer uncovered for 8–10 minutes until thick enough to hold the eggs.',
      'Make four wells in the sauce and carefully crack an egg into each. Cover the pan and cook over low heat for 5–8 minutes, until the whites are set and the yolks are cooked to your liking.',
      'Serve straight from the pan.',
    ],
    tags: ['egg', 'tomato', 'pepper', 'onion'],
  },
  {
    id: 'shawarma',
    name: 'Chicken Shawarma-Style Wraps',
    region: 'Levant',
    time: 60,
    servings: 4,
    image: appImage('images/food/recipe-chicken-shawarma.jpg'),
    intro: 'Spiced yoghurt-marinated chicken in warm flatbreads.',
    chefTip: "Marinate in the refrigerator, not on the counter. After roasting, rest the chicken before slicing so the juices stay in the meat.",
    ingredients: [
      "500 g boneless, skinless chicken thighs",
      "150 g plain yoghurt",
      "1 tsp ground cumin",
      "1 tsp paprika",
      "½ tsp ground turmeric",
      "2 garlic cloves, crushed",
      "½ lemon, juiced",
      "1 tbsp olive oil",
      "4 flatbreads",
      "Salt and black pepper, to taste",
    ],
    steps: [
      'Mix the yoghurt, cumin, paprika, turmeric, garlic, lemon juice, olive oil and a generous pinch of salt and pepper. Coat the chicken, cover and marinate in the fridge for at least 20 minutes (up to 12 hours).',
      'Heat the oven to 220°C conventional / 200°C fan. Arrange the chicken in a single layer on a lined tray and roast for 20–25 minutes, turning once, until browned and the thickest piece reaches 75°C in the centre. Alternatively, grill until fully cooked.',
      'Rest the chicken for 5 minutes, then slice thinly. Warm the flatbreads and fill with the chicken. Add salad or pickles if you have them.',
    ],
    tags: ['chicken', 'yoghurt', 'garlic', 'lemon'],
  },
  {
    id: 'apple',
    name: 'Classic Apple Crumble',
    region: 'British',
    time: 50,
    servings: 6,
    image: appImage('images/food/recipe-apple-crumble.jpg'),
    intro: 'Tender cinnamon apples beneath a buttery golden crumble.',
    chefTip: "Use cold butter and rub it in lightly. Stop when you have coarse crumbs; compacting the topping makes it heavy instead of light and crumbly.",
    ingredients: [
      "5 medium cooking apples (about 750 g), peeled, cored and sliced",
      "2 tbsp caster sugar",
      "1 tsp ground cinnamon",
      "150 g plain flour",
      "100 g cold unsalted butter, cubed",
      "80 g demerara or caster sugar",
      "1 pinch fine salt",
    ],
    steps: [
      'Heat the oven to 190°C conventional / 170°C fan. Lightly butter a medium baking dish.',
      'Peel, core and slice the apples. Toss with 2 tbsp sugar and the cinnamon, then spread in the baking dish.',
      'Cut the cold butter into cubes. Rub it into the flour with your fingertips until the mixture resembles coarse breadcrumbs, then stir in the remaining 80 g sugar.',
      'Scatter the crumble evenly over the apples without pressing it down.',
      'Bake for 30–40 minutes until the topping is golden and the apples are bubbling at the edges. Rest for 10 minutes before serving.'
    ],
    tags: ['apple', 'flour', 'butter', 'sugar'],
  },
  {
    id: 'mac',
    name: 'Creamy Macaroni Cheese',
    region: 'United States',
    time: 30,
    servings: 4,
    image: appImage('images/food/recipe-macaroni-cheese.jpg'),
    intro: 'Cheddar sauce wrapped around tender macaroni.',
    chefTip: "Let the béchamel thicken before adding the cheese, then take it off the heat. Gentle melting helps keep the sauce smooth.",
    ingredients: [
      "300 g macaroni",
      "40 g butter",
      "40 g plain flour",
      "500 ml milk",
      "200 g mature cheddar, grated",
      "1 tsp English mustard",
      "Salt and black pepper, to taste",
    ],
    steps: [
      'Bring a large pan of salted water to the boil. Cook the macaroni until just tender according to the packet instructions. Drain, reserving a small mug of pasta water.',
      'While the pasta cooks, melt the butter in a saucepan over medium-low heat. Stir in the flour and cook for 1 minute, stirring constantly.',
      'Gradually whisk in the milk until smooth. Bring to a gentle simmer, whisking, and cook for 3–5 minutes until the sauce coats the back of a spoon.',
      'Remove from the heat. Stir in the mustard and most of the grated cheddar until melted. Season with black pepper and taste before adding salt.',
      'Fold the macaroni through the cheese sauce, loosening with a splash of pasta water if needed. Serve immediately, or transfer to an ovenproof dish, scatter over the remaining cheese and grill for 3–5 minutes until bubbling and golden.',
    ],
    tags: ['pasta', 'cheese', 'milk', 'butter'],
  },
  {
    id: 'falafel',
    name: 'Chickpea Falafel',
    region: 'Middle East',
    time: 55,
    servings: 4,
    image: appImage('images/food/recipe-falafel.jpg'),
    intro: 'Herby chickpea patties for wraps and salads.',
    chefTip: "Dry the chickpeas exceptionally well and keep some texture when pulsing. Fry one test patty first; add a little flour if it breaks apart.",
    ingredients: [
      "2 x 400 g tins chickpeas, drained and patted very dry",
      "1 small onion, roughly chopped",
      "2 garlic cloves",
      "1 tsp ground cumin",
      "20 g fresh parsley leaves",
      "3 tbsp plain flour, plus extra if needed",
      "½ tsp fine salt and black pepper, to taste",
      "4 tbsp neutral oil for shallow-frying",
    ],
    steps: [
      'Pulse the very dry chickpeas, onion, garlic, cumin, parsley, salt and pepper until the mixture is finely chopped but still has texture. Do not blend it into a smooth purée.',
      'Stir in 3 tbsp flour. If the mixture feels too wet to shape, add another tablespoon. Cover and chill for 30 minutes so it firms up.',
      'With damp hands, shape into 16 small balls or patties and place on a tray.',
      'Heat the oil in a wide frying pan over medium heat. Fry the falafel in batches for 3–4 minutes per side until deeply golden and hot in the centre. Drain on kitchen paper and serve.',
    ],
    tags: ['chickpeas', 'onion', 'garlic', 'parsley'],
  },
  {
    id: 'ratatouille',
    name: 'French Ratatouille',
    region: 'France',
    time: 50,
    servings: 4,
    image: appImage('images/food/recipe-ratatouille.jpg'),
    intro: 'Rustic vegetable stew with tomato, aubergine and courgette.',
    chefTip: "Brown the aubergine and courgette in batches. Crowding the pan makes them steam, and the finished dish loses its depth of flavour.",
    ingredients: [
      "1 aubergine, cut into 2 cm chunks",
      "2 courgettes, cut into chunks",
      "1 red pepper, diced",
      "1 onion, diced",
      "400 g chopped tomatoes",
      "2 garlic cloves, finely chopped",
      "1 tsp dried thyme",
      "3 tbsp olive oil",
      "Salt and black pepper, to taste",
    ],
    steps: [
      'Heat 1 tbsp olive oil in a large heavy-based pan. Brown the aubergine in batches for 4–5 minutes, adding a little more oil if needed. Lift out and set aside.',
      'Add another tablespoon of oil and brown the courgettes for 3–4 minutes. Set aside with the aubergine.',
      'Add the remaining oil, onion and pepper. Cook over medium heat for 6–8 minutes until softened. Stir in the garlic and thyme for 30 seconds.',
      'Add the chopped tomatoes and return the aubergine and courgettes to the pan. Season with salt and black pepper.',
      'Simmer uncovered over low heat for 20–25 minutes, stirring gently now and then, until the vegetables are tender but still hold their shape. Taste and adjust seasoning before serving.',
    ],
    tags: ['aubergine', 'courgette', 'pepper', 'tomato'],
  },
  {
    id: 'pancakes',
    name: 'Fluffy American Pancakes',
    region: 'United States',
    time: 20,
    servings: 4,
    image: appImage('images/food/recipe-pancakes.jpg'),
    intro: 'Soft pancakes for fruit, syrup or savoury toppings.',
    chefTip: "A few small lumps are better than an overmixed batter. Turn the pancakes when bubbles appear and the edges begin to look set.",
    ingredients: [
      "200 g plain flour",
      "2 tsp baking powder",
      "1 egg",
      "250 ml milk",
      "2 tbsp caster sugar",
      "30 g butter, melted and cooled",
      "1 pinch fine salt",
      "A little neutral oil or butter for the pan",
    ],
    steps: [
      'Whisk the flour, baking powder, sugar and salt together in a large bowl.',
      'In a jug, whisk the egg, milk and cooled melted butter until combined.',
      'Pour the wet ingredients into the dry ingredients and fold gently until just combined. A few small lumps are fine; do not overmix. Rest for 5 minutes.',
      'Heat a lightly greased non-stick frying pan over medium-low heat. Add small ladlefuls of batter. Cook for about 2 minutes until bubbles appear and the edges begin to look set, then flip and cook for 1–2 minutes until golden and cooked through. Adjust the heat if they brown too quickly.',
    ],
    tags: ['flour', 'egg', 'milk', 'butter'],
  },
  {
    id: 'greekpotatoes',
    name: 'Greek Lemon Potatoes',
    region: 'Greece',
    time: 60,
    servings: 4,
    image: appImage('images/food/recipe-greek-lemon-potatoes.jpg'),
    intro: 'Golden wedges roasted with lemon, garlic and oregano.',
    chefTip: "Cut the wedges evenly and turn them as they roast. They should be tender inside, with sticky lemony edges and golden corners.",
    ingredients: [
      '1 kg floury potatoes, peeled and cut into wedges',
      '150 ml chicken or vegetable stock',
      '1 lemon, juiced',
      '3 tbsp olive oil',
      '2 garlic cloves, crushed',
      '1 tsp dried oregano',
      'Salt and black pepper, to taste',
    ],
    steps: [
      'Heat the oven to 200°C conventional / 180°C fan. Place a large roasting tin in the oven to heat.',
      'Peel the potatoes and cut into even wedges. Rinse briefly and pat dry.',
      'Carefully add the potatoes to the hot tin with the stock, lemon juice, olive oil, garlic and oregano. Season with salt and pepper and turn to coat.',
      'Roast for 45–60 minutes, turning every 15–20 minutes, until the potatoes are tender inside and deeply golden at the edges. Add a splash of hot water if the tin dries before the potatoes are tender.',
    ],
    tags: ['potato', 'lemon', 'garlic'],
  },
  {
    id: 'tagine',
    name: 'Moroccan Chickpea Tagine',
    region: 'Morocco',
    time: 40,
    servings: 4,
    image: appImage('images/food/recipe-chickpea-tagine.jpg'),
    intro: 'A gently spiced chickpea and vegetable stew with apricots.',
    chefTip: "Cut the carrots evenly so they soften together. Taste at the end: the apricots bring sweetness, so season carefully to keep the stew balanced.",
    ingredients: [
      "2 x 400 g tins chickpeas, drained and rinsed",
      "1 onion, diced",
      "2 carrots, sliced",
      "1 courgette, diced",
      "400 g chopped tomatoes",
      "300 ml vegetable stock",
      "1 tsp ground cumin",
      "½ tsp ground cinnamon",
      "80 g dried apricots, chopped",
      "1 tbsp olive oil",
      "200 g couscous, to serve (optional)",
      "Salt and black pepper, to taste",
    ],
    steps: [
      "Heat the olive oil in a heavy-based casserole over medium heat. Add the onion and cook for 5–6 minutes until softened. Stir in the cumin and cinnamon for 30 seconds.",
      "Add the sliced carrots and diced courgette. Cook for 4 minutes, stirring to coat in the spices.",
      "Add the tomatoes, stock and drained, rinsed chickpeas. Stir well and bring to a gentle simmer.",
      "Stir in the chopped dried apricots. Cover partially and simmer gently for 20–25 minutes, stirring occasionally, until the carrots are tender and the sauce has thickened. Taste and adjust the seasoning.",
      "If serving couscous, prepare 200 g according to the packet instructions and fluff with a fork. Serve alongside the tagine.",
    ],
    tags: ['chickpeas', 'carrot', 'courgette', 'tomato'],
  },

  {
    id: 'roast-chicken',
    name: 'Sunday Roast Chicken',
    region: 'British',
    time: 110,
    servings: 4,
    image: appImage('images/food/recipe-roast-chicken.jpg'),
    intro: 'Golden roast chicken with golden-edged seasonal vegetables.',
    chefTip: "Dry the skin thoroughly before roasting and use a thermometer at the thickest part of the thigh. Resting is essential before carving.",
    ingredients: [
      "1 whole chicken (about 1.5 kg)",
      "700 g floury potatoes, cut into even chunks",
      "3 carrots, cut into large pieces",
      "2 onions, quartered",
      "3 tbsp olive oil",
      "1 lemon, halved",
      "4 sprigs fresh rosemary or thyme",
      "1 tsp fine salt",
      "½ tsp black pepper",
    ],
    steps: [
      "Heat the oven to 200°C conventional / 180°C fan. Pat the chicken thoroughly dry. Season inside and out with the salt and pepper.",
      "Rub the chicken with 2 tbsp olive oil. Put one onion quarter, half the lemon and two herb sprigs into the cavity; arrange the remaining onion, lemon and herbs in the roasting tin and sit the chicken on top.",
      "Roast for about 80 minutes (allow roughly 20 minutes per 500 g plus 20 minutes), checking that the thickest part of the thigh reaches 75°C and the juices run clear. If the skin browns too quickly, loosely cover the breast with foil.",
      "Meanwhile, boil the potato chunks in salted water for 8 minutes. Drain, leave to steam-dry for 5 minutes, then shake gently to roughen the edges. Toss with the remaining 1 tbsp oil and arrange in a separate roasting tin with the carrots.",
      "After the chicken has roasted for about 25–30 minutes, put the vegetables in the oven and roast for 45–50 minutes, turning once, until golden and tender. Rest the chicken for 15 minutes before carving; check it has reached the safe temperature before serving.",
    ],
    tags: ['chicken', 'potato', 'carrot', 'onion']
  },
  {
    id: 'tomato-soup',
    name: 'Tomato Soup and Grilled Cheese',
    region: 'Comfort Food',
    time: 35,
    servings: 4,
    image: appImage('images/food/recipe-tomato-soup.jpg'),
    intro: 'A velvety tomato soup with a golden, cheesy toasted sandwich.',
    chefTip: "Cook the onion gently without browning it. For the smoothest soup, blend carefully in batches and keep the lid vented for hot steam.",
    ingredients: [
      "1 onion, finely chopped",
      "2 garlic cloves, finely chopped",
      "2 tbsp olive oil",
      "2 x 400 g tins chopped tomatoes",
      "500 ml vegetable stock",
      "1 tsp sugar (optional)",
      "4 slices sturdy bread",
      "100 g mature cheddar, grated",
      "25 g butter, softened",
      "Salt and black pepper, to taste",
    ],
    steps: [
      "Soften the finely chopped onion in the olive oil over medium-low heat for 6–8 minutes. Add the garlic and cook for 30 seconds without browning.",
      "Add the chopped tomatoes and vegetable stock. Bring to a simmer and cook uncovered for 15–20 minutes.",
      "Blend until smooth, taking care with the hot liquid. Taste, season with salt and black pepper, and add the optional sugar only if the tomatoes taste sharp.",
      "Butter the bread on the outsides and divide the grated cheddar between the slices. Cook in a frying pan over medium-low heat for 3–4 minutes per side, pressing lightly, until the bread is golden and toasted and the cheese has melted.",
      "Ladle the soup into warm bowls and serve with the grilled cheese.",
    ],
    tags: ['tomato', 'onion', 'garlic', 'cheese', 'bread']
  },
  {
    id: 'lasagne',
    name: 'Homestyle Beef Lasagne',
    region: 'Italy',
    time: 95,
    servings: 6,
    image: appImage('images/food/recipe-lasagne.jpg'),
    intro: 'Layers of slow-simmered beef ragù, creamy white sauce and pasta.',
    chefTip: "The ragù should be thick, not watery. Rest the baked lasagne for 10–15 minutes so the layers settle and each slice holds its shape.",
    ingredients: [
      "500 g beef mince",
      "1 onion, finely diced",
      "1 carrot, finely diced",
      "2 garlic cloves, crushed",
      "700 g passata",
      "2 tbsp tomato purée",
      "9–12 dried lasagne sheets",
      "50 g butter",
      "50 g plain flour",
      "600 ml milk",
      "100 g mature cheddar or Parmesan, grated",
      "1 tbsp olive oil",
      "Salt and black pepper, to taste",
    ],
    steps: [
      "Heat the olive oil in a large pan over medium heat. Add the onion and carrot and cook for 6–8 minutes until softened. Add the beef and brown thoroughly, breaking up any large pieces.",
      "Stir in the garlic and tomato purée and cook for 1 minute. Add the passata, season with salt and pepper and simmer gently for 25–30 minutes until thick and rich.",
      "For the white sauce, melt the butter in a saucepan. Stir in the flour and cook for 1 minute. Gradually whisk in the milk until smooth, then simmer gently for 3–5 minutes until the sauce coats the back of a spoon.",
      "Heat the oven to 190°C conventional / 170°C fan. In an ovenproof dish, layer ragù, lasagne sheets and white sauce, finishing with a generous layer of white sauce. Scatter over the grated cheese.",
      "Bake for 35–40 minutes until bubbling and golden, then rest for 10–15 minutes before slicing so the layers hold.",
    ],
    tags: ['beef', 'pasta', 'tomato', 'cheese', 'milk']
  },
  {
    id: 'prawn-pasta',
    name: 'Garlic Prawn Pasta',
    region: 'Italy',
    time: 25,
    servings: 4,
    image: appImage('images/food/recipe-garlic-prawn-pasta.jpg'),
    intro: 'Juicy prawns tossed with spaghetti, garlic, lemon and parsley.',
    chefTip: "Prawns cook quickly and turn rubbery if left too long. Have the pasta ready and finish everything together with lemon and pasta water.",
    ingredients: [
      "400 g spaghetti",
      "400 g raw peeled prawns, thawed if frozen and patted dry",
      "3 garlic cloves, thinly sliced",
      "2 tbsp olive oil",
      "1 lemon, zest and juice",
      "½ tsp chilli flakes (optional)",
      "15 g fresh parsley, finely chopped",
      "Salt and black pepper, to taste",
    ],
    steps: ['Cook spaghetti in salted boiling water until al dente. Reserve a mug of pasta water.', 'Warm oil in a large pan. Add sliced garlic and optional chilli; cook gently for 30 seconds without browning.', 'Add prawns and cook until pink, opaque and piping hot throughout.', 'Add lemon zest and juice, parsley and the drained pasta. Toss with a splash of pasta water until glossy.', 'Season and serve immediately.'],
    tags: ['prawns', 'pasta', 'garlic', 'lemon', 'parsley']
  },
  {
    id: 'beef-stew',
    name: 'Slow-Simmered Beef and Vegetable Stew',
    region: 'British',
    time: 150,
    servings: 6,
    image: appImage('images/food/recipe-beef-vegetable-stew.jpg'),
    intro: 'Tender beef, carrots and potatoes in a rich, savoury gravy.',
    chefTip: "A gentle simmer is the secret. Keep the bubbles lazy, not fierce, and give the stew time for the beef to become properly tender.",
    ingredients: [
      '800 g stewing beef, cut into 3 cm pieces',
      '2 tbsp plain flour, seasoned',
      '1 tbsp vegetable oil',
      '1 onion, diced',
      '3 carrots, cut into chunks',
      '500 g potatoes, cut into chunks',
      '2 tbsp tomato purée',
      '700 ml beef stock',
      '2 sprigs fresh thyme or ½ tsp dried thyme',
      '1 bay leaf',
      'Salt and black pepper, to taste'
    ],
    steps: [
      'Pat the beef dry and toss with the seasoned flour. Heat the oil in a heavy casserole and brown the beef in batches; do not crowd the pan. Set aside.',
      'Add the onion and carrots to the pan and cook for 5 minutes, scraping up the browned bits. Stir in the tomato purée for 1 minute.',
      'Return the beef and its juices to the pan. Add the stock, thyme and bay leaf. Bring just to a simmer, cover and cook very gently on the hob for about 1½ hours, or in an oven at 160°C conventional / 140°C fan.',
      'Add the potatoes and continue cooking for 30–40 minutes until the beef is tender and the potatoes are cooked. If the gravy is thin, simmer uncovered briefly; if too thick, add a little hot water or stock.',
      'Remove the bay leaf, taste and adjust the seasoning. Serve hot.'
    ],
    tags: ['beef', 'carrot', 'potato', 'onion', 'stew']
  },
  {
    id: 'chicken-soup',
    name: 'Homemade Chicken and Vegetable Soup',
    region: 'Comfort Food',
    time: 45,
    servings: 4,
    image: appImage('images/food/recipe-chicken-soup.jpg'),
    intro: 'A comforting bowl of chicken, vegetables and fragrant broth.',
    chefTip: "Cut the vegetables to a similar size so they cook evenly. Keep the broth at a gentle simmer to leave the chicken tender.",
    ingredients: [
      '300 g boneless chicken breast or thigh',
      '1 tbsp olive oil',
      '1 onion, finely diced',
      '2 carrots, diced',
      '2 celery sticks, diced',
      '2 garlic cloves, finely chopped',
      '1.2 litres chicken stock',
      '1 bay leaf',
      '75 g small pasta or rice (optional)',
      '2 tbsp chopped parsley',
      'Salt and black pepper, to taste'
    ],
    steps: [
      'Heat the oil in a large saucepan. Add the onion, carrots and celery and cook gently for 6–8 minutes until beginning to soften. Stir in the garlic for 30 seconds.',
      'Add the chicken, stock and bay leaf. Bring to a gentle simmer, cover partly and cook for 15–20 minutes, until the chicken reaches 75°C in the centre.',
      'Lift out the chicken and shred it with two forks. If using pasta or rice, add it to the simmering broth and cook according to its packet instructions until tender.',
      'Return the shredded chicken to the pan and simmer for 2 minutes until piping hot. Stir in the parsley, remove the bay leaf and season to taste.',
      'Serve straight away. Cool leftovers promptly and refrigerate within 2 hours.'
    ],
    tags: ['chicken', 'carrot', 'celery', 'onion', 'garlic', 'stock']
  },
  {
    id: 'banana-bread',
    name: 'Golden Homemade Banana Bread',
    region: 'Baking',
    time: 65,
    servings: 10,
    image: appImage('images/food/recipe-banana-bread.jpg'),
    intro: 'A soft, fragrant loaf that makes good use of ripe bananas.',
    chefTip: "Use very ripe, spotty bananas and stop mixing as soon as the flour disappears. Overmixing makes the loaf tough.",
    ingredients: [
      '3 very ripe medium bananas, mashed (about 300 g peeled)',
      '100 g unsalted butter, melted and cooled',
      '120 g soft brown sugar',
      '2 eggs',
      '200 g plain flour',
      '1 tsp baking powder',
      '½ tsp bicarbonate of soda',
      '1 tsp ground cinnamon (optional)',
      '1 pinch fine salt'
    ],
    steps: [
      'Heat the oven to 180°C conventional / 160°C fan. Grease and line a 900 g loaf tin with baking paper.',
      'Mash the bananas in a large bowl. Whisk in the melted, cooled butter, sugar and eggs until combined.',
      'In a separate bowl, mix the flour, baking powder, bicarbonate of soda, cinnamon and salt.',
      'Fold the dry ingredients into the banana mixture just until no dry flour remains. Do not beat the batter. Spoon into the prepared tin and level the top.',
      'Bake for 50–60 minutes until deeply golden and a skewer inserted into the centre comes out clean or with a few moist crumbs. If the top browns too quickly, loosely cover with foil.',
      'Leave in the tin for 10 minutes, then turn out onto a rack and cool before slicing.'
    ],
    tags: ['banana', 'flour', 'butter', 'egg', 'sugar']
  },
  {
    id: 'roast-vegetables',
    name: 'Caramelised Garlic and Herb Roast Vegetables',
    region: 'Everyday Cooking',
    time: 50,
    servings: 4,
    image: appImage('images/food/recipe-roasted-vegetables.jpg'),
    intro: 'Colourful seasonal vegetables with golden edges and fragrant herbs.',
    chefTip: "Give the vegetables room on the tray. If they are crowded they steam instead of roasting and caramelising.",
    ingredients: [
      '500 g potatoes, cut into bite-sized chunks',
      '2 carrots, cut into batons',
      '1 red onion, cut into wedges',
      '1 red pepper, cut into chunks',
      '1 courgette, cut into thick half-moons',
      '3 tbsp olive oil',
      '3 garlic cloves, lightly crushed',
      '1 tsp dried rosemary or thyme',
      'Salt and black pepper, to taste'
    ],
    steps: [
      'Heat the oven to 220°C conventional / 200°C fan. Put a large roasting tray in the oven to heat.',
      'Cut the vegetables into similar-sized pieces. Pat them dry, then toss with the olive oil, garlic, herbs, salt and pepper.',
      'Carefully spread the vegetables over the hot tray in one layer, leaving space between pieces. Use two trays if necessary.',
      'Roast for 35–45 minutes, turning once halfway through, until the potatoes are tender and the edges are deeply golden.',
      'Taste, adjust the seasoning and serve as a side dish or with beans, eggs or leftover meat.'
    ],
    tags: ['potato', 'carrot', 'onion', 'pepper', 'courgette', 'garlic']
  },
];

const kitchenLaughs = {
  jokes: [
    {title:"THE FIVE-MINUTE RECIPE",text:"The recipe says five minutes. Five minutes doing what, exactly? Reading the ingredients, washing everything, chopping half the garden and finding the one thing it forgot to mention? Mate, five minutes is barely enough time to get organised. Call it what it is and let the cook live."},
    {title:"THE SHOPPING LIST HAS ONE JOB",text:"There I am, list in hand, fully focused. I come home with everything except the thing I actually went out for. The list has not moved. I have not lost it. It has been right there the whole time, quietly watching me make a complete show of myself."},
    {title:"A LITTLE BIT OF THIS",text:"A recipe says add a little seasoning. Lovely. How little? A sprinkle? A pinch? A mysterious amount known only to the person who wrote the recipe? I am not asking for a government investigation. Just give me a rough idea so dinner doesn't turn into a guessing game."},
    {title:"THE PRICE OF A TINY THING",text:"You go shopping for one ordinary ingredient and suddenly you're questioning the entire economy. How has that little packet become a luxury purchase? I only wanted to make dinner, not take out a second mortgage on a jar of something."},
    {title:"THE ONION KNOWS WHAT IT DID",text:"Chopping an onion is a whole situation. Eyes watering, trying to carry on as if nothing is happening, blinking like you've just received some devastating news. And the onion? Sat there in pieces, absolutely unbothered. The cheek of it."},
    {title:"THE LEFTOVER MYSTERY",text:"There's a container in the fridge and nobody can remember what went into it. No date, no label, no witness. Everyone looks at it, then looks away. It has become a long-running mystery series and nobody wants to be the one who discovers the ending."},
    {title:"WHAT'S FOR DINNER THEN?",text:"You ask what everyone fancies. They say anything. You suggest something. Suddenly they have a list of objections longer than the menu at a restaurant. Right. Lovely. I'll just ask the ingredients what they'd like to do with their evening."},
    {title:"THE RECIPE THAT LEFT OUT A STEP",text:"Everything is going beautifully until the instructions casually announce, 'Add the prepared mixture.' Prepared when? By whom? In which chapter? I have the ingredients, the enthusiasm and absolutely no idea what prepared mixture I’m supposed to use. A tiny bit of detail would have been appreciated."},
    {title:"JUST ONE LITTLE TASTE",text:"You taste the sauce to check it. Then again to make sure. Then once more because something has changed and you need to investigate. By the time dinner is ready, you've practically had a starter standing up. Quality control, mate. Very demanding work."},
    {title:"THE PORTION-SIZE QUESTION",text:"A recipe says it serves four. Four people with what sort of appetite? Four people who have just eaten? Four people who are being very polite? I like a proper plate of food. If the portions are tiny, just say so and let me adjust the numbers."},
    {title:"THE KITCHEN TIMER DRAMA",text:"You set a timer, hear it go off, and somehow convince yourself you can finish one more thing first. Then you remember the timer was not a decorative suggestion. Right, move it. Dinner is calling and it has lost patience."},
    {title:"THE LAST SPOONFUL",text:"There's one spoonful left. Not enough for another serving, too much to ignore. Everyone suddenly becomes very interested in the ceiling. Just divide it up and carry on. Nobody needs to negotiate an international treaty over the last bit of dinner."},
    {title:"THE DISH THAT LOOKED DIFFERENT IN MY HEAD",text:"In my imagination, the plate was a masterpiece. In reality, it looks like the ingredients had a disagreement on the way out of the pan. But it smells good, it tastes good and nobody is paying admission. That's a win. Eat up."}
  ],
  roasts: [
    {title:"THE 'ANYTHING IS FINE' SPECIALIST",text:"You said anything was fine, then rejected every suggestion with the confidence of a restaurant critic. I respect having preferences, but perhaps mention them before the cook has mentally prepared three different dinners. Help me help you, lovely."},
    {title:"THE RECIPE REINVENTOR",text:"You changed the quantities, swapped half the ingredients and ignored the cooking time. Now you're staring at the result like it has personally betrayed you. It followed the instructions you gave it. Well, most of them. Best not blame the poor ingredients."},
    {title:"THE EMPTY-PACKET PHILOSOPHER",text:"You put the empty packet back where the full one used to be. A bold move. The next person reaches for it and discovers an important life lesson about expectations. Please just say the packet is empty. Everyone can move on."},
    {title:"THE 'I'LL DO IT IN A MINUTE' CHAMPION",text:"That little job has been waiting so long it could apply for residency. Every time you walk past, you say you'll do it in a minute. At this point the minute has become a mythical creature. Go on. Get it done and reclaim your peace."},
    {title:"THE MEASUREMENT MAVERICK",text:"The recipe says teaspoon. You decided a tablespoon had more personality. That's not a small adjustment; that's a hostile takeover of the seasoning. Confidence is good, mate. Accuracy has its moments too."}
  ],
  sketches: [
    {title:"THE DINNER COMMITTEE",cast:"THE COOK · THE INDECISIVE ONE · THE ONION",lines:[["THE COOK","Right, what shall I make for dinner?"],["THE INDECISIVE ONE","Anything. I'm easy."],["THE COOK","Pasta?"],["THE INDECISIVE ONE","Not pasta."],["THE COOK","Rice?"],["THE INDECISIVE ONE","Had that recently."],["THE COOK","Something with potatoes?"],["THE INDECISIVE ONE","Maybe. What sort?"],["THE ONION","I would like to remind everyone that I have been ready for twenty minutes."],["THE COOK","Thank you. At least somebody came prepared."],["THE INDECISIVE ONE","So what's for dinner?"],["THE COOK","A lovely plate of whatever you decide to make yourself."]]},
    {title:"THE RECIPE TRANSLATOR",cast:"THE COOK · THE RECIPE · COMMON SENSE",lines:[["THE COOK","It says add a splash of water."],["THE RECIPE","Correct."],["THE COOK","How much is a splash?"],["THE RECIPE","A splash."],["COMMON SENSE","That is not a measurement."],["THE RECIPE","I like to keep things mysterious."],["THE COOK","It also says cook until done."],["COMMON SENSE","And there it is. The author has left the building."],["THE COOK","Could I have a temperature and a time?"],["THE RECIPE","Where's the fun in that?"],["THE COOK","In getting dinner right first time, actually."]]},
    {title:"THE GROUP CHAT AT DINNER TIME",cast:"THE COOK · THE HUNGRY ONE · THE PHONE",lines:[["THE COOK","Food will be ready shortly."],["THE HUNGRY ONE","How shortly?"],["THE COOK","When it's ready."],["THE HUNGRY ONE","Can you give me a time?"],["THE PHONE","You've sent seven messages asking the same question."],["THE HUNGRY ONE","I'm just checking."],["THE COOK","I'm cooking, not running a live broadcast."],["THE PHONE","Would you like me to set a reminder to stop asking?"],["THE HUNGRY ONE","No."],["THE COOK","Good. Dinner is nearly ready."]]}
  ],
  monologues: [
    {title:"I WENT OUT FOR ONE THING",text:`There was a plan. A simple plan. One thing to pick up, then home. No drama, no wandering about, no getting distracted. In and out. Easy.

Then I spotted something useful. Then something else caught my eye. Then I remembered an ingredient I'd been meaning to get. Before long, the original mission had disappeared under a pile of perfectly reasonable little decisions.

I got home, unpacked everything and discovered the one thing I actually needed was still sitting on the list. Of course it was. The list had done its job. I was the weak link.

Still, there are ingredients to work with and a dinner to make. I’ll call it a creative shopping trip and try again next time. The list is coming with me, and next time I’ll pay closer attention.`},
    {title:"THE GREAT DINNER DEBATE",text:`There's a particular moment when you open the cupboard, look at what's there and expect the ingredients to put their hands up and volunteer a plan.

A bit of this, a little of that, something that needs using and one item that has been waiting patiently for its big moment. You don't need a complicated production. You need a good idea and a bit of imagination.

Then somebody appears and asks what you're making. You haven't decided yet. You're still in the planning department. The kitchen is open, the meeting is in progress and the committee has not reached a decision.

Give it a minute. A few simple ingredients can become a proper meal when you put them together with a bit of thought. And if anyone asks again before you've finished deciding, they can join the committee and bring a useful suggestion.`},
    {title:"A LITTLE PERSPECTIVE, PLEASE",text:`Some days everything seems to take twice as long as it should. You set out to do one thing and five other things turn up demanding attention. The smallest inconvenience suddenly wants to be the headline act.

And sometimes you just have to stop for a second, have a little laugh at the whole performance and remind yourself that not every moment needs a dramatic soundtrack. Some things need sorting. Some things can wait. Some things are genuinely funny once you've stopped being annoyed about them.

So take a breath, have a look at what's actually in front of you and do the next sensible thing. No grand speech required. No perfect performance. Just one thing at a time, and a little room for a smile along the way.`}
  ]
};
const ideaCollections = [
{title:'50+ Meals & Savoury Dishes',intro:'Everyday budget-friendly ideas, from quick lunches to filling family dinners.',items:[
'Vegetable fried rice','Egg fried rice','Tomato and lentil soup','Carrot and coriander soup','Potato and leek soup','Lentil dhal with rice','Chickpea and spinach curry','Potato and pea curry','Bean chilli','Vegetable fajitas','Cheese and bean quesadillas','Homemade pizza','Flatbread pizzas','Vegetable pasta bake','Macaroni cheese','Tomato and basil pasta','Garlic mushroom pasta','Tuna pasta bake','Creamy vegetable pasta','Baked potatoes with beans','Loaded jacket potatoes','Cottage pie','Shepherd’s pie','Vegetable shepherd’s pie','Sausage and mash','Toad in the hole','Chicken traybake','Lemon garlic chicken','Chicken and vegetable stir-fry','Sweet and sour vegetables','Egg fried noodles','Peanut noodles','Homemade fishcakes','Tuna patties','Vegetable fritters','Cheese and potato omelette','Spanish tortilla','Shakshuka','Bean and vegetable stew','Minestrone soup','Pea and mint soup','Homemade burgers','Lentil burgers','Falafel wraps','Greek-style chickpea bowls','Mexican rice bowls','Stuffed peppers','Roasted vegetable couscous','Savoury pancakes','Cheese scones with soup','Homemade coleslaw and wraps','Simple vegetable biryani','Mild coconut vegetable curry','Baked barbecue chicken','Pasta primavera','One-pot tomato rice','Golden roast potatoes']
},
{title:'50+ Baking & Sweets Ideas',intro:'Affordable oven bakes, griddle treats, biscuits and celebration favourites.',items:[
'Banana bread','Apple crumble','Rhubarb crumble','Bread and butter pudding','Rice pudding','Jam sponge pudding','Sticky toffee pudding','Chocolate self-saucing pudding','Lemon drizzle cake','Victoria sponge','Chocolate traybake','Vanilla cupcakes','Fairy cakes','Carrot cake','Apple cake','Yoghurt cake','Orange drizzle cake','Cinnamon rolls','Chelsea buns','Hot cross buns','Soda bread','Irish potato farls','Homemade flatbreads','Focaccia','No-knead bread','Cheese scones','Fruit scones','Welsh cakes','Scottish shortbread','Oat biscuits','Flapjacks','Jam tarts','Treacle tart','Bakewell tart','Apple pie','Cherry pie','Custard tart','Portuguese-style custard tarts','Mini fruit galettes','Pancakes','American-style pancakes','Crêpes','Dutch baby pancake','Churros','Doughnuts','Baked doughnuts','Coconut macaroons','Chocolate brownies','Blondies','Rocky road','Peanut butter cookies','Chocolate chip cookies','Ginger biscuits','Anzac biscuits','Muffins','Blueberry muffins','Cornbread','Savoury cheese muffins','Spinach and feta pie','Vegetable pasties','Cheese and onion pasties','Homemade sausage rolls','Mini quiches','Baked samosas','Pita bread','Garlic naan','Pretzels','Baked potato wedges','Granola bars','Oat and raisin cookies','Pineapple upside-down cake']
},
{title:'20+ Chilled, Creamy & Frozen Treats',intro:'Not everything delicious needs an oven. Ask Your AI Helper for a version that fits your ingredients and budget.',items:[
'Vanilla ice cream','No-churn condensed-milk ice cream','Banana nice cream','Strawberry frozen yoghurt','Mango frozen yoghurt','Chocolate frozen yoghurt bark','Berry yoghurt parfait','Honey and fruit yoghurt pots','Overnight oats','Chia pudding','Chocolate chia pudding','Vanilla rice pudding','Creamy baked custard','Stovetop egg custard','Crème caramel','Panna cotta','Chocolate mousse','Lemon mousse','Fruit fool','Eton mess','Banoffee dessert cups','Trifle','Jelly and custard','Lemon posset','Chocolate pots de crème','Semolina pudding','Tapioca pudding','Coconut milk pudding','Homemade fruit sorbet','Frozen fruit pops','Peanut butter yoghurt dip','Apple and cinnamon yoghurt bowls']
},
{title:'55+ No-Bake Dishes, Cheesecakes & Treats',intro:'No oven needed. A mix of savoury plates, fridge desserts, cheesecakes, fudge, bars and quick treats. Some recipes need chilling or a little hob time; each can be made with simple equipment.',items:[
'Classic no-bake vanilla cheesecake','Lemon no-bake cheesecake','Strawberry no-bake cheesecake','Chocolate no-bake cheesecake','Biscoff-style biscuit cheesecake','White chocolate and raspberry cheesecake','Mini cheesecake pots','No-bake lime cheesecake','No-bake blueberry cheesecake','No-bake banoffee cheesecake',
'Chocolate fudge','Three-ingredient condensed-milk fudge','Peanut butter fudge','Vanilla fudge','Chocolate and walnut fudge','No-bake marshmallow chocolate squares','White chocolate rocky road','Chocolate fridge cake','Chocolate biscuit cake','Millionaire-style fridge bars',
'No-bake oat bars','Peanut butter oat bites','Coconut energy balls','Date and cocoa energy bites','Cereal treats','Chocolate cornflake cakes','Chocolate cereal treats','Coconut ice','Chocolate truffles','No-bake cocoa tahini bites','Homemade chocolate bark','Yoghurt and berry bark','No-bake lemon bars','Jammy coconut fridge squares','Peanut butter chocolate squares',
'Apple and cinnamon overnight oats','Bircher-style muesli','Yoghurt and fruit parfaits','Chia pudding pots','No-cook strawberry fool','Eton mess cups','Banoffee pudding cups','Orange and vanilla posset','Chocolate mousse pots','No-bake tiramisu-style cups','Icebox cake','No-bake strawberry icebox cake','Fruit and custard dessert cups','Fresh fruit salad','Watermelon and mint salad',
'Greek-style chopped salad','Tomato, cucumber and feta salad','Classic coleslaw','Creamy pasta salad (using cooked, cooled pasta)','Three-bean salad','Chickpea and cucumber salad','Hummus and vegetable snack plates','Tuna and sweetcorn jacket-potato filling','Coronation chickpea sandwiches','Cream cheese and cucumber sandwiches','Avocado and tomato wraps','No-cook mezze platter','No-bake peanut butter cheesecake bites','Chocolate-dipped frozen banana coins', 'Fresh cucumber and yoghurt raita'
]},
{title:'100+ International Meals From Around The World',intro:'A growing collection of dishes and flavours from kitchens across the world. Tap any idea to Ask Your AI Helper for a complete recipe.',items:["Japanese Katsu Curry","Japanese Okonomiyaki","Japanese Onigiri Rice Balls","Japanese Vegetable Sushi Rolls","Korean Bibimbap","Korean Japchae Glass Noodles","Korean Kimchi Fried Rice","Korean Soft Tofu Stew","Korean Kimbap","Korean Tteokbokki","Vietnamese Pho","Vietnamese Bun Cha","Vietnamese Banh Xeo","Vietnamese Lemongrass Chicken Rice","Vietnamese Fresh Spring Rolls","Thai Green Curry","Thai Pad Thai","Thai Pad See Ew","Thai Massaman Curry","Thai Larb Gai","Thai Tom Kha Soup","Indonesian Nasi Goreng","Indonesian Gado-Gado","Indonesian Beef Rendang","Indonesian Soto Ayam","Malaysian Laksa","Malaysian Char Kway Teow","Malaysian Roti Canai","Filipino Chicken Adobo","Filipino Sinigang","Filipino Pancit Bihon","Filipino Kare-Kare","Filipino Lumpia","Filipino Arroz Caldo","Chinese Mapo Tofu","Chinese Dan Dan Noodles","Chinese Scallion Pancakes","Chinese Steamed Dumplings","Chinese Congee","Chinese Tomato and Egg Stir-Fry","Chinese Hot and Sour Soup","Chinese Wonton Soup","Chinese Garlic Aubergine","Tibetan Vegetable Momos","Nepalese Dal Bhat","Indian Butter Chicken","Indian Chana Masala","Indian Palak Paneer","Indian Aloo Gobi","Indian Masala Dosa","South Indian Idli and Sambar","Indian Pav Bhaji","Indian Poha","Indian Vegetable Biryani","Sri Lankan Dhal Curry","Sri Lankan Kottu Roti","Sri Lankan Egg Hoppers","Ethiopian Misir Wot","Ethiopian Doro Wat","Ethiopian Shiro","Ethiopian Gomen","Ethiopian Injera Platter","Ghanaian Waakye","Ghanaian Groundnut Soup","Nigerian Egusi Soup","Kenyan Pilau","Kenyan Ugali and Sukuma Wiki","Moroccan Harira","Moroccan Vegetable Tagine","Moroccan Couscous Tfaya","Moroccan Zaalouk","Egyptian Koshari","Egyptian Ful Medames","Lebanese Mujaddara","Lebanese Fattoush","Levantine Tabbouleh","Greek Spanakopita","Greek Moussaka","Greek Souvlaki","Turkish Menemen","Turkish Pide","Georgian Khachapuri","Georgian Khinkali","Polish Pierogi","Ukrainian Borscht","Eastern European Cabbage Rolls","Uzbek Plov","Mexican Enchiladas","Mexican Chilaquiles","Mexican Pozole","Mexican Tamales","Venezuelan Arepas","Venezuelan Pabellon Criollo","Latin American Arroz con Pollo","Peruvian Ceviche","Peruvian Lomo Saltado","Brazilian Feijoada","Brazilian Moqueca","Brazilian Pao de Queijo","Argentinian Empanadas","Chilean Pastel de Choclo","Caribbean Callaloo","Jamaican Ackee and Saltfish","Puerto Rican Mofongo","Cuban Ropa Vieja","Dominican Mangú","Trinidadian Doubles","Guyanese Cook-Up Rice"]
},
{title:'100+ International Sweets & Desserts',intro:'A world of puddings, pastries, chilled treats and celebration sweets. Tap any idea to Ask Your AI Helper for a complete recipe.',items:["Japanese Mochi","Japanese Dorayaki","Japanese Taiyaki","Japanese Daifuku","Japanese Matcha Castella","Japanese Sakura Mochi","Japanese Warabi Mochi","Japanese Anmitsu","Korean Hotteok","Korean Yakgwa","Korean Patbingsu","Thai Mango Sticky Rice","Thai Khanom Krok","Thai Bua Loy","Thai Coconut Pancakes","Vietnamese Che Ba Mau","Vietnamese Banh Flan","Vietnamese Pandan Waffles","Filipino Halo-Halo","Filipino Bibingka","Filipino Leche Flan","Filipino Turon","Filipino Ube Halaya","Filipino Kutsinta","Filipino Sapin-Sapin","Filipino Cassava Cake","Filipino Buko Pandan","Indonesian Klepon","Indonesian Onde-Onde","Indonesian Pandan Chiffon Cake","Indonesian Kue Lapis","Indonesian Pisang Goreng","Malaysian Kuih Seri Muka","Malaysian Cendol","Chinese Tangyuan","Chinese Sesame Balls","Chinese Egg Tarts","Chinese Red Bean Buns","Chinese Almond Tofu","Chinese Mango Pudding","Chinese Mooncakes","Chinese Pineapple Buns","Indian Gulab Jamun","Indian Jalebi","Indian Rasmalai","Indian Kheer","Indian Kulfi","Indian Gajar Halwa","Indian Modak","Indian Payasam","Indian Mysore Pak","Indian Shrikhand","Indian Peda","Indian Soan Papdi","Pakistani Sheer Khurma","Pakistani Zarda Rice","South Asian Falooda","Middle Eastern Kunafa","Middle Eastern Maamoul","Middle Eastern Basbousa","Middle Eastern Qatayef","Middle Eastern Halva","Turkish Delight","Turkish Revani","Middle Eastern Muhallabia","Moroccan Chebakia","Moroccan Sellou","Moroccan Ghriba","Egyptian Om Ali","South African Malva Pudding","South African Koeksisters","South African Melktert","South African Peppermint Chocolate Fridge Tart","West African Chin Chin","West African Puff Puff","West African Coconut Candy","Latin American Tres Leches Cake","Argentinian Alfajores","Dulce de Leche Flan","Latin American Arroz con Leche","Brazilian Beijinho","Brazilian Quindim","Brazilian Cocada","Mexican Conchas","Mexican Pan de Elote","Latin American Buñuelos","Mexican Vanilla Flan","Peruvian Picarones","Peruvian Suspiro Limeno","Peruvian Mazamorra Morada","Argentinian Chocotorta","Argentinian Medialunas","Portuguese Pastel de Nata","Swedish Kladdkaka","Danish Aebleskiver","Coffee and Mascarpone Tiramisu","Italian Sfogliatelle","French Clafoutis","French Tarte Tatin","French Caneles","French Madeleines","Austrian Sachertorte","Hungarian Dobos Torte","Polish Paczki","Czech Fruit Kolache","Australian Pavlova","Australian Lamingtons","Australian Vanilla Slice","New Zealand Afghan Biscuits"]
}
];

const internationalHolidayIdeas = [{name:'British Christmas roast and sides',region:'Britain',image:'recipe-roast-chicken.jpg'},{name:'Jamaican rice and peas',region:'Jamaica',image:'recipe-rice-and-peas.jpg'},{name:'West African jollof rice',region:'West Africa',image:'recipe-jollof-rice.jpg'},{name:'Indian vegetable biryani',region:'India',image:'recipe-vegetable-biryani.jpg'},{name:'Turkish-style baklava',region:'Türkiye',image:'sweet-baklava.jpg'},{name:'Brazilian brigadeiros',region:'Brazil',image:'sweet-brigadeiros.jpg'},{name:'Indian coconut ladoo',region:'India',image:'sweet-coconut-ladoo.jpg'},{name:'Scottish shortbread',region:'Scotland',image:'sweet-shortbread.jpg'}];
const sweetTreats = [
{id:'sweet-crepes',name:'French Crêpes',region:'France',time:25,servings:4,image:appImage('images/food/sweet-crepes.jpg'),intro:'Thin, tender French pancakes for lemon and sugar, fruit or chocolate.',chefTip:'Rest the batter for 15 minutes if possible. Use a well-heated non-stick pan and a thin layer of batter.',ingredients:['125 g plain flour','2 eggs','300 ml milk','1 tbsp melted butter, plus a little for the pan','1 tsp sugar (optional)','Pinch of salt','Lemon wedges and sugar, or your favourite filling'],steps:['Put the flour and salt in a bowl. Make a well and add the eggs.','Whisk while gradually pouring in the milk until smooth and about the thickness of single cream. Stir in the melted butter. Rest for 15 minutes if possible.','Warm a lightly buttered non-stick frying pan over medium heat. Pour in a small ladle of batter and swirl into a thin layer.','Cook for 60–90 seconds until the edges lift and the underside is lightly golden. Loosen, turn carefully and cook the other side for 30–45 seconds.','Repeat with the remaining batter. Serve with lemon and sugar, fresh fruit or a filling you enjoy.'],tags:['flour','egg','milk','butter','lemon'],fact:'Crêpes are especially associated with Brittany in north-western France. La Chandeleur is a French celebration traditionally linked with making and eating crêpes.'},
{id:'sweet-baklava',name:'Easy Turkish-Style Baklava',region:'Türkiye',time:55,servings:8,image:appImage('images/food/sweet-baklava.jpg'),intro:'Golden filo layers with chopped nuts and a fragrant lemon syrup.',chefTip:'Keep unused filo covered with a clean, slightly damp tea towel. Pour cooled syrup over hot baklava, or hot syrup over cooled pastry.',ingredients:['200 g filo pastry, thawed if frozen','150 g chopped pistachios or walnuts','100 g melted butter','100 g sugar','100 ml water','1 tbsp lemon juice','1 tsp honey (optional)'],steps:['Heat the oven to 180°C conventional / 160°C fan. Lightly butter a small baking tin, about 20 cm square.','Unroll the filo. Cut sheets to fit and keep the stack covered. Brush the tin with butter, add a sheet of filo and brush lightly with butter. Repeat with about half the sheets.','Scatter the chopped nuts evenly over the pastry. Layer the remaining filo on top, brushing each sheet with butter.','With a sharp knife, cut into small diamonds or squares before baking. Bake for 30–35 minutes until deeply golden and well browned.','Simmer the sugar and water for 5 minutes. Remove from the heat and stir in the lemon juice and honey.','Pour the syrup evenly over the hot pastry. Leave to cool completely so the syrup can soak in, then separate the pieces and serve.'],tags:['filo','pistachio','walnut','butter','lemon','honey'],fact:'Baklava has a long history across the former Ottoman Empire. Recipes vary by region, nut, shape and syrup.'},
{id:'sweet-churros',name:'Cinnamon-Sugar Churros',region:'Spain / Mexico',time:35,servings:4,image:appImage('images/food/sweet-churros-food.jpg'),intro:'Golden ridged dough sticks rolled in cinnamon sugar, lovely with chocolate dip.',chefTip:'Use a sturdy piping bag and star nozzle. Never pipe directly over hot oil.',ingredients:['150 ml water','40 g butter','1 tbsp sugar','Pinch of salt','125 g plain flour','1 egg','Oil for frying','3 tbsp caster sugar','1 tsp ground cinnamon','100 g chocolate and 100 ml milk for an optional dip'],steps:['Stir the water, butter, 1 tbsp sugar and salt in a saucepan. Bring just to a boil, then remove from the heat.','Add the flour all at once and stir firmly until a smooth dough forms and pulls away from the sides. Cool for 5 minutes, then beat in the egg until combined.','Spoon into a sturdy piping bag fitted with a large star nozzle. Mix the caster sugar and cinnamon in a shallow bowl.','Heat frying oil in a deep, heavy pan, never more than one-third full, to 170–175°C. Use a thermometer and never leave it unattended.','Pipe short lengths onto a clean tray, then lower carefully into the oil in small batches. Fry for 3–4 minutes, turning, until golden and cooked through. Drain on a rack or kitchen paper.','While warm, roll in cinnamon sugar. For a dip, gently warm the chocolate with the milk, stirring until smooth. Serve straight away.'],tags:['flour','butter','egg','cinnamon','chocolate'],fact:'Churros are enjoyed in Spain and across Latin America, but their shape, thickness and favourite accompaniments differ from place to place.'},
{id:'sweet-cannoli',name:'Traditional Sicilian Cannoli',region:'Sicily, Italy',time:60,servings:8,image:appImage('images/food/sweet-cannoli.jpg'),intro:'Golden fried pastry tubes filled with sweet ricotta, chocolate chips and pistachio.',chefTip:'Drain the ricotta until thick and dry. Wrap the pastry firmly around metal cannoli tubes and seal the edge with a little beaten egg.',ingredients:['250 g plain flour','25 g caster sugar','25 g cold butter, cubed','1 egg yolk','75 ml water, added gradually','1 tsp vinegar','Pinch of salt','1 egg white, lightly beaten, to seal','Neutral oil for deep-frying','300 g ricotta, well drained','75 g icing sugar','40 g mini chocolate chips','25 g chopped pistachios','½ tsp vanilla extract','Icing sugar, to dust'],steps:['Mix the flour, caster sugar and salt in a bowl. Rub in the cold butter until the mixture resembles fine breadcrumbs.','Add the egg yolk, vinegar and most of the water. Mix to a firm dough, adding the remaining water a little at a time only if needed. Knead briefly until smooth, wrap and chill for 30 minutes.','Roll the dough very thinly on a lightly floured surface. Cut circles about 10 cm wide, then wrap each around a lightly oiled metal cannoli tube. Brush one edge with egg white and press firmly to seal.','Heat oil in a deep, heavy pan, never more than one-third full, to 170–175°C. Fry the shells in small batches for about 1–2 minutes until blistered and golden. Use metal tongs, keep the tubes away from the pan sides and never leave hot oil unattended. Drain on a rack and allow to cool before carefully sliding off the tubes.','Beat the drained ricotta with the icing sugar and vanilla until smooth. Fold in the chocolate chips. Keep the filling chilled until needed.','Pipe the ricotta filling into both ends of each completely cooled shell. Dip the ends in chopped pistachios, dust with icing sugar and serve soon after filling so the shells stay dry and firm.'],tags:['flour','ricotta','icing sugar','chocolate','pistachio'],fact:'Traditional Sicilian cannoli are fried pastry tubes filled with sweetened ricotta. The word cannoli is the plural of cannolo, meaning a little tube.'}
,{id:'sweet-welsh-cakes',name:'Welsh Cakes',region:'Wales',time:25,servings:8,image:appImage('images/food/sweet-welsh-cakes.jpg'),intro:'Soft little griddle cakes with sultanas and a light sugar finish. No oven needed.',chefTip:'Keep the heat medium-low so the centres cook before the outside gets too dark. They are lovely warm, with no filling needed.',ingredients:['225 g self-raising flour','½ tsp mixed spice (optional)','75 g cold butter or baking spread','50 g caster sugar, plus a little to dust','50 g sultanas','1 egg','1–2 tbsp milk, only if needed'],steps:['Tip the flour and mixed spice into a bowl. Rub in the butter until the mixture looks like fine crumbs.','Stir in the sugar and sultanas. Add the egg and mix to a soft dough, adding a splash of milk only if it feels dry.','Roll out on a lightly floured surface to about 1 cm thick. Cut into rounds with a glass or cutter.','Warm a lightly greased heavy frying pan or flat griddle over medium-low heat. Cook in batches for about 3–4 minutes on each side until golden and cooked through.','Dust lightly with sugar and serve warm or cooled.'],tags:['flour','butter','sugar','sultanas','egg'],fact:'Welsh cakes are traditionally cooked on a bakestone or griddle rather than baked in an oven. A heavy frying pan works well at home.'}
,{id:'sweet-shortbread',name:'Three-Ingredient Scottish Shortbread',region:'Scotland',time:35,servings:16,image:appImage('images/food/sweet-shortbread.jpg'),intro:'Buttery, crumbly biscuits made with three everyday ingredients.',chefTip:'A little rice flour can make the texture especially delicate, but plain flour works perfectly well and keeps the shopping list short.',ingredients:['200 g plain flour','125 g softened butter','60 g caster sugar, plus a little to sprinkle'],steps:['Heat the oven to 160°C conventional / 140°C fan. Line a baking tray with baking paper.','Beat the butter and sugar until creamy. Mix in the flour until a soft dough forms; bring it together gently with your hands.','Press into a round or rectangle about 1 cm thick, or roll and cut into fingers. Prick the top lightly with a fork.','Bake for 20–25 minutes until set and only lightly golden at the edges. Shortbread should stay pale.','Sprinkle with a little sugar while warm, then leave on the tray to cool and firm up.'],tags:['flour','butter','sugar'],fact:'Traditional shortbread is often remembered by a simple ratio: three parts flour, two parts butter and one part sugar by weight.'}
,{id:'sweet-brigadeiros',name:'Brazilian Chocolate Brigadeiros',region:'Brazil',time:25,servings:18,image:appImage('images/food/sweet-brigadeiros.jpg'),intro:'Soft chocolate fudge truffles rolled in sprinkles. Just a few ingredients make a generous batch.',chefTip:'Use a low heat and keep stirring so the mixture does not catch. Lightly butter your hands before rolling once the mixture is cool.',ingredients:['1 x 397 g tin sweetened condensed milk','2 tbsp cocoa powder','1 tbsp butter','Chocolate sprinkles for coating'],steps:['Put the condensed milk, cocoa and butter in a non-stick saucepan. Stir over low heat until the cocoa dissolves.','Keep stirring gently for about 10–15 minutes, until the mixture is very thick and you can briefly see the bottom of the pan when you drag the spoon through it.','Scrape into a lightly buttered plate and leave to cool completely. Chill briefly if it is still too soft to handle.','Butter your hands lightly and roll teaspoonfuls into small balls. Roll each in chocolate sprinkles.','Place in small paper cases if you have them, and keep chilled until serving.'],tags:['condensed milk','cocoa','butter','chocolate sprinkles'],fact:'Brigadeiros are a much-loved Brazilian party sweet, especially at birthdays. The classic version uses condensed milk, cocoa and butter.'}
,{id:'sweet-coconut-ladoo',name:'Easy Indian Coconut Ladoo',region:'India',time:20,servings:12,image:appImage('images/food/sweet-coconut-ladoo.jpg'),intro:'Little coconut sweets that need no oven and only a handful of ingredients.',chefTip:'Desiccated coconut and condensed milk make this a simple, budget-friendly version. Add the milk gradually because brands and coconut dryness vary.',ingredients:['200 g desiccated coconut, plus extra for rolling','150 g sweetened condensed milk, approximately','¼ tsp ground cardamom (optional)'],steps:['Keep a few tablespoons of coconut aside for coating. Put the rest in a bowl with the cardamom, if using.','Add most of the condensed milk and mix. Add a little more only until the mixture holds together when pressed.','Lightly grease your hands. Take small spoonfuls and roll into bite-sized balls.','Roll each ball in the reserved coconut and place on a plate.','Chill for 20–30 minutes to firm up. Keep refrigerated in a covered container.'],tags:['desiccated coconut','condensed milk','cardamom'],fact:'Ladoo (also spelled laddu) is a family of round sweets made in many regions of India, with ingredients and traditions varying widely.'}
];

const seenRecipeIds = new Set<string>();
const seenRecipeNames = new Set<string>();
const data = [...recipeData, ...sweetTreats, ...stuffedDishes].filter((recipe) => {
  const id = String(recipe.id || '').trim().toLowerCase();
  const name = String(recipe.name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  if (!id || !name || seenRecipeIds.has(id) || seenRecipeNames.has(name)) return false;
  seenRecipeIds.add(id);
  seenRecipeNames.add(name);
  return true;
});
const nav = [
  ['home', 'Home'],
  ['assistant', 'AI Helper'],
  ['live', 'Live Chat'],
  ['heart', 'Heart of Red'],
  ['budget', 'Budget Kitchen'],
  ['community', 'Community Homepage'],
  ['your-kitchen', 'Your Kitchen'],
  ['kitchen', 'Kitchen Studio'],
  ['testimonials', 'Testimonials & Truths'],
  ['report-issue', 'Report an Issue'],
  ['tips', 'Tips & How To’s'],
  ['hydration', 'Hydration & Water'],
  ['beverages', 'Tasty Beverages'],
  ['grow', 'Grow Your Own'],
  ['laughs', 'The Laughs'],
  ['discover', 'Recipes'],
  ['stuffed', 'Stuffed & Filled'],
  ['holidays', 'Seasonal Meals'],
  ['sweets', 'Baking & Sweets'],

  ['ingredients', 'Ingredients'],
  ['places', 'Explore'],
  ['book', 'Cookbook'],
  ['saved', 'My Recipe Box'],
  ['gallery', 'Gallery'],
  ['about', 'About & How To'],
  ['ownership', 'Legal & Ownership Protection'],
  ['feedback', 'Feedback'],
];
const primaryNav = [['your-kitchen', 'Your Kitchen'], ['assistant', 'AI Helper'], ['live', 'Live Chat']];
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
    const request = db.transaction('images', 'readonly').objectStore('images').getAll();
    request.onsuccess = () => resolve((request.result as GalleryImage[]).sort((a,b) => b.createdAt-a.createdAt));
    request.onerror = () => reject(request.error);
  });
}
async function writeGalleryImage(item: GalleryImage): Promise<void> {
  const db = await openGalleryDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('images', 'readwrite');
    tx.objectStore('images').put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Could not save this image.'));
  });
}
async function eraseGalleryImage(id: string): Promise<void> {
  const db = await openGalleryDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('images', 'readwrite');
    tx.objectStore('images').delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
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

function linkedMessage(text: string) {
  const nodes: any[] = [];
  const links = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|(https?:\/\/[^\s]+)/g;
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = links.exec(text))) {
    if (match.index > cursor) nodes.push(text.slice(cursor, match.index));
    if (match[2]) {
      nodes.push(<a key={nodes.length} href={match[2]} target="_blank" rel="noopener noreferrer">{match[1]}</a>);
    } else {
      let url = match[3];
      while (url.length && '.,;:!?)]}'.includes(url[url.length - 1])) url = url.slice(0, -1);
      nodes.push(<a key={nodes.length} href={url} target="_blank" rel="noopener noreferrer">{url}</a>);
      const trailing = match[3].slice(url.length);
      if (trailing) nodes.push(trailing);
    }
    cursor = links.lastIndex;
  }
  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
}

async function printCookbook() {
  const images = Array.from(document.querySelectorAll<HTMLImageElement>('.print-book img'));
  // Force every cookbook photograph to load before Android's print renderer snapshots the pages.
  await Promise.all(images.map(async (image) => {
    image.loading = 'eager';
    if (!image.complete) {
      await new Promise<void>((resolve) => {
        image.addEventListener('load', () => resolve(), { once: true });
        image.addEventListener('error', () => resolve(), { once: true });
      });
    }
    if (image.complete && image.naturalWidth > 0 && typeof image.decode === 'function') {
      await image.decode().catch(() => undefined);
    }
  }));
  window.print();
}

function isImageGenerationCapabilityQuestion(message: string) {
  return /^(?:(?:hey|hi)[, ]+)?(?:can|could|does|is|are|will)\s+(?:you|this app|the app|the assistant|it)\s+(?:(?:actually|really|currently)\s+)*(?:(?:generate|create|make|draw|render|produce)\s+)?(?:ai\s+)?(?:images?|pictures?|photos?|artwork|visuals?)(?:\s+(?:for me|at all|right now|directly))?[?!.]*$/i.test(message.trim());
}

const weightSupportSection = {
  id: 'healthier-happier',
  number: '17',
  title: 'The Healthier, Happier You Collection',
  subtitle: 'A kind, practical approach to nourishing meals, satisfying portions and steady habits — without crash diets.',
  guides: [
    { title: 'Start with a plate that satisfies', intro: 'A useful starting point is to make meals filling and varied, rather than trying to eat as little as possible. You can adapt the balance to appetite, culture, budget and individual needs.', image: 'images/plate-balance-guide.svg', imageAlt: 'An illustrative flexible plate with vegetables, protein and satisfying carbohydrates', steps: ['Aim to include vegetables or fruit regularly, choosing fresh, frozen or tinned options that suit your budget.', 'Include a protein source such as beans, lentils, eggs, yoghurt, tofu, fish or meat.', 'Choose a satisfying carbohydrate such as potatoes, oats, rice, pasta or wholegrain bread; portions can be adjusted to hunger and activity.', 'Add a little flavour and satisfaction with herbs, spices, dressings, nuts, seeds or oils rather than making meals feel joyless.', 'Eat slowly enough to notice comfort and fullness, and allow yourself more if you are still genuinely hungry.'], fact: 'There is no single perfect plate for every person. Needs vary with health, age, activity, appetite, culture and circumstances.' },
    { title: 'Protein, fibre and staying satisfied', intro: 'Meals that combine protein, fibre and enough energy can be more satisfying than meals built around a single low-calorie food.', steps: ['Use beans, lentils, peas, eggs, dairy, tofu, fish, poultry or other preferred proteins.', 'Add fibre-rich foods such as vegetables, fruit, oats, beans, lentils and wholegrains.', 'Build meals you enjoy: lentil chilli with rice, eggs with vegetables and toast, yoghurt with fruit and oats, or bean and vegetable soup.', 'Increase fibre gradually and drink enough fluids, especially if your usual intake is low.'], fact: 'Beans and lentils can provide both protein and fibre, making them especially useful budget ingredients.' },
    { title: 'Portions without weighing every bite', intro: 'Portion awareness can help some people, but weighing everything is not necessary and can become stressful. Start with practical cues and your own hunger.', steps: ['Serve a comfortable first portion rather than automatically taking the largest one.', 'Use a plate or bowl that makes the meal easy to see, and include foods that genuinely satisfy you.', 'Pause partway through and check whether you are still hungry, comfortably satisfied or full.', 'Keep leftovers safely for another meal if you are comfortably full; do not force yourself to finish them.', 'Remember that appetite changes from day to day. A larger meal after a very active day may be entirely reasonable.'], fact: 'Hand-size portion guides can be rough visual prompts, but hands, energy needs and foods differ. Treat them as optional aids, not strict limits.' },
    { title: 'Make favourite meals work for you', intro: 'You do not have to give up favourite foods. Small changes to ingredients, cooking methods or what you serve alongside them can make a meal more balanced while keeping the pleasure.', steps: ['Add extra vegetables to pasta sauces, curries, pies, stews and mince dishes.', 'Use beans or lentils to stretch suitable dishes and add fibre.', 'Try roasting, grilling, baking or pan-cooking when those methods suit the food; frying is not forbidden.', 'Keep the part of the dish you love and adjust one thing at a time instead of changing everything.', 'Enjoy treats without guilt. A sustainable pattern has room for foods chosen for pleasure too.'], fact: 'Adding vegetables or pulses is often more satisfying than simply removing ingredients and making a favourite meal smaller.' },
    { title: 'Budget-friendly meals that feel generous', intro: 'Eating well does not require expensive powders, special bars or branded diet foods. Everyday ingredients can make filling, comforting meals.', steps: ['Build around oats, potatoes, rice, pasta, beans, lentils, eggs and seasonal or frozen vegetables.', 'Make a large pot of soup, chilli, dhal or stew and freeze meal-sized portions safely.', 'Use tinned beans and tomatoes as convenient cupboard staples; compare unit prices.', 'Choose plain yoghurt, fruit, eggs or homemade snacks when they suit your tastes and budget.', 'Plan around ingredients you already have and repeat meals you enjoy.'], fact: 'Frozen vegetables can be just as useful as fresh ones in many cooked dishes, and they help reduce waste.' },
    { title: 'Drinks, hunger and everyday routines', intro: 'Drinks and routines can influence how you feel, but there is no need for rigid rules or detox products.', steps: ['Keep water available and drink regularly, especially in hot weather or when active.', 'Notice how sugary drinks or frequent high-calorie coffees fit into your own routine, without assuming every person needs the same changes.', 'Do not use water, caffeine or appetite suppressants to ignore hunger.', 'Try to keep regular meal opportunities if skipping meals leaves you ravenous later.', 'Sleep, stress, medication, pain and life circumstances can all affect appetite and weight. Be kind to yourself while working out what is realistic.'], fact: 'No tea, drink, detox or “fat-burning” food can reliably melt body fat. Be wary of products promising rapid results.' },
    { title: 'Progress that is about more than scales', intro: 'Body weight is only one measure and can fluctuate naturally. Habits, energy, strength, comfort and wellbeing matter too.', steps: ['Choose one or two habits that feel manageable, such as adding vegetables to lunch or taking a comfortable walk if appropriate.', 'Notice changes in energy, stamina, sleep, mood, strength and how consistently you can follow your routine.', 'If you choose to weigh yourself, consider trends over time rather than reacting to a single reading.', 'Avoid punishing exercise or skipping meals to compensate for something you ate.', 'If tracking weight or food makes you anxious or obsessive, pause tracking and choose a gentler way to notice how you feel.'], fact: 'Short-term weight changes can reflect water, digestion, hormones and other normal variation, not just changes in body fat.' },
    { title: 'A gentle guide to building a week of options', intro: 'This is not a day-by-day diet plan. It is a way to keep flexible meal ideas ready so you can choose what suits your appetite and ingredients.', steps: ['Pick two breakfasts you enjoy, such as porridge with fruit or eggs on toast.', 'Keep a few lunch ideas ready: soup and bread, a bean bowl, leftovers or a jacket potato with a filling.', 'Choose several adaptable dinners: vegetable dhal, chilli, tray-baked vegetables with protein, pasta with a rich vegetable sauce or a hearty omelette.', 'Keep snacks that suit you available, such as fruit, yoghurt, nuts, toast or vegetables with hummus.', 'Swap, repeat and change the ideas freely. The aim is choice and consistency, not a rigid schedule.'], fact: 'A flexible collection of meal ideas can be more useful than a strict menu that does not fit real life.' },
    { title: 'Find a better alternative to the food you fancy', intro: 'Craving a particular food is a useful starting point, not something to fight. Keep the original on the table and compare alternatives by taste, texture, satisfaction, cost and convenience. The best choice is the one that suits the person and the moment.', steps: ['Ask what you actually want about the food: its crunch, creaminess, sweetness, spice, comfort, convenience or familiar flavour.', 'Closest match: keep the same basic meal and make one or two small changes. For pizza, try a thinner base with the same favourite toppings, or make mini pizzas on pitta or flatbread.', 'Lighter variation: try oven-baked potato wedges instead of deep-fried chips, a yoghurt-based dip instead of a richer sauce, or a smaller portion of the original alongside a generous salad or vegetables if that feels satisfying.', 'More filling option: pair the food with protein and fibre. For example, add beans or chicken to a wrap, vegetables and lentils to pasta sauce, or yoghurt and fruit alongside a sweet snack.', 'Budget option: make a homemade version using potatoes, oats, eggs, beans, tinned tomatoes, frozen vegetables or other low-cost ingredients already in the cupboard.', 'Compare honestly: a swap may save money or add fibre but taste different; a lighter version is not automatically more nutritious, and a favourite treat does not need replacing every time.', 'Offer at least two or three options when asked, with clear quantities or an easy method. Let the person choose; never turn suggestions into strict rules.'], fact: 'The most useful alternative is not always the lowest-calorie one. Enjoyment, satisfaction, affordability, nutrition and what someone can realistically keep doing all matter.' },
    { title: 'A few gentle stretches for everyday comfort', intro: 'A little movement break can be a lovely way to ease out of one position and give yourself a moment. Keep everything gentle and within a comfortable range; skip any movement that does not suit your body.', steps: ['Shoulder rolls: sitting or standing comfortably, slowly lift the shoulders, roll them back and let them soften. Repeat a few times without forcing the range.', 'Gentle chest opener: rest your hands by your sides or lightly behind your hips, broaden across the collarbones and take an easy breath. Do not pull your shoulders hard backwards.', 'Seated ankle circles: with both feet supported, lift one foot slightly and make small, slow circles at the ankle; change direction and swap sides.', 'Seated march: sit towards the front of a stable chair with feet grounded. Lift one knee a little, lower it, then alternate. Keep the movement small and steady.', 'Easy side reach: sit or stand with support, let one arm reach gently overhead or slide down the side of your body, then return to centre and change sides. No bouncing or pulling.', 'Finish by relaxing your jaw, unclenching your hands and taking a few comfortable breaths. A short pause counts; you do not need to push through pain.'], fact: 'Gentle movement can be adapted to a chair, a small space or a shorter range. Stop if you feel pain, dizziness, numbness or unusual breathlessness. Choose only movements that feel comfortable for you.' },
    { title: 'Box breathing: a simple pause', intro: 'Box breathing is a paced breathing exercise sometimes taught as a way to create a calm, deliberate pause. You do not need to hold your breath if that feels uncomfortable; a softer version is perfectly fine.', steps: ['Sit comfortably and let your shoulders soften. Breathe normally for a moment.', 'If comfortable, breathe in gently for a count of four.', 'Pause for a count of four only if it feels easy; never strain or compete with the count.', 'Breathe out gently for a count of four.', 'Pause again for four only if comfortable, then repeat for a few rounds.', 'If breath-holding feels unpleasant, skip both pauses and simply breathe in gently and out a little more slowly. Return to normal breathing whenever you wish.'], fact: 'There is no prize for holding your breath. Stop the exercise and breathe normally if you feel dizzy, panicky or short of breath.' },
    { title: 'The words you live with: kinder self-talk', intro: 'The way you speak to yourself can influence how you feel and how you approach difficult moments. You do not have to force positivity or pretend everything is fine. Aim for words that are honest, patient and respectful.', steps: ['Notice the tone of your inner commentary, especially when a recipe goes wrong or a day does not go to plan.', 'Try swapping “I always mess this up” for “That did not work; I can try a different way”.', 'Choose an “I am” statement that feels believable: “I am learning”, “I am worthy of care”, “I am allowed to begin again”, or “I am doing the best I can today”.', 'Speak to yourself as you would speak to a friend you care about. Encouragement is not the same as pretending everything is perfect.', 'Let practical actions support the words: eat something nourishing, rest, ask for help or take one manageable next step.'], fact: 'Affirmations are not magic and do not guarantee an outcome. A realistic, compassionate inner voice can still be a useful habit and a kinder companion through everyday life.' },
    { title: 'Have you heard of the rice experiment?', intro: 'You may have seen the popular rice-in-jars demonstration: cooked rice is placed in separate containers and people speak kindly or harshly to them, sometimes leaving a third untouched. It is often shared as a symbol of how words and intentions matter.', image: 'images/rice-experiment-guide.svg', imageAlt: 'Illustration of the three rice jars used in the popular demonstration, showing kind words, harsh words and a comparison jar', steps: ['Use the demonstration as a reflection exercise about the effect of words, attention and the atmosphere around a meal.', 'For a fair comparison, the rice, jars, preparation, handling, storage and temperature would need to be kept consistent while one condition changes at a time.', 'Visible changes can also be shaped by ordinary conditions such as moisture, microbes, container cleanliness and temperature.', 'Bring care into the practical things too: wash hands, keep surfaces clean, cook and store food safely, and choose ingredients that nourish you.', 'If you enjoy the symbolism, let it remind you to put loving intention into the meal and compassionate words into your day — without blaming yourself for difficult feelings.'], fact: 'The rice demonstration is a popular way to reflect on kindness and intention. The visible result also depends on ordinary conditions such as moisture, microbes, handling and temperature.' },
    { title: 'Build habits that fit your real life', intro: 'Small, repeatable choices can be easier to live with than a dramatic overhaul. Start with what is already possible in your kitchen and daily routine.', steps: ['Choose one practical change at a time, such as adding a vegetable to a familiar meal or keeping a filling snack ready.', 'Keep favourite foods in the picture; enjoyment is part of a way of eating you can sustain.', 'Make room for different appetites, energy levels, schedules and budgets.', 'Notice what makes cooking easier: prepared ingredients, a short list of reliable meals or a little batch cooking.', 'Review what is working every so often and adjust without turning a missed day into a failure.'], fact: 'A useful routine is one that fits the person living it, not a perfect plan on paper.' }
  ]
};

const knowledgeSections = [
  { id: 'ingredient-smarts', number: '01', title: 'The Ingredient Detective', subtitle: 'Understand what you have before you decide what to cook.', guides: [
    { title: 'Build a meal from almost anything', intro: 'Think in building blocks rather than hunting for a perfect recipe. Most satisfying meals have a base, something filling, vegetables, flavour and a finishing touch.', image: 'images/build-a-meal-guide.svg', imageAlt: 'Five illustrated steps for building a flexible meal from ingredients you have', steps: ['Choose a base: rice, pasta, potatoes, bread, oats, noodles or another grain.', 'Add a filling ingredient: beans, lentils, eggs, cheese, yoghurt, tofu, fish or meat.', 'Add colour and texture with fresh, frozen or tinned vegetables.', 'Bring it together with a sauce, stock, tomatoes, spices, herbs or a little cooking water.', 'Finish with contrast: lemon, vinegar, fresh herbs, toasted seeds, crunchy crumbs or a little cheese.'], fact: 'A meal does not need five separate ingredients groups in equal amounts. This is a flexible way to think, not a rulebook.' },
    { title: 'The substitution trick: match the job, not the ingredient', intro: 'When you are missing an ingredient, ask what it does in the recipe. Is it there for moisture, richness, structure, acidity, sweetness or crunch?', steps: ['For moisture in many savoury dishes, try stock, water, tomato, milk or plain yoghurt depending on the flavour.', 'For acidity, use lemon juice or vinegar a little at a time.', 'For creaminess, try plain yoghurt, blended beans, coconut milk or a small amount of cheese where suitable.', 'For crunch, consider toasted breadcrumbs, seeds, nuts or fresh vegetables.', 'For thickening, use a little cornflour slurry, mashed potato, blended beans or a flour-based roux as appropriate.'], fact: 'Substitutions are not always one-for-one. Add gradually and taste as you go.' },
    { title: 'Read the signs of ripeness', intro: 'Colour alone does not tell the whole story. Use smell, firmness and the condition of the skin or surface as well.', steps: ['Avocados usually yield gently to pressure when ripe; very soft or sunken patches can mean bruising or spoilage.', 'Tomatoes should smell pleasantly tomato-like near the stem and feel plump, not leaking or mouldy.', 'Bananas with brown speckles are often sweeter and useful in baking; discard fruit that is mouldy or fermenting unexpectedly.', 'Stone fruit should give slightly when ripe and smell fragrant. Handle gently because bruises spread quickly.', 'When produce is slimy, mouldy, leaking or smells rotten, do not try to rescue it by cooking.'], fact: 'A fruit bowl can ripen some fruits faster because of naturally released ethylene gas. Keep very ripe fruit separate if you want to slow the rest.' }
  ]},
  { id: 'flavour-lab', number: '02', title: 'The Little Flavour Lab', subtitle: 'Small changes that make ordinary ingredients taste extraordinary.', guides: [
    { title: 'Fix a dish that tastes flat', intro: 'Flat food often needs balance rather than simply more salt. Taste a spoonful and work out what is missing.', steps: ['If it tastes dull, add a few drops of lemon juice or vinegar.', 'If it is too sharp, soften it with a little fat, sweetness or a creamy ingredient that suits the dish.', 'If it tastes thin, simmer to concentrate it or add a suitable thickener.', 'If it lacks depth, try browned onions, garlic, tomato paste, stock, toasted spices or a small amount of soy sauce.', 'Make one small adjustment at a time, stir well and taste again.'], fact: 'Acid can make flavours seem brighter without making a dish taste obviously sour.' },
    { title: 'Wake up spices properly', intro: 'Ground spices can taste dusty when added late and left uncooked. Gentle heat helps release their aroma.', steps: ['Warm a little oil in the pan over medium or medium-low heat.', 'Add whole spices first if the recipe uses them, and let them sizzle gently without burning.', 'Add ground spices briefly, stirring for around 15–30 seconds.', 'Add onions, tomatoes, stock or another moist ingredient before the spices catch and burn.', 'For delicate herbs, add some near the end so their fragrance stays fresh.'], fact: 'Spices lose aroma over time, especially when stored above the cooker or in direct sunlight. Keep them cool, dry and tightly closed.' },
    { title: 'Make a quick sauce from the pan', intro: 'The browned bits left after cooking are flavour. They can become the start of a simple sauce.', steps: ['Move the cooked food to a plate and check that the pan is not smoking or full of burnt residue.', 'Pour off excess fat, leaving a little behind.', 'Add a splash of water or stock and scrape up the browned bits.', 'Simmer briefly. Add mustard, herbs, lemon, a little butter or cream if they suit the dish.', 'Taste and adjust. Keep raw-meat juices safely cooked through; never serve an uncooked pan sauce.'], fact: 'This technique is called deglazing. It turns the tasty browned layer in the pan into part of the sauce.' }
  ]},
  { id: 'cooking-methods', number: '03', title: 'Cookery Skills That Change Everything', subtitle: 'Learn the method and you can make dozens of dishes without memorising recipes.', guides: [
    { title: 'Get a proper golden sear', intro: 'Food browns best when its surface is reasonably dry and the pan is hot enough. Crowding traps steam and makes browning harder.', steps: ['Pat suitable ingredients dry before they go into the pan.', 'Preheat the pan, then add the oil suited to the cooking temperature.', 'Leave space between pieces. Cook in batches if needed.', 'Let the first side develop colour before turning; constant stirring prevents a good crust.', 'Lower the heat if the outside is darkening before the centre is cooked.'], fact: 'Browning creates hundreds of flavour compounds. It is different from simply cooking something until it is hot.' },
    { title: 'The gentle simmer, not the furious boil', intro: 'A simmer is a quiet movement of small bubbles. It is ideal for soups, sauces, stews and many braises.', steps: ['Bring the liquid up to a boil if the recipe calls for it.', 'Turn the heat down until small bubbles rise gently now and then.', 'Part-cover the pan if you want some evaporation while keeping the contents moist.', 'Stir occasionally, especially around the bottom and corners.', 'Add delicate vegetables, seafood or quick-cooking ingredients later so they do not overcook.'], fact: 'A rolling boil does not automatically cook food faster once the liquid is already boiling; it can simply break delicate ingredients apart and evaporate more liquid.' },
    { title: 'Use the oven like a tool', intro: 'The oven gives steady surrounding heat. A little space and the right tray can make a big difference.', steps: ['Preheat fully when the recipe depends on a hot oven.', 'Use a broad tray so vegetables roast rather than steam in a crowded pile.', 'Cut ingredients to similar sizes so they finish at roughly the same time.', 'Turn or rotate trays if your oven has hot spots.', 'Use a food thermometer for large joints, poultry and other foods where safe internal temperature matters.'], fact: 'Dark metal trays often brown food faster than shiny pale trays. Keep an eye on the first batch when changing equipment.' }
  ]},
  { id: 'smart-leftovers', number: '04', title: 'Leftovers, Second Chances & No-Waste Cooking', subtitle: 'Make the most of good food without taking risks.', guides: [
    { title: 'The leftover makeover formula', intro: 'A leftover does not have to be served in the same way twice. Change its shape, seasoning or texture.', steps: ['Roast vegetables can become soup, a frittata filling, a warm salad or a pasta sauce.', 'Cooked potatoes can become potato cakes, hash or bubble and squeak.', 'Cooked chicken can go into sandwiches, wraps, pies, soup or a rice bowl when stored safely.', 'Small amounts of cooked vegetables can be added to omelettes, savoury pancakes or fried rice.', 'Label and date leftovers so the oldest safe portion is used first.'], fact: 'A “use me first” box on one fridge shelf makes forgotten ingredients easier to spot.' },
    { title: 'Cool and store leftovers safely', intro: 'Good storage protects both the food and the effort that went into cooking it.', steps: ['Get perishable food into the fridge promptly; do not leave it sitting out for hours.', 'Divide large amounts into shallow containers so they cool more quickly.', 'Keep the fridge at 5°C or colder and the freezer around -18°C.', 'As a general UK household rule of thumb, use refrigerated leftovers within 48 hours unless the food label gives a shorter limit.', 'Reheat leftovers until steaming hot throughout and only reheat once. Use a shorter storage window when the food label specifies one.'], fact: 'A crowded fridge can struggle to stay cold. Leave space for cool air to circulate.' },
    { title: 'Rice deserves special care', intro: 'Cooked rice can contain spores that survive cooking. If it stays warm for too long, bacteria can multiply and produce toxins.', steps: ['Cool rice as quickly as possible, ideally within one hour.', 'Divide it into shallow portions rather than leaving a large warm pot on the counter.', 'Refrigerate promptly and use within 24 hours as a practical UK household rule.', 'Reheat only once, until steaming hot all the way through.', 'If rice has been left at room temperature for too long, do not rely on smell or appearance; discard it.'], fact: 'Fried rice is often made with chilled rice because the grains are drier and separate more easily. Safety comes from quick cooling and cold storage, not from leaving rice out overnight.' }
  ]},
  { id: 'store-smarter', number: '05', title: 'Keep It Fresh: Storage & Freezer Know-How', subtitle: 'Make ingredients last longer and waste less.', guides: [
    { title: 'Give herbs the right treatment', intro: 'Soft herbs and woody herbs behave differently. A single storage trick will not suit every bunch.', steps: ['Treat parsley and coriander like a small bouquet: trim the stems, stand them in a little water and loosely cover if there is room in the fridge.', 'Alternatively wrap soft herbs in a barely damp paper towel and keep them in a container in the fridge.', 'Keep woody herbs such as rosemary and thyme loosely wrapped and refrigerated.', 'Wash herbs close to use, or dry them thoroughly before storing; excess moisture encourages decay.', 'Chop and freeze surplus herbs in small portions for cooked dishes.'], fact: 'Basil is often happier at cool room temperature than in a very cold fridge, where its leaves can darken.' },
    { title: 'Freeze food so it is easy to use', intro: 'The freezer works best when food is portioned, sealed and labelled.', steps: ['Freeze food while it is still in good condition, not after it has started to spoil.', 'Use freezer-safe containers or bags and remove excess air where practical.', 'Freeze in meal-sized portions so you only defrost what you need.', 'Label the food and date it. Keep a simple freezer list on the fridge door.', 'Defrost food in the fridge, or follow the cooking instructions for preparing it from frozen. Once thawed, cook it promptly.'], fact: 'Flat bags of soup, sauce or cooked beans stack neatly and thaw faster than deep solid blocks.' },
    { title: 'Know what belongs where', intro: 'Some foods keep better in the fridge; others lose quality when chilled.', steps: ['Keep raw meat and fish covered on the bottom shelf so they cannot drip onto ready-to-eat food.', 'Store ready-to-eat foods above raw ingredients and keep raw and cooked items separate.', 'Keep potatoes cool, dark, dry and ventilated; avoid storing them beside onions.', 'Keep onions and garlic dry with air circulation, away from damp areas.', 'Follow the label for packaged foods and use-by dates. Do not eat food past its use-by date even if it looks or smells fine.'], fact: 'A best-before date is mainly about quality; a use-by date is about safety. Do not confuse the two.' }
  ]},
  { id: 'budget-brilliance', number: '06', title: 'Make Your Money Go Further', subtitle: 'A well-run kitchen is clever, not complicated or expensive.', guides: [
    { title: 'Build a flexible cupboard', intro: 'A useful store cupboard is a collection of ingredients that can become several different meals.', steps: ['Choose a few reliable bases such as rice, pasta, oats, potatoes and flour.', 'Keep adaptable tins or packets such as tomatoes, beans, lentils and stock cubes.', 'Add flavour builders you actually enjoy: onions, garlic, spices, vinegar, mustard or dried herbs.', 'Buy ingredients you can use in more than one dish rather than one-off items for a single recipe.', 'Replace things as you use them instead of buying a huge “perfect pantry” all at once.'], fact: 'A small cupboard of ingredients you know how to use is more useful than a large cupboard full of forgotten jars.' },
    { title: 'Compare the real price', intro: 'The biggest packet is not always the best value, especially if some of it will go unused.', steps: ['Compare price per kilogram, litre or 100g on the shelf label.', 'Check drained weight for tinned foods when the solid ingredient is what you need.', 'Include waste and storage in the decision: a cheaper large pack is not a bargain if it spoils.', 'Compare own-brand products by ingredients and quality, not just packaging.', 'For fresh produce, compare seasonal options and frozen alternatives.'], fact: 'Frozen vegetables are usually prepared soon after harvest and can be a practical, nutritious and low-waste choice.' },
    { title: 'Plan ingredients, not a rigid week', intro: 'You do not need a strict meal plan. A short list of ingredients that can cross over between dishes gives you freedom.', steps: ['Choose two or three main ingredients you would happily eat in different ways.', 'Pick vegetables that can be used raw, roasted and in a sauce or soup.', 'Use one herb or flavour theme across more than one meal.', 'Leave room for a meal made from what needs using first.', 'Keep a note of meals that worked so you can repeat them without starting from scratch.'], fact: 'Planning around ingredients rather than fixed daily meals makes it easier to change your mind and use what is already at home.' }
  ]},
  { id: 'baking-secrets', number: '07', title: 'Baking Secrets & Kitchen Chemistry', subtitle: 'Understand the little reactions behind better cakes, breads and pastry.', guides: [
    { title: 'Why weighing matters', intro: 'Flour can pack down in a cup, so two scoops that look the same can weigh very differently.', steps: ['Use digital scales where possible and weigh ingredients in grams.', 'If using cups, spoon flour loosely into the cup and level the top; do not scoop and compact it.', 'Measure raising agents carefully because too much can affect flavour and texture.', 'Read the recipe fully before starting and prepare ingredients first.', 'Use the pan size stated where possible; a different depth changes baking time.'], fact: 'A kitchen scale is one of the most useful low-cost tools for repeatable baking.' },
    { title: 'Know your raising agents', intro: 'Baking powder and bicarbonate of soda are not interchangeable in every recipe.', steps: ['Baking powder contains an acid and a base and is designed to raise mixtures when moistened and heated.', 'Bicarbonate of soda needs an acidic ingredient in the recipe, such as yoghurt, buttermilk, lemon or vinegar.', 'Do not add extra raising agent hoping for a taller cake; too much can cause a bitter taste or collapse.', 'Keep containers tightly closed, dry and within their best-before dates.', 'Follow the recipe when substituting because the balance of acid and raising agent matters.'], fact: 'A simple freshness check for baking powder is to stir a little into hot water; it should fizz actively. Replace it if the reaction is weak.' },
    { title: 'Rescue common baking problems', intro: 'A cake that sinks or pastry that shrinks is usually giving you a clue about what happened.', steps: ['A sunken cake may have been underbaked, overmixed after flour was added, or exposed to an early oven-door opening.', 'Tough pastry is often caused by too much handling or too much liquid. Keep everything cool and handle lightly.', 'Dry cake may be overbaked or have too much flour. Check the oven temperature and weigh ingredients next time.', 'If a bake browns too quickly, tent loosely with foil if the recipe allows and continue baking until safely cooked.', 'Write a quick note about your oven and pan so the next attempt is easier.'], fact: 'Ovens can run hotter or cooler than their dial suggests. An inexpensive oven thermometer can reveal the difference.' }
  ]},
  { id: 'old-fashioned', number: '08', title: 'Granny’s Kitchen: Old-Fashioned Know-How', subtitle: 'Useful traditions worth keeping, with sensible modern safety.', guides: [
    { title: 'A proper pot of stock', intro: 'Stock turns bones, vegetables and simple seasonings into a useful cooking base. It is a technique, not a special purchase.', steps: ['For vegetable stock, use clean trimmings such as carrot ends, celery leaves and onion tops; avoid mouldy or spoiled pieces.', 'For meat or poultry stock, use suitable bones and cover with cold water in a large pot.', 'Add modest amounts of onion, carrot, celery and herbs. Too much cabbage-family veg can dominate the flavour.', 'Bring to a gentle simmer, skim if needed and cook until the flavour is developed.', 'Strain carefully, cool quickly in shallow containers and refrigerate or freeze promptly.'], fact: 'Do not add too much salt to stock if you plan to reduce it later. The flavour becomes more concentrated as water evaporates.' },
    { title: 'Bubble and squeak, potato cakes and hash', intro: 'Cooked potatoes are a brilliant starting point for a second meal. The trick is to dry them a little and let them brown.', steps: ['Mash or roughly chop cold cooked potatoes.', 'Fold in chopped cooked vegetables, spring onion or herbs if you have them.', 'Season and shape into patties. A little flour can help if the mixture is loose.', 'Fry in a lightly oiled pan over medium heat until deeply golden on both sides and hot throughout.', 'Serve with eggs, beans, salad or a spoonful of chutney.'], fact: 'Cold potatoes are easier to shape than freshly boiled hot potatoes. Keep leftovers chilled and use within safe storage times.' },
    { title: 'Make breadcrumbs and use every crumb', intro: 'Dry bread can still be useful. Mouldy bread is different and should be thrown away whole.', steps: ['Tear dry bread into pieces and pulse into crumbs, or grate it carefully.', 'Toast crumbs in a little oil or butter with herbs for a crunchy topping.', 'Use plain crumbs to coat vegetables or make a savoury bake.', 'Freeze extra dry crumbs in a labelled airtight container.', 'If bread shows mould, discard the whole loaf because mould can spread beyond what you can see.'], fact: 'Fresh breadcrumbs and dry breadcrumbs behave differently in recipes. Fresh crumbs hold moisture; dry crumbs add a crunchy texture.' }
  ]},
  { id: 'knife-and-prep', number: '09', title: 'The Calm, Clever Kitchen', subtitle: 'Simple habits that make cooking smoother, safer and less stressful.', guides: [
    { title: 'Set up before you switch on the heat', intro: 'A little preparation prevents frantic chopping while something burns in the pan.', steps: ['Read the recipe once from beginning to end.', 'Wash hands and prepare a clean work surface.', 'Gather ingredients, utensils and pans.', 'Chop and measure what you can before heating oil or water.', 'Keep a scrap bowl nearby and clear spills as you go.'], fact: 'This preparation habit is called mise en place — everything in its place.' },
    { title: 'Make chopping safer and easier', intro: 'A stable board and a sharp, well-maintained knife are safer than a slippery board and a blunt blade.', steps: ['Put a damp cloth or non-slip mat under the chopping board.', 'Use a stable board that is large enough for the ingredient.', 'Keep knife tips and fingers controlled; curl fingertips back in a claw grip.', 'Cut round ingredients in half to create a flat side before slicing.', 'Wash and store knives safely, not loose in a sink full of water.'], fact: 'A blunt knife often needs more force and can slip. Keep knives sharp using a suitable sharpener and store them safely.' },
    { title: 'Clean as you go without mixing risks', intro: 'A tidy kitchen helps you keep track of ingredients and prevents raw-food contamination.', steps: ['Use separate boards or wash and sanitise between raw meat and ready-to-eat foods.', 'Wash hands after handling raw meat, poultry, eggs, rubbish or pets.', 'Clean spills promptly, especially raw meat juices.', 'Change cloths and sponges regularly; allow them to dry between uses.', 'Keep cleaning products away from food and food-preparation surfaces.'], fact: 'Washing raw chicken is not recommended because splashes can spread bacteria around the sink and worktop.' }
  ]},
  { id: 'preserving', number: '10', title: 'Preserve the Good Stuff', subtitle: 'Simple ways to keep flavour for another day.', guides: [
    { title: 'Freeze herbs, citrus and little flavour boosts', intro: 'Small frozen portions make weeknight cooking easier and help use up ingredients before they fade.', steps: ['Chop herbs and freeze in small portions in an ice-cube tray with water or oil.', 'Freeze lemon or lime zest separately in a small sealed container.', 'Freeze tomato paste in teaspoon-sized portions on a tray, then transfer to a labelled bag.', 'Freeze grated ginger in a thin layer so you can break off what you need.', 'Use oil-based frozen cubes in cooked dishes and handle them safely; do not leave them thawing on the counter.'], fact: 'A thin layer freezes and thaws more quickly than a deep container.' },
    { title: 'Quick pickles for extra crunch', intro: 'A simple vinegar pickle can brighten sandwiches, salads and rich meals. This is a refrigerator pickle, not a shelf-stable preserve.', steps: ['Slice clean vegetables such as cucumber, red onion, carrot or radish.', 'Warm equal parts vinegar and water with a little sugar and salt until dissolved; adjust to taste.', 'Pour over the vegetables in a clean heat-safe jar or container.', 'Cool, cover and refrigerate. Keep the vegetables submerged where possible.', 'Use within a short refrigerated period and discard if there are signs of spoilage. Do not store this quick pickle at room temperature.'], fact: 'The sharpness can be adjusted with the vinegar-to-water balance, but changing the recipe does not make it safe for pantry storage.' },
    { title: 'Drying and storing ingredients', intro: 'Dry storage works only when the food is properly dried and protected from moisture and pests.', steps: ['Store dry grains, flour, pulses and spices in clean, sealed containers.', 'Keep containers away from heat, sunlight and damp cupboards.', 'Label decanted ingredients with their name and date.', 'Do not put damp spoons into jars.', 'Check cupboards occasionally for insects, moisture or rancid smells.'], fact: 'A cool, dark cupboard usually protects dry ingredients better than an open shelf beside the cooker.' }
  ]},
  { id: 'troubleshooting', number: '11', title: 'Kitchen Troubleshooting Desk', subtitle: 'Quick fixes for common cooking mishaps.', guides: [
    { title: 'Soup or sauce too thin', intro: 'Choose a thickening method that suits the dish rather than adding lots of flour at once.', steps: ['Simmer uncovered to evaporate some liquid if the ingredients can handle more cooking.', 'Blend a portion of the vegetables or beans and stir it back in.', 'Mix cornflour with cold water until smooth, then stir a little into simmering liquid.', 'For a richer sauce, use a roux made by cooking flour in fat before gradually adding liquid.', 'Allow the sauce a moment to thicken before adding more.'], fact: 'Cornflour thickens as it heats; adding dry powder straight to hot liquid often creates lumps.' },
    { title: 'Food too salty', intro: 'You cannot remove salt once it has dissolved, but you can sometimes rebalance the dish.', steps: ['Increase the unsalted portion of the dish if you have ingredients available.', 'Add unsalted liquid to soups and sauces, then adjust thickness and flavour.', 'Add more vegetables, beans, grains or potatoes if they belong in the dish.', 'A little acid can balance the perception of saltiness, but it does not remove sodium.', 'Avoid adding sugar as a general fix; it can make the dish oddly sweet without solving the problem.'], fact: 'A potato added to a salty soup does not magically pull out the salt. Dilution and adding unsalted ingredients are the reliable fixes.' },
    { title: 'Pasta sticking together', intro: 'Pasta sticks when starch on the surface meets too little water or when cooked pasta sits in a clump.', steps: ['Use a pot large enough for the pasta and plenty of boiling water.', 'Stir well when the pasta first goes in and again during cooking.', 'Cook until just tender, following the packet as a guide.', 'Reserve a mug of pasta water before draining; its starch helps sauce cling.', 'Toss pasta with sauce promptly rather than leaving it to cool in a heap.'], fact: 'Adding oil to the boiling water is not usually helpful; it can leave a slick on the pasta that makes sauce cling less well.' }
  ]},
  { id: 'curious-facts', number: '12', title: 'Did You Know? Little Kitchen Wonders', subtitle: 'The interesting reasons behind everyday kitchen moments.', guides: [
    { title: 'Why onions make you cry', intro: 'Cutting an onion breaks its cells and allows enzymes and sulphur compounds to react, producing an irritating vapour.', steps: ['Use a sharp knife to crush fewer cells.', 'Chill the onion briefly if that makes it easier to cut; do not freeze it solid.', 'Use good ventilation or cut near an extractor fan.', 'Keep your face a little farther from the board.', 'Wash the knife and board after cutting before preparing other foods.'], fact: 'Different onion varieties and growing conditions can affect how strongly they make your eyes water.' },
    { title: 'Why resting meat matters', intro: 'After cooking, the juices and heat inside a piece of meat are still moving. A short rest can make carving easier and reduce juice loss.', steps: ['Cook meat to a safe internal temperature using a food thermometer where appropriate.', 'Move it to a clean plate or board, not the one used for raw meat.', 'Rest larger cuts loosely covered for an appropriate time.', 'Keep food hot while resting and do not leave it at room temperature for extended periods.', 'Slice across the grain where suitable for a more tender bite.'], fact: 'Resting improves texture. For meat, check the centre with a food thermometer and use a temperature-and-time combination appropriate to the cut.' },
    { title: 'Why a pinch of salt can help sweet food', intro: 'A small amount of salt can balance sweetness and make other flavours seem clearer.', steps: ['Add a tiny pinch to chocolate, caramel, porridge or some baked goods where the recipe allows.', 'Taste before adding more; the aim is balance, not a salty dessert.', 'Use flaky salt as a finishing touch when texture and small bursts of flavour are wanted.', 'Remember that salted butter and other ingredients already contribute salt.', 'For dietary needs, follow the person’s requirements and omit it when necessary.'], fact: 'Salt can reduce the perception of bitterness and sharpen some flavours, which is why a little can make chocolate taste more rounded.' }
  ]}
  ,{ id: 'grow-more', number: '13', title: 'Grow More, Waste Less', subtitle: 'A practical home-growing guide, from windowsills and pots to small gardens and saving seeds.', guides: [
    { title: 'Start a useful windowsill herb garden', intro: 'A sunny windowsill can provide fresh flavour without needing a garden. Start with a few herbs you actually cook with.', steps: ['Choose a bright spot with several hours of light; turn pots regularly so growth stays even.', 'Use pots with drainage holes and a saucer, with fresh multipurpose compost.', 'Try parsley, chives, mint or basil; keep mint in its own pot because it spreads.', 'Water when the surface begins to dry, rather than leaving roots standing in water.', 'Harvest little and often, taking outer leaves or small sprigs without stripping the plant.'], fact: 'Mint is vigorous and is usually easier to manage in a separate container.' },
    { title: 'Wait a minute, don’t bin it. Bury it.', intro: 'A little rhyme for turning suitable vegetable scraps into a useful soil habit. This is a simple form of trench composting — not every scrap belongs in the ground, and it is not the same as regrowing a whole vegetable.', steps: ['Choose a spare patch or a deep container of soil, away from actively growing roots.', 'Chop clean fruit and vegetable scraps into small pieces so they break down more quickly.', 'Bury them roughly 20–30 cm deep where practical, then cover completely with soil.', 'Do not bury meat, fish, dairy, cooked oily food, pet waste or diseased plants; these can attract pests or create hygiene problems.', 'Keep the spot marked and allow the scraps to break down before planting directly above it. In pots, use a proper composting system instead of burying scraps in a crowded root zone.'], fact: 'The rhyme is memorable, but safe composting matters: bury suitable plant scraps deeply, keep pests out and never treat fresh buried scraps as finished compost.' },
    { title: 'Regrow lettuce from a living base', intro: 'A romaine or cos lettuce base can sometimes produce a little fresh leaf growth. It is a bonus, not a replacement for a full new lettuce.', steps: ['Keep a firm base about 3–4 cm tall after using the leaves.', 'Stand it cut-side up in a shallow dish with only the bottom touching a little water.', 'Place in bright indirect light and refresh the water daily.', 'When new leaves appear, pot into compost with the base partly above the surface.', 'Harvest a few tender leaves if growth continues; sow seed for a dependable full crop.'], fact: 'Loose-leaf lettuce is usually better grown from seed and harvested leaf by leaf; not every shop-bought lettuce base will regrow well.' },
    { title: 'Regrow celery from its base', intro: 'A fresh celery heart can sometimes produce new central leaves and roots, especially in mild conditions.', steps: ['Keep the bottom 5–7 cm of a fresh celery bunch.', 'Stand it base-down in a shallow dish with a little water covering only the bottom.', 'Place somewhere bright and cool, away from harsh midday sun; change the water daily.', 'When new leaves and roots appear, plant into a deep pot with moist, free-draining compost.', 'Keep evenly watered and harvest outer stems only if the plant establishes well.'], fact: 'Regrowth from a supermarket base is variable. A strong, full-size celery plant is more reliably grown from seed or a young plant.' },
    { title: 'Grow ginger from a fresh rhizome', intro: 'Ginger is a warm-season, slow-growing plant that can do well in a wide pot indoors or in a warm sheltered spot.', steps: ['Choose a plump, firm piece of fresh ginger with visible buds or “eyes”.', 'If needed, cut into pieces with at least one healthy bud each and let cut surfaces dry for a day.', 'Lay the rhizome just below the surface of moist, free-draining compost with buds facing upwards.', 'Keep warm, humid and in bright indirect light; avoid cold conditions and waterlogging.', 'Be patient: shoots can take several weeks, and rhizomes need a long warm growing season before harvesting.'], fact: 'In cool climates, start ginger indoors in spring and keep it warm. It is a tropical plant, not a quick windowsill crop.' },
    { title: 'Grow sweet-potato slips', intro: 'Sweet potatoes grow from shoots called slips, not from ordinary potato eyes. They need warmth and a long growing season.', steps: ['Choose a healthy sweet potato and place it partly submerged in water or horizontally on moist compost in a warm, bright place.', 'Wait for shoots to grow several inches long and develop leaves.', 'Twist or cut off healthy shoots and stand their lower ends in water until roots form.', 'Plant rooted slips into warm soil or a large container after all danger of cold has passed.', 'Give them sun, warmth, space and steady moisture; harvest only when the growing season is long enough and leaves begin to yellow.'], fact: 'Sweet potatoes are frost-sensitive. In a cool climate they need a warm greenhouse, conservatory or sheltered summer growing position to have a realistic chance.' },
    { title: 'Regrow spring onions from the root ends', intro: 'Spring onions are one of the simplest kitchen scraps to regrow for extra green growth.', steps: ['Keep the white root ends with a little stem attached.', 'Stand them root-down in a shallow glass with just the roots covered by water.', 'Place in a bright spot and change the water daily.', 'When green shoots appear, snip some for garnish or plant the roots into compost for a longer-lasting crop.', 'Treat regrowth as a bonus harvest; the new shoots may be thinner than the original onions.'], fact: 'Regrowing scraps is a fun way to get extra leaves, but it does not create an endless supply of full-size vegetables.' },
    { title: 'Grow salad leaves in a pot or window box', intro: 'Loose-leaf lettuce, rocket and mustard greens can be grown in containers and harvested as needed.', steps: ['Choose a wide container with drainage and fill with compost.', 'Sow seeds thinly following the packet depth and spacing.', 'Keep compost evenly moist, not waterlogged.', 'Give plants light and some shade in hot weather to reduce bolting.', 'Pick outer leaves while the centre continues growing; sow another small batch every few weeks for a succession.'], fact: 'Cut-and-come-again harvesting works best with loose-leaf varieties; do not remove the growing centre.' },
    { title: 'Grow tomatoes in containers', intro: 'A sunny patio, balcony or sheltered spot can support a productive tomato plant in a large pot.', steps: ['Choose a compact bush variety for a pot, or a cordon variety if you can provide a tall support.', 'Use a large container with drainage and quality compost.', 'Place in the sunniest sheltered position available and protect from cold nights.', 'Water consistently at the soil level; irregular watering can contribute to split fruit.', 'Feed with a tomato fertiliser once flowering and fruiting begin, following its label.'], fact: 'Tomatoes need warmth, sun, steady watering and support appropriate to their variety.' },
    { title: 'Grow potatoes in bags or large tubs', intro: 'Potatoes can be grown in a deep container, making them an option for patios and small spaces.', steps: ['Choose a potato variety suited to container growing and use certified seed potatoes.', 'Use a deep potato bag or large tub with drainage holes.', 'Add compost, plant seed potatoes and cover as directed for the variety.', 'As shoots grow, add more compost around stems while keeping leaves exposed.', 'Water regularly and harvest according to the variety and the plant’s growth stage.'], fact: 'Never use potatoes from the supermarket as a guaranteed seed source; certified seed potatoes reduce disease risk.' },
    { title: 'Grow garlic from a clove', intro: 'Garlic is a slow crop that can grow in a deep pot or a garden bed with good drainage.', steps: ['Buy planting garlic or suitable healthy bulbs rather than relying on treated cooking bulbs.', 'Separate the cloves shortly before planting and keep their papery skins intact.', 'Plant each clove point-up at the depth and spacing recommended for your climate and variety.', 'Keep the soil weed-free and water during dry spells without waterlogging.', 'Harvest when the lower leaves turn yellow and dry; cure bulbs in an airy sheltered place.'], fact: 'Planting seasons vary by variety and climate; check the planting window for the variety you choose.' },
    { title: 'Make more plants from kitchen-friendly cuttings', intro: 'Some herbs can be propagated from healthy stems, giving you more plants for very little cost.', steps: ['Take a healthy, non-flowering stem from mint, basil or rosemary.', 'Remove leaves from the lower part of the stem.', 'Place the lower stem in clean water or a suitable propagation medium, depending on the herb.', 'Keep it bright but out of harsh direct sun and refresh water regularly if using water.', 'Pot up once roots are established and allow the plant to settle before harvesting.'], fact: 'Not every herb roots equally well in water; rosemary often roots more reliably in a propagation medium.' },
    { title: 'Compost scraps safely and use them well', intro: 'Composting can turn suitable plant scraps into a useful soil improver while reducing household waste.', steps: ['Use fruit and vegetable scraps, coffee grounds, tea leaves and dry leaves in a suitable compost system.', 'Balance moist green material with dry brown material such as torn cardboard or dry leaves.', 'Avoid meat, fish, dairy and cooked oily food in a basic open garden compost heap because they attract pests.', 'Keep the pile damp like a wrung-out sponge and turn it when practical.', 'Use finished, mature compost as a soil improver, not as a complete substitute for potting compost.'], fact: 'Composting rules vary between open heaps, sealed systems and council food-waste collections.' },
    { title: 'Save seeds from suitable crops', intro: 'Seed saving can be rewarding, but not every vegetable produces seed that grows true to the parent plant.', steps: ['Start with open-pollinated or heirloom varieties rather than F1 hybrids if you want similar offspring.', 'Choose healthy, disease-free plants and allow seed heads or pods to mature fully.', 'Dry seeds thoroughly before storing them.', 'Label each packet with crop, variety and harvest year.', 'Store in a cool, dry, dark place and test older seed with a small germination trial.'], fact: 'Seeds from F1 hybrid plants may grow, but the next generation can vary considerably.' },
    { title: 'Grow food through the seasons', intro: 'A small growing calendar helps you choose crops suited to the weather rather than fighting the season.', steps: ['In cooler months, look at hardy leaves, broad beans and garlic where locally suitable.', 'In spring, start salad leaves, radishes, peas and herbs as temperatures allow.', 'In warm months, grow tomatoes, beans, courgettes and herbs with regular watering.', 'In autumn, consider hardy leaves, garlic and crops suited to overwintering in your area.', 'Use local seed packets and climate guidance because sowing dates differ by region and microclimate.'], fact: 'A sheltered balcony can be warmer than an exposed garden, while a shaded courtyard can be much cooler.' },
    { title: 'Keep pests away without harming pollinators', intro: 'Check plants regularly and use the least disruptive control that works.', steps: ['Inspect the underside of leaves and new shoots before pests spread.', 'Remove small numbers of aphids by hand or with a gentle water spray where appropriate.', 'Encourage biodiversity with suitable flowers and avoid disturbing beneficial insects.', 'Use barriers such as mesh where they suit the crop and allow ventilation.', 'If using any garden treatment, check the label, crop approval, timing and pollinator warnings exactly.'], fact: 'Ladybirds, hoverfly larvae and lacewings are natural predators of aphids.' },
    { title: 'How can you cut mustard?', intro: 'A little kitchen wordplay belongs in a cookbook — and mustard greens really can be cut for repeated harvests.', steps: ['Grow mustard greens in a container or bed with moist, fertile soil.', 'When leaves are large enough to use, cut a few outer leaves with clean scissors.', 'Leave the central growing point intact so the plant can produce more leaves.', 'Harvest young leaves for a milder flavour; older leaves become stronger and pepperier.', 'Sow small batches at intervals and protect plants from pests such as flea beetles.'], fact: 'The phrase “cut the mustard” means to meet the required standard. In the garden, cut the outer leaves and let the plant keep growing.' }
  ]},
  { id: 'ingredient-encyclopedia', number: '14', title: 'The Ingredient Encyclopedia', subtitle: 'A growing A–Z guide to choosing, storing, preparing and substituting everyday ingredients.', guides: [
    { title: 'Beans and lentils', intro: 'Affordable pantry staples with different textures and cooking needs.', steps: ['Rinse dried pulses and check for debris.', 'Soak beans when the packet or variety recommends it; lentils often need no soaking.', 'Boil dried kidney beans vigorously for at least 10 minutes, then simmer until completely tender; never rely on a slow cooker alone for raw kidney beans.', 'Drain and rinse canned beans if you want to reduce their salty liquid.', 'Add acidic ingredients near the end if pulses are taking a long time to soften.'], fact: 'Different lentils cook at different speeds: red lentils soften quickly, while green and brown lentils tend to hold their shape.' },
    { title: 'Herbs and spices', intro: 'Learn when to use fresh herbs, dried herbs and whole spices.', steps: ['Use dried herbs earlier in cooking so they have time to soften and release flavour.', 'Add delicate fresh herbs near the end for a brighter aroma.', 'Toast whole spices briefly in a dry pan where appropriate, watching closely so they do not burn.', 'Store spices airtight, away from heat, light and steam.', 'Smell older spices before using; replace them when their aroma has faded.'], fact: 'Ground spices generally lose their aroma faster than whole spices.' },
    { title: 'Flour, grains and rice', intro: 'A quick guide to the pantry ingredients that form the base of countless dishes.', steps: ['Choose flour according to the job: plain, bread, self-raising or wholemeal.', 'Keep flour dry and sealed; follow the storage instructions on wholegrain flour packaging.', 'Rinse rice only when appropriate to the dish and the packet directions.', 'Use the correct water ratio and cooking method for the rice variety.', 'Cool cooked rice quickly and refrigerate promptly; reheat only once until steaming hot.'], fact: 'Rice varieties differ in starch and texture, so one cooking method does not suit every type.' }
  ]},
  { id: 'seasonal-kitchen', number: '15', title: 'The Seasonal Kitchen', subtitle: 'Flexible ideas for making the most of what is plentiful, affordable and in season.', guides: [
    { title: 'Build a seasonal basket', intro: 'Seasonal eating can be flexible: compare local prices and choose produce that is plentiful where you shop.', steps: ['Check what is in season locally rather than relying on a fixed international calendar.', 'Compare loose and packaged prices per kilogram.', 'Choose two or three vegetables that can work in several meals.', 'Use delicate produce first and save sturdy roots and cabbage for later.', 'Freeze suitable surplus before it spoils.'], fact: 'Seasonality varies by country, weather and growing method; local market prices are a useful reality check.' },
    { title: 'Turn a glut into future meals', intro: 'When fruit or vegetables are plentiful, preserve them safely for later.', steps: ['Sort produce and discard mouldy or badly damaged items.', 'Freeze suitable fruit in portions for smoothies, baking or sauces.', 'Blanch vegetables when recommended before freezing to protect quality.', 'Make fridge pickles only with a tested recipe and keep them refrigerated.', 'Label containers with contents and date.'], fact: 'Freezing preserves food but does not sterilise it; safe handling still matters.' }
  ]},
  { id: 'little-red-almanac', number: '16', title: 'Little Red’s Kitchen Almanac & Wisdom', subtitle: 'Seasonal reminders, useful kitchen wisdom, gentle encouragement and curious food history.', guides: [
    { title: 'A kinder kitchen reset', intro: 'A short reset can make cooking feel more manageable without turning the kitchen into another chore.', steps: ['Clear one useful work surface.', 'Put away ingredients that need chilling.', 'Check what should be used first.', 'Choose one simple meal idea from what you already have.', 'Leave the rest for another day; progress beats perfection.'], fact: 'A small visible reset often makes the next cooking session easier to begin.' },
    { title: 'The little seasonal check-in', intro: 'Use the changing season as a prompt to refresh your pantry and growing plans.', steps: ['Check stored food dates and condition.', 'Review herbs, seeds and growing containers.', 'Choose one seasonal ingredient to try.', 'Make a plan for leftovers before cooking a large batch.', 'Keep notes on what worked for next season.'], fact: 'A simple notebook can become a useful record of planting dates, harvests and favourite recipes.' },
    { title: 'A little wisdom for the table', intro: 'Food is practical, but sharing it can also make ordinary days feel more connected.', steps: ['Make room for different tastes and appetites.', 'Offer choices rather than pressure.', 'Pass on recipes with the changes that made them work for you.', 'Celebrate learning, including the occasional kitchen mishap.', 'Remember that a meal does not need to be elaborate to be generous.'], fact: 'Some of the most useful family recipes are remembered by feel, then improved by writing down the quantities.' }
  ]}

];


const knowledgeSectionImages: Record<string, { src: string; alt: string }> = {
  'ingredient-smarts': { src: 'images/food/photo-1503810473512-f64b56827964.webp', alt: 'Fresh fruit, seeds and ingredients arranged in bowls' },
  'flavour-lab': { src: 'images/food/photo-1701190884222-a2139c70ab84.webp', alt: 'Whole spices and seasonings arranged for cooking' },
  'cooking-methods': { src: 'images/food/photo-1766596737206-214abffe65bf.webp', alt: 'Fresh ingredients and bread arranged on a kitchen counter' },
  'smart-leftovers': { src: 'images/food/photo-1690983323310-3f8e55c9272f.webp', alt: 'A table of varied prepared foods and ingredients' },
  'store-smarter': { src: 'images/food/photo-1762926627752-37e9b6b42a26.webp', alt: 'Shelves stocked with packaged food items and jars' },
  'budget-brilliance': { src: 'images/food/photo-1577048982768-5cb3e7ddfa23.webp', alt: 'Everyday baking and pantry staples arranged on a table' },
  'baking-secrets': { src: 'images/food/photo-1748675993526-d252e5d3baec.webp', alt: 'Flour, whisk and baking ingredients on a work surface' },
  'old-fashioned': { src: 'images/food/photo-1759965670306-f055ff093752.webp', alt: 'Traditional kitchen measuring tools, butter, eggs and oats' },
  'knife-and-prep': { src: 'images/food/photo-1677223080469-871e10af7632.webp', alt: 'A knife and chopped ingredients on a cutting board' },
  'preserving': { src: 'images/food/photo-1525027684690-6de2d445842b.webp', alt: 'Glass jars filled with pickled vegetables' },
  'troubleshooting': { src: 'images/food/photo-1760136874880-7747be5b8d17.webp', alt: 'A finished Swiss roll cake with eggs and baking tools' },
  'curious-facts': { src: 'images/food/photo-1773869910064-b3bf8f0f0d97.webp', alt: 'Fresh herbs and spices arranged for cooking' },
  'grow-more': { src: 'images/food/photo-1687592847050-65b620684c9f.webp', alt: 'A young edible green plant growing in a pot' },
  'ingredient-encyclopedia': { src: 'images/food/photo-1769424052115-1631279ce8e7.webp', alt: 'Fresh herbs and red chillies in a bowl' },
  'seasonal-kitchen': { src: 'images/food/photo-1495107334309-fcf20504a5ab.webp', alt: 'Open green fields and countryside in the United Kingdom' },
  'little-red-almanac': { src: 'images/food/photo-1571211931381-7078b4203efc.webp', alt: 'Fresh green leaves arranged in a bowl' },
};

function getCookbookVisitorId() {
  try {
    let id = localStorage.getItem('little-red-community-visitor-v1');
    if (!id) {
      const randomId = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2) + Date.now();
      id = 'visitor-' + randomId;
      localStorage.setItem('little-red-community-visitor-v1', id);
    }
    return id;
  } catch {
    return 'visitor-' + Math.random().toString(36).slice(2) + Date.now();
  }
}

function getCookbookVisitSessionId() {
  const key = 'little-red-cookbook-visit-session-id-v1';
  try {
    let id = sessionStorage.getItem(key);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(key, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

function App() {
  const [authUser, setAuthUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [guestMode, setGuestMode] = useState(true); // Public browsing is the default; accounts remain optional.
  const [isCommunityModerator, setIsCommunityModerator] = useState(false);
  useEffect(() => {
    let alive = true;
    if (!authUser?.id) { setIsCommunityModerator(false); return () => { alive = false; }; }
    supabase.from('community_moderators').select('user_id').eq('user_id', authUser.id).maybeSingle()
      .then(({ data, error }) => { if (alive) setIsCommunityModerator(!!data && !error); });
    return () => { alive = false; };
  }, [authUser?.id]);
  useEffect(() => {
    let alive = true;
    let authEventObserved = false;
    let restoreFinished = false;
    const finishLoading = () => {
      if (alive && !restoreFinished) {
        restoreFinished = true;
        setAuthLoading(false);
      }
    };
    // Subscribe before restoring the saved session. Otherwise a fast sign-in event
    // can be overwritten by an older getSession() result that resolves afterwards.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventObserved = true;
      if (!alive) return;
      setAuthUser(session?.user ?? null);
      finishLoading();
    });
    const safetyTimer = window.setTimeout(() => {
      // Never leave the visitor trapped on the loading screen if session storage
      // or the auth service stalls. A late session result can still sign them in.
      finishLoading();
    }, 4000);
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!alive || authEventObserved) return;
      if (error) console.warn('Could not restore Supabase session:', error.message);
      setAuthUser(data.session?.user ?? null);
    }).catch(error => {
      if (alive && !authEventObserved) {
        console.warn('Supabase session restore failed:', error);
        setAuthUser(null);
      }
    }).finally(() => {
      finishLoading();
      window.clearTimeout(safetyTimer);
    });
    return () => {
      alive = false;
      window.clearTimeout(safetyTimer);
      subscription.unsubscribe();
    };
  }, []);
  useEffect(() => {
    if (authLoading) return;
    const visitorId = getCookbookVisitorId();
    const sessionKey = 'little-red-cookbook-visit-session-v1:' + (authUser?.id || 'guest');
    const pendingValue = 'pending:' + visitorId;
    try {
      const previous = sessionStorage.getItem(sessionKey);
      if (previous === visitorId || previous === pendingValue) return;
      sessionStorage.setItem(sessionKey, pendingValue);
    } catch {}
    void Promise.resolve(supabase.rpc('cookbook_register_user', { p_visitor_id: visitorId }))
      .then(({ error }) => {
        try {
          if (error) {
            if (sessionStorage.getItem(sessionKey) === pendingValue) sessionStorage.removeItem(sessionKey);
          } else {
            sessionStorage.setItem(sessionKey, visitorId);
          }
        } catch {}
        if (error) console.warn('Cookbook visit could not be recorded:', error.message);
      })
      .catch(error => {
        try {
          if (sessionStorage.getItem(sessionKey) === pendingValue) sessionStorage.removeItem(sessionKey);
        } catch {}
        console.warn('Cookbook visit could not be recorded:', error);
      });
  }, [authLoading, authUser?.id]);
  const [seasonalMotion, setSeasonalMotion] = useState<boolean>(() => {
    try { return localStorage.getItem('little-red-seasonal-motion') !== 'off'; }
    catch { return true; }
  });
  useEffect(() => {
    try { localStorage.setItem('little-red-seasonal-motion', seasonalMotion ? 'on' : 'off'); } catch {}
  }, [seasonalMotion]);
  const compactPlayerDefault = typeof window !== 'undefined' && window.innerWidth <= 520;
  const [favoriteMusicOpen, setFavoriteMusicOpen] = useState(true);
  const [favoriteMusicSize, setFavoriteMusicSize] = useState<'tiny' | 'small' | 'large'>(() => compactPlayerDefault ? 'tiny' : 'small');
  const [favoriteMusicWidth, setFavoriteMusicWidth] = useState(() => compactPlayerDefault ? 130 : 340);
  const [favoriteMusicHeight, setFavoriteMusicHeight] = useState(() => compactPlayerDefault ? 110 : 290);
  const [favoriteMusicPosition, setFavoriteMusicPosition] = useState<{ x: number; y: number } | null>(null);
  const [favoriteMusicPrefsReady, setFavoriteMusicPrefsReady] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);
  const [musicReady, setMusicReady] = useState(false);
  const [musicPlaylist, setMusicPlaylist] = useState('cooking');
  const [musicPosition, setMusicPosition] = useState<{ x: number; y: number } | null>(null);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [installStatus, setInstallStatus] = useState('');
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareStatus, setShareStatus] = useState('');
  const [translationStatus, setTranslationStatus] = useState('Choose a language to translate this page.');
  const [pageAudioBusy, setPageAudioBusy] = useState(false);
  useEffect(() => {
    const captureInstall = (event: Event) => { event.preventDefault(); setInstallPrompt(event); };
    const installed = () => { setInstallPrompt(null); setInstallStatus('Cookbook installed successfully. Find it on your home screen.'); };
    window.addEventListener('beforeinstallprompt', captureInstall);
    window.addEventListener('appinstalled', installed);
    return () => { window.removeEventListener('beforeinstallprompt', captureInstall); window.removeEventListener('appinstalled', installed); };
  }, []);
  const handleInstall = async () => {
    if (!installPrompt) {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true;
      if (isStandalone) { setInstallStatus('The cookbook is already installed on this device.'); return; }
      setInstallModalOpen(true);
      return;
    }
    try {
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      setInstallStatus(choice?.outcome === 'accepted'
        ? 'Installation started. Look for the cookbook on your home screen.'
        : 'Installation was not completed. You can try again whenever you like.');
    } catch {
      setInstallModalOpen(true);
    } finally {
      setInstallPrompt(null);
    }
  };
  const shareCookbookLink = typeof window !== 'undefined' ? window.location.href : 'https://gigglelootcoin.github.io/Little-Reds-Big-Cookbook-And-AI-Helper/';
  const shareQrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=12&data=${encodeURIComponent(shareCookbookLink)}`;
  const copyCookbookLink = async () => {
    try {
      await navigator.clipboard.writeText(shareCookbookLink);
      setShareStatus('Cookbook link copied. Ready to paste and share.');
    } catch {
      setShareStatus('Copy is unavailable in this browser. Select the link above and copy it.');
    }
  };
  const openNativeShare = async () => {
    if (!navigator.share) {
      setShareStatus('Your browser does not offer the share menu. Use COPY LINK instead.');
      return;
    }
    try {
      await navigator.share({ title: 'Little Red’s Big Cookbook and AI Helper', text: 'Come and explore Little Red’s Big Cookbook by LittleRedBigSmile.', url: shareCookbookLink });
      setShareStatus('Share menu opened.');
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') setShareStatus('The share menu could not be opened. You can still copy the link.');
    }
  };
  const musicDrag = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number } | null>(null);
  const favoriteMusicDrag = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number } | null>(null);
  const favoriteMusicResize = useRef<{ pointerId: number; startX: number; startY: number; width: number; height: number } | null>(null);
  const favoriteMusicFrame = useRef<HTMLIFrameElement | null>(null);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('little-red-favourite-music-v2') || 'null');
      if (saved && typeof saved === 'object') {
        const savedWidth = Number.isFinite(saved.width) ? saved.width : (window.innerWidth <= 520 ? 130 : 340);
        const savedHeight = Number.isFinite(saved.height) ? saved.height : (window.innerWidth <= 520 ? 110 : 290);
        const migrateOldMobileDefault = window.innerWidth <= 520 && (!saved.size || saved.size === 'tiny') && savedWidth > 130;
        const width = Math.max(120, Math.min(window.innerWidth - 16, migrateOldMobileDefault ? 130 : savedWidth));
        const height = Math.max(100, Math.min(window.innerHeight - 16, migrateOldMobileDefault ? 110 : savedHeight));
        setFavoriteMusicWidth(width);
        setFavoriteMusicHeight(height);
        const savedSize = ['tiny','small','large'].includes(saved.size) ? saved.size : migrateOldMobileDefault ? 'tiny' : width <= 190 && height <= 140 ? 'tiny' : width >= 360 || height >= 330 ? 'large' : 'small';
        setFavoriteMusicSize(savedSize as 'tiny' | 'small' | 'large');
        if (Number.isFinite(saved.x) && Number.isFinite(saved.y)) setFavoriteMusicPosition({
          x: Math.max(0, Math.min(window.innerWidth - width, saved.x)),
          y: Math.max(0, Math.min(window.innerHeight - height, saved.y))
        });
        if (saved.open === false) setFavoriteMusicOpen(false);
      }
    } catch {}
    setFavoriteMusicPrefsReady(true);
  }, []);
  useEffect(() => {
    if (!favoriteMusicPrefsReady) return;
    try {
      localStorage.setItem('little-red-favourite-music-v2', JSON.stringify({
        width: favoriteMusicWidth, height: favoriteMusicHeight, size: favoriteMusicSize,
        x: favoriteMusicPosition?.x ?? null, y: favoriteMusicPosition?.y ?? null,
        open: favoriteMusicOpen
      }));
    } catch {}
  }, [favoriteMusicPrefsReady, favoriteMusicWidth, favoriteMusicHeight, favoriteMusicSize, favoriteMusicPosition, favoriteMusicOpen]);
  useEffect(() => {
    const keepPlayerVisible = () => {
      const width = Math.max(120, Math.min(window.innerWidth - 16, favoriteMusicWidth));
      const height = Math.max(100, Math.min(window.innerHeight - 16, favoriteMusicHeight));
      setFavoriteMusicWidth(width);
      setFavoriteMusicHeight(height);
      setFavoriteMusicPosition(current => current ? {
        x: Math.max(0, Math.min(window.innerWidth - width, current.x)),
        y: Math.max(0, Math.min(window.innerHeight - height, current.y))
      } : null);
    };
    window.addEventListener('resize', keepPlayerVisible);
    return () => window.removeEventListener('resize', keepPlayerVisible);
  }, [favoriteMusicWidth, favoriteMusicHeight]);
  function resizeFavoriteMusic(size: 'tiny' | 'small' | 'large') {
    // Tiny must remain genuinely compact on narrow Android screens; CSS must not force it back to the default size.
    const width = Math.max(size === 'tiny' ? 120 : 200, Math.min(window.innerWidth - 16, size === 'tiny' ? 130 : size === 'small' ? 320 : 380));
    const height = Math.max(size === 'tiny' ? 100 : 190, Math.min(window.innerHeight - 16, size === 'tiny' ? 110 : size === 'small' ? 270 : 330));
    setFavoriteMusicSize(size);
    setFavoriteMusicWidth(width);
    setFavoriteMusicHeight(height);
    setFavoriteMusicPosition(current => current ? {
      x: Math.max(0, Math.min(window.innerWidth - width, current.x)),
      y: Math.max(0, Math.min(window.innerHeight - height, current.y))
    } : null);
  }
  const musicPlaylists = {
    love: { title: 'Love Songs By LittleRedBigSmile', id: 'PLP6Bh2QOhlDM', url: 'https://www.youtube.com/playlist?list=PLP6Bh2QOhlDM' },
    puff: { title: 'Puff On This! Playlist By LittleRedBigSmile', id: 'PLL6ycCI-V4bw', url: 'https://www.youtube.com/playlist?list=PLL6ycCI-V4bw' },
    beats: { title: 'Instrumentals & Beats By LittleRedBigSmile', id: 'PLJFApLzOaNXQ', url: 'https://www.youtube.com/playlist?list=PLJFApLzOaNXQ' },
    cooking: { title: 'A Few Instrumental Favourites', id: 'PLcbzv8SnAXwg', url: 'https://www.youtube.com/playlist?list=PLcbzv8SnAXwg' },
    healing: { title: 'Healing Frequencies By LittleRedBigSmile', id: 'PLdsayy-nZWw8', url: 'https://www.youtube.com/playlist?list=PLdsayy-nZWw8' },
    christmas: { title: 'Red’s Original Christmas Songs', id: 'PLKPBHrxHnFNo', url: 'https://www.youtube.com/playlist?list=PLKPBHrxHnFNo' },
  };
  const activeMusicPlaylist = musicPlaylists[musicPlaylist as keyof typeof musicPlaylists];

  const welcomeBackLines = [
    "Lovely to see you again. What would you like to make today?",
    "Back for another little kitchen adventure? Come on in.",
    "Your kitchen missed you. Fancy making something brilliant?",
    "Ready for another round of delicious mischief?",
    "Pull up a chair. There's always room for one more good idea.",
    "Back in the kitchen, where the good stuff happens!"
  ];
  const [welcomeBackLine] = useState(() => welcomeBackLines[Math.floor(Math.random() * welcomeBackLines.length)]);
  const getDailyDateKey = () => {
    const d = new Date();
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth()+1).padStart(2,'0') + '-' + String(d.getUTCDate()).padStart(2,'0');
  };
  // UTC keeps the daily feature identical for visitors around the world.
  const [dailyDateKey, setDailyDateKey] = useState(getDailyDateKey);
  useEffect(() => {
    const refreshDailyDate = () => {
      const latestDate = getDailyDateKey();
      setDailyDateKey(currentDate => currentDate === latestDate ? currentDate : latestDate);
    };
    const now = new Date();
    const nextMidnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 2);
    const timer = window.setTimeout(refreshDailyDate, Math.max(1000, nextMidnight - now.getTime()));
    // Mobile browsers can suspend long midnight timers; poll the UTC date as a safety net.
    const refreshInterval = window.setInterval(refreshDailyDate, 60_000);
    window.addEventListener('focus', refreshDailyDate);
    window.addEventListener('pageshow', refreshDailyDate);
    document.addEventListener('visibilitychange', refreshDailyDate);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(refreshInterval);
      window.removeEventListener('focus', refreshDailyDate);
      window.removeEventListener('pageshow', refreshDailyDate);
      document.removeEventListener('visibilitychange', refreshDailyDate);
    };
  }, [dailyDateKey]);
  const dailyDateParts = dailyDateKey.split('-').map(Number);
  const dailyDayNumber = Math.floor(Date.UTC(dailyDateParts[0], dailyDateParts[1] - 1, dailyDateParts[2]) / 86400000);
  // Daily features are a long, date-ordered queue, not a short modulo loop.
  // The first new queue begins on 14 December 2026. Earlier recipe-based daily picks
  // are excluded so the expanded inspiration queue starts with fresh titles.
  const normaliseDailyName = (name: string) => String(name || '').trim().toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const nonMealRecipeIds = new Set(['apple', 'pancakes', 'banana-bread', 'molten-lava-cake', 'molten_lava_cake', 'cinnamon-apple-dumplings']);
  const dessertNamePattern = /\b(cake|lava|molten|crumble|pudding|dessert|sweet treat|brownie|cookie|biscuit|tart|pastry|churros|crepe|cr[eê]pe|ladoo|baklava|brigadeiro)\b/i;
  const dailySweetNamePattern = /\b(cake|crumble|pudding|dessert|brownie|cookie|biscuit|tart|pastry|churros|crepe|cr[eê]pe|ladoo|baklava|brigadeiro|ice cream|frozen yoghurt|parfait|overnight oats|chia|custard|cr[eè]me|panna cotta|mousse|fruit fool|eton mess|banoffee|trifle|jelly|posset|semolina|tapioca|sorbet|cheesecake|fudge|chocolate|oat bars|oat bites|energy balls|cereal treats|coconut ice|truffles|rocky road|fridge cake|lemon bars|fridge squares|fruit salad|flapjack|sponge|cupcakes|fairy cakes|drizzle|cinnamon rolls|chelsea buns|hot cross buns|welsh cakes|shortbread|jam tarts|treacle tart|apple pie|cherry pie|galette|pancake|doughnut|macaroon|blondie|muffin|granola bar|banana bread|fruit pops|sweet rice|mochi|dorayaki|taiyaki|daifuku|castella|hotteok|yakgwa|bingsu|sticky rice|khanom|bua loy|che ba mau|banh flan|halo halo|bibingka|leche flan|turon|ube halaya|kutsinta|sapin sapin|cassava cake|buko pandan|klepon|onde onde|pandan chiffon|kue lapis|pisang goreng|cendol|tangyuan|sesame balls|egg tarts|red bean buns|almond tofu|mango pudding|mooncakes|gulab jamun|jalebi|rasmalai|kheer|kulfi|halwa|modak|payasam|mysore pak|shrikhand|peda|soan papdi|sheer khurma|zarda|falooda|kunafa|maamoul|basbousa|qatayef|turkish delight|revani|muhallabia|chebakia|sellou|ghriba|om ali|koeksisters|melktert|peppermint chocolate|chin chin|puff puff|coconut candy|tres leches|alfajores|dulce de leche|arroz con leche|beijinho|quindim|cocada|conchas|pan de elote|buñuelos|picarones|suspiro|mazamorra|chocotorta|medialunas|pastel de nata|kladdkaka|aebleskiver|tiramisu|sfogliatelle|clafoutis|tarte tatin|caneles|madeleines|sachertorte|dobos torte|paczki|kolache|pavlova|lamingtons|vanilla slice|afghan biscuits|cannoli|cannolo)\b/i;
  // These source collections also contain savoury bakes, salads and breakfast plates.
  // Keep those out of the dedicated dessert slot even when a name contains a sweet keyword.
  const dailySavouryNamePattern = /\b(savoury|salad|soup|curry|stew|pizza|pasta|quiche|wraps?|sandwich(?:es)?|hummus|raita|coleslaw|focaccia|flatbread|naan|pita|pretzels?|soda bread|potato farls|cheese scones|cheese muffins|spinach and feta|vegetable past(?:y|ies)|sausage rolls?|baked samosas|potato wedges|fried rice|noodles|omelette|tortilla|shakshuka|falafel|chickpea|tomato|cucumber|three bean|tuna and sweetcorn|mezze|breakfast|bircher|muesli)\b/i;
  // Daily cards only draw from complete recipes with their own bundled HD food photo.
  // Idea-only titles are excluded because they have no verified matching photograph.
  const dailySavouryCandidates = [...recipeData, ...stuffedDishes].filter(recipe => {
    const name = String(recipe.name || '');
    return Boolean(recipe.image) && !dessertNamePattern.test(name) && !dailySweetNamePattern.test(name);
  });
  const dailySweetCandidates = [...sweetTreats, ...recipeData].filter(recipe => {
    const name = String(recipe.name || '');
    return Boolean(recipe.image) && dailySweetNamePattern.test(name) && !dailySavouryNamePattern.test(name);
  });
  const dailySavouryNames = [...new Set(dailySavouryCandidates.map(recipe => String(recipe.name || '').trim()).filter(Boolean))];
  const dailySweetNames = [...new Set(dailySweetCandidates.map(recipe => String(recipe.name || '').trim()).filter(Boolean))];
  const dailyRotationStartDay = Math.floor(Date.UTC(2026, 11, 14) / 86400000);
  const dailyRotationIndex = Math.max(0, dailyDayNumber - dailyRotationStartDay);
  // Build the homepage slideshow from the locally bundled, high-resolution finished-dish
  // photographs. Four new photographs are shown each day; the 28-photo rotation provides
  // seven non-overlapping daily sets and never relies on third-party image hosts at viewing time.
  const dailyEditorialPhotoPool = [
    { image: appImage('images/food/photo-1540420773420-3366772f4999.webp'), title: 'Fresh ideas, full of flavour', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1739790397103-f1736c44235a.webp'), title: 'Something lovely for the table', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1696177004990-d565c634f935.webp'), title: 'A little colour, a lot of flavour', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1630564510761-a560db92a09b.webp'), title: 'Good food, beautifully made', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1673021889619-0677506b56ac.webp'), title: 'A plate full of possibility', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1540189549336-e6e99c3679fe.webp'), title: 'Comfort food, made special', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1565299624946-b28f40a0ae38.webp'), title: 'A fresh idea for today', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1565299507177-b0ac66763828.webp'), title: 'Big flavour, little fuss', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1555939594-58d7cb561ad1.webp'), title: 'Gather round for something lovely', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1551183053-bf91a1d81141.webp'), title: 'Fresh from the kitchen', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1476224203421-9ac39bcb3327.webp'), title: 'A new favourite in the making', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1490645935967-10de6ba17061.webp'), title: 'Colour and crunch on your plate', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1512621776951-a57141f2eefd.webp'), title: 'A delicious little inspiration', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1546069901-ba9599a7e63c.webp'), title: 'Everyday food, elevated', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1504674900247-0877df9cc836.webp'), title: 'Something worth slowing down for', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1498837167922-ddd27525d352.webp'), title: 'A bright idea for your kitchen', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1543353071-873f17a7a088.webp'), title: 'Golden moments, good food', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1565958011703-44f9829ba187.webp'), title: 'Make room for something lovely', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1484723091739-30a097e8f929.webp'), title: 'A fresh take on a favourite', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1525351484163-7529414344d8.webp'), title: 'A little kitchen inspiration', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1509440159596-0249088772ff.webp'), title: 'Lovely things start with good food', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1513104890138-7c749659a591.webp'), title: 'Bring a little flavour to the day', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1547592180-85f173990554.webp'), title: 'A table worth gathering around', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1511690743698-d9d85f2fbf38.webp'), title: 'Your next delicious idea', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1771962525063-bffd5f4b0b25.webp'), title: 'A bright, refreshing idea', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1483918793747-5adbf82956c4.webp'), title: 'Fruit, colour and a fresh start', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1769279412284-eb8b20e8ec47.webp'), title: 'A cosy cup for a slower moment', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
    { image: appImage('images/food/photo-1758705206938-a196ac3ae3bb.webp'), title: 'A fresh sip for the table', eyebrow: 'TODAY’S FOOD INSPIRATION', copy: 'A little inspiration for the next lovely thing you make.', recipe: null },
  ];
  // Seven non-overlapping sets mean all four featured food photographs change each day.
  const dailyEditorialBatchOffset = ((dailyDayNumber % Math.floor(dailyEditorialPhotoPool.length / 4)) * 4) - dailyDayNumber;
  const dailyEditorialPhotos = Array.from({ length: 4 }, (_, offset) => {
    const index = ((dailyDayNumber + offset + dailyEditorialBatchOffset) % dailyEditorialPhotoPool.length + dailyEditorialPhotoPool.length) % dailyEditorialPhotoPool.length;
    return dailyEditorialPhotoPool[index];
  });
  const dailyHeroSlides = [
    { image: appImage('images/cookbook-cover-original.png'), title: 'Little Red’s Big Cookbook', eyebrow: 'THE ORIGINAL EDITION', copy: 'A beautiful collection of food, ideas and inspiration by LittleRedBigSmile.', recipe: null, cover: true },
    ...dailyEditorialPhotos.map(slide => ({ ...slide, cover: false }))
  ];
  // Exact-title photographs for the currently queued daily features.
  // Keep these independent: a dish image can never be reused for the sweet card.
  // Daily selections always use the exact bundled photo attached to their recipe.
  const dailyKnownRecipeByName = new Map(data.map(recipe => [normaliseDailyName(recipe.name), recipe]));
  const makeDailyInspiration = (name: string, kind: 'dish' | 'sweet', index: number): any => {
    const knownRecipe = dailyKnownRecipeByName.get(normaliseDailyName(name));
    if (!knownRecipe || !knownRecipe.image) {
      throw new Error('Daily ' + kind + ' is missing its verified recipe photograph: ' + name);
    }
    return { ...knownRecipe, isInspirationOnly: false, illustrativeImage: false };
  };
  const createFreshDailyConcept = (kind: 'dish' | 'sweet', index: number) => {
    const conceptIndex = Math.max(0, index - (kind === 'sweet' ? dailySweetNames.length : dailySavouryNames.length));
    const savouryStyles = ['West African', 'Jamaican', 'Mexican', 'Peruvian', 'Brazilian', 'Indian', 'Sri Lankan', 'Nepalese', 'Thai', 'Vietnamese', 'Japanese', 'Korean', 'Chinese', 'Filipino', 'Indonesian', 'Malaysian', 'Turkish', 'Lebanese', 'Moroccan', 'Ethiopian', 'Greek', 'Italian', 'Spanish', 'Polish', 'Georgian', 'Persian', 'Caribbean', 'Egyptian', 'South African', 'Ghanaian'];
    const savouryIngredients = ['chickpea', 'red lentil', 'pumpkin', 'aubergine', 'mushroom', 'sweet potato', 'white fish', 'chicken', 'beef', 'tofu', 'black bean', 'butternut squash', 'spinach', 'cauliflower', 'prawn', 'cassava', 'plantain', 'coconut', 'peanut', 'tomato', 'green banana', 'rice', 'corn', 'okra', 'yam', 'cabbage', 'green pea', 'turkey', 'pork', 'tamarind'];
    const savouryFormats = ['rice bowl', 'noodle dish', 'slow-cooked stew', 'spiced curry', 'filled flatbread', 'savoury bake', 'warming soup', 'grilled plate', 'one-pot meal', 'golden fritters'];
    const sweetStyles = ['Japanese', 'Korean', 'Thai', 'Vietnamese', 'Filipino', 'Indonesian', 'Malaysian', 'Chinese', 'Indian', 'Pakistani', 'Persian', 'Turkish', 'Moroccan', 'Egyptian', 'West African', 'South African', 'Brazilian', 'Mexican', 'Peruvian', 'French', 'Italian', 'Portuguese', 'Greek', 'Swedish', 'Australian', 'Caribbean'];
    const sweetFlavours = ['mango and coconut', 'black sesame', 'pistachio and rose', 'cardamom and milk', 'tamarind and pineapple', 'banana and cinnamon', 'passionfruit', 'ube and vanilla', 'cocoa and hazelnut', 'orange blossom', 'coconut and pandan', 'lemon and almond', 'date and walnut', 'guava and lime', 'strawberry and cream', 'sweet potato and ginger', 'coffee and caramel', 'sesame and honey', 'rice and saffron', 'peanut and chocolate'];
    const sweetFormats = ['rice pudding', 'steamed cake', 'filled pastry', 'chilled dessert cup', 'griddle cake', 'custard tart', 'sweet fritters', 'layered pudding', 'coconut sweets', 'fruit cake'];
    const styles = kind === 'sweet' ? sweetStyles : savouryStyles;
    const ingredients = kind === 'sweet' ? sweetFlavours : savouryIngredients;
    const formats = kind === 'sweet' ? sweetFormats : savouryFormats;
    const combinationsPerStyle = ingredients.length * formats.length;
    const styleIndex = Math.floor(conceptIndex / combinationsPerStyle);
    const ingredientIndex = Math.floor(conceptIndex / formats.length) % ingredients.length;
    const formatIndex = conceptIndex % formats.length;
    // When the curated dish queue has no valid entry, use a real, bundled
    // soup photograph with the matching dish title rather than rendering a blank
    // feature card or pairing an unrelated slideshow image.
    const name = styleIndex < styles.length
      ? 'Original ' + styles[styleIndex] + ' ' + ingredients[ingredientIndex] + ' ' + formats[formatIndex]
      : 'Original International ' + (kind === 'sweet' ? 'Sweet Treat ' : 'Savoury Dish ') + dailyDateKey;
    // Keep both daily cards visually complete with locally bundled category-matched serving inspiration.
    const image = appImage(kind === 'sweet' ? 'images/food/photo-1565958011703-44f9829ba187.webp' : 'images/food/photo-1504674900247-0877df9cc836.webp');
    return {
      id: 'daily-original-' + kind + '-' + dailyDateKey,
      name,
      region: 'Original international-inspired creation',
      time: null,
      servings: 4,
      image,
      intro: 'A brand-new original idea for today. Ask Your AI Helper to develop it into a complete recipe.',
      isInspirationOnly: true,
      illustrativeImage: true,
      aiPrompt: 'Invent a new, original international-inspired ' + (kind === 'sweet' ? 'sweet treat' : 'savoury dish') + ' called "' + name + '". It must be a fresh creation, not a renamed version of a familiar recipe. Provide 4 servings, sensible quantities, clear steps, preparation and cooking times, useful substitutions and food-safety notes. Do not claim it is a traditional dish. Follow the cookbook’s established ingredient and equipment rules and use practical hob or conventional-oven methods.'
    };
  };
  const dailySavouryPool = dailySavouryNames.map((name, index) => makeDailyInspiration(name, 'dish', index));
  const dailySweetPool = dailySweetNames.map((name, index) => makeDailyInspiration(name, 'sweet', index));

  // Remember daily picks locally so returning visitors never see a title repeat
  // simply because the date index wrapped or the recipe pool was reordered.
  // Each category has its own history; today's selection remains stable on rerenders.
  const chooseDailyWithoutRepeats = (pool: any[], category: 'dish' | 'sweet') => {
    if (!pool.length) throw new Error('The daily ' + category + ' recipe pool is empty.');
    const storageKey = 'little-red-daily-history-v2-' + category;
    const todayKey = dailyDateKey;
    const previouslyUsed = new Set<string>();
    let history: Array<{ day: string; name: string }> = [];
    try {
      const stored = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(stored)) history = stored.filter(item => item && typeof item.day === 'string' && typeof item.name === 'string');
    } catch { history = []; }
    history.forEach(item => previouslyUsed.add(normaliseDailyName(item.name)));
    // This treat was featured in an earlier version and must not return as a daily pick.
    if (category === 'sweet') previouslyUsed.add(normaliseDailyName('Easy Turkish-Style Baklava'));
    const todaysPick = history.find(item => item.day === todayKey);
    if (todaysPick) {
      const existing = pool.find(recipe => normaliseDailyName(recipe.name) === normaliseDailyName(todaysPick.name));
      if (existing) return existing;
    }
    const start = dailyRotationIndex % pool.length;
    let selected = pool.find((recipe, offset) => {
      const index = (start + offset) % pool.length;
      return !previouslyUsed.has(normaliseDailyName(pool[index].name));
    });
    if (!selected) {
      // If a visitor has exhausted the current collection, avoid a dishonest repeat:
      // choose a date-seeded new title and ask the AI helper to write the full recipe.
      const freshIndex = dailyRotationIndex + pool.length;
      selected = createFreshDailyConcept(category, freshIndex);
    }
    history = history.filter(item => item.day !== todayKey);
    history.push({ day: todayKey, name: selected.name });
    history = history.slice(-1000);
    try { window.localStorage.setItem(storageKey, JSON.stringify(history)); } catch { /* private browsing may block storage */ }
    return selected;
  };
  const kitchenDishOfDay = chooseDailyWithoutRepeats(dailySavouryPool, 'dish');
  const sweetTreatOfDay = chooseDailyWithoutRepeats(dailySweetPool, 'sweet');
  const dailyDishKey = normaliseDailyName(kitchenDishOfDay.name);
  if (!kitchenDishOfDay.image || !sweetTreatOfDay.image ||
      dailySweetNamePattern.test(kitchenDishOfDay.name) ||
      dailySavouryNamePattern.test(sweetTreatOfDay.name) ||
      dailyDishKey === normaliseDailyName(sweetTreatOfDay.name)) {
    throw new Error('Daily feature selection failed its photo/category validation.');
  }
  const openDailyFeature = (recipe: any) => {
    void trackCookbookUse();
    if (recipe.isInspirationOnly) {
      setPage('assistant');
      void ask(recipe.aiPrompt);
      return;
    }
    setActive(recipe);
    setServings(recipe.servings || 4);
  };
  const welcomeName = String(authUser?.user_metadata?.full_name || authUser?.user_metadata?.name || authUser?.user_metadata?.display_name || "there").trim().split(/\s+/)[0] || "there";
  const [heroSlide, setHeroSlide] = useState(0);
  useEffect(() => { setHeroSlide(0); }, [dailyDayNumber]);
  const [page, setPage] = useState(() => new URLSearchParams(window.location.search).has('kitchen') ? 'public-kitchen' : 'home'),
    [menuOpen, setMenuOpen] = useState(false),
    [gallery, setGallery] = useState<GalleryImage[]>([]),
    [galleryReady, setGalleryReady] = useState(false),
    [query, setQuery] = useState(''),
    [region, setRegion] = useState('All'),
    [ingredients, setIngredients] = useState(''),
    [active, setActive] = useState<any>(null),
    [servings, setServings] = useState(4),
    [saved, setSaved] = useState<string[]>(() => { try { const value = JSON.parse(localStorage.getItem('little-red-cookbook-saved-v1') || '[]'); return Array.isArray(value) ? value.filter((item: any) => typeof item === 'string') : []; } catch { return []; } }),
    [myRecipes, setMyRecipes] = useState<any[]>(() => { try { const value = JSON.parse(localStorage.getItem('little-red-cookbook-my-recipes-v1') || '[]'); return Array.isArray(value) ? value.filter((item: any) => item && typeof item.id === 'string' && typeof item.name === 'string').map((item: any) => item.custom && typeof item.image === 'string' && (item.image.includes('recipe-roasted-vegetables.jpg') || item.image.includes('photo-1547592180')) ? { ...item, image: '' } : item) : []; } catch { return []; } }),
    [recipeDraftName, setRecipeDraftName] = useState(''),
    [recipeDraftRegion, setRecipeDraftRegion] = useState('My kitchen'),
    [recipeDraftTime, setRecipeDraftTime] = useState('30'),
    [recipeDraftServings, setRecipeDraftServings] = useState('4'),
    [recipeDraftIngredients, setRecipeDraftIngredients] = useState(''),
    [recipeDraftSteps, setRecipeDraftSteps] = useState(''),
    [recipeDraftNotes, setRecipeDraftNotes] = useState(''),
    [recipeDraftCollection, setRecipeDraftCollection] = useState('My favourites'),
    [editingRecipeId, setEditingRecipeId] = useState(''),
    [recipeCollectionFilter, setRecipeCollectionFilter] = useState('All'),
    [input, setInput] = useState(''),
    [dockInput, setDockInput] = useState(''),
    [busy, setBusy] = useState(false),
    [voice, setVoice] = useState(true),
    [voiceSpeaking, setVoiceSpeaking] = useState(false),
    [listening, setListening] = useState(false),
    [handsFree, setHandsFree] = useState(false),
    [language, setLanguage] = useState(() => { try { return localStorage.getItem('little-red-cookbook-language-v1') || 'en-GB'; } catch { return 'en-GB'; } }),
    [speechStatus, setSpeechStatus] = useState('Ready. Spoken replies do not require a voice-model download.'),
    [selectedVoice, setSelectedVoice] = useState(() => { try { const saved = localStorage.getItem('little-red-cookbook-voice-v1'); return typeof saved === 'string' && saved.startsWith('gemini:') && GEMINI_TTS_VOICE_IDS.has(saved.slice(7)) ? saved : 'gemini:Aoede'; } catch { return 'gemini:Aoede'; } }),
    [imagePrompt, setImagePrompt] = useState(''),
    [generatedImage, setGeneratedImage] = useState(''),
    [imageBusy, setImageBusy] = useState(false),
    [imageProgress, setImageProgress] = useState(''),
    [imageError, setImageError] = useState(''),
    [imageFallbackUrl, setImageFallbackUrl] = useState(''),
    [allowCommunityImageFallback, setAllowCommunityImageFallback] = useState(false),
    [cameraFile, setCameraFile] = useState<File | null>(null),
    [cameraPreview, setCameraPreview] = useState(''),
    [cameraBusy, setCameraBusy] = useState(false),
    [cameraQuestion, setCameraQuestion] = useState('What ingredients and items can you identify? What can I make with them?'),
    [chat, setChat] = useState<any[]>(() => { try { const value = JSON.parse(localStorage.getItem('little-red-cookbook-chat-v1') || 'null'); if (Array.isArray(value) && value.length) return value.slice(-100); } catch {} return [
      {
        role: 'assistant',
        content:
          'Hello! I’m Red’s AI Helper. Ask me about ingredients, recipes, quantities, cooking, everyday questions, ideas or anything you’re curious about.',
      },
    ]; });
  const [offlineMode, setOfflineMode] = useState(() => { try { return localStorage.getItem('little-red-cookbook-offline-mode-v1') === 'true'; } catch { return false; } });
  const [networkOnline, setNetworkOnline] = useState(() => typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => { const online = () => setNetworkOnline(true); const offline = () => setNetworkOnline(false); window.addEventListener('online', online); window.addEventListener('offline', offline); return () => { window.removeEventListener('online', online); window.removeEventListener('offline', offline); }; }, []);
  const [chatSessions, setChatSessions] = useState<any[]>(() => {
    try {
      const value = JSON.parse(localStorage.getItem('little-red-cookbook-chat-history-v2') || '[]');
      return Array.isArray(value) ? value.filter((item: any) => item && typeof item.id === 'string' && Array.isArray(item.messages)) : [];
    } catch { return []; }
  });
  const [activeChatId, setActiveChatId] = useState(() => {
    try { return localStorage.getItem('little-red-cookbook-active-chat-v2') || 'chat-' + Date.now(); }
    catch { return 'chat-' + Date.now(); }
  });
  const [historySearch, setHistorySearch] = useState('');
  const [memoryDraft, setMemoryDraft] = useState('');
  const [memories, setMemories] = useState<string[]>(() => {
    try {
      const value = JSON.parse(localStorage.getItem('little-red-cookbook-memories-v1') || '[]');
      return Array.isArray(value) ? value.filter((item: any) => typeof item === 'string').slice(0,100) : [];
    } catch { return []; }
  });
  const [memoryEnabled, setMemoryEnabled] = useState(() => {
    try { return localStorage.getItem('little-red-cookbook-memory-enabled-v1') !== 'false'; } catch { return true; }
  });
  const [memoryCloudReady, setMemoryCloudReady] = useState(false);
  const [memoryCloudStatus, setMemoryCloudStatus] = useState('ON THIS DEVICE');
  // When a recipe opens, bring its detail view into the visible viewport.
  // This prevents phone users from missing content rendered further down the page.
  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => {
      const detail = document.querySelector('.detail');
      if (detail) detail.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [active]);
  // Keep the cookbook masthead and primary navigation at the top whenever
  // the app opens or a section changes. Scrolling the <main> into view here
  // hides the header, which makes the site appear to start halfway down.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [page]);
  const lastMemoryUserIdRef = useRef<string | null>(null);
  useEffect(() => {
    let active = true;
    if (authLoading) return () => { active = false; };
    setMemoryCloudReady(false);
    if (!authUser?.id) {
      if (lastMemoryUserIdRef.current) {
        setMemories([]);
        lastMemoryUserIdRef.current = null;
      }
      setMemoryCloudStatus('ON THIS DEVICE · SIGN IN TO SYNC');
      return () => { active = false; };
    }
    lastMemoryUserIdRef.current = authUser.id;
    setMemories([]);
    setMemoryCloudStatus('SYNCING YOUR PRIVATE MEMORY…');
    supabase.from('ai_memories').select('memory').eq('user_id', authUser.id)
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          console.warn('Private AI memory could not sync:', error.message);
          setMemoryCloudReady(false);
          setMemoryCloudStatus('SYNC PAUSED · SIGN IN AGAIN TO RETRY');
          return;
        }
        const cloud = (data || []).map((row: any) => row.memory).filter((value: any) => typeof value === 'string').slice(0, 100);
        setMemories(cloud);
        setMemoryCloudReady(true);
        setMemoryCloudStatus('PRIVATE ACCOUNT MEMORY · SYNCED');
      });
    return () => { active = false; };
  }, [authUser?.id, authLoading]);

  const [publicVisitCount, setPublicVisitCount] = useState<number | null>(null);
  const [publicUseCount, setPublicUseCount] = useState<number | null>(null);
  const [onlineNowCount, setOnlineNowCount] = useState<number | null>(null);
  useEffect(() => {
    let mounted = true;
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let tabKey = '';
    try {
      tabKey = sessionStorage.getItem('little-red-cookbook-presence-tab') || `cookbook-${crypto.randomUUID()}`;
      sessionStorage.setItem('little-red-cookbook-presence-tab', tabKey);
    } catch {
      tabKey = `cookbook-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }
    channel = supabase.channel('little-reds-big-cookbook-online', { config: { presence: { key: tabKey } } });
    channel.on('presence', { event: 'sync' }, () => {
      if (!mounted || !channel) return;
      setOnlineNowCount(Object.keys(channel.presenceState()).length);
    });
    channel.subscribe(async status => {
      if (!mounted || !channel) return;
      if (status === 'SUBSCRIBED') {
        try {
          await channel.track({ online_at: new Date().toISOString(), app: 'little-reds-big-cookbook' });
          setOnlineNowCount(Object.keys(channel.presenceState()).length);
        } catch { setOnlineNowCount(null); }
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
        setOnlineNowCount(null);
      }
    });
    return () => {
      mounted = false;
      if (channel) {
        void channel.untrack();
        void supabase.removeChannel(channel);
      }
    };
  }, []);
  useEffect(() => {
    let active = true;
    const loadCounters = async () => {
      const visitSessionId = getCookbookVisitSessionId();
      const [visitResult, actionResult] = await Promise.all([
        supabase.rpc('cookbook_record_visit', { p_session_id: visitSessionId }),
        supabase.rpc('cookbook_counter', { p_key: 'actions', p_increment: false }),
      ]);
      if (!active) return;
      if (!visitResult.error && Number.isFinite(Number(visitResult.data))) setPublicVisitCount(Number(visitResult.data));
      else console.warn('Could not load cookbook visit total:', visitResult.error?.message || 'No counter value returned');
      if (!actionResult.error && Number.isFinite(Number(actionResult.data))) setPublicUseCount(Number(actionResult.data));
      else console.warn('Could not load cookbook action total:', actionResult.error?.message || 'No counter value returned');
    };
    void loadCounters();
    return () => { active = false; };
  }, []);
  const handsFreeRef = useRef(false);
  const askLockRef = useRef(false);
  const recognitionRef = useRef<any>(null);
  const speechPlaybackActiveRef = useRef(false);
  const micNetworkRetriesRef = useRef(0);
  const voiceAudioContextRef = useRef<AudioContext | null>(null);
  const voiceAudioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const voiceAudioElementRef = useRef<HTMLAudioElement | null>(null);
  const voiceAudioUrlRef = useRef<string | null>(null);
  const speechRequestRef = useRef(0);
  function stopVoicePlayback() {
    speechPlaybackActiveRef.current = false;
    try { window.speechSynthesis?.cancel(); } catch {}
    const source = voiceAudioSourceRef.current;
    voiceAudioSourceRef.current = null;
    if (source) { source.onended = null; try { source.stop(); } catch {} }
    const audio = voiceAudioElementRef.current;
    voiceAudioElementRef.current = null;
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    const audioUrl = voiceAudioUrlRef.current;
    voiceAudioUrlRef.current = null;
    if (audioUrl) URL.revokeObjectURL(audioUrl);
  }
  function unlockVoicePlayback() {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return false;
    try {
      const context = voiceAudioContextRef.current || new AudioContextClass();
      voiceAudioContextRef.current = context;
      if (context.state === 'suspended') void context.resume();
      const silentBuffer = context.createBuffer(1, 1, context.sampleRate);
      const source = context.createBufferSource();
      const gain = context.createGain();
      gain.gain.value = 0;
      source.buffer = silentBuffer;
      source.connect(gain);
      gain.connect(context.destination);
      source.start(0);
      source.stop(context.currentTime + 0.01);
      return true;
    } catch { return false; }
  }
  useEffect(() => {
    try { localStorage.setItem('little-red-cookbook-language-v1', language); } catch {
      // Keep the selected language for this open session even when storage is unavailable.
    }
  }, [language]);

  useEffect(() => {
    const timer = window.setInterval(() => setHeroSlide(current => (current + 1) % 5), 6500);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    try { localStorage.removeItem('little-red-cookbook-search-gateway-v1'); localStorage.removeItem('little-red-cookbook-liked-ingredients-v1'); localStorage.removeItem('little-red-cookbook-disliked-ingredients-v1'); } catch {}
    readGalleryImages().then(setGallery).catch(() => setGallery([])).finally(() => setGalleryReady(true));
  }, []);
  useEffect(() => { try { localStorage.setItem('little-red-cookbook-saved-v1', JSON.stringify(saved)); } catch {} }, [saved]);
  useEffect(() => { try { localStorage.setItem('little-red-cookbook-my-recipes-v1', JSON.stringify(myRecipes)); } catch {} }, [myRecipes]);
  useEffect(() => { try { localStorage.setItem('little-red-cookbook-chat-v1', JSON.stringify(chat.slice(-100))); } catch {} }, [chat]);
  useEffect(() => {
    try { localStorage.setItem('little-red-cookbook-memories-v1', JSON.stringify(memories)); } catch {}
  }, [memories]);
  useEffect(() => {
    if (!authUser?.id || !memoryCloudReady || !memories.length) return;
    const rows = memories.map(memory => ({ user_id: authUser.id, memory }));
    supabase.from('ai_memories').upsert(rows, { onConflict: 'user_id,memory', ignoreDuplicates: true })
      .then(({ error }) => {
        if (error) { console.warn('AI memory sync failed:', error.message); setMemoryCloudStatus('SYNC PAUSED · DEVICE COPY KEPT'); }
        else setMemoryCloudStatus('PRIVATE ACCOUNT MEMORY · SYNCED');
      });
  }, [memories, authUser?.id, memoryCloudReady]);
  useEffect(() => {
    try {
      localStorage.setItem('little-red-cookbook-memory-enabled-v1', String(memoryEnabled));
      localStorage.setItem('little-red-cookbook-active-chat-v2', activeChatId);
    } catch {}
  }, [memoryEnabled, activeChatId]);
  useEffect(() => {
    if (!activeChatId || !chat.length) return;
    const firstUser = chat.find((message: any) => message.role === 'user');
    // Do not create empty history entries for a fresh chat or after the user clears history.
    if (!firstUser) return;
    setChatSessions(current => {
      const title = firstUser.content?.replace(/^📷 Photo shared: /, '').trim().slice(0,72) || 'Conversation';
      const existing = current.find((item: any) => item.id === activeChatId);
      const session = { id: activeChatId, title: existing?.title && existing.title !== 'New conversation' ? existing.title : title, createdAt: existing?.createdAt || Date.now(), updatedAt: Date.now(), messages: chat.slice(-300) };
      return [session, ...current.filter((item: any) => item.id !== activeChatId)].slice(0,100);
    });
  }, [chat, activeChatId]);
  useEffect(() => {
    try { localStorage.setItem('little-red-cookbook-chat-history-v2', JSON.stringify(chatSessions)); } catch {
      // Browser storage is finite; retain the newest conversations if space is tight.
      try { localStorage.setItem('little-red-cookbook-chat-history-v2', JSON.stringify(chatSessions.slice(0,20))); } catch {}
    }
  }, [chatSessions]);
  useEffect(() => {
    setSpeechStatus('Audio playback is ready. No voice download is needed.');
    return () => {
      speechRequestRef.current += 1;
      stopVoicePlayback();
      const audioContext = voiceAudioContextRef.current;
      voiceAudioContextRef.current = null;
      if (audioContext && audioContext.state !== 'closed') void audioContext.close().catch(() => {});
    };
  }, []);
  useEffect(() => {
    const attachLanguageChange = () => {
      const select = document.querySelector<HTMLSelectElement>('.goog-te-combo');
      if (!select || (select as any).__redBound) return;
      (select as any).__redBound = true;
      select.addEventListener('change', () => {
        const code = select.value || 'en';
        const locale = code === 'pt' ? 'pt-BR' : code === 'zh-CN' ? 'zh-CN' : code === 'en' ? 'en-GB' : code;
        setLanguage(locale);
        setTranslationStatus(code === 'en' ? 'Page language set to English.' : 'Page translated. Spoken reading uses your selected neural voice.');
      });
    };
    (window as any).googleTranslateElementInit = () => {
      const google = (window as any).google;
      if (google?.translate?.TranslateElement) {
        new google.translate.TranslateElement({ pageLanguage:'en', includedLanguages:'es,fr,de,it,pt,nl,pl,ar,hi,zh-CN,ja,ko,ru,tr,sv,is,no,da,fi,fo,el,uk,vi,tl,sw,ur,bn,th,ro,fa', autoDisplay:false, layout:google.translate.TranslateElement.InlineLayout.SIMPLE }, 'google_translate_element');
        attachLanguageChange();
      }
    };
    if (!(window as any).google?.translate?.TranslateElement && !document.querySelector('script[data-red-google-translate]')) {
      const script = document.createElement('script');
      script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      script.dataset.redGoogleTranslate = 'true';
      script.onerror = () => setTranslationStatus('The translation service could not load. Check your connection and try again.');
      document.head.appendChild(script);
    } else if ((window as any).google?.translate?.TranslateElement) {
      (window as any).googleTranslateElementInit();
    }
    const timer = window.setInterval(attachLanguageChange, 700);
    return () => window.clearInterval(timer);
  }, []);
  function stopSpokenAudio() {
    speechRequestRef.current += 1;
    speechPlaybackActiveRef.current = false;
    stopVoicePlayback();
    setVoiceSpeaking(false); setPageAudioBusy(false); setSpeechStatus('Speech stopped.');
    if (handsFreeRef.current && !listening) window.setTimeout(() => mic(), 250);
  }
  function interruptAndListen() {
    if (!handsFreeRef.current) return;
    speechRequestRef.current += 1;
    speechPlaybackActiveRef.current = false;
    stopVoicePlayback();
    setVoiceSpeaking(false);
    setSpeechStatus('Your turn — listening now.');
    window.setTimeout(() => {
      if (handsFreeRef.current && !recognitionRef.current && !askLockRef.current) mic();
    }, 180);
  }
  function previewSelectedVoice() {
    unlockVoicePlayback();
    const selectedGeminiVoice = selectedVoice.startsWith('gemini:')
      ? GEMINI_TTS_VOICES.find(item => item.name === selectedVoice.slice(7))
      : null;
    const previewName = (selectedGeminiVoice?.name || 'selected') + ' online neural voice';
    void speakReply('Hello! This is a preview of ' + previewName + '. You can change your conversation language at any time.', language, true);
  }
  function makeSpeechFriendly(raw: string) {
    return String(raw || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/\bhttps?:\/\/\S+/gi, ' ')
      // Keep the human-readable label from Markdown links; discard the target URL.
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/^\s{0,3}#{1,6}\s*/gm, '')
      .replace(/^\s*>\s?/gm, '')
      .replace(/^\s*(?:[-*+]\s+|\d+[.)]\s+)/gm, '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/__(.*?)__/g, '$1')
      .replace(/[*_~`]/g, '')
      .replace(/<[^>]*>/g, ' ')
      // Remove symbols, emoji and markup punctuation while preserving natural spoken wording.
      .replace(/[^\p{L}\p{M}\p{N}\s.,!?;:'"’“”()–—-]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  async function speakReply(text: string, locale = language, preview = false) {
    if (!voice && !handsFreeRef.current && !preview) return;
    const clean = makeSpeechFriendly(text).slice(0, 4200);
    if (!clean) return;
    if (String(locale || language).startsWith('runic-')) {
      setSpeechStatus('Runic text is displayed in writing. Spoken replies are available in English (UK) for now.');
      if (handsFreeRef.current) window.setTimeout(() => mic(), 900);
      return;
    }
    const requestId = ++speechRequestRef.current;
    stopVoicePlayback();
    speechPlaybackActiveRef.current = true;
    setVoiceSpeaking(true);
    setSpeechStatus('Preparing your spoken reply…');

    const finishSpeech = (status: string) => {
      if (requestId !== speechRequestRef.current) return;
      speechPlaybackActiveRef.current = false;
      setVoiceSpeaking(false);
      setPageAudioBusy(false);
      setSpeechStatus(status);
      if (handsFreeRef.current) window.setTimeout(() => mic(), 500);
    };

    const playAudioElement = async (audioBlob: Blob, engineLabel: string) => {
      if (requestId !== speechRequestRef.current) return;
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audio.preload = 'auto';
      audio.setAttribute('playsinline', '');
      voiceAudioElementRef.current = audio;
      voiceAudioUrlRef.current = audioUrl;
      setSpeechStatus('Playing ' + engineLabel + ' through the device audio player…');
      await new Promise<void>((resolve, reject) => {
        let playbackStarted = false;
        let startTimer = 0;
        const cleanup = () => {
          if (startTimer) window.clearTimeout(startTimer);
          audio.onplaying = null;
          audio.onended = null;
          audio.onerror = null;
          if (voiceAudioElementRef.current === audio) voiceAudioElementRef.current = null;
          if (voiceAudioUrlRef.current === audioUrl) voiceAudioUrlRef.current = null;
          URL.revokeObjectURL(audioUrl);
        };
        audio.onplaying = () => {
          playbackStarted = true;
          if (startTimer) window.clearTimeout(startTimer);
          startTimer = 0;
        };
        audio.onended = () => {
          cleanup();
          finishSpeech('Spoken reply complete.');
          resolve();
        };
        audio.onerror = () => {
          cleanup();
          reject(new Error('The device audio player could not decode this neural voice recording.'));
        };
        startTimer = window.setTimeout(() => {
          if (playbackStarted) return;
          cleanup();
          reject(new Error('The device audio player did not start playback.'));
        }, 8000);
        void audio.play().catch(error => {
          cleanup();
          reject(error instanceof Error ? error : new Error('The device blocked audio playback.'));
        });
      });
    };

    const playAudioBlob = async (audioBlob: Blob, engineLabel: string) => {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContextClass) throw new Error('Web Audio is unavailable.');
        const context = voiceAudioContextRef.current || new AudioContextClass();
        voiceAudioContextRef.current = context;
        if (context.state !== 'running') await context.resume();
        if (context.state !== 'running') throw new Error('The browser kept audio playback suspended.');
        const audioBuffer = await context.decodeAudioData(await audioBlob.arrayBuffer());
        if (requestId !== speechRequestRef.current) return;
        const source = context.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(context.destination);
        voiceAudioSourceRef.current = source;
        setSpeechStatus('Speaking with ' + engineLabel + '…');
        source.onended = () => {
          if (voiceAudioSourceRef.current === source) voiceAudioSourceRef.current = null;
          finishSpeech('Spoken reply complete.');
        };
        source.start(0);
      } catch (webAudioError) {
        if (requestId !== speechRequestRef.current) return;
        console.warn('Web Audio playback failed; trying the native audio element:', webAudioError);
        await playAudioElement(audioBlob, engineLabel);
      }
    };

    const recoverSpokenReply = async () => {
      if (requestId !== speechRequestRef.current) return;
      // If the offline model or selected cloud voice fails, try the free
      // configured neural service before falling back to Android's speech engine.
      try {
        setSpeechStatus('Trying the backup online neural voice…');
        const { data } = await api.post('/api/tts', { text: clean, language: locale, voice: 'Aoede' });
        if (requestId !== speechRequestRef.current) return;
        const encoded = String(data?.audioBase64 || '');
        if (!encoded) throw new Error('The backup voice service returned no audio.');
        const binary = atob(encoded);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
        const audioBlob = new Blob([bytes.buffer as ArrayBuffer], { type: data?.mimeType || 'audio/wav' });
        await playAudioBlob(audioBlob, 'backup online neural voice');
        return;
      } catch (onlineError) {
        if (requestId !== speechRequestRef.current) return;
        console.warn('Backup online neural voice unavailable:', onlineError);
      }
      try {
        if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
          throw new Error('The device speech engine is not available.');
        }
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = locale || 'en-GB';
        utterance.rate = 1;
        utterance.onend = () => finishSpeech('Spoken reply complete · device voice backup.');
        utterance.onerror = () => finishSpeech('Voice playback could not start. Tap TEST VOICE NOW and check your media volume.');
        setSpeechStatus('Using the device voice backup…');
        window.speechSynthesis.speak(utterance);
      } catch (deviceError) {
        console.warn('Device speech fallback unavailable:', deviceError);
        finishSpeech('Voice playback is unavailable right now. Check media volume, then tap TEST VOICE NOW to retry.');
      }
    };


    if (selectedVoice.startsWith('gemini:')) {
      const voiceName = selectedVoice.slice(7);
      try {
        if (!GEMINI_TTS_VOICE_IDS.has(voiceName)) throw new Error('That neural voice is not available. Please choose another voice.');
        setSpeechStatus('Creating your ' + voiceName + ' natural neural voice reply…');
        const { data } = await api.post('/api/tts', { text: clean, language: locale, voice: voiceName });
        if (requestId !== speechRequestRef.current) return;
        const encoded = String(data?.audioBase64 || '');
        if (!encoded) throw new Error('The voice service returned no playable audio.');
        const binary = atob(encoded);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
        const audioBlob = new Blob([bytes.buffer as ArrayBuffer], { type: data?.mimeType || 'audio/wav' });
        await playAudioBlob(audioBlob, voiceName + ' online neural voice');
      } catch (error) {
        if (requestId !== speechRequestRef.current) return;
        console.warn('Online neural voice unavailable; trying voice backups:', error);
        await recoverSpokenReply();
      }
      return;
    }

    await recoverSpokenReply();
  }
  function readTranslatedPage() {
    const pageCopy = document.querySelector('.app')?.cloneNode(true) as HTMLElement | null;
    pageCopy?.querySelectorAll('input,textarea,button,select,iframe,script,style').forEach(node => node.remove());
    const textToRead = (pageCopy?.textContent || document.body.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 12000);
    if (!textToRead) { setTranslationStatus('There is no page text to read yet.'); return; }
    const code = document.querySelector<HTMLSelectElement>('.goog-te-combo')?.value || 'en';
    const locale = code === 'pt' ? 'pt-BR' : code === 'zh-CN' ? 'zh-CN' : code === 'en' ? 'en-GB' : code;
    unlockVoicePlayback();
    setLanguage(locale); setPageAudioBusy(true);
    setTranslationStatus('Reading this page with the selected online neural voice.');
    speakReply(textToRead, locale, true);
  }
  const filtered = useMemo(
    () => data.filter(
      r =>
        (region === 'All' || r.region.toLowerCase().includes(region.toLowerCase())) &&
        (r.name + ' ' + r.region + ' ' + r.tags.join(' ') + ' ' + r.ingredients.join(' '))
          .toLowerCase()
          .includes(query.toLowerCase())
    ),
    [region, query]
  );
  const matches = useMemo(() => findIngredientMatches(data, ingredients), [ingredients]);
  const stuffedRecipeCollection = useMemo(() => data.filter(r => Array.isArray(r.tags) && r.tags.includes('stuffed')), []);
  function startNewChat(destination: 'assistant' | 'live' = 'assistant') {
    const id = 'chat-' + Date.now() + '-' + Math.random().toString(36).slice(2,7);
    setActiveChatId(id);
    setChat([{ role: 'assistant', content: 'A fresh conversation, with your saved memories available when memory is switched on. What would you like to talk about?' }]);
    setInput('');
    setPage(destination);
  }
  function openSavedChat(session: any) {
    setActiveChatId(session.id);
    setChat(Array.isArray(session.messages) ? session.messages : []);
    setInput('');
    setPage('assistant');
  }
  function deleteSavedChat(id: string) {
    if (!window.confirm('Delete this saved conversation from this device?')) return;
    setChatSessions(current => current.filter((item: any) => item.id !== id));
    if (id === activeChatId) startNewChat();
  }
  function deleteAllChatHistory() {
    if (!window.confirm('Delete ALL saved conversations and the current chat from this browser on this device? This cannot be undone.')) return;
    const id = 'chat-' + Date.now() + '-' + Math.random().toString(36).slice(2,7);
    setChatSessions([]);
    setActiveChatId(id);
    setChat([{ role: 'assistant', content: 'A fresh conversation. Your previous chat history has been cleared from this browser on this device.' }]);
    setInput('');
    setHistorySearch('');
    try {
      localStorage.removeItem('little-red-cookbook-chat-history-v2');
      localStorage.removeItem('little-red-cookbook-chat-v1');
      localStorage.setItem('little-red-cookbook-active-chat-v2', id);
    } catch {}
  }
  function renameSavedChat(session: any) {
    const title = window.prompt('Rename this conversation', session.title || 'Conversation');
    if (title?.trim()) setChatSessions(current => current.map((item: any) => item.id === session.id ? { ...item, title: title.trim().slice(0,72) } : item));
  }
  function saveMemoryValue(rawValue: string) {
    const value = rawValue.trim().slice(0, 500);
    if (!value) return;
    setMemories(current => current.some(item => item.toLowerCase() === value.toLowerCase()) ? current : [value, ...current].slice(0,100));
    if (authUser?.id) {
      supabase.from('ai_memories').upsert({ user_id: authUser.id, memory: value }, { onConflict: 'user_id,memory', ignoreDuplicates: true })
        .then(({ error }) => { if (error) { console.warn('AI memory could not be saved to the account:', error.message); setMemoryCloudStatus('SYNC PAUSED · DEVICE COPY KEPT'); } });
    }
  }
  function saveMemory() {
    const value = memoryDraft.trim();
    if (!value) return;
    saveMemoryValue(value);
    setMemoryDraft('');
  }
  function removeMemory(value: string) {
    setMemories(current => current.filter(item => item !== value));
    if (authUser?.id) {
      supabase.from('ai_memories').delete().eq('user_id', authUser.id).eq('memory', value)
        .then(({ error }) => { if (error) { console.warn('AI memory deletion could not sync:', error.message); setMemoryCloudStatus('SYNC PAUSED · DEVICE COPY KEPT'); } });
    }
  }
  function clearSavedFavourites() {
    if (!window.confirm('Remove all cookbook favourites saved on this device? Your own recipes will not be deleted.')) return;
    setSaved([]);
  }
  function clearPersonalRecipes() {
    if (!window.confirm('Permanently delete all recipes you created in My Recipe Box on this device? This cannot be undone.')) return;
    setMyRecipes([]);
  }
  function clearSavedMemories() {
    if (!window.confirm('Delete all saved memories from this browser and your signed-in account? This cannot be undone.')) return;
    setMemories([]);
    if (authUser?.id) {
      supabase.from('ai_memories').delete().eq('user_id', authUser.id)
        .then(({ error }) => { if (error) { console.warn('Cloud memories could not be cleared:', error.message); setMemoryCloudStatus('SYNC PAUSED · DEVICE COPY KEPT'); } });
    }
  }
  async function clearGalleryImages() {
    if (!window.confirm('Delete every image saved in My Gallery on this device? This cannot be undone.')) return;
    try {
      const db = await openGalleryDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction('images', 'readwrite');
        tx.objectStore('images').clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
      setGallery([]);
    } catch { alert('The gallery could not be cleared. Please try again.'); }
  }
  function resetSavedVoice() {
    if (!window.confirm('Restore Aoede as the default online neural voice?')) return;
    setSelectedVoice('gemini:Aoede');
    try { localStorage.setItem('little-red-cookbook-voice-v1', 'gemini:Aoede'); } catch {}
  }
  async function trackCookbookUse() {
    try {
      const { data, error } = await supabase.rpc('cookbook_counter', { p_key: 'actions', p_increment: true });
      if (error) throw error;
      if (Number.isFinite(Number(data))) setPublicUseCount(Number(data));
    } catch (error) {
      console.warn('Cookbook activity count could not be updated:', error);
    }
  }
  async function ask(text = input) {
    // AI is available to guests; signing in is optional and never blocks a conversation.
    if (!text.trim() || askLockRef.current) return;
    void trackCookbookUse();
    if (voice || handsFreeRef.current) unlockVoicePlayback();
    askLockRef.current = true;
    const msgs = [...chat, { role: 'user', content: text.trim() }];
    const explicitMemory = text.trim().match(/^(?:please\s+)?(?:remember|don't forget)(?:\s+that)?\s+(.{3,500})$/i);
    if (explicitMemory?.[1]) {
      saveMemoryValue(explicitMemory[1]);
    } else if (memoryEnabled) {
      const preference = text.trim().match(/^(?:I\s+(?:prefer|like|love|dislike|don't like|do not like|usually prefer|always prefer)\b.{2,220}|my\s+(?:favourite|favorite)\s+.{2,220})$/i);
      const sensitive = /\b(?:allerg(?:y|ic|ies)|diagnos(?:is|ed)|medicat(?:ion|ions)|medical|disabilit(?:y|ies)|relig(?:ion|ious)|politic(?:s|al)|sexual|password|bank account|credit card|home address|phone number|trauma|mental health)\b/i;
      if (preference?.[0] && !sensitive.test(preference[0])) saveMemoryValue(preference[0]);
    }
    setChat(msgs);
    setInput('');
    setBusy(true);
    let imagePromptForFallback = '';
    try {
      if (isImageGenerationCapabilityQuestion(text)) {
        const capabilityReply = "Yes. The AI Creative Studio tries its free in-app image generator first. If that provider is unavailable, you can optionally enable the AI Horde community fallback in the studio; that shares the prompt with volunteer workers. If you leave that option off, the studio gives you a separate FreeWebImage alternative instead.";
        setChat(current => [...current, { role: 'assistant', content: capabilityReply }]);
        speakReply(capabilityReply);
        return;
      }
      const imageAction = /\b(generate|create|draw|make|render|design|produce|paint|illustrate)\b/i.test(text);
      const imageSubject = /\b(images?|pictures?|photos?|illustrations?|artworks?|portraits?|wallpapers?|graphics?|visuals?|art)\b/i.test(text);
      const directImageRequest = /\b(show|give|make|create|generate|draw|render|produce|paint)\s+(me\s+)?(an?\s+)?(image|picture|photo|illustration|artwork|portrait|wallpaper|graphic|visual)\b/i.test(text);
      const wantsImage = ((imageAction && imageSubject) || directImageRequest || /\b(can|could|would)\s+you\s+(generate|create|draw|make|render)\s+(images?|pictures?|photos?|artwork|visuals?)\b/i.test(text));
      if (wantsImage) {
        setImageBusy(true);
        setImageProgress('Trying the built-in free image service…');
        imagePromptForFallback = text.trim();
        const imageResult = await api.post('/api/generate-image', { prompt: text.trim(), onProgress: setImageProgress });
        const imageData = imageResult.data?.image;
        const imageUrl = imageResult.data?.imageUrl || (typeof imageData === 'string' && imageData.startsWith('data:') ? imageData : imageData ? 'data:' + (imageResult.data?.mimeType || 'image/png') + ';base64,' + imageData : '');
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
      if (offlineMode || !navigator.onLine) {
        const localAnswer = answerOffline(msgs);
        const offlineReply = localAnswer + '\n\nOffline Helper is active. Live web search and cloud AI need an internet connection, but this answer came from the cookbook’s local tools and stored knowledge.';
        setChat([...msgs, { role: 'assistant', content: offlineReply }]);
        speakReply(offlineReply);
        return;
      }
      const localToolAnswer = answerOfflineIfSupported(msgs);
      if (localToolAnswer) {
        setChat([...msgs, { role: 'assistant', content: localToolAnswer }]);
        speakReply(localToolAnswer);
        return;
      }
      const memoryContext = memoryEnabled && memories.length
        ? [{ role: 'system', content: 'USER-APPROVED SAVED MEMORIES. Use these details only when relevant. Do not claim to remember anything beyond this list and the current conversation. The user can review or delete these memories in the Memory panel.\n' + memories.map(item => '• ' + item).join('\n') }]
        : [];
      const requestMessages = [...memoryContext, ...msgs.slice(-24)];
      const r = await api.post('/api/ask', {
        messages: requestMessages,
        language,
        onChunk: (partial: string) => {
          if (!partial) return;
          setChat([...msgs, { role: 'assistant', content: partial }]);
        },
      });
      const answer =
        r.data?.answer ||
        'Tell me the outcome you want, and I’ll help break it into practical steps.';
      setChat([...msgs, { role: 'assistant', content: answer }]);
      speakReply(answer);
    } catch (e) {
      // Keep technical diagnostics out of the public chat; record them for troubleshooting.
      console.error('Red AI request failed:', e);
      if (imagePromptForFallback) {
        const fallbackUrl = 'https://freewebimage.com/?model=FLUX.2-klein-4B&size=1024x1024&prompt=' + encodeURIComponent(imagePromptForFallback);
        setImagePrompt(imagePromptForFallback);
        setImageFallbackUrl(fallbackUrl);
        setImageError('The built-in image generator is unavailable. Your prompt is ready for the free external generator below.');
        const errorMessage = 'The built-in image service is unavailable right now. I’ve carried your prompt into the AI Creative Studio below. Open FreeWebImage there to create it using its free daily generation.';
        setChat(m => [...m, { role: 'assistant', content: errorMessage }]);
        speakReply(errorMessage);
      } else {
        // Keep an unsuccessful message available for a one-tap/manual retry.
        // Remove only the just-submitted copy from the transcript so retrying
        // cannot silently duplicate the same user message in the conversation.
        setChat(current => {
          const last = current[current.length - 1];
          return last?.role === 'user' && last.content === text.trim() ? current.slice(0, -1) : current;
        });
        setInput(text.trim());
        const localAnswer = answerOffline(msgs);
        const offlineReply = localAnswer + '\n\nThe online connection failed, so I switched to the local Offline Helper. Live web results are unavailable until internet returns. If you need to retry online: I’m having trouble connecting right now. Please try again in a moment.';
        setChat(m => [...m, { role: 'assistant', content: offlineReply }]);
        speakReply(offlineReply);
      }
    } finally {
      askLockRef.current = false;
      setBusy(false);
      setImageBusy(false);
      setImageProgress('');
      // The speech playback completion handler restarts the microphone after the reply is spoken.
    }
  }
  function chooseCameraPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const picker = event.currentTarget;
    const file = picker.files?.[0];
    // Clear the picker so choosing the same photo again still fires onChange.
    picker.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please choose an image from your camera or gallery.');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      alert('That photo is larger than 25 MB. Please choose a smaller image.');
      return;
    }
    if (cameraPreview) URL.revokeObjectURL(cameraPreview);
    setCameraFile(file);
    setCameraPreview(URL.createObjectURL(file));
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
      const r = await api.post('/api/ask-image', { image:prepared.data, mimeType:prepared.mimeType, question:cameraQuestion.trim() || 'Identify what is visible and suggest practical next steps.' });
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
    const content = [active.name, active.region + ' · ' + active.time + ' minutes', active.intro, '', 'CHEF’S NOTE', active.chefTip || '', '', 'INGREDIENTS · ' + servings + ' SERVINGS', ...active.ingredients.map((x: string) => '• ' + scaledIngredient(x, active.servings, servings)), '', 'METHOD', ...active.steps.map((x: string, i: number) => (i+1) + '. ' + x)].join('\n');
    downloadTextFile(safeFileName(active.name) + '.txt', content);
  }
  function downloadConversation() {
    downloadTextFile('red-kitchen-ai-conversation.txt', chat.map(m => (m.role === 'user' ? 'YOU' : 'RED’S AI HELPER') + '\n' + m.content).join('\n\n'));
  }
  async function copyMessage(text: string, messageIndex: number) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const field = document.createElement('textarea');
        field.value = text;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        const copied = document.execCommand('copy');
        field.remove();
        if (!copied) throw new Error('Copy was not available');
      }
      setChat(current => current.map((entry, index) => index === messageIndex ? {...entry, copied: true} : entry));
      window.setTimeout(() => setChat(current => current.map((entry, index) => index === messageIndex ? {...entry, copied: false} : entry)), 1800);
    } catch {
      alert('Could not copy this message. Please try selecting the text manually.');
    }
  }
  async function makeImage() {
    if (!imagePrompt.trim() || imageBusy) return;
    setImageBusy(true);
    setImageError('');
    setImageFallbackUrl('');
    setImageProgress('Trying the built-in free image service…');
    try {
      const r = await api.post('/api/generate-image', { prompt: imagePrompt.trim(), allowCommunityFallback: allowCommunityImageFallback, onProgress: setImageProgress });
      const data = r.data?.image;
      const mime = r.data?.mimeType || 'image/png';
      const dataUrl = r.data?.imageUrl || (typeof data === 'string' && data.startsWith('data:') ? data : data ? 'data:' + mime + ';base64,' + data : '');
      if (!dataUrl) throw new Error(r.data?.error || 'No image was returned.');
      setGeneratedImage(dataUrl);
      setImageFallbackUrl('');
      try {
        const savedImage: GalleryImage = { id: String(Date.now()) + '-' + Math.random().toString(36).slice(2,8), dataUrl, prompt: imagePrompt.trim(), createdAt: Date.now() };
        await writeGalleryImage(savedImage);
        const allImages = await readGalleryImages();
        if (allImages.length > 30) for (const oldImage of allImages.slice(30)) await eraseGalleryImage(oldImage.id);
        setGallery(allImages.slice(0,30));
      } catch (galleryError) { console.warn('Image generated but could not be saved to the local gallery.', galleryError); }
    } catch (e) {
      setImageError(e?.response?.data?.error || e?.message || 'Image generation could not complete. Please try again.');
      setImageFallbackUrl('https://freewebimage.com/?model=FLUX.2-klein-4B&size=1024x1024&prompt=' + encodeURIComponent(imagePrompt.trim()));
    } finally {
      setImageBusy(false);
      setImageProgress('');
    }
  }
  async function importGeneratedImage(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setImageError('Please choose an image file.');
      event.target.value = '';
      return;
    }
    setImageBusy(true);
    setImageError('');
    setImageProgress('Preparing your downloaded image for the local gallery…');
    try {
      const prepared = await imageTools.resizeIfNeeded(file, { maxDimension:1600, maxPixels:2000000, quality:0.88, mimeType:'image/jpeg' });
      const dataUrl = 'data:' + prepared.mimeType + ';base64,' + prepared.data;
      const savedImage: GalleryImage = { id: String(Date.now()) + '-' + Math.random().toString(36).slice(2,8), dataUrl, prompt: 'Imported image: ' + file.name, createdAt: Date.now() };
      await writeGalleryImage(savedImage);
      const allImages = await readGalleryImages();
      if (allImages.length > 30) for (const oldImage of allImages.slice(30)) await eraseGalleryImage(oldImage.id);
      setGallery(allImages.slice(0,30));
      setGeneratedImage(dataUrl);
      setImageFallbackUrl('');
      setImageProgress('');
    } catch (error) {
      setImageError(error instanceof Error ? error.message : 'That image could not be imported.');
    } finally {
      setImageBusy(false);
      setImageProgress('');
      event.target.value = '';
    }
  }
  function mic() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setSpeechStatus('Live voice input is not supported in this browser. Try Chrome on Android or use typed chat.');
      return;
    }
    if (voice || handsFreeRef.current) unlockVoicePlayback();
    if (!handsFreeRef.current || listening || busy || askLockRef.current || speechPlaybackActiveRef.current || recognitionRef.current) return;
    const rec = new SR();
    recognitionRef.current = rec;
    let finalTranscript = '';
    let silenceTimer: number | null = null;
    let submitted = false;
    let canRetry = true;
    let retryDelay = 650;
    const clearSilenceTimer = () => {
      if (silenceTimer !== null) window.clearTimeout(silenceTimer);
      silenceTimer = null;
    };
    const submitUtterance = () => {
      if (submitted || !finalTranscript.trim() || !handsFreeRef.current) return;
      submitted = true;
      clearSilenceTimer();
      const transcript = finalTranscript.trim();
      setSpeechStatus('I heard you. Thinking about that…');
      setInput(transcript);
      try { rec.stop(); } catch {}
      ask(transcript);
    };
    rec.lang = language;
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.onstart = () => {
      setListening(true);
      setSpeechStatus('Listening continuously — speak naturally. I’ll wait for a pause before replying.');
    };
    rec.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex || 0; i < (event.results || []).length; i += 1) {
        const result = event.results[i];
        const phrase = String(result?.[0]?.transcript || '').trim();
        if (!phrase) continue;
        if (result.isFinal) {
          finalTranscript = (finalTranscript + ' ' + phrase).trim();
          micNetworkRetriesRef.current = 0;
          clearSilenceTimer();
          // A short natural pause ends the turn; continuous recognition allows
          // long sentences and pauses inside an utterance without early cut-offs.
          silenceTimer = window.setTimeout(submitUtterance, 1100);
        } else {
          interim = (interim + ' ' + phrase).trim();
        }
      }
      if (interim && !finalTranscript) setSpeechStatus('Listening… ' + interim.slice(-150));
      else if (interim) setSpeechStatus('Listening… ' + (finalTranscript + ' ' + interim).slice(-180));
    };
    rec.onerror = (event: any) => {
      const error = String(event?.error || '');
      if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(error)) {
        canRetry = false;
        handsFreeRef.current = false;
        setHandsFree(false);
        const message = error === 'audio-capture'
          ? 'The microphone could not be accessed. Check that it is connected, close other apps using it, and allow microphone access for this site.'
          : 'Microphone permission is blocked. Allow microphone access for this site in Android browser settings, then start hands-free conversation again.';
        setSpeechStatus(message);
        setChat(current => [...current, { role: 'assistant', content: message }]);
      } else if (error === 'network') {
        micNetworkRetriesRef.current += 1;
        retryDelay = Math.min(900 * micNetworkRetriesRef.current, 5000);
        canRetry = micNetworkRetriesRef.current <= 8;
        setSpeechStatus(canRetry
          ? 'Voice connection interrupted. Reconnecting automatically… (' + micNetworkRetriesRef.current + '/8)'
          : 'Live voice could not reconnect. Check your connection, then restart the conversation.');
        if (!canRetry) {
          handsFreeRef.current = false;
          setHandsFree(false);
        }
      } else if (error && error !== 'no-speech' && error !== 'aborted') {
        setSpeechStatus('Recovering the microphone after a brief interruption…');
      }
    };
    rec.onend = () => {
      clearSilenceTimer();
      setListening(false);
      if (recognitionRef.current === rec) recognitionRef.current = null;
      if (!submitted && finalTranscript.trim() && handsFreeRef.current && !askLockRef.current) {
        submitted = true;
        const transcript = finalTranscript.trim();
        setInput(transcript);
        setSpeechStatus('I heard you. Thinking about that…');
        ask(transcript);
        return;
      }
      // Recognition services can end a session after a time limit. Keep the
      // conversation alive unless the user explicitly ends it or a reply is active.
      if (handsFreeRef.current && canRetry) window.setTimeout(() => {
        if (handsFreeRef.current && !askLockRef.current && !busy && !speechPlaybackActiveRef.current && !recognitionRef.current) mic();
      }, retryDelay);
    };
    try { rec.start(); }
    catch (error) {
      canRetry = false;
      setListening(false);
      recognitionRef.current = null;
      setSpeechStatus('The microphone could not start. Check microphone permission and close any other app using it, then try again.');
      console.warn('Live Chat microphone start failed:', error);
    }
  }
  function toggleHandsFree(enabled: boolean) {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (enabled && !SR) { alert('Live voice input is not supported by this browser. Try Chrome on Android, allow microphone access, or use typed chat.'); return; }
    if (enabled) {
      micNetworkRetriesRef.current = 0;
      unlockVoicePlayback();
    }
    handsFreeRef.current = enabled;
    setHandsFree(enabled);
    if (!enabled) {
      speechRequestRef.current += 1;
      speechPlaybackActiveRef.current = false;
      recognitionRef.current?.stop?.();
      recognitionRef.current = null;
      stopVoicePlayback();
      setVoiceSpeaking(false);
      setListening(false);
    } else {
      // Start recognition directly inside the user's tap so Android Chrome can
      // honour the microphone permission gesture without a delayed callback.
      mic();
    }
  }
  function card(r: any) {
    return (
      <article className="card" key={r.id}>
        <div
          className="photo"
          onClick={() => {
            void trackCookbookUse();
            setActive(r);
            setServings(r.servings);
          }}
        >
          {r.image ? <img src={r.image} alt={r.name} loading="lazy" decoding="async" onError={showFoodFallback} referrerPolicy="no-referrer" /> : <div className="photo-no-image" role="img" aria-label="No photograph saved for this personal recipe"><strong>YOUR RECIPE</strong><small>No photograph saved</small></div>}
          <span>{r.region}</span>
        </div>
        <button
          className="bookmark"
          onClick={() => setSaved(s => { if (s.includes(r.id)) return s.filter(x => x !== r.id); void supabase.rpc('cookbook_increment_community_counter', { p_key: 'recipes_saved' }); return [...s, r.id]; })}
        >
          {saved.includes(r.id) ? '♥' : '♡'}
        </button>
        {r.custom && <><button className="recipe-edit" type="button" aria-label={'Edit ' + r.name} onClick={event => { event.stopPropagation(); setEditingRecipeId(r.id); setRecipeDraftName(r.name); setRecipeDraftRegion(r.region || 'My kitchen'); setRecipeDraftTime(String(r.time || 30)); setRecipeDraftServings(String(r.servings || 4)); setRecipeDraftIngredients((r.ingredients || []).join('\n')); setRecipeDraftSteps((r.steps || []).join('\n')); setRecipeDraftNotes(r.personalNotes || r.chefTip || ''); setRecipeDraftCollection(r.collection || 'My favourites'); setActive(null); setPage('saved'); window.scrollTo({top:0,behavior:'smooth'}); }}>EDIT</button><button className="recipe-delete" type="button" aria-label={'Delete ' + r.name} onClick={event => { event.stopPropagation(); if (window.confirm('Delete this recipe from My Recipe Box?')) setMyRecipes(items => items.filter(item => item.id !== r.id)); }}>DELETE</button></>}
        <div
          className="cardbody"
          onClick={() => {
            setActive(r);
            setServings(r.servings);
          }}
        >
          <small>
            {r.time} MIN · {r.region.toUpperCase()}
            {Array.isArray(r.matched) && r.matched.length > 0 ? ` · ${r.matched.length} INGREDIENT MATCH${r.matched.length === 1 ? '' : 'ES'}` : ''}
          </small>
          <h3>{r.name}</h3>
          <p>{r.intro}</p>
          <b>VIEW RECIPE →</b>
        </div>
      </article>
    );
  }
  // Keep the original animated loading artwork visible while the saved session is checked.
  // Once loading ends, show sign-in/sign-up immediately unless the visitor chooses Guest.
  const protectedPages: string[] = [];
  if (authLoading) {
    return <main id="boot-status"><div>
      <small>LITTLE RED’S BIG COOKBOOK</small>
      <div className="table-art">
        <img src="https://cdn.pika.art/v2/creation/uploads/d96890e2-c0f5-45ac-a560-016c982544b1/aa7d8a5b339b47478b652088a6e214b4.jpg" alt="A cinematic candlelit table with roses, heart details and glowing golden Setting the Table lettering"/>
        <svg className="heart-sparkles" viewBox="0 0 390 390" aria-hidden="true" focusable="false">
          <defs><path id="gold-heart-orbit" d="M195 326 C158 294 55 226 55 148 C55 72 145 55 195 126 C245 55 335 72 335 148 C335 226 232 294 195 326 Z"/></defs>
          <text>✦<animateMotion dur="5.2s" repeatCount="indefinite"><mpath href="#gold-heart-orbit"/></animateMotion></text>
          <text>✧<animateMotion dur="5.2s" begin="-1.3s" repeatCount="indefinite"><mpath href="#gold-heart-orbit"/></animateMotion></text>
          <text>✦<animateMotion dur="5.2s" begin="-2.6s" repeatCount="indefinite"><mpath href="#gold-heart-orbit"/></animateMotion></text>
          <text>✧<animateMotion dur="5.2s" begin="-3.9s" repeatCount="indefinite"><mpath href="#gold-heart-orbit"/></animateMotion></text>
        </svg>
      </div>
      <small className="welcome">WELCOME!</small>
      <h1>Setting the table<span className="loading-dots" aria-hidden="true"></span></h1>
      <p>Your cookbook is getting everything ready. Just a moment…</p>
    </div></main>;
  }
  if (!authUser && !guestMode) {
    return <AuthScreen user={null} onContinue={() => setGuestMode(true)} />;
  }
  if (page === 'account' || (protectedPages.includes(page) && !authUser)) {
    return <AuthScreen user={authUser} onContinue={() => setPage('home')} />;
  }
  return (
    <div className="app" data-seasonal-motion={seasonalMotion ? "on" : "off"}>
      <div className="ambient-lights" aria-hidden="true"><i/><i/><i/><i/></div>
      {(
        <>
          {typeof document !== 'undefined' && createPortal(
            <div className="winter-atmosphere" aria-hidden="true">
              <img
                className="winter-fireplace-backdrop"
                src={appImage('1796534781944.gif') + '?v=20261208-3'}
                alt=""
                aria-hidden="true"
                fetchPriority="high"
                decoding="async"
              />
              <img
                className="winter-fireplace-gif"
                src={appImage('1796534781944.gif') + '?v=20261208-3'}
                alt=""
                aria-hidden="true"
                fetchPriority="high"
                decoding="async"
              />
              <div className="winter-atmosphere-shade" />
            </div>,
            document.body
          )}
          <div className="winter-snowfall" aria-hidden="true">
            {Array.from({ length: 34 }, (_, i) => {
              const size = 2 + (i % 4);
              return <span key={i} style={{
                left: `${(i * 37) % 100}%`,
                animationDelay: `-${(i * 13) % 25}s`,
                animationDuration: `${14 + (i * 7) % 18}s`,
                width: `${size}px`,
                height: `${size}px`,
                '--snow-drift': `${((i * 19) % 80) - 40}px`,
              } as React.CSSProperties} />;
            })}
          </div>
        </>
      )}
      <button
        type="button"
        className="lr-menu-trigger"
        aria-label={menuOpen ? "Close cookbook menu" : "Open cookbook menu"}
        aria-expanded={menuOpen}
        aria-controls="lr-navigation-drawer"
        onClick={() => setMenuOpen(value => !value)}
      >
        <span className="lr-menu-bars" aria-hidden="true"><i/><i/><i/></span><b>MENU</b>
      </button>
      {menuOpen && (
        <div className="lr-drawer-scrim" role="presentation" onClick={event => {
          if (event.target === event.currentTarget) setMenuOpen(false);
        }}>
          <nav id="lr-navigation-drawer" className="lr-navigation-drawer" aria-label="All cookbook buttons" role="dialog" aria-modal="true">
            <div className="lr-drawer-heading">
              <div><small>LITTLE RED’S BIG COOKBOOK</small><h2>Where to?</h2></div>
              <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}>×</button>
            </div>
            <div className="lr-drawer-links">
              {nav.map(n => (
                <button
                  key={n[0]}
                  type="button"
                  className={page === n[0] ? 'active' : ''}
                  aria-current={page === n[0] ? 'page' : undefined}
                  onClick={() => {
                    void trackCookbookUse();
                    setPage(n[0]);
                    setActive(null);
                    setMenuOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >{n[1]}</button>
              ))}
            </div>
            <div className="lr-drawer-utilities">
              <button type="button" onClick={() => { setShareStatus(''); setShareModalOpen(true); setMenuOpen(false); }}>SHARE · QR CODE</button>
              <button type="button" onClick={() => { setMenuOpen(false); handleInstall(); }}>INSTALL APP</button>
              <button type="button" aria-pressed={seasonalMotion} onClick={() => setSeasonalMotion(value => !value)}>{seasonalMotion ? 'SEASONAL EFFECTS ON' : 'SEASONAL EFFECTS OFF'}</button>
              {isCommunityModerator && <button type="button" onClick={() => { setPage('moderation'); setActive(null); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }} aria-label="Report content" title="Report content">REPORT</button>}
              <button type="button" onClick={() => { setPage('account'); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{authUser ? 'MY ACCOUNT' : 'SIGN IN'}</button>
              {authUser && <button type="button" onClick={async () => { const { error } = await supabase.auth.signOut(); if (error) { console.error('Sign out failed:', error.message); alert('Could not sign out. Please try again.'); return; } setMenuOpen(false); setGuestMode(false); setGuestMode(false); setPage('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>SIGN OUT</button>}
            </div>
          </nav>
        </div>
      )}
      <header className="cookbook-cover-header">
        <div
          className="cookbook-cover-masthead"
          aria-label="Little Red’s Big Cookbook by LittleRedBigSmile"
        >
          <img
            src={appImage('images/cookbook-cover-original.png')}
            alt="Little Red’s Big Cookbook — original cover artwork by LittleRedBigSmile"
            width="1024"
            height="1024"
            fetchPriority="high"
            decoding="async"
          />
          <div className="cookbook-header-creator" aria-label="LittleRedBigSmile, cookbook creator">
            <img src={redPortrait} alt="LittleRedBigSmile" width="112" height="112" />
          </div>
        </div>
        <div className="cookbook-header-warmth"><img src={appImage("1796534781944.gif") + '?v=20261208-3'} alt="A cosy fireside scene with cookies and a warm drink" decoding="async" /></div>
        <div className="cookbook-header-controls">
        <nav role="tablist" aria-label="Main cookbook sections">
          {primaryNav.map(n => (
            <button
              key={n[0]}
              type="button"
              role="tab"
              aria-selected={page === n[0]}
              aria-current={page === n[0] ? 'page' : undefined}
              className={page === n[0] ? 'on' : ''}
              onClick={() => {
                void trackCookbookUse();
                setPage(n[0]);
                setActive(null);
                window.scrollTo(0, 0);
              }}
            >
              {n[1]}
              {n[0] === 'your-kitchen' && <small style={{display:'block',fontSize:9,lineHeight:1.2,marginTop:3,fontWeight:500}}>Share what you do, if you’d like</small>}
              {n[0] === 'live' && <small style={{display:'block',fontSize:9,lineHeight:1.2,marginTop:3,fontWeight:500}}>Hands-Free AI Helper</small>}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <button type="button" className="install-app-button" onClick={() => { setShareStatus(''); setShareModalOpen(true); }} aria-label="Share Little Red’s Big Cookbook"><Share2 size={14} style={{verticalAlign:'-2px',marginRight:5}}/> SHARE</button>
          <button type="button" className="install-app-button" onClick={handleInstall} aria-label="Install Little Red’s Big Cookbook">{installPrompt ? '↓ INSTALL APP' : '＋ INSTALL APP'}</button>
          <button type="button" className="seasonal-page-shortcut" aria-current={page === 'holidays' ? 'page' : undefined} onClick={() => { setPage('holidays'); setActive(null); window.scrollTo({top:0,behavior:'smooth'}); }}>SEASONAL MEALS</button>
          <button
            type="button"
            className="seasonal-toggle"
            aria-pressed={seasonalMotion}
            onClick={() => setSeasonalMotion(value => !value)}
            title={seasonalMotion ? 'Turn off snowfall effects' : 'Turn on snowfall effects'}
          >{seasonalMotion ? '✦ SEASONAL ON' : '✧ SEASONAL OFF'}</button>
          {isCommunityModerator && <button type="button" className="account-link" onClick={() => { setPage('moderation'); setActive(null); window.scrollTo({top:0,behavior:'smooth'}); }} aria-label="Report content" title="Report content">REPORT</button>}
          <button type="button" className="account-link" onClick={() => setPage('account')}>{authUser ? 'MY ACCOUNT' : 'SIGN IN'}</button>
          {authUser && <button type="button" className="account-link" onClick={async () => { const { error } = await supabase.auth.signOut(); if (error) { console.error('Sign out failed:', error.message); alert('Could not sign out. Please try again.'); return; } setPage('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>SIGN OUT</button>}
        </div>
        </div>
      </header>
      <button
        type="button"
        className="live-chat-float"
        onClick={() => { void trackCookbookUse(); startNewChat('live'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        aria-label="Open Live Chat with your AI Helper"
        title="Open Live Chat"
      >
        <Mic aria-hidden="true" />
        <span>LIVE CHAT</span>
      </button>
      {shareModalOpen && (
        <div className="cookbook-share-backdrop" role="presentation" onClick={event => { if (event.target === event.currentTarget) setShareModalOpen(false); }}>
          <section className="cookbook-share-modal" role="dialog" aria-modal="true" aria-labelledby="share-cookbook-title">
            <button type="button" onClick={() => setShareModalOpen(false)} aria-label="Close share window" style={{position:'absolute',right:12,top:10,border:0,background:'transparent',color:'#fff',fontSize:27,cursor:'pointer'}}>×</button>
            <div style={{position:'relative',overflow:'hidden',height:142,margin:'-22px -22px 18px',borderRadius:'18px 18px 0 0',background:'#261216'}}>
              <img src={appImage('images/cookbook-cover-original.png')} alt="Little Red’s Big Cookbook cover artwork" style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'center 43%',opacity:.66,display:'block'}}/>
              <div style={{position:'absolute',inset:0,display:'grid',placeItems:'center',padding:14,background:'linear-gradient(0deg,rgba(15,8,10,.82),rgba(15,8,10,.08))'}}>
                <span style={{fontFamily:'Georgia,serif',fontSize:11,letterSpacing:3,color:'#ffe4b7',textShadow:'0 2px 8px #000'}}>A LITTLE LOVE, A LOT OF FLAVOUR</span>
              </div>
            </div>
            <span style={{display:'inline-flex',alignItems:'center',gap:7,color:'#ffcf9c',fontSize:10,fontWeight:900,letterSpacing:2}}><Share2 size={15}/> PASS A GOOD THING ALONG</span>
            <p style={{margin:'9px 0 0',color:'#ffb7a8',fontSize:13,fontWeight:900,letterSpacing:3,textTransform:'uppercase'}}>Sharing Is Caring</p>
            <h2 id="share-cookbook-title" style={{fontFamily:"'DM Serif Display',Georgia,serif",fontWeight:400,fontSize:31,lineHeight:1.08,margin:'10px 24px 9px',color:'#fff0d8'}}>Good food tastes even better when it’s shared.</h2>
            <p style={{color:'#e1cfc4',fontFamily:"'DM Serif Display',Georgia,serif",fontStyle:'italic',fontSize:16,lineHeight:1.45,margin:'0 0 17px'}}>“Come on in, make yourself at home, and let’s create something delicious.”</p>
            <div style={{display:'grid',placeItems:'center',padding:13,background:'linear-gradient(145deg,#fff9eb,#f1dfc4)',border:'1px solid #d5b783',borderRadius:17,width:'fit-content',margin:'0 auto 15px',boxShadow:'0 10px 28px #0008'}}>
              <img src={shareQrCodeUrl} alt="Scan to open Little Red’s Big Cookbook and AI Helper" width="220" height="220" loading="eager" style={{display:'block',width:220,height:220,maxWidth:'100%',imageRendering:'pixelated'}}/>
              <span style={{fontFamily:'Georgia,serif',fontSize:10,letterSpacing:2,color:'#5d3427',marginTop:8}}>SCAN · COOK · SHARE</span>
            </div>
            <label htmlFor="cookbook-share-url" style={{display:'block',textAlign:'left',fontSize:11,fontWeight:800,color:'#ffcabd',marginBottom:6}}>COOKBOOK LINK</label>
            <input id="cookbook-share-url" readOnly value={shareCookbookLink} onFocus={event=>event.currentTarget.select()} style={{width:'100%',boxSizing:'border-box',padding:12,borderRadius:9,border:'1px solid #70404a',background:'#09090b',color:'#fff',fontSize:12}}/>
            <div className="cookbook-share-actions" style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:9,marginTop:12}}>
              <button type="button" onClick={copyCookbookLink} style={{padding:'12px 9px',border:0,borderRadius:9,background:'#a52d3d',color:'#fff',fontWeight:900,cursor:'pointer'}}><Copy size={15} style={{verticalAlign:'-3px',marginRight:5}}/> COPY LINK</button>
              <button type="button" onClick={openNativeShare} style={{padding:'12px 9px',border:'1px solid #a85a66',borderRadius:9,background:'#24151a',color:'#fff',fontWeight:900,cursor:'pointer'}}><Share2 size={15} style={{verticalAlign:'-3px',marginRight:5}}/> SHARE</button>
            </div>
            {shareStatus && <p role="status" aria-live="polite" style={{fontSize:12,color:'#ffd0c5',margin:'12px 0 0'}}>{shareStatus}</p>}
            <p style={{fontSize:10,color:'#a99598',lineHeight:1.5,margin:'14px 0 0'}}>The QR code opens the public cookbook website. Anyone with the link can visit it.</p>
          </section>
        </div>
      )}
      {installModalOpen && (
        <div className="install-modal-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setInstallModalOpen(false); }}>
          <section className="install-modal" role="dialog" aria-modal="true" aria-labelledby="install-modal-title">
            <button type="button" className="install-modal-close" onClick={() => setInstallModalOpen(false)} aria-label="Close install window">×</button>
            <span className="install-modal-kicker">LITTLE RED’S BIG COOKBOOK</span>
            <h2 id="install-modal-title">Make it yours. Add it to your phone.</h2>
            <p>This is the installable cookbook app. Add it to your Android home screen for an app-style experience — no separate APK file or paid download is needed.</p>
            {installPrompt ? (
              <button type="button" className="install-modal-primary" onClick={() => { setInstallModalOpen(false); void handleInstall(); }}>INSTALL THE COOKBOOK</button>
            ) : (
              <div className="install-modal-steps" role="status">
                <b>Native installation is not ready in this browser yet.</b>
                <p className="install-modal-note">The cookbook is being checked for Android installation support. Open this page in Chrome, allow it to finish loading, then tap INSTALL APP again. When Chrome offers installation, this button opens the real Android install confirmation — not browser save instructions.</p>
              </div>
            )}
            <button type="button" className="install-modal-secondary" onClick={() => setInstallModalOpen(false)}>CLOSE</button>
          </section>
        </div>
      )}
      <section className="translate-toolbar" aria-label="Translate this page">
        <div className="translate-toolbar-label"><b>TRANSLATE THIS PAGE</b><span>Choose a language, then listen to the translated words.</span></div>
        <div id="google_translate_element" aria-label="Choose translation language" />
        <div className="translate-audio-actions">
          <button type="button" onClick={readTranslatedPage} disabled={pageAudioBusy}>{pageAudioBusy ? 'READING PAGE…' : 'LISTEN IN THIS LANGUAGE'}</button>
          <button type="button" onClick={() => { speechRequestRef.current += 1; stopVoicePlayback(); setPageAudioBusy(false); setVoiceSpeaking(false); setTranslationStatus('Page reading stopped.'); }}>STOP</button>
        </div>
        <small role="status">{translationStatus}</small>
      </section>
      {installStatus && <div className="install-status" role="status"><span>{installStatus}</span><button type="button" onClick={() => setInstallStatus('')} aria-label="Dismiss install message">×</button></div>}
      <section
        className={'red-favourite-music size-' + favoriteMusicSize + (favoriteMusicOpen ? ' is-open' : ' is-minimized')}
        style={{ width: favoriteMusicWidth + 'px', height: favoriteMusicHeight + 'px', ...(favoriteMusicPosition ? { left: favoriteMusicPosition.x, top: favoriteMusicPosition.y, right: 'auto', bottom: 'auto' } : {}) }}
        aria-label="Movable and touch-resizable floating video player"
        onPointerMove={e => {
          const resize = favoriteMusicResize.current;
          if (resize && resize.pointerId === e.pointerId) {
            const width = Math.max(120, Math.min(window.innerWidth - 16, resize.width + e.clientX - resize.startX));
            const height = Math.max(100, Math.min(window.innerHeight - 16, resize.height + e.clientY - resize.startY));
            setFavoriteMusicWidth(width);
            setFavoriteMusicHeight(height);
            setFavoriteMusicPosition(current => current ? {
              x: Math.max(0, Math.min(window.innerWidth - width, current.x)),
              y: Math.max(0, Math.min(window.innerHeight - height, current.y))
            } : null);
            return;
          }
          const drag = favoriteMusicDrag.current;
          if (!drag || drag.pointerId !== e.pointerId) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const x = Math.max(0, Math.min(window.innerWidth - rect.width, drag.originX + e.clientX - drag.startX));
          const y = Math.max(0, Math.min(window.innerHeight - Math.min(rect.height, 60), drag.originY + e.clientY - drag.startY));
          setFavoriteMusicPosition({ x, y });
        }}
        onPointerUp={e => {
          if (favoriteMusicDrag.current?.pointerId === e.pointerId) favoriteMusicDrag.current = null;
          if (favoriteMusicResize.current?.pointerId === e.pointerId) favoriteMusicResize.current = null;
        }}
        onPointerCancel={() => { favoriteMusicDrag.current = null; favoriteMusicResize.current = null; }}
      >
        <div className="red-favourite-music-heading" tabIndex={0} aria-label="Move the floating video player. Use arrow keys when focused."
          onPointerDown={e => { if ((e.target as HTMLElement).closest('button')) return; const rect = e.currentTarget.parentElement!.getBoundingClientRect(); favoriteMusicDrag.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, originX: rect.left, originY: rect.top }; e.currentTarget.parentElement!.setPointerCapture(e.pointerId); e.preventDefault(); }}
          onKeyDown={e => { if ((e.target as HTMLElement).closest('button')) return; const rect = e.currentTarget.parentElement!.getBoundingClientRect(); const step = e.shiftKey ? 40 : 16; let x = rect.left; let y = rect.top; if (e.key === 'ArrowLeft') x -= step; else if (e.key === 'ArrowRight') x += step; else if (e.key === 'ArrowUp') y -= step; else if (e.key === 'ArrowDown') y += step; else return; e.preventDefault(); setFavoriteMusicPosition({ x: Math.max(0, Math.min(window.innerWidth - rect.width, x)), y: Math.max(0, Math.min(window.innerHeight - rect.height, y)) }); }}
        >
          <span><b>RED’S VIDEO PLAYER</b><small>INSTRUMENTAL FAVOURITES · DRAG TO MOVE</small><small className="red-favourite-music-hint">Movable · Resizable · Floating video player</small></span>
          <div className="red-favourite-music-actions">
            <button type="button" onPointerDown={e => e.stopPropagation()} onClick={() => resizeFavoriteMusic('tiny')} aria-label="Make video player tiny">S</button>
            <button type="button" onPointerDown={e => e.stopPropagation()} onClick={() => resizeFavoriteMusic('small')} aria-label="Make video player small">M</button>
            <button type="button" onPointerDown={e => e.stopPropagation()} onClick={() => resizeFavoriteMusic('large')} aria-label="Make video player large">L</button>
            <button type="button" onPointerDown={e => e.stopPropagation()} onClick={() => setFavoriteMusicHeight(h => Math.max(100, h - 40))} aria-label="Make video window shorter">↕−</button>
            <button type="button" onPointerDown={e => e.stopPropagation()} onClick={() => setFavoriteMusicHeight(h => Math.min(window.innerHeight - 16, h + 40))} aria-label="Make video window taller">↕+</button>
            <button type="button" onPointerDown={e => e.stopPropagation()} onClick={() => setFavoriteMusicOpen(false)} aria-label="Minimise Red’s favourite music player">−</button>
          </div>
        </div>
        <iframe
          ref={favoriteMusicFrame}
          title="Red’s favourite instrumental background music playlist"
          src={'https://www.youtube-nocookie.com/embed?listType=playlist&list=PLcbzv8SnAXwg&autoplay=0&mute=0&controls=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin=' + encodeURIComponent(window.location.origin)}
          allow="autoplay; encrypted-media; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
        
        <div className="red-favourite-music-resize" role="button" tabIndex={0} aria-label="Resize the floating video player. Use arrow keys when focused." onKeyDown={e => { const step = e.shiftKey ? 40 : 16; let width = favoriteMusicWidth; let height = favoriteMusicHeight; if (e.key === 'ArrowRight') width = Math.min(window.innerWidth - 16, width + step); else if (e.key === 'ArrowLeft') width = Math.max(120, width - step); else if (e.key === 'ArrowDown') height = Math.min(window.innerHeight - 16, height + step); else if (e.key === 'ArrowUp') height = Math.max(100, height - step); else return; e.preventDefault(); setFavoriteMusicWidth(width); setFavoriteMusicHeight(height); setFavoriteMusicPosition(current => current ? { x: Math.max(0, Math.min(window.innerWidth - width, current.x)), y: Math.max(0, Math.min(window.innerHeight - height, current.y)) } : null); }} onPointerDown={e => { e.stopPropagation(); const rect = e.currentTarget.parentElement!.getBoundingClientRect(); favoriteMusicResize.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, width: rect.width, height: rect.height }; e.currentTarget.parentElement!.setPointerCapture(e.pointerId); e.preventDefault(); }} />
      </section>
      {!favoriteMusicOpen && <button type="button" className="red-favourite-music-toggle" onClick={() => setFavoriteMusicOpen(true)}>♥ MUSIC</button>}
      {musicReady && <div className={'global-music-player' + (musicOpen ? ' is-open' : ' is-minimized')} style={musicPosition ? { left: musicPosition.x, top: musicPosition.y, right: 'auto', bottom: 'auto' } : undefined} aria-label="Movable and resizable YouTube music player">
        <div className="global-music-heading" onPointerDown={e => { if ((e.target as HTMLElement).closest('button')) return; const rect = e.currentTarget.parentElement!.getBoundingClientRect(); musicDrag.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, originX: rect.left, originY: rect.top }; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={e => { const drag = musicDrag.current; if (!drag || drag.pointerId !== e.pointerId) return; const x = Math.max(0, Math.min(window.innerWidth - 120, drag.originX + e.clientX - drag.startX)); const y = Math.max(0, Math.min(window.innerHeight - 90, drag.originY + e.clientY - drag.startY)); setMusicPosition({ x, y }); }} onPointerUp={e => { if (musicDrag.current?.pointerId === e.pointerId) musicDrag.current = null; }} onPointerCancel={() => { musicDrag.current = null; }}><span>⠿ &nbsp;♫ {activeMusicPlaylist.title} · DRAG TO MOVE</span><button type="button" onPointerDown={e => e.stopPropagation()} onClick={() => setMusicOpen(false)} aria-label="Minimise music player">MINIMISE −</button></div>
        <iframe title={activeMusicPlaylist.title + ' playlist'} src={'https://www.youtube-nocookie.com/embed/videoseries?list=' + activeMusicPlaylist.id} allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen></iframe>
        <a className="global-music-songlist" href={activeMusicPlaylist.url} target="_blank" rel="noopener noreferrer">VIEW SONGS & CHOOSE A TRACK ↗</a>
      </div>}
      <button type="button" className="global-music-toggle" aria-expanded={musicOpen} onClick={() => { setMusicReady(true); setMusicOpen(true); setFavoriteMusicOpen(true); }}>♫ OPEN MUSIC PLAYER</button>
      <div className="always-ai" role="region" aria-label="Quick access to Red’s AI Helper">
        <div className="always-ai-label"><Sparkles size={17}/><span><b>RED’S AI HELPER</b><small>Recipes · cooking help · everyday answers · creative ideas</small></span></div>
        <form className="always-ai-form" onSubmit={e => { e.preventDefault(); const question = dockInput.trim(); if (!question || busy) return; setDockInput(''); setActive(null); setPage('assistant'); ask(question); }}>
          <input aria-label="Ask Your AI Helper" value={dockInput} onChange={e => setDockInput(e.target.value)} placeholder="Ask Your AI Helper anything…" />
          <button type="button" className="always-ai-mic" onClick={() => { setActive(null); setPage('assistant'); mic(); }} disabled={busy || listening} aria-label="Speak to Red’s AI"><Mic size={19}/></button>
          <button type="submit" className="always-ai-send" disabled={busy || !dockInput.trim()} aria-label="Send question to Red’s AI"><Send size={18}/><span>ASK</span></button>
        </form>
        <button className="always-ai-open" onClick={() => { setActive(null); setPage('assistant'); }}>OPEN CHAT</button>
      </div>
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
          {active.chefTip && <aside className="chef-note"><b>CHEF’S NOTE</b><span>{active.chefTip}</span></aside>}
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
                {active.ingredients.map((x: string, index: number) => (
                  <li key={active.id + '-ingredient-' + index}>{scaledIngredient(x, active.servings, servings)}</li>
                ))}
              </ul>
              <p className="muted">
                Need exact scaled quantities? Ask the AI Helper to scale this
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
                <Sparkles size={16} /> Calculate with AI
              </button>
            </section>
            <section>
              <h2>Method</h2>
              <ol>
                {active.steps.map((x: string, index: number) => (
                  <li key={active.id + '-step-' + index}>{x}</li>
                ))}
              </ol>
            </section>
          </div>
        </main>
      ) : page === 'home' ? (
        <main className="editorial-home">
          <CommunityStatsStrip onlineNow={onlineNowCount || 0}/>
          <section className="home-quick-actions" aria-label="Main cookbook shortcuts">
            <button type="button" className="quick-kitchen" onClick={()=>{void trackCookbookUse();setPage('your-kitchen');setActive(null);window.scrollTo({top:0,behavior:'smooth'});}}>
              <ChefHat aria-hidden="true" />
              <span className="quick-action-title">YOUR KITCHEN</span>
              <b>YOUR SPACE TO SHARE</b>
            </button>
            <button type="button" className="quick-ai" onClick={()=>{void trackCookbookUse();setPage('assistant');window.scrollTo({top:0,behavior:'smooth'});}}>
              <Sparkles aria-hidden="true" />
              <span className="quick-action-title">AI HELPER</span>
              <b>ASK YOUR AI HELPER</b>
            </button>
            <button type="button" className="quick-chat" onClick={()=>{void trackCookbookUse();startNewChat('live');window.scrollTo({top:0,behavior:'smooth'});}}>
              <Mic aria-hidden="true" />
              <span className="quick-action-title">LIVE CHAT</span>
              <b>HANDS-FREE AI HELPER</b>
            </button>
          </section>
          <section className="opening-slideshow" aria-label="Featured cookbook and food photography">
                {/* cover slide uses slide.cover ? 'slide-cover-image' so its artwork stays fully visible */}
            <div className="opening-slide-frame">
              {dailyHeroSlides.map((slide, index) => (

                <div key={index} className={'opening-slide ' + (heroSlide === index ? 'is-active' : '') + (slide.cover ? ' is-cover' : '')} aria-hidden={heroSlide !== index}>
                  {slide.cover && <div className="opening-slide-cover-backdrop" style={{ backgroundImage: `url("${slide.image}")` }} aria-hidden="true"/>}
                  <img src={slide.image} onError={showFoodFallback} alt={slide.cover ? 'Original Little Red’s Big Cookbook cover by LittleRedBigSmile' : slide.title} className={slide.cover ? 'slide-cover-image' : ''} fetchPriority={index === 0 || heroSlide === index ? 'high' : 'auto'} loading={heroSlide === index ? 'eager' : 'lazy'} decoding="async"/>
                  <div className="opening-slide-shade"/>
                  <div className="opening-slide-caption">
                    <small>{slide.eyebrow}</small><h2>{slide.title}</h2><p>{slide.copy}</p>
                    {slide.recipe && <button className="slide-cta" onClick={() => { void trackCookbookUse(); setActive(slide.recipe); setServings(slide.recipe.servings || 4); }}>VIEW THIS RECIPE <span>↗</span></button>}
                    {slide.cover && <button className="slide-cta" onClick={() => setPage('book')}>EXPLORE THE COOKBOOK <span>↗</span></button>}
                  </div>
                </div>
              ))}
              <div className="opening-slide-controls">
                <button type="button" aria-label="Previous slide" onClick={() => setHeroSlide(current => (current + dailyHeroSlides.length - 1) % dailyHeroSlides.length)}>‹</button>
                <div className="opening-slide-dots">{Array.from({length:dailyHeroSlides.length}, (_, index) => <button key={index} type="button" aria-label={'Show slide ' + (index + 1)} className={heroSlide === index ? 'active' : ''} onClick={() => setHeroSlide(index)}/>)}</div>
                <button type="button" aria-label="Next slide" onClick={() => setHeroSlide(current => (current + 1) % dailyHeroSlides.length)}>›</button>
              </div>
            </div>
          </section>



          <section className="daily-picks-grid" aria-label="Today's dish and sweet treat">
            <article className="daily-pick-card daily-dish-card">
              <div className="daily-pick-heading dish-heading"><span className="daily-heading-kicker">TODAY’S FEATURE</span><h2>THE DISH OF THE DAY</h2></div>
              <div className="daily-pick-photo">{kitchenDishOfDay.image ? <img src={kitchenDishOfDay.image} alt={kitchenDishOfDay.name} loading="eager" decoding="async" onError={showDailyDishFallback}/> : <div className="daily-pick-image-note" role="img" aria-label={'A matching photograph for ' + kitchenDishOfDay.name + ' is not available yet'}>A MATCHING FOOD PHOTOGRAPH IS BEING PREPARED</div>}</div>
              <div className="daily-pick-copy"><h2>{kitchenDishOfDay.name}</h2><p>{kitchenDishOfDay.intro}</p><div className="daily-pick-meta"><span>{kitchenDishOfDay.time ? <><Clock size={14}/> {kitchenDishOfDay.time} MIN</> : 'FRESH DAILY IDEA'}</span><span>{kitchenDishOfDay.region}</span></div><button type="button" onClick={()=>openDailyFeature(kitchenDishOfDay)}>COOK TODAY’S DISH <span>↗</span></button></div>
            </article>
            <article className="daily-pick-card daily-sweet-card">
              <div className="daily-pick-heading sweet-heading"><span className="daily-heading-kicker">A LITTLE SOMETHING SPECIAL</span><h2>THE SWEET TREAT OF THE DAY</h2></div>
              <div className="daily-pick-photo">{sweetTreatOfDay.image ? <img src={sweetTreatOfDay.image} alt={sweetTreatOfDay.name} loading="eager" onError={showFoodFallback}/> : <div className="daily-pick-image-note" role="img" aria-label={'A matching photograph for ' + sweetTreatOfDay.name + ' is not available yet'}>A MATCHING FOOD PHOTOGRAPH IS BEING PREPARED</div>}</div>
              <div className="daily-pick-copy"><h2>{sweetTreatOfDay.name}</h2><p>{sweetTreatOfDay.intro}</p><div className="daily-pick-meta"><span>{sweetTreatOfDay.time ? <><Clock size={14}/> {sweetTreatOfDay.time} MIN</> : 'FRESH DAILY IDEA'}</span><span>{sweetTreatOfDay.region}</span></div><button type="button" onClick={()=>openDailyFeature(sweetTreatOfDay)}>MAKE TODAY’S TREAT <span>↗</span></button></div>
            </article>
          </section>
          <section className="signature-cover">
            <div className="signature-copy">
              
              <div className="cookbook-welcome">
                <p className="cookbook-welcome-slogan">Hey Good Lookin! Let’s Get To Cookin!</p>
                <p className="cookbook-welcome-back">Welcome back, <strong>{welcomeName}</strong>! {welcomeBackLine}</p>
              </div>
              <div className="signature-overline"><span>THE LITTLE RED EDITION</span><b>NO. 01</b></div>
              <p className="signature-kicker">A COOKBOOK FROM MY KITCHEN TO YOURS</p>
              <h1>Good food.<br/><em>Big-hearted</em><br/>cooking.</h1>
              <p className="signature-description">Good, honest recipes, ideas for using what you have, and handy kitchen know-how. No set meal plans. Just plenty of ways to make something lovely with what’s already in your kitchen.</p>
              <p className="creator-follow-link"><a href="https://m.youtube.com/channel/UCESaIz5i9XJp1Gk7OV_l28g" target="_blank" rel="noopener noreferrer">Meet LittleRedBigSmile ↗</a></p>
               <div className="signature-actions">
                <button className="signature-primary" onClick={() => setPage('discover')}>FIND A RECIPE <span>↗</span></button>
                <button className="signature-link" onClick={() => setPage('ingredients')}>I’VE GOT INGREDIENTS <span>→</span></button>
                <button className="signature-save-link" onClick={handleInstall}>SAVE TO MY HOME SCREEN <span>↓</span></button>
              </div>
              <button className="home-book-preview" type="button" onClick={() => setPage('book')} aria-label="Open the full cookbook">
                <img src={appImage('images/cookbook-cover-original.png')} alt="The original Little Red’s Big Cookbook cover by LittleRedBigSmile" loading="lazy" decoding="async"/>
                <span><small>THE NEW EDITION</small><b>Take a look inside</b><i>OPEN THE BOOK ↗</i></span>
              </button>
              <div className="signature-byline"><span>MADE WITH CARE</span><b>LittleRedBigSmile</b></div>
            </div>
            <div className="signature-image signature-book-art">
              <img src={appImage('images/food/recipe-ratatouille.jpg')} alt="A colourful homemade ratatouille photograph" fetchPriority="high" decoding="async" onError={showFoodFallback} />
              <div className="signature-image-shade"/>
              <div className="signature-image-caption">
                <small>GOOD FOOD · GOOD MUSIC · GOOD POSSIBILITIES</small>
                <b>There’s always something lovely to make.</b>
                <span>Start with what you have. Let your appetite lead the way.</span>
              </div>
            </div>
            <div className="signature-bottomline"><span>REAL FOOD · REAL KITCHENS · ENDLESS POSSIBILITIES</span><span>SCROLL TO EXPLORE ↓</span></div>
          </section>
          <section className="editorial-ribbon"><span>COOK WITH WHAT YOU HAVE</span><i>✳</i><span>FOLLOW YOUR APPETITE</span><i>✳</i><span>MAKE IT YOURS</span></section>
          <section className="red-welcome-letter" aria-labelledby="red-welcome-title">
            <div className="red-letter-ornament" aria-hidden="true"><span>♥</span><i></i><span>✳</span></div>
            <div className="red-letter-inner">
              <p className="red-letter-kicker">A NOTE FROM RED · MADE WITH HEART, NOT A BIG BUDGET</p>
              <h2 id="red-welcome-title">A little kitchen.<br/><em>A very big heart.</em></h2>
              <p className="red-letter-opening">Welcome to Little Red’s Big Cookbook And AI Helper! Whether you’re watching the pennies, feeding a family, cooking for one, trying something new or simply having a nose around, I’m delighted you’ve found my little corner of the kitchen. Have a look around and see what takes your fancy.</p>
              <div className="red-letter-love"><span>♥ THE MOST IMPORTANT INGREDIENT ♥</span><h3>ROUND HERE, I PREFER TO COOK WITH LOVE.</h3><p>Because food is more than a list of ingredients. The care you put into preparing it matters. The words you say to yourself matter, too, and kindness around the table can make a meal feel even more special. You choose your own beliefs and your own kitchen rituals; I’m not here to tell you what to think. But if there’s one ingredient I hope you’ll never leave out, it’s love.</p></div>
              <p>Now, let me get one thing straight: <strong>having less money does not mean you should have to live on instant noodles and call it a day.</strong> Top Ramen has its place, bless its little salty heart, but it doesn't need to become your entire food group. You deserve proper, satisfying, delicious meals too. A tight budget calls for imagination, not a lifetime sentence to the same packet dinner.</p>
              <p>That's what I want this cookbook to help with. Start with what you've got. Discover what those everyday ingredients can become. Find affordable ideas, explore flavours from a wide range of cuisines and food traditions, try something healthier, or make a little treat just because Tuesday needs cheering up. No rigid meal plan, no food snobbery and absolutely no judgement if your first attempt looks like it took a wrong turn on the way to the plate. I’ve certainly made meals that looked better in my imagination. Some of mine may yet testify. I've <em>been there too.</em></p>
              <div className="red-letter-aside"><span>AND YOU DON'T HAVE TO FIGURE IT ALL OUT ALONE.</span><p>I know you might have your hands full while cooking, so I've installed a hands-free chat option with your AI Helper that I truly hope you find to be actually helpful. Ask it about ingredients, recipes, quantities, substitutions, cooking steps or the little kitchen mystery currently staring back at you. I wanted a helpful voice close by while your hands are busy doing the good stuff.</p></div>
              <p>One little thought to carry into the kitchen: the words you say to yourself matter. Try speaking to yourself as you would to someone you love. A gentle “I am learning”, “I am worthy of care”, or “I can take this one step at a time” is a kinder place to begin than criticism. These words are not magic spells or a substitute for practical care; they're a reminder that you deserve respect, especially from yourself.</p>
              <p>There's room here for healthier choices and weight-loss goals, too — approached with kindness, sensible information and no shame. Maybe you're learning to cook, feeding a family, cooking for one, stretching every penny, or simply trying to feel a bit better in yourself. Wherever you're starting from, I hope you find ideas that fit your real life, your tastes and your budget. You don't need a perfect kitchen or a perfect plan. You just need somewhere to begin.</p>
              <p>There is an optional music player if you fancy a soundtrack while you cook. It is there for company, not as the point of the site. The heart of this place is good food, useful ideas, affordable choices and a helpful companion when you need one.</p>
              <p className="red-letter-personal">I created this independently as LittleRedBigSmile. I wanted a practical, welcoming place where good food, useful knowledge and a little creativity can live together. The cookbook is free to browse and use; I hope it makes everyday cooking feel easier and more enjoyable.</p>
              <p>As I always say, “An attitude of gratitude will get you to a higher latitude.” And don't be giving me the thanks to the credit now — I don't mind if you do, don't get me wrong, but don't be trying to put too much cream on my tacos! Stay too blessed to be stressed, and keep on smiling.</p>
              <section className="power-one-teaser" aria-labelledby="power-one-title">
                <p className="red-letter-kicker">A THOUGHT FROM RED · MINDFULNESS OVER MINDLESSNESS</p>
                <h3 id="power-one-title">The Power of 1</h3>
                <p>One thought. One feeling. One choice. One action. One life at a time. Small changes begin with the choices made each day — and the ripple of one kind thought or action can travel further than anyone may realise.</p>
                <button type="button" className="red-letter-cta" onClick={() => setPage('heart')}>READ THE HEART BEHIND IT <span>↗</span></button>
              </section>
              <p className="red-letter-mantra-teaser">A little reminder: cook with care, be kind to yourself, and leave room for love.</p>
              <p className="red-letter-signoff">Thank you for being here. I hope you find something genuinely useful, something that makes you feel good, and perhaps a little bit of joy you weren't expecting.</p>
              <p className="red-letter-signature">With love,<br/><strong>LittleRedBigSmile</strong> <span>♥</span></p>
              <p className="red-letter-last">And remember... whatever life puts on your plate, don't forget to leave room for a smile.</p>
              <button className="red-letter-cta" onClick={() => setPage('discover')}>RIGHT THEN — TIME TO GET COOKING <span>↗</span></button>
            </div>
          </section>
          <section className="editorial-feature" id="featured-recipes">
            <div className="feature-heading"><div><small>01 / THE RECIPE SHELF</small><h2>Something good<br/><em>is always cooking.</em></h2></div><button onClick={() => document.getElementById('featured-recipes')?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',block:'start'})}>JUMP TO FEATURED RECIPES <span>↓</span></button></div>
            <div className="feature-layout">
              <button className="feature-main" onClick={() => {void trackCookbookUse();setActive(data[5]);setServings(data[5].servings);}}>
                <img src={data[5].image} alt={data[5].name} decoding="async" onError={showFoodFallback} referrerPolicy="no-referrer"/>
                <span className="feature-label">RECIPE PICK · {data[5].region.toUpperCase()}</span>
                <span className="feature-title">{data[5].name}</span>
                <span className="feature-meta">{data[5].time} MINUTES <i>·</i> {data[5].servings} SERVINGS <b>READ THE RECIPE ↗</b></span>
              </button>
              <div className="feature-side">{data.slice(0,4).map((r,index) => <button className="side-recipe" key={r.id} onClick={() => {void trackCookbookUse();setActive(r);setServings(r.servings);}}><span className="side-number">0{index+1}</span><img src={r.image} alt={r.name} loading="lazy" decoding="async" onError={showFoodFallback} referrerPolicy="no-referrer"/><span className="side-info"><small>{r.region.toUpperCase()} · {r.time} MIN</small><b>{r.name}</b><i>VIEW RECIPE ↗</i></span></button>)}</div>
            </div>
          </section>
          <section className="ingredient-callout">
            <div className="ingredient-art"><img src={appImage('images/food/photo-1540420773420-3366772f4999.webp')} alt="Fresh colourful ingredients ready to be turned into an affordable homemade meal" loading="lazy" decoding="async" onError={showFoodFallback} referrerPolicy="no-referrer"/><span className="ingredient-stamp">USE WHAT<br/>YOU’VE GOT</span></div>
            <div className="ingredient-copy"><small>02 / MAKE THE MOST OF IT</small><h2>Your fridge.<br/><em>Your rules.</em></h2><p>Got half a bag of potatoes? A tin of chickpeas? A few bits and pieces that need using up? Start with what you have and see what you can make. Spend wisely, use things up and make a meal that suits you. No lectures — just useful ideas.</p><button onClick={() => setPage('ingredients')}>FIND SOMETHING TO MAKE <span>↗</span></button></div>
          </section>

          <section className="collection-preview">
            <div className="feature-heading"><div><small>03 / FOLLOW YOUR APPETITE</small><h2>Choose a craving.<br/><em>Meet your next favourite.</em></h2></div><p>Comforting favourites, fresh flavours and dishes inspired by different cuisines. Pick what sounds good today.</p></div>
            <div className="collection-grid">{data.slice(6,12).map((r,index) => <button className="collection-card" key={r.id} onClick={() => {void trackCookbookUse();setActive(r);setServings(r.servings);}}><div className="collection-image"><img src={r.image} alt={r.name} loading="lazy" decoding="async" onError={showFoodFallback} referrerPolicy="no-referrer"/><span>0{index+1}</span></div><small>{r.region.toUpperCase()} · {r.time} MIN</small><b>{r.name}</b><i>DISCOVER RECIPE ↗</i></button>)}</div>
          </section>
          <section className="editorial-ribbon"><span>OPTIONAL MUSIC WHILE YOU COOK</span><i>✳</i><span>THE FOOD COMES FIRST</span><i>✳</i><span>MAKE YOURSELF AT HOME</span></section>
          <section className="companion-strip"><div className="companion-mark">✳</div><div><small>06 / A HELPFUL EXTRA HAND</small><h2>A hand in the kitchen. Help with the rest of life, too.</h2><p>Get help with recipe steps, quantities, conversions and substitutions — or ask about anything beyond the kitchen.</p></div><button onClick={() => setPage('assistant')}>MEET YOUR AI COMPANION <span>↗</span></button></section>
          <section className="home-fireside-finale"><img src={appImage("1796534781944.gif")} alt="A cosy fireside scene with cookies and a warm drink" loading="lazy" decoding="async" /><div><span>A LITTLE WARMTH FROM MY KITCHEN</span><h2>Make yourself at home.</h2><p>There’s always room for one more at the table.</p></div></section>
        </main>
      ) : page === 'heart' ? (
        <main className="content information-page">
          <small>THE HEART OF LITTLE RED’S BIG COOKBOOK</small>
          <h1>A WHOLE LOT OF HEART.<br/><em>A LOT OF LOVE.</em></h1>
          <figure className="heart-of-red-portrait"><img src={redPortrait} alt="LittleRedBigSmile, creator of Little Red’s Big Cookbook" /><figcaption>A personal hello from me to you · LittleRedBigSmile</figcaption></figure>
          <section>
            <h2>More than ingredients and instructions</h2>
            <p>This cookbook is here to make everyday life a little easier, brighter and more delicious. It is a place to learn without feeling judged, experiment without needing expensive ingredients, and enjoy food without turning every meal into a test.</p>
            <p>Start with what you have. Make substitutions. Ask questions. Try flavours from different kitchens and keep the discoveries that make you smile. A recipe is a guide, not a set of handcuffs.</p>
            <h2>The Power of 1</h2>
            <p>One ingredient can become a meal. One small skill can change the way you cook. One kind thought can change the tone of a difficult day. Small choices do not solve everything, but they can give you a useful place to begin.</p>
            <p>Look after yourself and the people around your table. Be curious, be kind, waste less where you can, and give yourself permission to learn as you go.</p>
            <p><strong>Cook well. Eat well. Rest well. Live well. Love and be loved well.</strong></p>
              <section aria-labelledby="power-one-title" style={{margin:'34px 0',padding:'clamp(20px,4vw,38px)',border:'1px solid #8d4b58',borderRadius:22,background:'linear-gradient(145deg,#211317,#100e11)',color:'#fff'}}>
                <p style={{letterSpacing:'.16em',fontSize:11,fontWeight:800,color:'#f0a6ad'}}>A THOUGHT FROM RED · MINDFULNESS OVER MINDLESSNESS</p>
                <h3 id="power-one-title" style={{fontFamily:'Georgia,serif',fontSize:'clamp(30px,5vw,48px)',lineHeight:1.05,margin:'10px 0 8px'}}>The Power of 1</h3>
                <p style={{fontSize:15,color:'#f0b6bd',letterSpacing:'.08em'}}>One thought. One feeling. One choice. One action. One life at a time.</p>
                <p>I read somewhere something along these lines: if you want life around you to change, start by changing what you can within yourself first. That's my way of putting the idea into words, rather than claiming those are somebody else's exact words. The thought is often associated with the wider idea that lasting change begins with the person looking back in the mirror. The Hermetic phrase “All is Mind” is also explored in <em>The Kybalion</em>, published in 1908 by the Three Initiates; I find that idea particularly meaningful. I'm giving the book its credit here, rather than pretending I can verify it as a direct quotation from the historical Hermes or Thoth.</p>
                <p>Now, back to what I was saying. I am under the firm belief that if you want anything to be better outside of yourself, you must start within yourself first. Inside your own mind is where so much of it starts. What you think matters. What you repeatedly tell yourself matters. What you say about yourself to yourself and to other people matters.</p>
                <p>And I'm not just talking about what you cook or eat. I'm talking about everything you consume: what you watch, what you listen to, what you read, the conversations you have, the thoughts you entertain and the words you put out into the people around you. Mindfulness over mindlessness, with every thought and choice. In my own humble little opinion, a better You starts with You.</p>
                <p>That better You isn't attained in one grand moment and then kept forever without effort. It's attained and maintained one thought, one choice, one decision and one action at a time, time after time, to the very best of your own known abilities. You don't need to become somebody else, and you don't need somebody outside of you to give you permission to begin. Give yourself a fair chance to become the very best version of You that you can be.</p>
                <p>It's the thought that counts. So make sure every one counts. Positive thoughts can encourage more constructive choices; those choices can lead to actions, and those actions can influence the results a person experiences. Nothing is guaranteed, and life can throw all sorts your way, but the way you choose to meet it can make a difference. The alternative is worth thinking about too: if you constantly feed yourself harsh, hopeless thoughts, how might that affect the way you feel, decide and act?</p>
                <h4 style={{fontFamily:'Georgia,serif',fontSize:25,margin:'26px 0 8px',color:'#f0b6bd'}}>The ripple effect</h4>
                <p>Think about a little pebble tossed into a pond. The ripple doesn't affect only the one spot where the pebble first landed. It travels outwards. Much like that, one kind word, one helpful action or one positive choice can reach further than the moment in which it began. You may never see all the places those ripples go.</p>
                <p>I also find the rice experiment an interesting conversation starter about thoughts, words and possible effects that may not be immediately obvious. I am sharing it as something to think about, not presenting it as proof. What I do believe is that your thoughts and actions can affect other people and the life you help shape, sometimes in ways you cannot see with your own eyes.</p>
                <p>I do hope you find this encouraging. Whatever you're doing, thinking, feeling or creating, remember that it most likely has an effect beyond just you and your own day. You make a difference whether you believe it or not. So be the change you want to see in your own life. It starts with 1. One thought, one choice, one life at a time. All life can change, one ripple at a time.</p>
                <h4 style={{fontFamily:'Georgia,serif',fontSize:25,margin:'26px 0 8px',color:'#f0b6bd'}}>A few reasons to smile</h4>
                <p>And because I believe a little laughter belongs in every kitchen, here’s a reminder: it takes fewer muscles to smile than to frown is a popular saying, although the exact muscle-count comparison isn't settled. The lovely part doesn't need a calculator: a smile can brighten an interaction, and laughter can make a tough moment feel a little lighter. So here's your occasional reminder to give those smile muscles a turn. No gym membership required.</p>
                <p>And don't forget the most important ingredient in this kitchen: a little Extra Love. Put some care into what you make, enjoy the process, and if the music's on, have a little dance while you're at it. Just mind the hot pan, superstar.</p>
                <p style={{fontFamily:'Georgia,serif',fontSize:24,color:'#f0b6bd',fontStyle:'italic'}}>The Power of 1. Starting with You.</p>
              </section>
            <p>With love, <strong>LittleRedBigSmile</strong> ♥</p>
          </section>
        </main>
      ) : page === 'budget' ? (
        <main className="content tips-library-page">
          <small>THE LITTLE RED BUDGET KITCHEN</small>
          <h1>Big flavour.<br/><em>Smaller spend.</em></h1>
          <p className="about-intro">Practical ways to stretch ingredients, compare value, reduce waste and make satisfying meals without needing a perfect pantry or a rigid meal plan.</p>
          <section className="tips-section-list">
            {knowledgeSections.filter(section=>section.id==='budget-brilliance' || section.id==='smart-leftovers' || section.id==='store-smarter' || section.id==='seasonal-kitchen').map(section=>(
              <details className="tips-topic" key={section.id} open={section.id==='budget-brilliance'}>
                <summary><span className="tips-topic-number">{section.number}</span><img className="tips-topic-thumb" src={appImage(knowledgeSectionImages[section.id].src)} alt={knowledgeSectionImages[section.id].alt} loading="lazy"/><span className="tips-topic-title"><b>{section.title}</b><small>{section.subtitle}</small></span><span className="tips-topic-count">{section.guides.length} guides</span><span className="tips-topic-plus" aria-hidden="true">+</span></summary>
                <div className="tips-topic-content">{section.guides.map((guide,index)=>(
                  <article className="tips-guide" key={guide.title}><p className="tips-guide-label">BUDGET KITCHEN GUIDE {String(index+1).padStart(2,'0')}</p><h3>{guide.title}</h3><p>{guide.intro}</p><ol>{guide.steps.map((step,stepIndex)=><li key={stepIndex}>{step}</li>)}</ol><p className="tips-did-you-know"><b>GOOD TO KNOW</b> {guide.fact}</p></article>
                ))}</div>
              </details>
            ))}
          </section>
          <section className="tips-topic tips-special-topic"><h2>Five little money-saving habits</h2><ol><li>Check cupboards, fridge and freezer before shopping.</li><li>Compare unit prices, not just packet prices.</li><li>Choose ingredients that can work in several different dishes.</li><li>Use delicate ingredients first and plan a second use for leftovers.</li><li>Keep a short list of low-cost meals your household genuinely enjoys.</li></ol><p>There is no shame in repeating an affordable favourite. The aim is a kitchen that works in real life.</p></section>
        </main>
      ) : page === 'community' ? (
        <><CommunityHub onlineNow={onlineNowCount || 0} freeNote="The recipes and tools are here for you to use; you do not need to follow my channel or buy anything to enjoy the cookbook."/><div className="community-feed-shell"><header className="community-feed-heading"><small>THE COMMUNITY HOMEPAGE</small><h2>What everyone is creating</h2><p>Discover posts cooks have chosen to make public and that have been approved. Send a heart or join the conversation in the comments.</p><button type="button" className="community-create-post-cta" onClick={()=>setPage(authUser?'your-kitchen':'account')}>＋ CREATE A COMMUNITY POST</button></header><KitchenSocialFeed displayName={authUser?.user_metadata?.name||''} userId={authUser?.id||''} readOnly onSignIn={()=>setPage('account')}/></div></>
      ) : page === 'kitchen' ? (
        <KitchenStudio recipes={data} onOpenRecipe={r=>{setActive(r);setServings(r.servings||4);}} onAsk={q=>{setPage('assistant');void ask(q);}}/>
      ) : page === 'your-kitchen' ? (
        <YourKitchen user={authUser} onSignIn={() => setPage('account')} />
      ) : page === 'public-kitchen' ? (
        <PublicKitchenProfile handle={new URLSearchParams(window.location.search).get('kitchen') || ''} user={authUser} />
      ) : page === 'testimonials' ? (
        <TestimonialsAndTruths />
      ) : page === 'report-issue' ? (
        <ReportIssue />
      ) : page === 'moderation' ? (
        <CommunityModeration user={authUser} />
            ) : page === 'grow' ? (
        <main className="content tips-library-page">
          <small>THE LITTLE RED GROWING PATCH</small>
          <h1>Grow More,<br/><em>Waste Less.</em></h1>
          <p className="about-intro">A proper, practical guide to growing food at home — from windowsill herbs and salad leaves to tomatoes, potatoes, garlic, composting, seed saving and seasonal crops. You do not need a big garden; start with the space, light and time you have.</p>
          <figure className="grow-library-hero"><img src={appImage(knowledgeSectionImages['grow-more'].src)} alt={knowledgeSectionImages['grow-more'].alt} loading="eager"/></figure>
          <section className="tips-topic tips-special-topic" aria-label="Wait a minute, don't bin it. Bury it.">
            <p className="tips-guide-label">THE LITTLE RED SCRAP-SAVING MOTTO</p>
            <h2>Wait a minute, don’t bin it. Bury it.</h2>
            <p>Before you throw away a vegetable base or root, check whether it can grow again. Some scraps give you fresh leaves, some can produce slips or shoots, and some are best composted. Each guide explains the difference, what actually works, and what conditions the plant needs.</p>
            <p><b>Grow More, Waste Less.</b> Small spaces count — a windowsill, balcony, patio or garden can all be a starting point.</p>
          </section>
          <div className="tips-library-toolbar"><span><b>{knowledgeSections.find(section=>section.id==='grow-more')?.guides.length || 0}</b> growing guides</span><span>Containers · balconies · gardens</span><span>Beginner-friendly</span></div>
          <section className="tips-section-list">
            {knowledgeSections.filter(section=>section.id==='grow-more').map(section=>(
              <details className="tips-topic" key={section.id} open>
                <summary><span className="tips-topic-number">♥</span><img className="tips-topic-thumb" src={appImage(knowledgeSectionImages[section.id].src)} alt={knowledgeSectionImages[section.id].alt} loading="lazy"/><span className="tips-topic-title"><b>{section.title}</b><small>{section.subtitle}</small></span><span className="tips-topic-count">{section.guides.length} guides</span><span className="tips-topic-plus" aria-hidden="true">+</span></summary>
                <div className="tips-topic-content">{section.guides.map((guide,index)=>(
                  <article className="tips-guide" key={guide.title}><p className="tips-guide-label">GROWING GUIDE {String(index+1).padStart(2,'0')}</p><h3>{guide.title}</h3><p>{guide.intro}</p><ol>{guide.steps.map((step,stepIndex)=><li key={stepIndex}>{step}</li>)}</ol><p className="tips-did-you-know"><b>GROWING NOTE</b> {guide.fact}</p></article>
                ))}</div>
              </details>
            ))}
          </section>
          <p className="tips-library-signoff">Grow what you enjoy eating. Start small, learn as you go, and let every little harvest count. <b>LittleRedBigSmile</b></p>
        </main>
      ) : page === 'tips' ? (
        <main className="content tips-library-page">
          <small>THE LITTLE RED’S KNOW-HOW COLLECTION</small>
          <h1>Tips, Tricks, Hacks,<br/><em>How To’s &amp; Did You Know…</em></h1>
          <p className="about-intro">A proper collection of useful things worth knowing — from clever cooking techniques and ingredient know-how to old-fashioned kitchen wisdom, food storage, money-saving ideas and the little details that make everyday cooking easier. Open any subject to explore it.</p>
          
          <div className="tips-library-toolbar">
            <span><b>{knowledgeSections.length + 1}</b> subject areas</span><span><b>{knowledgeSections.reduce((sum,section)=>sum+section.guides.length,0) + weightSupportSection.guides.length}</b> in-depth guides</span><span>More to grow over time</span>
          </div>
          <section className="tips-section-list">
            {knowledgeSections.map(section=>(
              <details className="tips-topic" key={section.id}>
                <summary><span className="tips-topic-number">{section.number}</span><img className="tips-topic-thumb" src={appImage(knowledgeSectionImages[section.id].src)} alt={knowledgeSectionImages[section.id].alt} loading="lazy"/><span className="tips-topic-title"><b>{section.title}</b><small>{section.subtitle}</small></span><span className="tips-topic-count">{section.guides.length} guides</span><span className="tips-topic-plus" aria-hidden="true">+</span></summary>
                <div className="tips-topic-content">
                  
                  {section.guides.map((guide,index)=>(
                    <article className="tips-guide" key={guide.title}>
                      <p className="tips-guide-label">GUIDE {String(index+1).padStart(2,'0')}</p>
                      <h3>{guide.title}</h3>
                      <p>{guide.intro}</p>
                      {guide.image && <figure className="tips-guide-visual"><img src={appImage(guide.image)} alt={guide.imageAlt || guide.title} loading="lazy" /></figure>}
                      <ol>{guide.steps.map((step,stepIndex)=><li key={stepIndex}>{step}</li>)}</ol>
                      <p className="tips-did-you-know"><b>DID YOU KNOW?</b> {guide.fact}</p>
                    </article>
                  ))}
                </div>
              </details>
            ))}
          </section>
            <details className="tips-topic tips-special-topic">
              <summary><span className="tips-topic-number">♥</span><img className="tips-topic-thumb" src={appImage('images/food/recipe-roasted-vegetables.jpg')} alt="A colourful tray of roasted vegetables" loading="lazy"/><span className="tips-topic-title"><b>The Healthier, Happier You Collection</b><small>A supportive, flexible guide to weight management, satisfying meals and everyday wellbeing.</small></span><span className="tips-topic-count">{weightSupportSection.guides.length} guides</span><span className="tips-topic-plus" aria-hidden="true">+</span></summary>
              <div className="tips-topic-content">
                
                {weightSupportSection.guides.map((guide,index)=>(
                  <article className="tips-guide" key={guide.title}>
                    <p className="tips-guide-label">HEALTH &amp; WELLBEING GUIDE {String(index+1).padStart(2,'0')}</p>
                    <h3>{guide.title}</h3><p>{guide.intro}</p>
                    {guide.image && <figure className="tips-guide-visual"><img src={appImage(guide.image)} alt={guide.imageAlt || guide.title} loading="lazy" /></figure>}
                    <ol>{guide.steps.map((step,stepIndex)=><li key={stepIndex}>{step}</li>)}</ol>
                    <p className="tips-did-you-know"><b>GOOD TO KNOW</b> {guide.fact}</p>
                  </article>
                ))}
              </div>
            </details>
          <p className="tips-library-signoff">A little know-how goes a long way. Keep what works, make it your own, and pass the good ideas along. <b>LittleRedBigSmile</b></p>
        </main>
 ) : page === 'book' ? (
        <main className="print-book">
          <section className="book-cover">
            <p className="book-overline">THE LITTLE RED EDITION · NO. 01</p>
            <div className="book-cover-rule"/>
            <p className="book-kicker">A COOKBOOK FROM MY KITCHEN TO YOURS</p>
            <h1>Little Red’s<br/><em>Big Cookbook</em></h1>
            <p className="book-subtitle">And AI Helper</p>
            <p className="book-promise">30 Days of Ingredients, Dishes, Easy Directions and a Healthier, Happier You — All on a Budget.</p>
            <div className="book-cover-image"><img src={appImage('IMG_b8cfd2e4-ade5-4b7f-ba9d-c5e8f5f345d4.png')} alt="Original Little Red’s Big Cookbook And AI Helper cover by LittleRedBigSmile" decoding="async" fetchPriority="high"/></div>
            <p className="book-credit">CREATED WITH LOVE BY <b>LittleRedBigSmile</b></p>
          </section>
          <section className="book-introduction">
            <p className="book-kicker">A NOTE FROM THE KITCHEN</p>
            <h2>Cook with what you have.<br/><em>Make it your own.</em></h2>
            <p>This book is about making the most of what you have, bringing familiar favourites back to the table, trying new flavours and turning everyday ingredients into something worth sitting down for. There’s no need to make cooking complicated.</p>
            <p>There’s no day-by-day meal plan here. Have a browse, start with the ingredients you’ve got, change the servings to suit, and make each dish your own.</p>
            <p className="book-credit">LittleRedBigSmile</p>
          </section>
          <section className="book-contents" id="recipe-contents"><p className="book-kicker">INSIDE THIS EDITION</p><h2>The recipe collection</h2><p className="book-contents-intro">Tap any recipe title to jump straight to its ingredients and method.</p><ol>{data.map((recipe,index)=><li key={recipe.id}><span>{String(index+1).padStart(2,'0')}</span><a href={'#book-recipe-' + recipe.id}>{recipe.name}</a><i>{recipe.region}</i></li>)}</ol></section>
          <section className="book-contents book-knowledge-contents" id="knowledge-contents">
            <p className="book-kicker">THE KNOW-HOW LIBRARY</p>
            <h2>Tips, tricks, hacks &amp; useful things to know</h2>
            <p className="book-contents-intro">Sixteen subject areas, plus the Healthier, Happier You collection, with practical guides and explanations to dip into whenever you need them.</p>
            <p className="book-contents-intro">Tap a subject to open that part of the book directly.</p><ol>{knowledgeSections.map(section=><li key={section.id}><span>{section.number}</span><a href={'#book-section-' + section.id}>{section.title}</a><i>{section.guides.length} guides</i></li>)}<li><span>♥</span><a href="#book-health-section">The Healthier, Happier You Collection</a><i>{weightSupportSection.guides.length} guides</i></li></ol>

          </section>
          <nav className="book-section-tabs no-print" aria-label="Jump to a cookbook section"><a href="#recipe-contents">RECIPES</a><a href="#book-health-section">HEALTHIER &amp; HAPPIER</a>{knowledgeSections.map(section=><a key={section.id} href={'#book-section-' + section.id}>{section.number} · {section.title}</a>)}</nav><div className="book-toolbar no-print">
            <div><b>Your cookbook, ready to keep.</b><span>Use your Android browser’s print menu, then choose “Save as PDF”.</span></div>
            <button className="redbtn" onClick={printCookbook}><FileDown size={17}/> SAVE COOKBOOK AS PDF</button>
          </div>
          {data.map((recipe,index)=>(
            <article className="book-recipe" id={'book-recipe-' + recipe.id} key={recipe.id}>
              <div className="book-recipe-heading">
                <p className="book-kicker">RECIPE {String(index+1).padStart(2,'0')} · {recipe.region.toUpperCase()}</p>
                <h2>{recipe.name}</h2>
                <p>{recipe.intro}</p>
                <div className="book-recipe-meta">{recipe.time} MINUTES <span>·</span> {recipe.servings} SERVINGS</div>
              </div>
              {recipe.image ? <img className="book-recipe-image" src={recipe.image} alt={recipe.name} decoding="async" onError={showFoodFallback} referrerPolicy="no-referrer"/> : <div className="book-recipe-no-image" role="img" aria-label="No photograph saved for this personal recipe"><strong>YOUR RECIPE</strong><small>No photograph saved</small></div>}
              {recipe.chefTip && <p className="book-recipe-chef-tip"><b>CHEF’S NOTE</b> {recipe.chefTip}</p>}
              <div className="book-recipe-columns">
                <section><h3>Ingredients</h3><ul>{recipe.ingredients.map((item:string,i:number)=><li key={i}>{item}</li>)}</ul></section>
                <section><h3>Method</h3><ol>{recipe.steps.map((step:string,i:number)=><li key={i}>{step}</li>)}</ol></section>
              </div>
              <p className="book-recipe-foot">LITTLE RED’S BIG COOKBOOK · LittleRedBigSmile</p>
            </article>
          ))}
          <section className="book-knowledge-opening">
            <p className="book-kicker">THE LITTLE RED KNOW-HOW LIBRARY</p>
            <h2>Useful things to know.<br/><em>Good ideas to keep.</em></h2>
            <p>Cooking gets easier when you understand a few simple principles. This collection is here to help you make confident choices, solve little kitchen problems and get more from the ingredients you already have.</p>
          </section>
          <section className="book-knowledge-section book-health-section" id="book-health-section">
            <p className="book-kicker">THE HEALTHIER, HAPPIER YOU COLLECTION</p>
            <h2>Food that nourishes.<br/><em>Habits that feel possible.</em></h2>
            <p className="book-knowledge-subtitle">A kind, flexible collection for people who want to manage their weight while still enjoying satisfying food. No crash diets, shame or miracle promises.</p>
            {weightSupportSection.guides.map((guide,index)=>(
              <article className="book-knowledge-guide" key={guide.title}>
                <p className="book-kicker">WELLBEING GUIDE {String(index+1).padStart(2,'0')}</p>
                <h3>{guide.title}</h3><p>{guide.intro}</p>
                <ol>{guide.steps.map((step,stepIndex)=><li key={stepIndex}>{step}</li>)}</ol>
                <p className="book-knowledge-fact"><b>GOOD TO KNOW</b> {guide.fact}</p>
              </article>
            ))}
          </section>
          {knowledgeSections.map(section=>(
            <section className="book-knowledge-section" id={'book-section-' + section.id} key={section.id}>
              <p className="book-kicker">KNOW-HOW {section.number}</p>
              <h2>{section.title}</h2>
              <p className="book-knowledge-subtitle">{section.subtitle}</p>
              <img className="book-knowledge-image" src={appImage(knowledgeSectionImages[section.id].src)} alt={knowledgeSectionImages[section.id].alt} loading="lazy"/>
              {section.guides.map((guide,index)=>(
                <article className="book-knowledge-guide" key={guide.title}>
                  <p className="book-kicker">GUIDE {section.number}.{String(index+1).padStart(2,'0')}</p>
                  <h3>{guide.title}</h3>
                  <p>{guide.intro}</p>
                  <ol>{guide.steps.map((step,stepIndex)=><li key={stepIndex}>{step}</li>)}</ol>
                  <p className="book-knowledge-fact"><b>DID YOU KNOW?</b> {guide.fact}</p>
                </article>
              ))}
              <p className="book-recipe-foot">LITTLE RED’S BIG COOKBOOK · LittleRedBigSmile</p>
            </section>
          ))}
          <section className="book-ending" id="book-ending"><p className="book-kicker">FROM MY KITCHEN TO YOURS</p><h2>Make something<br/><em>lovely.</em></h2><p>Thank you for letting my book into your kitchen.</p><b>LittleRedBigSmile</b></section>
        </main>
 ) : page === 'places' ? (
        <main className="places-page">
          <section className="places-hero"><span className="places-kicker">A TASTE OF SOMETHING DIFFERENT</span><h1>So many flavours.<br/><em>So many good things to cook.</em></h1><p>Take a look at dishes, flavours and cooking traditions from different places. Choose a region and see what takes your fancy.</p></section>
          <section className="places-grid">{[
            {name:'Britain',region:'British',note:'Comfort food and much-loved British classics',img:'recipe-bangers-and-mash.jpg'},
            {name:'Ireland',region:'Irish',note:'Hearty Irish cooking, warming stews and homely favourites',img:'recipe-irish-stew.jpg'},
            {name:'Italy',region:'Italy',note:'Pasta, sauces and simple pleasures',img:'recipe-carbonara.jpg'},
            {name:'India',region:'India',note:'Fragrant spices and warming curries',img:'recipe-red-lentil-dal.jpg'},
            {name:'East Asia',region:'China',note:'Wok dishes, rice and bright flavours',img:'photo-1687020835955-59528e8c91dd.webp'},
            {name:'West Africa',region:'West Africa',note:'Bold tomato, pepper and rice dishes',img:'recipe-jollof-rice.jpg'},
            {name:'The Caribbean',region:'Jamaica',note:'Island-inspired coconut and rice',img:'recipe-rice-and-peas.jpg'},
            {name:'North Africa',region:'North Africa',note:'Warm spices and shared plates',img:'recipe-chickpea-tagine.jpg'},
            {name:'Mexico',region:'Mexico',note:'Fresh, lively and colourful food',img:'region-mexico.jpg'}
          ].map(place=><button className="place-card" key={place.region} onClick={()=>{setRegion(place.region);setPage('discover')}}><img src={appImage('images/food/'+place.img)} alt={place.name} loading="lazy" decoding="async" onError={showFoodFallback} referrerPolicy="no-referrer"/><span className="place-shade"/><span className="place-copy"><small>EXPLORE THE FLAVOURS</small><b>{place.name}</b><i>{place.note}</i><strong>VIEW RECIPES ↗</strong></span></button>)}</section>
          <p className="places-note">Ideas inspired by different food traditions, made approachable for everyday home cooking.</p>
        </main>
      ) : page === 'sweets' ? (
         <main className="content sweets-page">
           <small>THE INTERNATIONAL SWEET TABLE</small>
           <h1>Baking &amp; Sweets.</h1>
          <p>Of course, this is a cookbook! BUT I have NOT forgotten those of you who, like myself, DO love baked goods and sweet treats. That’s why I’ve also created this Baking section, which I hope you will enjoy.</p>
           <div className="sweets-intro-strip"><b>FROM EVERYDAY FAVOURITES TO INTERNATIONAL TREATS</b><span>Eight illustrated starter recipes, plus 200+ ideas to explore</span></div>
           <section className="international-holiday-panel"><div className="international-holiday-heading"><small>FESTIVE TABLES & TRADITIONS</small><h2>International Holiday Meals &amp; Sweets</h2><p>Festive dishes, family favourites and celebration sweets from many food traditions. Choose a dish to ask Your AI Helper for a complete, budget-aware recipe and matching sides.</p></div><div className="holiday-photo-strip"><img src={appImage('images/food/recipe-jollof-rice.jpg')} alt="West African jollof rice"/><img src={appImage('images/food/sweet-baklava.jpg')} alt="Turkish-style baklava"/><img src={appImage('images/food/recipe-rice-and-peas.jpg')} alt="Caribbean rice and peas"/></div><details className="holiday-discovery-dropdown"><summary>OPEN THE INTERNATIONAL HOLIDAY COLLECTION <span>＋</span></summary><div className="holiday-idea-grid">{internationalHolidayIdeas.map(item=><article key={item.name}><img src={appImage('images/food/'+item.image)} alt={item.name} loading="lazy"/><h3>{item.name}</h3><small>{item.region}</small><button type="button" onClick={()=>{setPage('assistant');void ask('Create a complete, culturally respectful recipe for '+item.name+'. Include metric quantities for four, preparation and cooking times, clear steps, matching sides, budget substitutions and food-safety notes. Respect my saved ingredient likes and dislikes.');}}>MAKE THIS RECIPE WITH RED’S AI ↗</button></article>)}</div></details></section><section className="grid">{sweetTreats.map(card)}</section>
           <section className="sweet-facts"><small>THE LITTLE-KNOWN BITS</small><h2>Sweet facts worth sharing.</h2>{sweetTreats.map(treat => <article key={treat.id}><b>{treat.name}</b><p>{treat.fact}</p></article>)}</section>
           <section className="idea-library"><small>YOUR BAKING & SWEETS IDEA BOOK</small><h2>More than 70 baking and sweet ideas</h2><p>From simple biscuits to puddings and chilled treats, there is plenty more to discover. These are idea starters rather than finished recipes. Tap any dish to open Red’s AI Helper and build a complete recipe with quantities, timings, clear steps, substitutions and budget-friendly options.</p>{ideaCollections.slice(1,3).map(group => <article key={group.title}><h3>{group.title}</h3><p>{group.intro}</p><ul>{group.items.map(item => <li key={item}><button type="button" className="idea-recipe-link" onClick={() => { setPage('assistant'); void ask('Please turn ' + item + ' into a complete, dependable recipe for 4 servings. Give metric quantities, preparation time, cooking time, equipment, clear numbered steps, sensible substitutions, budget-friendly options, and safe cooking and storage notes. Do not invent exact live prices; explain any cost assumptions.'); }}><span>{item}</span><b>MAKE THIS RECIPE WITH RED’S AI →</b></button></li>)}</ul></article>)}</section>
           <section className="idea-library no-bake-library"><small>NO OVEN? NO PROBLEM.</small><h2>65+ no-bake ideas — sweet and savoury</h2><p>Cheesecake, fudge, fridge cake, quick lunches and fresh plates. No oven required. Tap any idea to have Red’s AI Helper build the full method, quantities and affordable swaps.</p>{ideaCollections.slice(3,4).map(group => <article key={group.title}><h3>{group.title}</h3><p>{group.intro}</p><ul>{group.items.map(item => <li key={item}><button type="button" className="idea-recipe-link" onClick={() => { setPage('assistant'); void ask('Please turn ' + item + ' into a complete, dependable recipe for 4 servings. Give metric quantities, preparation time, cooking time, equipment, clear numbered steps, sensible substitutions, budget-friendly options, and safe cooking and storage notes. Do not invent exact live prices; explain any cost assumptions.'); }}><span>{item}</span><b>MAKE THIS RECIPE WITH RED’S AI →</b></button></li>)}</ul></article>)}</section>
           <section className="idea-library"><small>MORE THAN A HUNDRED WAYS TO MAKE SOMETHING DELICIOUS</small><h2>50+ meals and savoury dishes</h2><p>Need dinner inspiration? Tap any dish and Red’s AI Helper will build a complete recipe with practical, budget-aware choices.</p>{ideaCollections.slice(0,1).map(group => <article key={group.title}><h3>{group.title}</h3><p>{group.intro}</p><ul>{group.items.map(item => <li key={item}><button type="button" className="idea-recipe-link" onClick={() => { setPage('assistant'); void ask('Please turn ' + item + ' into a complete, dependable recipe for 4 servings. Give metric quantities, preparation time, cooking time, equipment, clear numbered steps, sensible substitutions, budget-friendly options, and safe cooking and storage notes. Do not invent exact live prices; explain any cost assumptions.'); }}><span>{item}</span><b>MAKE THIS RECIPE WITH RED’S AI →</b></button></li>)}</ul></article>)}</section>
           <section className="idea-library kindness-note"><h2>Kindness is contagious. Pass it on.</h2><p>And for all the other dishes not listed here, Red’s AI Helper is here and happy to assist you. Feel free to ask!</p><p>If you find yourself making something you absolutely love, perhaps consider a random act of kindness: share a picture, a recipe, a tip, a smile or a meal with someone you love, or someone you think could really use one. It can’t hurt to think about doing it. A little kindness can go a long way. Pass it on.</p></section>
           <p className="sweets-note">Kitchen safety: take extra care with hot oil and hot syrup. Keep children and pets away from the hob, never leave hot oil unattended, and allow baked treats to cool before serving.</p>
         </main>
       ) : page === 'hydration' ? (
        <main className="content hydration-page">
          <small>THE EVERYDAY WATERWISE GUIDE</small>
          <h1>Hydration &amp; Water Wisdom.</h1>
          <p>Good hydration starts with water you can trust. This practical guide focuses on low-cost steps, sensible emergency preparation and ways to reduce waste. You do not need an expensive gadget for every problem — but you do need to know what a method can and cannot do.</p>
          <section className="hydration-safety" role="note">
            <strong>FIRST: KNOW WHAT YOU ARE DEALING WITH</strong>
            <p>Boiling, sunlight and disinfectants can deal with many disease-causing germs. They do <b>not</b> remove fuel, pesticides, heavy metals, salt or other chemical contamination. If water smells of fuel or chemicals, or may contain industrial or agricultural contamination, do not try to rescue it with a kitchen hack. Avoid drinking it or using it for food until you have a source whose safety is known; boiling does not remove these chemicals.</p>
          </section>
          <section className="hydration-feature">
            <img src={appImage('images/water-boil-steps.svg')} alt="Illustrated steps: let cloudy water settle, pre-filter visible particles, bring clear water to a rolling boil, cool and store covered." loading="lazy"/>
            <div><small>THE MOST RELIABLE LOW-COST GERM KILLER</small><h2>1. Boiling water</h2><p>For water that may contain germs, bring it to a rolling boil for <b>1 full minute</b>, then let it cool naturally and store it in a clean, covered container. At elevations above 6,500 feet / about 2,000 metres, boil for 3 minutes. If the water warning identifies a chemical contaminant, boiling is not the answer.</p><p>If the water is cloudy, let it settle first and pour the clearer water through a clean cloth, paper towel or coffee filter to remove grit. That is only pre-filtering: it does not disinfect the water. Boil afterwards.</p></div>
          </section>
          <div className="hydration-method-grid">
            <article><img src={appImage('images/water-settle-cloth.svg')} alt="Cloudy water settling in a container before the clearer upper layer is carefully poured through clean cloth." loading="lazy"/><h2>2. Settle, then pre-filter</h2><p>Let muddy water stand undisturbed until particles sink. Carefully pour the clearer upper layer through a clean, tightly woven cloth or coffee filter. Repeat if needed, then use a proper disinfection step such as boiling. This improves clarity only; it does not make water safe by itself.</p></article>
            <article><img src={appImage('images/water-sodis.svg')} alt="Clear, clean transparent PET bottles lying on their sides in strong sunlight for solar water disinfection." loading="lazy"/><h2>3. Sunlight disinfection (SODIS)</h2><p>In an emergency with no better option, clear water in clean, transparent, colourless PET bottles no larger than 2 litres can be laid on their sides in strong direct sunlight for 6 hours, or 2 full days when skies are cloudy. Water must be clear first. This is weather-dependent, slow, and not suitable for chemical contamination or water that may contain fuel, salt or industrial chemicals.</p></article>
            <article><img src={appImage('images/water-filter-limits.svg')} alt="Diagram showing that a cloth or basic sediment filter removes visible particles, while different certified filters are needed for germs and chemicals." loading="lazy"/><h2>4. Understand simple filters</h2><p>A clean cloth, coffee filter or homemade sand-and-gravel column can catch visible sediment. It cannot reliably remove viruses, bacteria, parasites or dissolved chemicals. Treat filtered water afterwards using a proven method. Never label a DIY bottle filter as a safe drinking-water purifier.</p></article>
            <article><h2>5. Use a certified filter when one is available</h2><p>If you already own a filter, check its exact certification and instructions. Different products target different things: look for independently tested claims for bacteria, parasites, viruses, lead or other named contaminants. A taste-and-odour jug is not automatically a microbiological purifier. Replace cartridges on schedule; an exhausted cartridge may stop performing as claimed.</p></article>
            <article><h2>6. Disinfection tablets or drops</h2><p>Water-treatment tablets or drops can be useful in emergencies, but only use products specifically intended for drinking water. Follow the packet for the water volume, temperature, clarity and contact time exactly. Some products do not kill every parasite. Do not guess doses or substitute household cleaning products.</p></article>
            <article><h2>7. Store safe water properly</h2><p>Use food-safe containers that have been thoroughly cleaned and sanitised, with tight lids. Label the date, keep containers cool and out of direct sun, and avoid touching the inside of lids or dipping cups into stored water. Pour rather than scoop. If a container becomes dirty or the water changes smell or appearance, do not assume it is safe.</p></article>
            <article><h2>8. Make tap water taste fresher</h2><p>If your tap water is known to be safe but tastes flat or of chlorine, chilling it in a clean covered jug can help. Do not leave water uncovered for long periods or use flavour tricks to disguise a warning, unusual smell or suspected contamination.</p></article>
            <article><h2>9. Collect rainwater for non-drinking jobs</h2><p>Rainwater can help with watering plants and some cleaning tasks, but roof runoff can collect bird droppings, dirt, metals and chemicals. Do not drink it or use it for food preparation simply because it looks clean. Drinking use needs a properly designed, maintained treatment system and testing appropriate to the source.</p></article>
            <article><h2>10. Emergency water around the home</h2><p>If a local water warning is issued, first identify what kind of contamination is involved. Sealed bottled water is a straightforward temporary option; stored water is only useful when its source and container are known to be safe. Do not drink radiator water, heating-system water, toilet-bowl water, or water from a chemically treated toilet cistern. Never assume an indoor source is safe just because it is indoors.</p></article>
            <article><h2>11. Distillation: useful, but not a magic hack</h2><p>Distillation evaporates water and condenses the vapour, which can separate many salts and non-volatile contaminants. However, some volatile chemicals can travel with the vapour, and improvised equipment can cause burns, fires or contamination. It is not a reliable DIY fix for unknown polluted water or seawater without a properly designed, tested system.</p></article>
            <article><h2>12. Keep a simple water plan</h2><p>Keep clean, sealed containers available and know how to find local water-quality updates. Different warnings address different hazards, so identify the specific issue before choosing a treatment method. During a boil-water notice, use water treated by the method specified for that warning for drinking, brushing teeth, preparing food and ice until the notice is lifted.</p></article>
          </div>
          <section className="hydration-truth"><h2>Popular “hacks” that are not enough on their own</h2><ul><li><b>Charcoal from a barbecue:</b> not a safe drinking-water filter. Commercial activated-carbon cartridges are engineered and tested; random charcoal is not.</li><li><b>Sand, gravel and stones:</b> can trap dirt, not reliably disinfect water.</li><li><b>Boiling longer:</b> does not remove heavy metals, salt or chemicals and can concentrate some contaminants as water evaporates.</li><li><b>Clear water:</b> can still contain invisible pathogens or chemicals.</li><li><b>Adding lemon, vinegar or essential oils:</b> does not make unsafe water reliably safe.</li><li><b>Freezing:</b> does not reliably disinfect water.</li></ul></section>
          <section className="hydration-links"><h2>Further reading &amp; source notes</h2><p>Water treatment depends on the source and the contaminant. These original research and public-information pages provide additional detail on the methods described above:</p><ul><li><a href="https://www.cdc.gov/water-emergency/about/" target="_blank" rel="noopener noreferrer">CDC: How to Make Water Safe in an Emergency</a></li><li><a href="https://www.cdc.gov/global-water-sanitation-hygiene/about/about-household-water-treatment.html" target="_blank" rel="noopener noreferrer">CDC: Household Water Treatment</a></li><li><a href="https://www.epa.gov/ground-water-and-drinking-water/emergency-disinfection-drinking-water" target="_blank" rel="noopener noreferrer">US EPA: Emergency Disinfection of Drinking Water</a></li><li><a href="https://www.dwi.gov.uk/" target="_blank" rel="noopener noreferrer">UK Drinking Water Inspectorate: drinking-water advice</a></li></ul><p className="hydration-note">The key distinction is the contaminant: boiling can address many biological hazards, while dissolved chemicals, fuel, salt and metals need different treatment. No single kitchen method removes everything.</p></section>
        </main>
      ) : page === 'beverages' ? (
        <main className="content beverages-page">
          <small>THE LITTLE RED DRINKS COLLECTION</small>
          <h1>Tasty Beverages.</h1>
          <p>Something lovely to sip, whatever the weather. Explore refreshing homemade drinks, cosy cups and simple blends made with everyday ingredients, with budget-friendly swaps wherever possible.</p>
          <section className="idea-library">
            <article><h2>Fresh, fruity &amp; refreshing</h2><p>Bright flavours for sunny afternoons, packed lunches and a little lift.</p><img className="beverage-category-photo" src={appImage('images/food/photo-1771962525063-bffd5f4b0b25.webp')} alt="Two glasses of chilled strawberry and lemon iced tea, photographed in natural light." loading="lazy" decoding="async"/><ul>{['Fresh lemonade','Mint and lime cooler','Homemade orangeade','Strawberry and basil cooler','Watermelon refresher','Cucumber and mint water','Pineapple and ginger cooler','Berry iced tea'].map(item=><li key={item}><button type="button" className="idea-recipe-link" onClick={()=>{setPage('assistant');void ask('Create a reliable, delicious recipe for '+item+'. Give metric quantities, preparation time, servings, clear numbered steps, affordable substitutions, sweetness adjustments and safe storage guidance. Keep it suitable for a home kitchen.');}}><span>{item}</span><b>MAKE THIS DRINK WITH RED’S AI →</b></button></li>)}</ul></article>
            <article><h2>Smoothies &amp; nourishing blends</h2><p>Easy ways to use ripe fruit, yoghurt, oats and other everyday ingredients.</p><img className="beverage-category-photo" src={appImage('images/food/photo-1483918793747-5adbf82956c4.webp')} alt="Fresh fruit and greens blended into a vibrant homemade smoothie." loading="lazy" decoding="async"/><ul>{['Banana and oat smoothie','Berry yoghurt smoothie','Mango and banana blend','Apple and cinnamon smoothie','Peanut butter banana shake','Pineapple and yoghurt smoothie','Breakfast berry kefir blend','Chocolate banana smoothie'].map(item=><li key={item}><button type="button" className="idea-recipe-link" onClick={()=>{setPage('assistant');void ask('Create a reliable, affordable recipe for '+item+'. Give metric quantities, preparation time, servings, clear steps, suitable dairy-free alternatives and safe storage guidance.');}}><span>{item}</span><b>MAKE THIS DRINK WITH RED’S AI →</b></button></li>)}</ul></article>
            <article><h2>Cosy cups &amp; warming infusions</h2><p>Comforting, fragrant drinks for slower moments and chilly days.</p><img className="beverage-category-photo" src={appImage('images/food/photo-1769279412284-eb8b20e8ec47.webp')} alt="A cosy mug of rich hot chocolate topped with whipped cream and cinnamon." loading="lazy" decoding="async"/><ul>{['Fresh ginger and lemon infusion','Spiced apple drink','Homemade chai-style tea','Cinnamon and honey warm milk','Peppermint tea','Turmeric and ginger milk','Cocoa made from scratch','Rooibos vanilla latte'].map(item=><li key={item}><button type="button" className="idea-recipe-link" onClick={()=>{setPage('assistant');void ask('Create a tasty recipe for '+item+'. Give metric quantities, preparation time, servings, clear steps, affordable alternatives and any sensible cautions for ingredients.');}}><span>{item}</span><b>MAKE THIS DRINK WITH RED’S AI →</b></button></li>)}</ul></article>
            <article><h2>Homemade bases &amp; little extras</h2><p>Make-ahead flavour boosters to mix into water, milk or sparkling water.</p><img className="beverage-category-photo" src={appImage('images/food/photo-1758705206938-a196ac3ae3bb.webp')} alt="A refreshing glass of lemon and mint iced tea." loading="lazy" decoding="async"/><ul>{['Simple fruit syrup','Ginger cordial','Homemade berry cordial','Mint syrup','Vanilla coffee syrup','Lemon and honey concentrate','Homemade iced tea base','DIY hot chocolate mix'].map(item=><li key={item}><button type="button" className="idea-recipe-link" onClick={()=>{setPage('assistant');void ask('Create a dependable homemade recipe for '+item+'. Include metric quantities, method, yield, affordable substitutions, dilution or serving suggestions and safe storage instructions.');}}><span>{item}</span><b>MAKE THIS WITH RED’S AI →</b></button></li>)}</ul></article>
          </section>
          <p className="sweets-note">A quick note: homemade drinks can still contain plenty of natural or added sugar. The AI Helper can adjust sweetness, suggest smaller portions and offer lower-cost alternatives. Keep chilled drinks refrigerated and follow the storage advice for each recipe.</p>
        </main>
      ) : page === 'stuffed' ? (
        <main className="content stuffed-dishes-page">
          <small>THE STUFFED & FILLED COLLECTION</small>
          <h1>A little surprise in every bite.</h1>
          <p>From savoury centres and generous fillings to sweet little parcels and molten middles, this collection celebrates dishes with something lovely tucked inside.</p>
          <section className="feature-panel" style={{ margin: '1.25rem 0 1.5rem', padding: '1.25rem', borderRadius: '18px' }}>
            <h2>Something savoury. Something sweet. Always something inside.</h2>
            <p>Explore stuffed burgers, filled vegetables, mushrooms, pastry parcels and desserts. Every recipe includes ingredients, clear steps and a little kitchen tip.</p>
          </section>
          <div className="preference-result-count">{stuffedRecipeCollection.length} stuffed and filled recipes in the collection.</div>
          <div className="grid">{stuffedRecipeCollection.map(card)}</div>
        </main>
      ) : page === 'discover' ? (
        <main className="content">
          <small>THE RECIPE COLLECTION</small>
          <h1>Explore the cookbook.</h1>
          <p>Browse by dish, cuisine or ingredient. Find something you fancy.</p>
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
                <option>{x}</option>
              ))}
            </select>
          </div>
          <div className="preference-result-count" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'recipe' : 'recipes'} match your search and region.</div>
          {filtered.length ? <div className="grid">{filtered.map(card)}</div> : <section className="recipe-empty-state"><h2>No recipes match those filters.</h2><p>Try another ingredient, region or search term to explore more of the collection.</p><button type="button" onClick={() => { setQuery(''); setRegion('All'); }}>CLEAR ALL FILTERS</button></section>}
        </main>
      ) : page === 'holidays' ? (
        <main className="content seasonal-holidays-page">
          <small>AROUND THE WORLD · THROUGH THE SEASONS</small>
          <h1>International Holidays & Seasonal Meals.</h1>
          <p>Food is one of the lovely ways people celebrate. Explore familiar favourites and dishes from different traditions throughout the year. Choose what suits your table, your ingredients and your budget.</p>
          <section className="seasonal-holiday-intro">
            <div><span>THE SEASONAL TABLE</span><h2>Different celebrations. Something delicious to share.</h2><p>Ideas for winter gatherings, spring festivals, summer celebrations and harvest time — with room to make each dish your own.</p></div>
            <img src={appImage('images/food/recipe-roast-chicken.jpg')} alt="A freshly prepared roast chicken meal" loading="lazy"/>
          </section>
          <div className="seasonal-meal-grid">
            <article><img src={appImage('images/food/recipe-roast-chicken.jpg')} alt="Roast chicken with vegetables" loading="lazy"/><small>BRITAIN · WINTER</small><h2>Christmas & winter gatherings</h2><p>Roast chicken, golden potatoes, seasonal vegetables, warming soups and simple puddings for a table made to share.</p><ul><li>Roast chicken and vegetables</li><li>Potato and leek soup</li><li>Apple crumble</li></ul></article>
            <article><img src={appImage('images/food/recipe-lasagne.jpg')} alt="Homemade baked lasagne" loading="lazy"/><small>ITALY · FAMILY CELEBRATIONS</small><h2>Italian celebrations</h2><p>Comforting dishes for family gatherings, festive meals and long lunches.</p><ul><li>Homemade lasagne</li><li>Tomato and basil pasta</li><li>Simple tiramisu-style dessert ideas</li></ul></article>
            <article><img src={appImage('images/food/recipe-tomato-soup.jpg')} alt="A bowl of homemade tomato soup" loading="lazy"/><small>SEASONAL · ALL YEAR</small><h2>Harvest & seasonal cooking</h2><p>Make the most of vegetables, fruit and pantry ingredients when they are plentiful and good value.</p><ul><li>Tomato soup with herbs</li><li>Vegetable bakes</li><li>Fruit crumbles and compotes</li></ul></article>
          </div>
          <section className="seasonal-calendar">
            <h2>International celebration calendar</h2>
            <p className="seasonal-calendar-intro">A year-round guide to celebrations, traditions and dishes from different parts of the world. Some dates follow lunar or regional calendars and move each year.</p>
            <div className="international-calendar-grid">
              <article><b>January–February</b><h3>Lunar New Year</h3><span>Celebrated across Chinese, Vietnamese, Korean and other communities. Try dumplings, noodles, spring rolls, rice dishes and sweet treats; family traditions vary.</span></article>
              <article><b>February–March</b><h3>Holi</h3><span>The Hindu festival of colours, often shared with festive sweets and snacks such as gujiya, ladoo and savoury chaats.</span></article>
              <article><b>February–April</b><h3>Ramadan & Eid al-Fitr</h3><span>Dates vary with the lunar calendar. Iftar tables differ around the world, with soups, dates, breads, rice dishes, stews and celebratory sweets.</span></article>
              <article><b>March</b><h3>Nowruz</h3><span>Persian New Year, celebrated by many communities. Fresh herbs, rice, fish, fragrant stews and sweet pastries feature in different family traditions.</span></article>
              <article><b>March–April</b><h3>Easter & Passover</h3><span>Springtime traditions with very different meanings and foods across communities: roast meals, eggs, breads, matzo dishes and family favourites.</span></article>
              <article><b>April</b><h3>Vaisakhi</h3><span>A major Sikh festival and harvest celebration in Punjab and beyond. Ideas include chole, rice, seasonal vegetables and traditional sweets.</span></article>
              <article><b>June</b><h3>Midsummer</h3><span>Marked in parts of Northern Europe with outdoor gatherings, potatoes, berries, salads, fish and simple cakes.</span></article>
              <article><b>July</b><h3>Bastille Day</h3><span>France’s national day on 14 July. Make a relaxed table of quiche, ratatouille, bread, salads and fruit tarts.</span></article>
              <article><b>September–October</b><h3>Mid-Autumn Festival</h3><span>Celebrated in several East and Southeast Asian communities, often with mooncakes, tea, fruit and family gatherings.</span></article>
              <article><b>October–November</b><h3>Diwali</h3><span>The Festival of Lights, celebrated by Hindu, Jain, Sikh and some Buddhist communities. Festive ideas include samosas, chaat, dal, rice and sweets.</span></article>
              <article><b>November</b><h3>Thanksgiving</h3><span>Observed on different dates in different places. In the United States it falls on the fourth Thursday of November; roast vegetables, pies and shared sides are popular.</span></article>
              <article><b>November–January</b><h3>Hanukkah, Christmas & Kwanzaa</h3><span>Distinct celebrations with their own histories and traditions. Ideas range from latkes and festive bakes to roast dinners, stews, greens and shared family dishes.</span></article>
            </div>
            <p>Dates can shift from year to year, and not everyone celebrates in the same way. These are invitations to explore, not fixed menus or assumptions about anyone’s traditions.</p>
          </section>
          <button className="seasonal-browse-button" type="button" onClick={() => { setPage('discover'); setQuery(''); setRegion('All'); window.scrollTo({top:0,behavior:'smooth'}); }}>BROWSE ALL RECIPES <span>↗</span></button>
        </main>
      ) : page === 'ingredients' ? (
        <main className="content">
          <small>THE CUPBOARD RESCUE</small>
          <h1>What have you got?</h1>
          <p>
            Tell me what ingredients you have, separated by commas, and I’ll help you find dishes you can make with them.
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
                <button onClick={() => setIngredients(x)}>{x}</button>
              ))}
            </div>
          </div>
          {ingredients.trim() && (
            <section className="ingredient-results" aria-live="polite">
              <div className="ingredient-results-heading">
                <div><small>YOUR INGREDIENT MATCHES</small><h2>{matches.length ? `${matches.length} ideas to get you started` : 'Nothing close in the current collection yet'}</h2></div>
                <span>{matches.length ? 'BEST MATCHES FIRST' : 'TRY ANOTHER COMBINATION'}</span>
              </div>
              {matches.length ? <div className="grid">{matches.map(card)}</div> : <p className="ingredient-no-match">Try a broader ingredient name, or ask Your AI Helper for ideas beyond the cookbook collection.</p>}
              <button className="ingredient-ai-link" type="button" onClick={() => { setPage('assistant'); ask('Give me several practical dish ideas using these ingredients: ' + ingredients + '. Tell me which extra basics I might need, and give clear quantities and steps for the best options.'); }}>ASK YOUR AI HELPER FOR MORE IDEAS <span>↗</span></button>
            </section>
          )}
        </main>
      ) : page === 'saved' ? (
        <main className="content recipe-box-page">
          <small>YOUR PERSONAL COOKBOOK · PRIVATE TO THIS BROWSER</small>
          <h1>My Recipe Box.</h1>
          <p>Keep the recipes you love and add your own. Your Recipe Box is saved in this browser on this device, so it won’t automatically appear on your other devices.</p>
          <div className="recipe-box-tools"><span>{myRecipes.length + saved.length} recipes kept in this browser</span><button type="button" onClick={() => { const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), savedRecipeIds: saved, personalRecipes: myRecipes }, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'little-reds-recipe-box-backup.json'; link.click(); URL.revokeObjectURL(url); }}><Download size={15}/> BACK UP MY RECIPE BOX</button></div>
          <section className="recipe-box-add">
            <div><span>{editingRecipeId ? 'UPDATE YOUR OWN CREATION' : 'ADD SOMETHING OF YOUR OWN'}</span><h2>{editingRecipeId ? 'Give your recipe a refresh.' : 'Put your recipe in the book.'}</h2><p>Save your own dishes with ingredients, clear steps, notes and a collection name. Personal recipes are saved without a stock photograph, so a different dish is never shown by mistake.</p></div>
            <form onSubmit={event => { event.preventDefault(); if (!recipeDraftName.trim() || !recipeDraftIngredients.trim() || !recipeDraftSteps.trim()) return; const recipe = { id: 'my-recipe-' + Date.now(), name: recipeDraftName.trim(), region: recipeDraftRegion.trim() || 'My kitchen', time: Math.max(1, Number(recipeDraftTime) || 30), servings: Math.max(1, Number(recipeDraftServings) || 4), image: '', intro: recipeDraftNotes.trim() || 'A recipe from your own kitchen.', chefTip: recipeDraftNotes.trim(), ingredients: recipeDraftIngredients.split('\n').map((x:string)=>x.trim()).filter(Boolean), steps: recipeDraftSteps.split('\n').map((x:string)=>x.trim()).filter(Boolean), tags: recipeDraftIngredients.toLowerCase().split(/[^a-z]+/).filter(Boolean), collection: recipeDraftCollection.trim() || 'My favourites', personalNotes: recipeDraftNotes.trim(), createdAt: Date.now(), custom: true }; if (editingRecipeId) { setMyRecipes(items => items.map(item => item.id === editingRecipeId ? { ...recipe, id: editingRecipeId, createdAt: item.createdAt || Date.now() } : item)); setEditingRecipeId(''); } else { setMyRecipes(items => [recipe, ...items]); } setRecipeDraftName(''); setRecipeDraftIngredients(''); setRecipeDraftSteps(''); setRecipeDraftNotes(''); }}>
              <label>Recipe name<input required value={recipeDraftName} onChange={e=>setRecipeDraftName(e.target.value)} placeholder="e.g. Mum’s Sunday stew"/></label>
              <div className="recipe-box-form-row"><label>Collection<input value={recipeDraftCollection} onChange={e=>setRecipeDraftCollection(e.target.value)} placeholder="My favourites"/></label><label>Category / origin<input value={recipeDraftRegion} onChange={e=>setRecipeDraftRegion(e.target.value)} placeholder="My kitchen"/></label></div>
              <div className="recipe-box-form-row"><label>Prep and cook time (minutes)<input type="number" min="1" value={recipeDraftTime} onChange={e=>setRecipeDraftTime(e.target.value)}/></label><label>Servings<input type="number" min="1" value={recipeDraftServings} onChange={e=>setRecipeDraftServings(e.target.value)}/></label></div>
              <label>Ingredients <small>One ingredient per line, with quantities</small><textarea required rows={5} value={recipeDraftIngredients} onChange={e=>setRecipeDraftIngredients(e.target.value)} placeholder={'400 g potatoes\n1 onion\n2 tbsp olive oil'}/></label>
              <label>Cooking instructions <small>One step per line</small><textarea required rows={5} value={recipeDraftSteps} onChange={e=>setRecipeDraftSteps(e.target.value)} placeholder={'Prepare the ingredients.\nCook until tender.\nSeason and serve.'}/></label>
              <label>Personal notes, tips or changes<textarea rows={3} value={recipeDraftNotes} onChange={e=>setRecipeDraftNotes(e.target.value)} placeholder="What makes this recipe special? What would you change next time?"/></label>
              <div className="recipe-box-form-actions"><button className="redbtn" type="submit"><Plus size={16}/> {editingRecipeId ? 'SAVE RECIPE CHANGES' : 'SAVE TO MY RECIPE BOX'}</button>{editingRecipeId && <button type="button" onClick={()=>{setEditingRecipeId('');setRecipeDraftName('');setRecipeDraftIngredients('');setRecipeDraftSteps('');setRecipeDraftNotes('');}}>CANCEL EDIT</button>}</div>
            </form>
          </section>
          <section className="recipe-box-section"><div className="recipe-box-section-heading"><div><small>YOUR OWN CREATIONS</small><h2>Recipes from your kitchen</h2></div><span>{myRecipes.length} saved</span></div>
            {myRecipes.length > 0 && <label className="recipe-collection-filter">SHOW COLLECTION <select value={recipeCollectionFilter} onChange={e=>setRecipeCollectionFilter(e.target.value)}><option value="All">All my recipes</option>{Array.from(new Set(myRecipes.map(item => item.collection || 'My favourites'))).map((name:any)=><option key={name} value={name}>{name}</option>)}</select></label>}
            {myRecipes.length ? <div className="grid">{myRecipes.filter(item => recipeCollectionFilter === 'All' || (item.collection || 'My favourites') === recipeCollectionFilter).map(card)}</div> : <p className="muted">Your own recipes will appear here when you add one above.</p>}
          </section>
          <section className="recipe-box-section"><div className="recipe-box-section-heading"><div><small>BOOKMARKED FROM THE COOKBOOK</small><h2>Recipes you want to keep</h2></div><span>{saved.length} saved</span></div>
            <div className="grid">{data.filter(r => saved.includes(r.id)).map(card)}</div>
            {!saved.length && <p className="muted">Tap the heart on any cookbook recipe to keep it here.</p>}
          </section>
          <p className="recipe-box-storage-note">Your recipes stay in this browser on this device. Use BACK UP MY RECIPE BOX to download a JSON copy. Automatic cloud backup and cross-device sync are not available yet. Avoid clearing browser data until you have downloaded a backup.</p>
        </main>
      ) : page === 'about' ? (
        <main className="content information-page about-complete">
          <small>ABOUT THE COOKBOOK · YOUR SIMPLE USER GUIDE</small><h1>What’s here.<br/><em>Where to find it. How to use it.</em></h1>
          <p className="about-intro">Welcome to Little Red’s Big Cookbook And AI Helper, created by Red / LittleRedBigSmile. Use the MENU button to move around. Choose a section, follow the simple steps below, and return to Home whenever you want to start again. You do not need to install anything to use the website. <a href={appImage('photo-credits.html')} target="_blank" rel="noreferrer">View food photograph credits and licences.</a></p>
          <section><h2>FIRST: finding your way around</h2><p><b>Open MENU</b> to see every section. Tap the name of the section you want; the menu closes and that page opens. The main shortcuts on Home take you straight to Your Kitchen, AI Helper and Live Chat. Use your browser’s Back button if you want to return to the previous page.</p><p><b>Not sure where to start?</b> Choose Home for the daily food features and shortcuts; Recipes to browse meals; AI Helper to ask a question; or About &amp; How To whenever you need these instructions again.</p></section>
          <section className="install-guide" aria-labelledby="install-guide-title">
            <div className="install-guide-art"><img src={appImage('IMG_b8cfd2e4-ade5-4b7f-ba9d-c5e8f5f345d4.png')} alt="The cookbook cover used as the app icon" decoding="async"/></div>
            <div className="install-guide-copy">
              <small>KEEP IT CLOSE</small><h2 id="install-guide-title">Save the cookbook to your home screen.</h2>
              <p>Add it once and it will sit on your phone like an app. The red-and-gold cookbook cover is the artwork used for its home-screen icon.</p>
              <button type="button" className="install-guide-action" onClick={handleInstall}>{installPrompt ? 'INSTALL THE COOKBOOK NOW ↓' : 'SHOW ME HOW TO INSTALL ↓'}</button>
              {installStatus && <p className="install-guide-note" role="status">{installStatus}</p>}
              <ol>
                <li><b>Open this page in your browser.</b> Chrome or Brave on Android works best.</li>
                <li><b>Tap the three dots ⋮</b> in the top-right corner of the browser.</li>
                <li><b>Choose “Install app”</b> if it appears. Otherwise choose <b>“Add to Home screen”</b> (in Brave it may be under the browser menu’s additional options).</li>
                <li><b>Confirm “Install” or “Add”.</b> Return to your phone’s home screen; the cookbook cover should appear as the app icon.</li>
              </ol>
              <p className="install-guide-note"><b>If you already saved an older version:</b> remove the old home-screen shortcut first, then open this updated page and add it again so your browser refreshes the icon.</p>
              <p className="install-guide-ios"><b>On iPhone or iPad:</b> open the page in Safari, tap Share, then choose “Add to Home Screen”.</p>
            </div>
          </section>
          <section><h2>01 · Home, daily features &amp; recipes</h2><p><b>Home:</b> start here. Find the Dish of the Day, Sweet Treat of the Day, featured food slides, community highlights and quick buttons for Your Kitchen, AI Helper and Live Chat. Tap a daily dish to open its recipe when one is available, or ask the AI Helper to build the featured idea into a recipe.</p><p><b>Recipes:</b> browse the collection, search by dish or ingredient, and filter by region. Open a recipe to see its ingredients, method and chef’s notes. Change the serving count to adjust quantities, save favourites with the heart button, or use the AI quantity helper when offered.</p><p><b>Ingredients:</b> enter ingredients you already have, separated by commas, to find matching recipes. For more suggestions, ask the AI Helper what you can make with them. <b>Explore:</b> discover regional food traditions and dishes. <b>Cookbook:</b> open the print-friendly collection; use your browser’s print option to save or print it where supported.</p></section>
          <section><h2>02 · Red’s AI Helper</h2><p>Open <b>AI Helper</b> to ask general questions, learn something, explore ideas, work through problems, get cooking help, calculate or scale ingredients, suggest substitutions, and request explanations. It is not limited to food.</p><p>Red’s AI Helper can search the live web through DuckDuckGo, Wiby and Search My Site, with no app-imposed daily cap. The free search providers may apply their own rate limits or temporary blocks, and the assistant will say when current results cannot be verified. For photos, choose or take a picture, write what you want to know, then tap <b>Analyse Photo</b>. The AI Creative Studio sends your prompt to the built-in image-generation endpoint first. If it returns an image, it appears in chat and My Gallery. If the endpoint is unavailable, the app reports the failure and offers a fallback route; open FreeWebImage from the studio to carry your prompt across and use its current free allowance. AI Horde is an optional community queue, which may be slow or unavailable and shares prompts with volunteer workers. No paid image service is enabled. Keep downloaded copies of images you want to retain. Photo analysis and the rest of the AI Helper remain available.</p></section>
          <section className="about-live-guide"><h2>03 · Live Chat — hands-free AI helper</h2><p>Open <b>Live Chat</b>, choose an online neural voice and your conversation language, then tap <b>Start Hands-Free Chat</b>. Allow microphone access when Android asks. Speak after the status says Listening. Red’s AI Helper’s reply is spoken aloud; when it finishes, the microphone opens again for your next turn. Tap <b>Stop Speaking</b> to cancel the current spoken reply, or <b>End Voice Session</b> to stop listening and speaking.</p><p><b>Spoken replies:</b> The selected neural voice is generated by the configured cloud speech service; no voice pack or separate download is required. If cloud speech is unavailable, the browser speech engine is the final backup. Spoken cloud replies need internet. Microphone transcription is handled separately by the browser.</p><p><b>Important:</b> the app listens while you speak, then pauses to speak its reply before listening again. Keep the page open and the screen awake for the most reliable session. Chrome on Android is the best first browser to try.</p><button type="button" className="about-open-live" onClick={() => setPage('live')}>OPEN LIVE CHAT ↗</button></section>
          <section><h2>04 · Community &amp; your personal spaces</h2><p><b>Community Homepage:</b> see community posts and share your own updates where posting is available. Open a post to read it, add a comment or leave a heart. Use Report an Issue if something needs attention. There are no private direct messages.</p><p><b>Your Kitchen:</b> your personal profile space. Add and manage your profile details and choose whether your kitchen is public or private using the controls shown there.</p><p><b>My Recipe Box:</b> save your own recipes with ingredients, steps, notes and collections. Edit or delete your entries and download a JSON backup. Cookbook favourites appear here too. <b>My Gallery:</b> find images saved after successful creation or import; download or delete them. <b>Chat History:</b> search, reopen, rename and delete conversations. <b>Saved Memory:</b> add useful details, switch memory use on or off, and remove individual saved items.</p></section>
          <section><h2>05 · The other kitchen sections</h2><p><b>Kitchen Studio:</b> open the creative and community tools available on that page. <b>Budget Kitchen:</b> find practical ways to make food and ingredients go further. <b>Stuffed &amp; Filled:</b> browse filled and stuffed dishes. <b>Baking &amp; Sweets:</b> find sweet recipes and baking ideas. <b>Tasty Beverages:</b> browse drinks. <b>Seasonal Meals:</b> find ideas for different occasions and times of year.</p><p><b>Tips &amp; How To’s:</b> open a subject and tap its heading to expand the guides. <b>Hydration &amp; Water:</b> practical water and hydration information. <b>Grow Your Own:</b> learn about herbs, vegetables, growing and reducing waste. <b>Heart of Red:</b> explore the creator’s personal creative corner. <b>The Laughs:</b> original kitchen and everyday humour. <b>Testimonials &amp; Truths:</b> read the project’s community and creator notes. <b>Report an Issue</b> is where to flag a problem.</p><p><b>Kitchen Tools:</b> open the tools panel from the AI Helper page to use the practical calculators and helpers shown there. If a tool has a field, enter the requested details and tap its action button; read the result underneath.</p></section>
          <section><h2>05 · Voice, access and device tips</h2><p>Turn spoken replies on or off. Choose a voice from the list and test it before using it. If the microphone does not start, check the site’s microphone permission, close other apps using the microphone, or try Chrome.</p><p>The app is a responsive Progressive Web App. In a supported Android browser, open the browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>. Some pages and recipes may remain available offline, but AI and media tools need an internet connection.</p></section>
          <section><h2>06 · Privacy in plain English</h2><p>Heart-saved favourites, recipes, chat history and gallery images are stored locally in this browser on this device. Signed-in saved memories sync privately to that account; guest memories remain on this device. These items are not all synced across devices, so keep a backup of anything important.</p><p>When you ask Your AI Helper a question, your message and relevant recent conversation context are sent to an external AI service provider. If that service is unavailable, the app may try another provider. Photo analysis may send the photo and your question to an external AI service provider. Image creation sends your prompt to the image-generation service selected by the app; if it is unavailable, the app may offer an alternative provider or an external service. Choosing an alternative sends your prompt to that service, whose own privacy terms, retention rules and usage limits apply and may change. Translation is handled by an external translation service when you use it. Live Chat uses your browser’s speech-recognition service to turn microphone audio into text; depending on the browser, its provider may process that audio. The resulting transcript is then sent to an AI service provider, with the same fallback behaviour if needed. Third-party services have their own data-handling, retention and training policies. Check the relevant service’s current privacy terms before sharing anything sensitive.</p><p>Account information can include your email address, username, display name and profile picture. Email updates are optional. If you separately opt in to birthday greetings and provide a birthday month and day, those details are used for the birthday greeting; you can turn email updates off.</p><p>These are third-party services. Their own terms, privacy policies, retention and data-use practices apply; LittleRedBigSmile cannot control what those providers do with requests after they receive them. Do not submit passwords, payment details, confidential material or private photographs unless you are comfortable sharing them with the relevant provider.</p><p>Your saved Gallery is stored on this device, not uploaded to a public gallery. For allergens, read the full packaging label and recipe ingredient list; follow the cooking and storage steps shown.</p></section>
          <section><h2>07 · Ownership, copyright & community rules</h2><p><b>© 2026 Red / LittleRedBigSmile. All Rights Reserved.</b> Little Red’s Big Cookbook And AI Helper is an independently created project by Red / LittleRedBigSmile. Its original name, identity, branding, creative direction, original written content, artwork, photography, visual design, page layouts, original features and original software developed for the project are the intellectual property of Red / LittleRedBigSmile.</p><p>Access to or use of this website does not transfer ownership or grant permission to copy, reproduce, republish, redistribute, sell, rebrand, commercially exploit or claim the creator’s original work as your own. Written permission from Red / LittleRedBigSmile is required for uses not authorised by applicable law.</p><p>You retain ownership of the posts, photographs and comments you create. By submitting content, you give Red / LittleRedBigSmile permission to host, store, display, format, moderate and back it up only as needed to operate the website and community. You confirm that you own the content or have permission to share it. Do not upload material that infringes another person’s rights, exposes private information, harasses others or breaks the law. Use <b>Report an Issue</b> to flag suspected infringement or misuse.</p><p>AI can make mistakes, misunderstand context or provide information that is incomplete or out of date, just as people can. Use the Helper as a source of information and ideas, not as a replacement for your own thinking. Consider the information carefully, check important details and use your own best judgement. If your circumstances are specific, complex or high-stakes, or you feel the Helper cannot adequately address your situation, seek advice from a suitably qualified professional. For urgent or emergency situations, contact the appropriate emergency service. You are solely responsible for the actions you choose to take and the decisions you make when using Little Red’s Big Cookbook And AI Helper. For food preparation, always check ingredient labels, allergens, cooking temperatures and safe storage guidance.</p><p><b>Age and safety:</b> The service is for a general audience and is not specifically directed to children. Account holders must be at least 13 and must also meet any higher minimum age required where they live. Children under 13 must not create an account or submit personal information. Users under 18 should involve a parent or guardian before posting publicly and must not share contact details, exact location, school details or private photographs.</p></section>
          <section><h2>A note from the creator</h2><p>I’m Red / LittleRedBigSmile, the creator of Little Red’s Big Cookbook And AI Helper. I developed the project’s concept, creative direction, structure, original content, features, design and software, and designed the AI Helper’s behaviour and the approach I call Red’s Ways Of Thinking. This is my original creative project, built through my own work, decisions and dedication. Thank you for supporting an independent creator.</p></section>
          <section><h2>What the app does</h2><p>Use the cookbook to find recipes, discover dishes from ingredients, calculate quantities, ask Your AI Helper questions, search the live web, create images, analyse photos and enjoy spoken conversations. Free online AI providers have availability and fair-use limits. Some features need an internet connection.</p></section>
          <section><h2>Translate & listen in your language</h2><p>Use the language drop-down near the top of every page to translate visible cookbook text from English into frequently chosen languages. Tap <b>Listen in this language</b> to hear the translated page read aloud using your selected neural voice. Piper voice files are stored locally on this device after the first download. Red’s AI Helper and Live Chat also use the selected conversation language. Translation is provided by Google and needs an internet connection. Spoken playback is generated online; some languages may have limited voice support. Some embedded content, images and third-party players may remain in their original language.</p></section>
          <section className="local-data-management"><h2>Manage what this device remembers</h2><p>These controls only remove the selected category from this browser on this device. Each action asks you to confirm first. Download a backup of anything important before deleting it.</p><div className="local-data-actions">
            <button type="button" onClick={deleteAllChatHistory}>DELETE ALL CHAT HISTORY</button>
            <button type="button" onClick={clearSavedFavourites}>CLEAR COOKBOOK FAVOURITES</button>
            <button type="button" onClick={clearPersonalRecipes}>DELETE MY OWN RECIPES</button>
            <button type="button" onClick={clearSavedMemories}>DELETE ALL SAVED MEMORIES</button>
            <button type="button" onClick={clearGalleryImages}>CLEAR MY GALLERY</button>
            <button type="button" onClick={resetSavedVoice}>RESET SAVED VOICE</button>
          </div><small>These actions are separate so one clean-up never wipes everything by accident. Browser cache and files downloaded outside the app must be managed in your browser or Android settings.</small></section>
        </main>
      ) : page === 'laughs' ? (
        <main className="content laughs-page">
          <section className="laughs-hero">
            <small>A LITTLE LAUGH GOES A LONG WAY</small>
            <h1>THE LAUGHS.<br/><em>Come on in.</em></h1>
            <p>Fresh original comedy about food, family, shopping, cooking and the daily circus of being a functioning adult. No polite little chuckles. Original kitchen-side nonsense, everyday observations and the sort of moments that make you laugh after you've stopped pretending you're not annoyed.</p>
            <div className="laughs-stamp">ALL ORIGINAL<br/>FRESHLY WRITTEN<br/>NO NONSENSE</div>
          </section>
          <section className="laughs-section">
            <div className="laughs-heading"><small>01 / EVERYDAY LIFE</small><h2>Little things. <em>Big reactions.</em></h2><p>Because sometimes the smallest thing is the one that sends you over the edge.</p></div>
            <div className="laughs-joke-grid">{kitchenLaughs.jokes.map((joke,i)=><article className="laughs-joke-card" key={joke.title}><span>FRESHLY WRITTEN #{String(i+1).padStart(2,'0')}</span><h3>{joke.title}</h3><p>{joke.text}</p></article>)}</div>
          </section>
          <section className="laughs-section laughs-roasts">
            <div className="laughs-heading"><small>02 / A FRIENDLY WORD</small><h2>Love you, but <em>sort it out.</em></h2><p>A little affectionate roasting. No actual feelings were harmed in the making of these observations.</p></div>
            <div className="laughs-roast-list">{kitchenLaughs.roasts.map((roast,i)=><article key={roast.title}><b>CASE #{String(i+1).padStart(2,'0')} · {roast.title}</b><p>{roast.text}</p></article>)}</div>
          </section>
          <section className="laughs-section">
            <div className="laughs-heading"><small>03 / SHORT PLAYS</small><h2>Everybody's got <em>something to say.</em></h2><p>Three tiny dramas. All the usual suspects.</p></div>
            <div className="laughs-sketches">{kitchenLaughs.sketches.map((sketch,i)=><details className="laughs-sketch" key={sketch.title} open={i===0}><summary><span>SCENE {String(i+1).padStart(2,'0')}</span><b>{sketch.title}</b><small>{sketch.cast}</small></summary><div className="laughs-script">{sketch.lines.map(([speaker,line],n)=><p key={n}><b>{speaker}</b><span>{line}</span></p>)}</div></details>)}</div>
          </section>
          <section className="laughs-section laughs-monologues">
            <div className="laughs-heading"><small>04 / THE LONGER STORY</small><h2>And another <em>thing...</em></h2><p>Settle in. Everyone has had one of these days.</p></div>
            {kitchenLaughs.monologues.map((piece,i)=><article className="laughs-monologue" key={piece.title}><small>STORY TIME #{i+1}</small><h3>{piece.title}</h3>{piece.text.split('\n\n').map((paragraph,n)=><p key={n}>{paragraph}</p>)}</article>)}
          </section>
          <section className="laughs-signoff"><small>RIGHT, THAT'S ENOUGH FROM ME.</small><h2>Keep your chin up.<br/><em>And save me a slice.</em></h2><p>Life's too short to take every little thing seriously. Have a laugh, have a bite, and carry on.</p></section>
        </main>
      ) : page === 'ownership' ? (
        <main className="content information-page">
          <small>CREATOR & COMMUNITY NOTICE</small>
          <h1>Legal & Ownership Protection</h1>
          <p className="about-intro">A clear statement of the creator’s rights, ownership and community responsibilities.</p>
          <section>
            <h2>1. Creator ownership</h2>
            <p><b>© 2026 Red / LittleRedBigSmile. All Rights Reserved.</b></p>
            <p>Little Red’s Big Cookbook And AI Helper is an independently created project by Red / LittleRedBigSmile. The project’s original name, identity, branding, creative direction, original written content, artwork, photography, visual design, page layouts, original features and original software developed for the project are the intellectual property of Red / LittleRedBigSmile.</p>
            <p>Access to or use of this website does not transfer ownership or grant permission to copy, reproduce, republish, redistribute, sell, rebrand, commercially exploit or claim the creator’s original work as your own. Written permission from Red / LittleRedBigSmile is required for uses not authorised by applicable law.</p>
          </section>
          <section>
            <h2>2. Your contributions</h2>
            <p>You retain ownership of the posts, photographs and comments you create. By submitting content, you give Red / LittleRedBigSmile permission to host, store, display, format, moderate and back it up only as needed to operate the website and community. You confirm that you own the content or have permission to share it.</p>
            <p>Do not upload material that infringes another person’s rights, exposes private information, harasses others or breaks the law. Use <b>Report an Issue</b> to flag suspected infringement or misuse.</p>
          </section>
          <section>
            <h2>3. AI and food-safety notice</h2>
            <p>AI can make mistakes, misunderstand context or provide information that is incomplete or out of date, just as people can. Use the Helper as a source of information and ideas, not as a replacement for your own thinking. Consider the information carefully, check important details and use your own best judgement. If your circumstances are specific, complex or high-stakes, or you feel the Helper cannot adequately address your situation, seek advice from a suitably qualified professional. For urgent or emergency situations, contact the appropriate emergency service. You are solely responsible for the actions you choose to take and the decisions you make when using Little Red’s Big Cookbook And AI Helper. For food preparation, always check ingredient labels, allergens, cooking temperatures and safe storage guidance.</p>
          </section>
          <section>
            <h2>4. Age and community safety</h2>
            <p>The service is for a general audience and is not specifically directed to children. Account holders must be at least 13 and must also meet any higher minimum age required where they live. Children under 13 must not create an account or submit personal information. Users under 18 should involve a parent or guardian before posting publicly and must not share contact details, exact location, school details or private photographs.</p>
          </section>
          <section>
            <h2>5. Creator’s statement</h2>
            <p>I’m Red / LittleRedBigSmile, the creator of Little Red’s Big Cookbook And AI Helper. I developed the project’s concept, creative direction, structure, original content, features, design and software, and designed the AI Helper’s behaviour and the approach I call Red’s Ways Of Thinking. This is my original creative project, built through my own work, decisions and dedication.</p>
          </section>
          <p><b>Questions or suspected infringement?</b> Use <button type="button" className="text-link" onClick={() => { setPage('report-issue'); window.scrollTo({top:0,behavior:'smooth'}); }}>Report an Issue</button>.</p>
        </main>
      ) : page === 'feedback' ? (
        <main className="content information-page">
          <small>HELP IMPROVE THE COOKBOOK</small><h1>Issues & ideas.</h1>
          <section><h2>Tell me what needs attention</h2><p>Found a problem or have an idea that could make the cookbook more useful? Send me a message. I look after this project myself, so replies may take a little time.</p><p><a href="https://m.youtube.com/channel/UCESaIz5i9XJp1Gk7OV_l28g" target="_blank" rel="noopener noreferrer">Contact LittleRedBigSmile ↗</a></p></section>
        </main>
      ) : page === 'gallery' ? (
        <main className="content gallery-page">
          <div className="gallery-title-row">
            <div><small>YOUR PRIVATE IMAGE COLLECTION</small><h1>My Gallery.</h1><p>Images you create with the AI studio can be saved here on this device.</p></div>
            <Images size={42}/>
          </div>
          <div className="gallery-toolbar"><span>{gallery.length} saved {gallery.length === 1 ? 'image' : 'images'}</span><span>Stored in this browser · not uploaded to a public gallery</span></div>
          {!galleryReady ? <p className="muted">Opening your gallery…</p> : gallery.length ? (
            <div className="gallery-grid">
              {gallery.map(item => (
                <article className="gallery-card" key={item.id}>
                  <img src={item.dataUrl} alt={item.prompt || 'AI-generated image'}/>
                  <div className="gallery-card-info"><p>{item.prompt}</p><small>{new Date(item.createdAt).toLocaleDateString()}</small>
                    <div className="gallery-actions"><a href={item.dataUrl} download={'little-red-image-' + item.id + '.png'}><Download size={15}/> DOWNLOAD</a>
                      <button onClick={() => removeGalleryImage(item.id)} aria-label="Delete saved image"><Trash2 size={15}/> DELETE</button></div>
                  </div>
                </article>
              ))}
            </div>
          ) : <div className="gallery-empty"><Images size={48}/><h2>Your gallery is ready.</h2><p>Create an image in the AI Creative Studio and save it here on this device.</p><button className="redbtn" onClick={() => setPage('assistant')}><WandSparkles size={16}/> BACK TO COMPANION</button></div>}
        </main>
      ) : page === 'live' ? (
        <main className="content live-voice-page">
          <div className="live-voice-hero">
            <div className="live-voice-orbit"><span><Mic size={38}/></span></div>
            <small>RED’S AI HELPER · LIVE CHAT</small>
            <h1>Let’s have a proper <em>conversation.</em></h1>
            <p>Have a flowing, hands-free conversation about cooking, ideas and everyday questions. Speak in full thoughts, pause naturally, interrupt spoken replies, and the microphone will reconnect between turns.</p>
            <div className={'live-voice-status ' + (handsFree ? (listening ? 'is-listening' : voiceSpeaking || busy ? 'is-speaking' : 'is-active') : '')}><i/>{!handsFree ? 'VOICE SESSION OFF' : listening ? 'LISTENING — SPEAK WHEN READY' : voiceSpeaking ? 'RED’S AI HELPER IS SPEAKING' : busy ? 'THINKING' : 'VOICE SESSION ACTIVE'}</div>
            <div className="live-voice-actions"><button type="button" className="live-voice-start" onClick={() => toggleHandsFree(!handsFree)}>{handsFree ? 'END VOICE SESSION' : 'START HANDS-FREE CHAT'}</button><button type="button" className="live-voice-secondary" onClick={handsFree && voiceSpeaking ? interruptAndListen : stopSpokenAudio}>{handsFree && voiceSpeaking ? 'INTERRUPT & SPEAK' : 'STOP SPEAKING'}</button></div>
            <small className="live-voice-hint">The microphone stays ready between turns. Speak naturally, pause briefly when you’ve finished, and interrupt Red while she’s speaking if you need to. Keep this screen open; you can end the session at any time.</small>
          </div>
          <section className="live-voice-settings"><div><small>MAKE IT SOUND RIGHT</small><h2>Your voice & language</h2><p>Spoken replies use an online neural voice and are generated when needed. No voice model is downloaded or stored on your phone. An internet connection is required; if the voice service is unavailable, the browser’s available speech engine is used as a backup. Microphone transcription is handled separately by your browser.</p></div>
            <div className="live-voice-fields">
              <label htmlFor="live-language">Conversation language<select id="live-language" value={language} onChange={e => setLanguage(e.target.value)}><option value="en-GB">English · United Kingdom</option><option value="runic-elder">Elder Futhark · runes</option><option value="runic-younger">Younger Futhark · runes</option><option value="en-US">English · United States</option><option value="es-ES">Spanish</option><option value="fr-FR">French</option><option value="de-DE">German</option><option value="it-IT">Italian</option><option value="pt-BR">Portuguese · Brazil</option><option value="nl-NL">Dutch</option><option value="pl-PL">Polish</option><option value="ar-SA">Arabic</option><option value="hi-IN">Hindi</option><option value="zh-CN">Chinese · Mandarin</option><option value="ja-JP">Japanese</option><option value="ko-KR">Korean</option><option value="ru-RU">Russian</option><option value="tr-TR">Turkish</option><option value="el-GR">Greek</option><option value="is-IS">Icelandic</option><option value="no-NO">Norwegian</option><option value="sv-SE">Swedish</option><option value="da-DK">Danish</option><option value="fi-FI">Finnish</option><option value="fo-FO">Faroese</option></select></label>
              <label htmlFor="live-voice">Voice selection<select id="live-voice" value={selectedVoice} onChange={e => { setSelectedVoice(e.target.value); try { localStorage.setItem('little-red-cookbook-voice-v1',e.target.value); } catch {} }}>
                <optgroup label="Online neural voices · no app download">
                  {GEMINI_TTS_VOICES.map(item => <option key={item.name} value={'gemini:' + item.name}>{item.name === 'Aoede' ? 'Aoede · Natural neural voice · default' : item.name + ' · ' + item.character}</option>)}
                </optgroup>
              </select></label>
              <small className="voice-device-help">No voice-model download is required. The selected neural voice is generated online for each reply, without installing or saving a voice pack. Keep an internet connection available. If online speech is temporarily unavailable, the browser’s built-in speech engine may be used as a backup.</small>
              <div className="live-voice-buttons">
                <button type="button" onClick={previewSelectedVoice}>TEST VOICE NOW</button>
                <button type="button" onClick={() => setVoice(current => !current)}>{voice ? 'SPOKEN REPLIES ON' : 'SPOKEN REPLIES OFF'}</button>
              </div>
              <small role="status">{speechStatus}</small>
            </div>
          </section>
          <section className="live-voice-transcript"><div><small>YOUR CONVERSATION</small><h2>Chat transcript</h2></div><button type="button" onClick={() => setPage('assistant')}>OPEN FULL AI CHAT →</button><div className="live-voice-last">{chat.slice(-4).map((message:any,index:number)=><p key={index}><b>{message.role === 'user' ? 'YOU' : 'RED'}</b>{message.content}</p>)}</div></section>
        </main>
      ) : (
        <main className="content chatpage">
          <small>YOUR EVERYDAY AI COMPANION</small>
          <h1>Ask Your AI Helper.</h1>
          <p>
            Ask me about cooking, everyday life, ideas, technology, learning or anything you’re curious about. I can explain and explore subjects, and I can search the live web using free keyless providers when they are available. There is no app-imposed daily search cap, but free search providers may apply their own rate limits or temporary blocks. I’ll tell you clearly when current results cannot be verified.
          </p>
          <div className="chatlayout">
            <aside>
              <div className="aiicon">
                <Sparkles />
              </div>
              <h3>Red’s AI Helper</h3>
              <p>Everyday help · general AI · kitchen know-how</p><p style={{fontSize:11,lineHeight:1.55,color:'#c6b9b0',marginTop:6}}>Saved chat history and memories are stored in this browser on this device. Signed-in AI memories also sync privately to that account; guest memories remain on this device. Online replies send your message and relevant recent context to an AI provider; if one fails, another may be tried. Don’t include passwords or private account details.</p>
              <section className="memory-history-panel" style={{margin:'18px 0',padding:14,border:'1px solid #59383c',borderRadius:12,background:'#111114'}}>
                <h4 style={{marginTop:0}}>CHAT HISTORY</h4>
                <button type="button" className="voice-toggle-action" onClick={() => startNewChat()}><Plus size={15}/> START A NEW CHAT</button>
                <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,marginTop:10}}>
                  <small style={{color:'#bbaaa2'}}>{chatSessions.length} saved conversation{chatSessions.length===1?'':'s'} on this device</small>
                  <button type="button" onClick={deleteAllChatHistory} disabled={!chatSessions.length} style={{border:'1px solid #87404a',borderRadius:7,padding:'7px 9px',background:chatSessions.length?'#35171e':'#211c1e',color:chatSessions.length?'#ffb1a5':'#756a6a',fontSize:10,fontWeight:800,cursor:chatSessions.length?'pointer':'not-allowed'}}>DELETE ALL HISTORY</button>
                </div>
                <div style={{display:'flex',gap:6,alignItems:'center',margin:'10px 0'}}>
                  <input aria-label="Search saved chats" value={historySearch} onChange={e=>setHistorySearch(e.target.value)} placeholder="Search saved conversations…" style={{flex:1,minWidth:0,padding:10,borderRadius:8,background:'#090a0c',color:'#fff',border:'1px solid #493337'}}/>
                  {historySearch && <button type="button" onClick={()=>setHistorySearch('')} style={{border:'1px solid #493337',borderRadius:7,padding:'8px 10px',background:'#21171b',color:'#ffb1a5'}}>CLEAR</button>}
                </div>
                <div style={{display:'grid',gap:7,maxHeight:260,overflowY:'auto'}}>
                  {chatSessions.filter((item:any)=>(item.title+' '+item.messages.map((m:any)=>m.content||'').join(' ')).toLowerCase().includes(historySearch.toLowerCase())).map((session:any)=>(
                    <div key={session.id} style={{padding:9,border:'1px solid #382c30',borderRadius:8,background:session.id===activeChatId?'#28171b':'#171619'}}>
                      <button type="button" onClick={()=>openSavedChat(session)} style={{display:'block',width:'100%',textAlign:'left',background:'transparent',border:0,color:'#fff',fontWeight:700,padding:0}}>{session.title || 'Conversation'}</button>
                      <small style={{display:'block',marginTop:5,color:'#bbaaa2'}}>{new Date(session.updatedAt || session.createdAt).toLocaleString()} · {session.messages.length} messages</small>
                      <div style={{display:'flex',gap:12,marginTop:7}}>
                        <button type="button" onClick={()=>renameSavedChat(session)} style={{background:'transparent',border:0,color:'#ffad98',fontSize:10}}>RENAME</button>
                        <button type="button" onClick={()=>deleteSavedChat(session.id)} style={{background:'transparent',border:0,color:'#ffad98',fontSize:10}}>DELETE</button>
                      </div>
                    </div>
                  ))}
                  {!chatSessions.length && <small style={{color:'#bbaaa2'}}>Your conversations will appear here as you chat.</small>}
                </div>
                <h4 style={{marginTop:20}}>SAVED MEMORY</h4>
                <p style={{fontSize:11,lineHeight:1.6,color:'#c6b9b0'}}>When memory is enabled, your Helper can learn stable, non-sensitive preferences you clearly share, such as foods you enjoy or how you like answers. Say “Remember that…” for anything specific, or add a note below. Sign in to sync private memories across devices; guests keep them on this device.</p>
                <small style={{display:'block',margin:'0 0 9px',color:'#ffb3a7',fontSize:10,fontWeight:800}}>{memoryCloudStatus}</small>
                <label style={{display:'flex',alignItems:'center',gap:8,fontSize:11,color:'#f4d8ce'}}><input type="checkbox" checked={memoryEnabled} onChange={e=>setMemoryEnabled(e.target.checked)}/> USE SAVED MEMORIES IN NEW QUESTIONS</label>
                <textarea value={memoryDraft} onChange={e=>setMemoryDraft(e.target.value)} rows={2} maxLength={500} placeholder="Add a detail to remember…" style={{width:'100%',marginTop:10,padding:10,borderRadius:8,background:'#090a0c',color:'#fff',border:'1px solid #493337',font:'inherit'}}/>
                <button type="button" className="voice-toggle-action" onClick={saveMemory} disabled={!memoryDraft.trim()}>SAVE MEMORY</button>
                <div style={{display:'grid',gap:7,marginTop:10}}>
                  {memories.map((memory:string,index:number)=><div key={index} style={{display:'flex',gap:8,alignItems:'start',padding:'8px',borderRadius:7,background:'#1b171a'}}><span style={{flex:1,fontSize:11,lineHeight:1.5,color:'#eee0d8'}}>{memory}</span><button type="button" onClick={()=>removeMemory(memory)} aria-label="Delete saved memory" style={{border:0,background:'transparent',color:'#ff9b87'}}><X size={14}/></button></div>)}
                  {!memories.length && <small style={{color:'#bbaaa2'}}>No saved memories yet.</small>}
                </div>
                <small style={{display:'block',marginTop:10,color:'#a99790',lineHeight:1.5}}>Chats and memories are stored in this browser on this device. They do not automatically sync to other devices. Browser data clearing can erase them. Export important chats with DOWNLOAD CHAT.</small>
              </section>
              <KitchenTools />
              <h4>Things I can help with</h4>
              {[
                'Find dishes from the ingredients you already have',
                'Scale recipes, calculate quantities and convert measurements',
                'Explain current information and be clear when it has not been checked live',
                'Compare information, explain evidence and separate verified facts from possibilities',
                'Use the built-in ingredient finder and practical offline kitchen tools',
                'Keep saved recipes and chat history privately on this device',
                'Ask naturally for recipes, calculations, image ideas and everyday help—no separate AI installation is required',
                'Speak hands-free and read answers aloud',
                'Use online neural voice generation with automatic browser speech fallback; no voice-pack download is required',
                'Chat in English and a growing range of other languages',
                'Use browser speech input and spoken replies where your phone supports them',
                'Keep saved recipes and chat history on this device',
              ].map(x => (
                <p className="cap">✓　{x}</p>
              ))}
              <button type="button" className="voice-toggle-action" aria-pressed={voice} onClick={() => setVoice(current => !current)}>
                {voice ? 'SPOKEN REPLIES ON' : 'SPOKEN REPLIES OFF'}
              </button>
              <button type="button" className="voice-toggle-action handsfree-toggle" aria-pressed={handsFree} onClick={() => toggleHandsFree(!handsFree)}>
                {handsFree ? 'STOP HANDS-FREE CONVERSATION' : 'START HANDS-FREE CONVERSATION'}
              </button>
              <small className="handsfree-note">When enabled, the microphone listens, reads the reply aloud, then listens again. Tap this off to stop. Keep this page open; your browser may require microphone permission.</small>
              <p className="handsfree-note">Voice and language choices are available in Live Chat. Your AI chat stays focused on the conversation.</p>
           </aside>
            <section className="chat">
              <div className="chathead">
                <div><b>● Red’s AI Helper</b><span>{offlineMode ? "Offline Helper · local answers" : networkOnline ? "Online AI · live search when requested" : "Offline · local help available"}</span><small className="connection-pill" data-online={networkOnline && !offlineMode}>{offlineMode ? "LOCAL MODE" : networkOnline ? "CONNECTED" : "OFFLINE"}</small></div>
                <div style={{display:'flex',gap:8,flexWrap:'wrap',justifyContent:'flex-end'}}>
                  <button className="chat-download offline-mode-toggle" type="button" aria-pressed={offlineMode} onClick={() => { const next = !offlineMode; setOfflineMode(next); try { localStorage.setItem("little-red-cookbook-offline-mode-v1", String(next)); } catch {} }}>{offlineMode ? "USE ONLINE AI" : "OFFLINE HELPER"}</button>
                  <button className="chat-download" type="button" onClick={() => startNewChat()}><Plus size={15}/> NEW CHAT</button>
                  <button className="chat-download" type="button" onClick={downloadConversation}><FileDown size={15}/> DOWNLOAD CHAT</button>
                </div>
              </div>
              <div className="messages" aria-live="polite">
                {chat.map((m, index) => (
                  <div className={'msg ' + m.role} key={index}>{linkedMessage(m.content)}{m.image && <div className="chat-generated-image"><img src={m.image} alt="Image generated by Red’s AI Helper" style={{display:'block',width:'100%',maxWidth:520,height:'auto',borderRadius:14,marginTop:12}}/><a className="image-download" href={m.image} download="little-red-generated-image.png"><Download size={15}/> DOWNLOAD IMAGE</a></div>}<div className="answer-feedback"><button type="button" className="copy-answer" aria-label={m.role === 'user' ? 'Copy your message' : 'Copy this answer'} onClick={() => copyMessage(m.content, index)}><Copy size={15}/><span>{m.copied ? 'COPIED' : 'COPY'}</span></button></div></div>
                ))}
                {busy && <div className="msg assistant">{imageBusy && imageProgress ? imageProgress : 'Thinking…'}</div>}
              </div>
              <div className="quick">
                {[
                  'What can I make with eggs and potatoes?',
                  'Scale a recipe to 6 people',
                  'Explain safe ways to store and reheat cooked rice.',
                ].map(x => (
                  <button onClick={() => ask(x)}>{x}</button>
                ))}
              </div>
              <section className="photo-question" aria-label="Ask about a photo" style={{margin:'16px 0',padding:16,border:'1px solid #59313b',borderRadius:14,background:'#171315',display:'grid',gap:12}}>
                <div style={{display:'flex',alignItems:'center',gap:9,fontWeight:800}}><Camera size={18}/> ASK ABOUT A PHOTO</div>
                <p style={{margin:0,fontSize:13,opacity:.8}}>Choose a photo from your phone or take a new one. Ask me to identify ingredients, read a label, or explain what is shown. Your photo is used to answer your question. Avoid sharing anything private or sensitive.</p>
                <div style={{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center'}}>
                  <label htmlFor="companion-upload-photo" className="redbtn" style={{justifySelf:'start',cursor:'pointer',display:'inline-flex',alignItems:'center',gap:8}}>
                    <ImagePlus size={17}/> {cameraFile ? 'CHOOSE ANOTHER IMAGE' : 'UPLOAD IMAGE'}
                  </label>
                  <label htmlFor="companion-camera-photo" className="redbtn" style={{justifySelf:'start',cursor:'pointer',display:'inline-flex',alignItems:'center',gap:8}}>
                    <Camera size={17}/> TAKE PHOTO
                  </label>
                </div>
                <input id="companion-upload-photo" type="file" accept="image/*" onChange={chooseCameraPhoto} aria-label="Upload an image from your phone" style={{position:'absolute',width:1,height:1,opacity:0,pointerEvents:'none'}} />
                <input id="companion-camera-photo" type="file" accept="image/*" capture="environment" onChange={chooseCameraPhoto} aria-label="Take a photo with your camera" style={{position:'absolute',width:1,height:1,opacity:0,pointerEvents:'none'}} />
                {cameraPreview && <div style={{display:'grid',gap:10}}>
                  <img src={cameraPreview} alt="Selected photo preview" style={{width:'100%',maxHeight:260,objectFit:'contain',borderRadius:10,background:'#08090b'}}/>
                  <textarea value={cameraQuestion} onChange={e=>setCameraQuestion(e.target.value)} rows={2} maxLength={2000} aria-label="Question about this photo" style={{width:'100%',padding:12,borderRadius:9,background:'#08090b',color:'#fff',border:'1px solid #59313b',font:'inherit'}}/>
                  <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
                    <button type="button" className="redbtn" onClick={analyseCameraPhoto} disabled={cameraBusy}>{cameraBusy ? 'ANALYSING PHOTO…' : 'ANALYSE PHOTO'}</button>
                    <button type="button" onClick={clearCameraPhoto} disabled={cameraBusy} aria-label="Remove selected photo" style={{padding:'10px 14px',border:'1px solid #59313b',borderRadius:8,background:'transparent',color:'#fff',display:'inline-flex',alignItems:'center',gap:6}}><X size={15}/> REMOVE</button>
                  </div>
                </div>}
              </section>
              <form
                onSubmit={e => {
                  e.preventDefault();
                  ask();
                }}
              >
                <button type="button" onClick={mic} disabled={busy || listening} aria-label={listening ? "Listening" : "Speak your question"}>
                  <Mic size={18} /> {listening ? "LISTENING…" : ""}
                </button>
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="Ask anything…"
                />
                <button className="send" disabled={busy || !input.trim()}>
                  <Send size={18} />
                </button>
              </form>
              <small className="source-note">For extra reading, the Reference Shelf links to the original source material behind selected food-storage and cooking notes. Free backup AI may route recent messages to external model providers that can log prompts and outputs; avoid sharing passwords or confidential details.</small>
            </section>
          </div>
          <section className="image-studio">
            <div className="image-studio-heading">
              <div><small>AI CREATIVE STUDIO</small><h2>Bring your ideas to life.</h2>
                <p>Describe the picture you have in mind. The studio tries its free in-app generator first. If that service is unavailable, you can optionally let the free AI Horde community try your prompt. Otherwise, your prompt is ready for the separate FreeWebImage site.</p>
              </div>
              <Sparkles size={30}/>
            </div>
            <form className="image-create-form" onSubmit={event => { event.preventDefault(); makeImage(); }} style={{display:'grid',gap:12,marginTop:18}}>
              <label htmlFor="image-prompt" style={{fontWeight:700}}>Describe your image</label>
              <textarea id="image-prompt" value={imagePrompt} onChange={event => setImagePrompt(event.target.value)} maxLength={1000} rows={3} placeholder="For example: A beautiful rustic kitchen with warm morning light, fresh herbs and a freshly baked loaf…" style={{width:'100%',minHeight:100,padding:14,borderRadius:12,background:'#171315',color:'#fff',border:'1px solid #59313b',font:'inherit',resize:'vertical'}} />
              <label style={{display:'flex',alignItems:'flex-start',gap:10,fontSize:13,lineHeight:1.5,color:'#e7d5d8',padding:'12px',border:'1px solid #67404a',borderRadius:10,background:'rgba(12,8,10,.42)'}}>
                <input type="checkbox" checked={allowCommunityImageFallback} onChange={event=>setAllowCommunityImageFallback(event.target.checked)} style={{marginTop:3,accentColor:'#d64b55',width:18,height:18,flexShrink:0}}/>
                <span><strong>Allow the free community image fallback if the built-in generator fails.</strong><br/>This sends your image prompt to AI Horde volunteer workers. Their service may retain prompts and usage data; read the <a href="https://aihorde.net/privacy/" target="_blank" rel="noreferrer" style={{color:'#ffc3cb',textDecoration:'underline'}}>AI Horde privacy policy</a>. Leave this unticked if you prefer not to share the prompt; FreeWebImage remains an external alternative.</span>
              </label>
              <button className="redbtn" type="submit" disabled={imageBusy || !imagePrompt.trim()} style={{justifySelf:'start',display:'inline-flex',alignItems:'center',gap:8,opacity:imageBusy || !imagePrompt.trim()?0.6:1}}>
                <WandSparkles size={17}/>{imageBusy ? 'CREATING YOUR IMAGE…' : 'CREATE IMAGE'}
              </button>
            </form>
            {imageBusy && imageProgress && <p role="status" aria-live="polite" style={{color:'#e6c4cb',fontSize:13,marginTop:4}}>{imageProgress}</p>}
            {imageError && <p role="alert" style={{color:'#ff9aa8',marginTop:12}}>{imageError}</p>}
            {imageError && <p className="image-studio-fallback">The built-in generator is unavailable right now. <a href={imageFallbackUrl || 'https://freewebimage.com/'} target="_blank" rel="noreferrer">OPEN FREEWEBIMAGE WITH YOUR PROMPT ↗</a>. It is a separate free service, not an in-app generator.</p>}
            {generatedImage && <div className="generated-image-preview" style={{marginTop:18}}>
              <img src={generatedImage} alt="Your AI-generated creation" style={{display:'block',width:'100%',maxWidth:640,height:'auto',borderRadius:14}}/>
              <a className="image-download" href={generatedImage} download="little-red-generated-image.png" style={{display:'inline-flex',marginTop:12,alignItems:'center',gap:8}}><Download size={15}/> DOWNLOAD IMAGE</a>
            </div>}
          </section>
          </main>
      )}
      <a className="creator-channel-footer" href="https://m.youtube.com/channel/UCESaIz5i9XJp1Gk7OV_l28g" target="_blank" rel="noopener noreferrer">LittleRedBigSmile · Creator channel ↗</a>

      <footer>
        <b>LITTLE RED’S BIG COOKBOOK AND AI HELPER</b>
        <span>Created by LittleRedBigSmile</span>
        <span>Good food. Big flavours. Useful ideas. Your kitchen, your way.</span>
        <a href="https://m.youtube.com/channel/UCESaIz5i9XJp1Gk7OV_l28g" target="_blank" rel="noopener noreferrer">About the creator</a>
        <button type="button" className="text-link" onClick={() => { setPage('ownership'); window.scrollTo({top:0,behavior:'smooth'}); }}>Legal &amp; Ownership Protection</button>
        <a href={appImage('references.html')} target="_blank" rel="noopener noreferrer">Food, growing &amp; wellbeing references</a>
      </footer>
    </div>
  );
}
export default App;
