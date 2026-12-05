import { useEffect, useMemo, useRef, useState } from 'react';
import { api, image as imageTools } from './platform';
import { supabase } from './supabase';
import AuthScreen from './AuthScreen';
import { scaledIngredient, findIngredientMatches, filterRecipesByIngredientPreferences } from './recipe-utils.js';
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
} from 'lucide-react';



const appImage = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;


function showFoodFallback(event: React.SyntheticEvent<HTMLImageElement>) {
  // Never replace a missing dish photograph with an unrelated stock image or illustration.
  const image = event.currentTarget;
  image.hidden = true;
  image.setAttribute('aria-hidden', 'true');
  image.closest('.photo, .feature-main, .side-recipe, .collection-image, .place-card, .opening-slide-frame')?.classList.add('image-unavailable');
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
    chefTip: "For a crisp top, let the filling stop bubbling before you spread on the mash. Rough the surface with a fork so the ridges turn golden.",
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
    image: appImage('images/food/photo-1764397557799-258db31fe6a4.webp'),
    intro: 'Crisp battered white fish with chunky chips and lemon.',
    chefTip: "Keep the batter very cold and the fish dry. Fry in small batches so the oil temperature stays steady and the coating stays crisp.",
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
      "Raise the oil to 180°C. Fry the chips again in batches for 2–4 minutes until crisp and golden. Drain on a rack and season lightly. Keep warm in a low oven while you cook the fish.",
      "Pat the fish completely dry and season. Dust lightly with the reserved flour, then dip in the batter. Fry at 180°C in small batches for about 5–8 minutes, depending on thickness, until crisp and the centre reaches 63°C. Lift out carefully, drain on a rack and serve immediately with the chips and lemon. Never leave hot oil unattended or add water to it.",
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
    intro: 'Silky pasta with egg, cheese, pepper and crisp pancetta.',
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
      'Fry the pancetta over medium heat for 5–7 minutes until golden and crisp. Remove the pan from the heat.',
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
    image: appImage('images/food/photo-1687020835955-59528e8c91dd.webp'),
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
    chefTip: "Use cold butter and rub it in lightly. Stop when you have coarse crumbs; compacting the topping makes it heavy instead of crisp.",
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
    intro: 'Golden roast chicken with crisp-edged seasonal vegetables.',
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
    intro: 'A velvety tomato soup with a crisp, cheesy toasted sandwich.',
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
      "Butter the bread on the outsides and divide the grated cheddar between the slices. Cook in a frying pan over medium-low heat for 3–4 minutes per side, pressing lightly, until the bread is crisp and the cheese has melted.",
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
    image: appImage('images/food/photo-1572015124294-488267231e35.webp'),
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
    image: appImage('images/food/photo-1519699788450-ad34386a3bfc.webp'),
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
    intro: 'Colourful seasonal vegetables with crisp edges and fragrant herbs.',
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
  "jokes": [
    {
      "title": "THE RECIPE THAT NEEDED A HOLIDAY",
      "text": "I looked up a recipe called “Quick Weeknight Lasagne”. Step one: make fresh pasta. Step two: simmer sauce for three hours. Step three: prepare béchamel. Step four: apparently move to Italy and inherit a vineyard. I wanted dinner, not a new citizenship."
    },
    {
      "title": "THE ONION HAS A LAWYER",
      "text": "I was chopping an onion and crying so hard the neighbour knocked to ask if everything was all right. I said, “It’s the onion.” He said, “What did it do?” Honestly, I’d like to know what it told the onion solicitor."
    },
    {
      "title": "THE BANANA RIPENING COMMITTEE",
      "text": "On Monday the bananas are green. Tuesday they’re green with ambition. Wednesday they’re perfect for approximately eleven minutes. Thursday they’re brown enough to apply for planning permission. Friday they’re banana bread, because in this house we believe in rehabilitation."
    },
    {
      "title": "THE PORTION SIZE",
      "text": "The packet says serves four. Four what? Four toddlers? Four people who have just eaten a roast? Four very polite mice? I made it for two and there was enough left to feed the street. The packet needs to meet actual people."
    },
    {
      "title": "THE SHOPPING LIST",
      "text": "I wrote a shopping list so I wouldn't forget anything. I took it to the shop, bought everything that wasn't on it, then came home and found the list in my hand. At least the list had a lovely day out."
    },
    {
      "title": "THE MYSTERY HERB",
      "text": "A recipe said to finish with fresh coriander. I opened the fridge and found a green bunch in a bag. Could be coriander. Could be parsley. Could be something I rescued from a garden centre. I sniffed it like a detective. The plant remains at large."
    },
    {
      "title": "THE LEFTOVER ECONOMY",
      "text": "There are two kinds of leftovers: the ones you are genuinely excited to eat tomorrow, and the ones you put in a container because throwing food away feels like admitting defeat. The second category has its own postcode in my fridge."
    },
    {
      "title": "THE PERFECT PANCAKE",
      "text": "The first pancake is never a pancake. It is a sacrificial offering to the pan gods. The second is a rough draft. The third is a triumph. By the fourth, everyone has eaten the evidence and the cook is standing there with a spatula and no breakfast."
    },
    {
      "title": "THE GARLIC MEASUREMENT",
      "text": "A recipe says one clove of garlic. I respect the recipe, but I also respect garlic. One clove is a greeting. Three cloves is a conversation. Six cloves is a firm boundary. Eight cloves means the vampires can enjoy the evening elsewhere."
    },
    {
      "title": "THE KETTLE'S UNION BREAK",
      "text": "I put the kettle on, walked into another room and forgot why I was there. Came back, found a perfectly boiled kettle and no memory of the original plan. The kettle has done its job. I, meanwhile, am buffering."
    },
    {
      "title": "THE FOOD LABEL",
      "text": "A packet said “serving suggestion” and showed a beautiful bowl with herbs, a linen napkin and a tiny fork. The actual product looked like it had travelled in a shoe. I don't need a serving suggestion. I need a witness."
    },
    {
      "title": "THE BAKING TEMPERATURE",
      "text": "Baking is cooking with a contract. You can't just add a little more flour because the mixture looks at you funny. You can't freestyle the baking powder. You follow the instructions, and the oven still finds a way to humble you."
    },
    {
      "title": "THE LAST BISCUIT",
      "text": "There is always one biscuit left in the tin. Nobody eats it because everyone is being polite. It becomes the family heirloom. Eventually someone breaks it in half and suddenly we're negotiating like diplomats."
    },
    {
      "title": "THE FOOD PHOTOGRAPH",
      "text": "I tried to photograph my dinner before eating it. By the time I'd moved the parsley, wiped the plate, found natural light and taken seventeen pictures, the food was cold. The camera says it was a beautiful meal. My stomach has filed a complaint."
    },
    {
      "title": "THE SUPERMARKET TOMATO",
      "text": "I bought tomatoes that looked magnificent. Red as a fire engine, shiny as a new car. Cut one open and it had the personality of a damp envelope. A tomato should taste like a tomato, not a firm handshake from a stranger."
    },
    {
      "title": "THE FREEZER ARCHAEOLOGIST",
      "text": "I opened the freezer looking for peas and discovered a bag of something from a previous chapter of my life. No label. No date. Just frost and mystery. Somewhere beneath it is a fish finger from the Bronze Age."
    },
    {
      "title": "THE “JUST TASTE IT” CHEF",
      "text": "People say “just taste it” while stirring a pan. I do, and then they ask why the spoon is in my mouth. Because you said taste it! Don't invite me into a flavour investigation and then criticise my methods."
    },
    {
      "title": "THE ONE MISSING INGREDIENT",
      "text": "I had everything for the recipe except one ingredient. I went to the shop for it, came back with six other things and forgot the ingredient. The dish is now called “close enough”, a traditional recipe from the School of Making It Work."
    },
    {
      "title": "THE TEA GOES COLD",
      "text": "I made a cup of tea to enjoy while the dinner cooked. Then I chopped vegetables, answered a message, washed a pan, checked the oven and reorganised one drawer for reasons known only to the universe. The tea is now a historical artefact."
    },
    {
      "title": "THE KITCHEN DANCE",
      "text": "When a good song comes on while you're cooking, the wooden spoon becomes a microphone, the tea towel becomes a stage costume and the pasta gets a private concert. The neighbours may not have asked for tickets, but the performance is complimentary."
    }
  ],
  "roasts": [
    {
      "title": "THE BURNT TOAST",
      "text": "You were bread with a bright future. Now you're a small piece of evidence. Even the butter has asked for distance. Please leave the toaster quietly and don't make a scene."
    },
    {
      "title": "THE SAD SALAD",
      "text": "You look like you were assembled during a power cut. The lettuce is exhausted, the cucumber is weeping and the tomato has clearly stopped believing in the project. Let's start again, shall we?"
    },
    {
      "title": "THE OVERCOOKED PASTA",
      "text": "You were meant to be al dente. Instead you've become one continuous emotional support noodle. Somewhere, an Italian grandmother has just sat bolt upright and doesn't know why."
    },
    {
      "title": "THE LONELY SPRING ONION",
      "text": "You were bought for one recipe and forgotten for three weeks. Now you're leaning in the vegetable drawer like a retired pop star waiting for the reunion tour."
    },
    {
      "title": "THE RUBBERY MUSHROOM",
      "text": "You were promised a hot pan and a golden future. Instead you released a swimming pool of water and turned dinner into a biology lesson. Dry off, pull yourself together and try again."
    },
    {
      "title": "THE OVERCONFIDENT CHILLI",
      "text": "You arrived saying you were mild. That was a lie. My lips are doing a fire drill and the yoghurt has been promoted to emergency services."
    },
    {
      "title": "THE FLAT CAKE",
      "text": "You were supposed to rise to the occasion. You didn't rise, you didn't occasion, and you now resemble a welcome mat. Still, with custard and a forgiving audience, we can rebuild."
    },
    {
      "title": "THE MYSTERY TUPPERWARE",
      "text": "You have no label, no known origin and a lid that belongs to another container. You've survived two clear-outs and a change of season. You're no longer leftovers. You're a protected historical site."
    },
    {
      "title": "THE EXPENSIVE GADGET",
      "text": "You promised to make cooking effortless. First you needed an app, a password, a firmware update and a special brush. I could have cooked dinner with a spoon and a strong sense of purpose by now."
    },
    {
      "title": "THE TINY RESTAURANT PORTION",
      "text": "That is not a meal. That is a rumour of a meal. The plate is enormous, the food is microscopic and the garnish has more square footage than the dinner. Bring me a potato and let's speak like adults."
    }
  ],
  "sketches": [
    {
      "title": "THE FAMILY DINNER SUMMIT",
      "cast": "HOST · POTATO · BROCCOLI · PEA · HUNGRY HUMAN",
      "lines": [
        [
          "HOST",
          "Thank you all for attending. We need to decide what is going into dinner."
        ],
        [
          "POTATO",
          "I propose we keep it simple. I am versatile, affordable and beloved across several continents."
        ],
        [
          "BROCCOLI",
          "I support the potato, provided I am not boiled into submission."
        ],
        [
          "PEA",
          "I would like to be counted. There are several of us, and we have feelings."
        ],
        [
          "HUMAN",
          "Can we please just make something everyone will eat?"
        ],
        [
          "POTATO",
          "A jacket potato. Democratic. Adaptable. Excellent pockets."
        ],
        [
          "BROCCOLI",
          "With garlic and a squeeze of lemon. I refuse to be a punishment."
        ],
        [
          "PEA",
          "I can join the mash. I have always wanted to be part of something bigger."
        ],
        [
          "HUMAN",
          "Fine. Jacket potatoes, broccoli and peas. Done."
        ],
        [
          "HOST",
          "A rare victory for common sense. Meeting adjourned. Someone butter the chairperson."
        ]
      ]
    },
    {
      "title": "THE GREAT LEFTOVER COURT CASE",
      "cast": "JUDGE · FRIDGE · CONTAINER · OWNER",
      "lines": [
        [
          "JUDGE",
          "This court is now in session. The case concerns one unlabelled container found behind the yoghurt."
        ],
        [
          "OWNER",
          "I can explain."
        ],
        [
          "FRIDGE",
          "You said that last Tuesday."
        ],
        [
          "CONTAINER",
          "I demand to know why I have been left in the dark."
        ],
        [
          "JUDGE",
          "You are in a fridge. It is literally your environment."
        ],
        [
          "OWNER",
          "I thought it was soup."
        ],
        [
          "CONTAINER",
          "I was a beautiful lentil curry. I had a name."
        ],
        [
          "FRIDGE",
          "You wrote “maybe lunch” on the lid."
        ],
        [
          "JUDGE",
          "That is not a date. That is a cry for help."
        ],
        [
          "OWNER",
          "I was saving it."
        ],
        [
          "CONTAINER",
          "For what? My retirement?"
        ],
        [
          "JUDGE",
          "The court orders a proper food-storage system and a respectful goodbye. Case closed."
        ]
      ]
    },
    {
      "title": "THE AIR FRYER'S PERFORMANCE REVIEW",
      "cast": "MANAGER · AIR FRYER · OVEN · TOASTER",
      "lines": [
        [
          "MANAGER",
          "Let's review your year. How do you think you've performed?"
        ],
        [
          "AIR FRYER",
          "Outstanding. I crisped, roasted and reheated. I also developed a strong working relationship with the kitchen counter."
        ],
        [
          "OVEN",
          "You call that work? I roast an entire Sunday dinner."
        ],
        [
          "AIR FRYER",
          "And take forty minutes to preheat. We all have our pace."
        ],
        [
          "TOASTER",
          "I would like to mention that I have been doing the same two jobs since the beginning of time."
        ],
        [
          "MANAGER",
          "Any areas for improvement?"
        ],
        [
          "AIR FRYER",
          "The human keeps opening my drawer to check the food. I cannot build crispness in an atmosphere of mistrust."
        ],
        [
          "OVEN",
          "They do that to me too."
        ],
        [
          "TOASTER",
          "They stare at me until the bread pops. It's unsettling."
        ],
        [
          "MANAGER",
          "Noted. Everyone gets a pay rise in crumbs."
        ],
        [
          "TOASTER",
          "Finally. Recognition."
        ]
      ]
    },
    {
      "title": "THE RECIPE COMMENT SECTION",
      "cast": "COOK · COMMENTER · MODERATOR",
      "lines": [
        [
          "COOK",
          "Today we're making a simple vegetable soup."
        ],
        [
          "COMMENTER",
          "I made this without vegetables."
        ],
        [
          "COOK",
          "What did you use?"
        ],
        [
          "COMMENTER",
          "A packet of crisps and some hot water."
        ],
        [
          "MODERATOR",
          "That is not soup."
        ],
        [
          "COMMENTER",
          "It was in a bowl."
        ],
        [
          "COOK",
          "A bowl is not a culinary qualification."
        ],
        [
          "COMMENTER",
          "I also changed the seasoning, skipped the simmering and used a hairdryer to heat it."
        ],
        [
          "MODERATOR",
          "Why are you reviewing the recipe?"
        ],
        [
          "COMMENTER",
          "One star. Took ages."
        ],
        [
          "COOK",
          "You reviewed a different universe."
        ],
        [
          "MODERATOR",
          "Comment closed. Please return the hairdryer to its proper department."
        ]
      ]
    },
    {
      "title": "THE POTATO'S TED TALK",
      "cast": "POTATO · HOST · AUDIENCE",
      "lines": [
        [
          "HOST",
          "Our next speaker needs no introduction. Please welcome… the potato."
        ],
        [
          "POTATO",
          "Thank you. I stand before you today, humble, round and occasionally wedge-shaped."
        ],
        [
          "POTATO",
          "I have been mashed, roasted, baked, boiled, chipped and turned into a dumpling. I have never once asked for a day off."
        ],
        [
          "HOST",
          "A remarkable career."
        ],
        [
          "POTATO",
          "And yet people keep calling me boring. Boring? Give me garlic, paprika and a hot oven. Watch me become the main event."
        ],
        [
          "AUDIENCE",
          "Hear, hear!"
        ],
        [
          "POTATO",
          "I ask only for fair storage, a cool dark cupboard and no one putting me in the fridge."
        ],
        [
          "HOST",
          "Why not the fridge?"
        ],
        [
          "POTATO",
          "Because I have standards, and also food-safety guidance. Thank you. I will now accept applause and a little gravy."
        ]
      ]
    }
  ],
  "monologues": [
    {
      "title": "THE SUPERMARKET: A PLACE WHERE PLANS GO TO DIE",
      "text": "I went in for milk. One item. A simple mission. I even said it out loud before I left the house: “Milk. Just milk.” That is how confident I was.\n\nThen I walked past the fruit and veg and saw a pineapple. I don't need a pineapple. Nobody in this household has requested a pineapple. But there it was, looking tropical and successful, and suddenly I was imagining a new lifestyle. Smoothies. Sunshine. Linen trousers. I picked it up like it had chosen me.\n\nThen came the middle aisle. The middle aisle is not shopping. It's a test designed by someone who knows your weaknesses. You go in for milk and come out considering a pasta maker, a set of storage jars and a tiny greenhouse. I have never grown a tomato in my life, but apparently today is the day I become a horticulturalist.\n\nAt the checkout, the machine asks if I want to donate to charity. Yes, of course. Then it asks if I have a loyalty card. I've been loyal to this supermarket for years. I've spent enough money here to be invited to the staff Christmas party. Surely I qualify for a small plaque.\n\nI get home, unpack everything and realise I forgot the milk. The pineapple is on the counter. The greenhouse is in the hallway. And I am drinking a glass of water, which was free from the tap. A successful shopping trip, then."
    },
    {
      "title": "A RECIPE IS NOT A PERSONALITY TEST",
      "text": "Some recipes make you feel as though you need to prove yourself before you're allowed to cook them. “First, finely dice your shallot.” Fine. “Toast your whole spices.” All right. “Prepare a delicate emulsion while gently folding in the…” Hang on. I came here to make dinner, not audition for a cooking school with a strict admissions policy.\n\nAnd then there's the phrase “season to taste”. Whose taste? Mine? Yours? The neighbour who puts ketchup on everything? Give me a starting point. Tell me roughly how much salt, then let me adjust it. I'm not asking for a prophecy. I'm asking for a teaspoon.\n\nThe truth is, cooking is meant to be learned. You can start with a tin of tomatoes, an onion and whatever else is in the cupboard. You can make a mess. You can get it wrong. You can taste, adjust and try again. That's not failure. That's how a person becomes a better cook.\n\nSo if a recipe makes you feel daft, close the page. Find one that explains itself properly. A good recipe should help you, not make you feel like you've been told off by a courgette."
    },
    {
      "title": "THE GREAT CUPBOARD OF GOOD INTENTIONS",
      "text": "Every kitchen has a cupboard full of good intentions. There's the lentils you bought because you were going to become the sort of person who cooks lentils. There's the tin of chickpeas you bought for a recipe you never made. There's a spice jar with a label so faded it could be an ancient artefact.\n\nAt the back is a packet of noodles. Noodles never judge. Noodles don't ask why you haven't been to the gym or whether you've started that project. They simply wait, patiently, for hot water and a bit of sauce. That's loyalty.\n\nI think we put too much pressure on ourselves to cook something impressive every day. Some days you make a beautiful meal. Some days you make beans on toast and call it a win. Both days count. Feeding yourself is not a competition, and the kitchen cupboard is not a courtroom.\n\nSo let's use what we've got. One tin, one potato, one onion. A little imagination. And if it turns out brilliantly, write it down. If it doesn't, we shall refer to it as a learning experience and never speak of it again."
    },
    {
      "title": "THE POTATO: AN UNSUNG HERO WITH EXCELLENT RANGE",
      "text": "I want to take a moment to recognise the potato. Not because it asked me to, but because it has been carrying dinner on its back for generations and frankly deserves a little respect.\n\nYou can bake it, mash it, roast it, boil it, grate it, turn it into soup, make wedges, add it to a curry or put it in a pie. It can be the main event or the dependable sidekick. It works with herbs, spices, cheese, beans, eggs and a good bit of gravy. And it doesn't demand a complicated introduction.\n\nYet people sometimes talk about potatoes as though they have personally offended nutrition. A potato is simply a food. How you cook it, what you serve with it and how it fits into your overall meals all matter. No single ingredient needs to be treated as a villain.\n\nSo here's to the potato: affordable, adaptable and always ready to turn up. If loyalty had a flavour, it would probably be buttery mash."
    },
    {
      "title": "THE JOY OF A KITCHEN THAT ISN'T PERFECT",
      "text": "There are photographs of kitchens online where every jar matches, every wooden spoon stands to attention and not a single crumb has ever dared to exist. I admire those kitchens. I also suspect they have a full-time cleaning department and a very nervous family.\n\nMy favourite kitchens are the ones where something is happening. There's a chopping board out, a tea towel over a shoulder, a pan making a happy noise and somebody asking where the garlic went. Maybe the cake is a little lopsided. Maybe the sauce needs another splash of water. Maybe the cook is dancing while the kettle boils.\n\nFood is not only about getting a plate to look right. It's about making something with what you have, sharing it when you can and enjoying the little rituals along the way. A budget meal can be a proper feast. A simple soup can feel like a hug. A burnt edge can become a funny story.\n\nSo don't wait for the perfect kitchen, the perfect equipment or the perfect day. Start with the ingredients in front of you. Put on a song. Make something. And if the smoke alarm joins in, consider it backing vocals."
    }
  ],
  "truths": [
    {
      "title": "A little laughter, a little truth",
      "laugh": "The potato has been accused of being boring. The potato would like to remind the court that it has more career options than most of us.",
      "fact": "Potatoes provide carbohydrate for energy and contain potassium and vitamin C. Leaving the skin on when suitable adds fibre. What you serve alongside them also helps shape the meal."
    },
    {
      "title": "Beans: small, mighty and occasionally musical",
      "laugh": "Beans are the only dinner guest who arrive full of good intentions and leave the room with their own soundtrack.",
      "fact": "Beans and lentils provide plant protein and fibre. Tinned varieties are convenient; draining and rinsing can reduce some of the added salt."
    },
    {
      "title": "Frozen vegetables deserve better PR",
      "laugh": "Fresh vegetables get the glamorous photo shoot. Frozen peas are backstage doing all the actual work.",
      "fact": "Frozen vegetables are often frozen soon after harvest and can retain useful nutrients. They're practical, reduce preparation and can help cut food waste."
    },
    {
      "title": "The humble egg",
      "laugh": "An egg is a tiny edible parcel with a built-in container. Nature clearly had a very good packaging department.",
      "fact": "Eggs provide protein and several vitamins and minerals. Cook them safely and store them according to the advice on the packaging in your country."
    },
    {
      "title": "Leftovers are not a personality flaw",
      "laugh": "A planned leftover is tomorrow's lunch. An unlabelled container from last month is a separate branch of archaeology.",
      "fact": "Cool cooked food promptly, refrigerate it in covered containers and follow local food-safety guidance for storage times and reheating. Label containers with the date."
    },
    {
      "title": "Herbs: a small handful can change the whole mood",
      "laugh": "Parsley is the friend who turns up at the end, says very little and somehow makes everyone look better.",
      "fact": "Fresh herbs can add aroma and flavour without relying on extra salt. Add delicate herbs near the end of cooking to keep their flavour brighter."
    },
    {
      "title": "Oats: breakfast with staying power",
      "laugh": "Oats are proof that a food can look like wallpaper paste in the packet and still become a rather lovely breakfast.",
      "fact": "Oats contain soluble fibre, including beta-glucan. Porridge can be made with water or milk and topped with fruit, nuts or seeds to suit your budget and taste."
    },
    {
      "title": "A kitchen is a place to learn, not perform",
      "laugh": "If your first pancake looks like a map of a country that doesn't exist, congratulations: you've invented breakfast geography.",
      "fact": "Cooking skills grow through repetition. Taste as you go, change one thing at a time and keep notes when a version works well."
    }
  ]
}



const ideaCollections = [
{title:'50+ Meals & Savoury Dishes',intro:'Everyday budget-friendly ideas, from quick lunches to filling family dinners.',items:[
'Vegetable fried rice','Egg fried rice','Tomato and lentil soup','Carrot and coriander soup','Potato and leek soup','Lentil dhal with rice','Chickpea and spinach curry','Potato and pea curry','Bean chilli','Vegetable fajitas','Cheese and bean quesadillas','Homemade pizza','Flatbread pizzas','Vegetable pasta bake','Macaroni cheese','Tomato and basil pasta','Garlic mushroom pasta','Tuna pasta bake','Creamy vegetable pasta','Baked potatoes with beans','Loaded jacket potatoes','Cottage pie','Shepherd’s pie','Vegetable shepherd’s pie','Sausage and mash','Toad in the hole','Chicken traybake','Lemon garlic chicken','Chicken and vegetable stir-fry','Sweet and sour vegetables','Egg fried noodles','Peanut noodles','Homemade fishcakes','Tuna patties','Vegetable fritters','Cheese and potato omelette','Spanish tortilla','Shakshuka','Bean and vegetable stew','Minestrone soup','Pea and mint soup','Homemade burgers','Lentil burgers','Falafel wraps','Greek-style chickpea bowls','Mexican rice bowls','Stuffed peppers','Roasted vegetable couscous','Savoury pancakes','Cheese scones with soup','Homemade coleslaw and wraps','Simple vegetable biryani','Mild coconut vegetable curry','Baked barbecue chicken','Pasta primavera','One-pot tomato rice','Crispy roast potatoes']
},
{title:'50+ Bakes, Breads & Sweet Treats',intro:'Affordable oven bakes, griddle treats, biscuits and celebration favourites.',items:[
'Banana bread','Apple crumble','Rhubarb crumble','Bread and butter pudding','Rice pudding','Jam sponge pudding','Sticky toffee pudding','Chocolate self-saucing pudding','Lemon drizzle cake','Victoria sponge','Chocolate traybake','Vanilla cupcakes','Fairy cakes','Carrot cake','Apple cake','Yoghurt cake','Orange drizzle cake','Cinnamon rolls','Chelsea buns','Hot cross buns','Soda bread','Irish potato farls','Homemade flatbreads','Focaccia','No-knead bread','Cheese scones','Fruit scones','Welsh cakes','Scottish shortbread','Oat biscuits','Flapjacks','Jam tarts','Treacle tart','Bakewell tart','Apple pie','Cherry pie','Custard tart','Portuguese-style custard tarts','Mini fruit galettes','Pancakes','American-style pancakes','Crêpes','Dutch baby pancake','Churros','Doughnuts','Baked doughnuts','Coconut macaroons','Chocolate brownies','Blondies','Rocky road','Peanut butter cookies','Chocolate chip cookies','Ginger biscuits','Anzac biscuits','Muffins','Blueberry muffins','Cornbread','Savoury cheese muffins','Spinach and feta pie','Vegetable pasties','Cheese and onion pasties','Homemade sausage rolls','Mini quiches','Baked samosas','Pita bread','Garlic naan','Pretzels','Baked potato wedges','Granola bars','Oat and raisin cookies','Pineapple upside-down cake']
},
{title:'20+ Chilled, Creamy & Frozen Treats',intro:'Not everything delicious needs an oven. Ask Red’s AI Helper for a version that fits your ingredients and budget.',items:[
'Vanilla ice cream','No-churn condensed-milk ice cream','Banana nice cream','Strawberry frozen yoghurt','Mango frozen yoghurt','Chocolate frozen yoghurt bark','Berry yoghurt parfait','Honey and fruit yoghurt pots','Overnight oats','Chia pudding','Chocolate chia pudding','Vanilla rice pudding','Creamy baked custard','Stovetop egg custard','Crème caramel','Panna cotta','Chocolate mousse','Lemon mousse','Fruit fool','Eton mess','Banoffee dessert cups','Trifle','Jelly and custard','Lemon posset','Chocolate pots de crème','Semolina pudding','Tapioca pudding','Coconut milk pudding','Homemade fruit sorbet','Frozen fruit pops','Peanut butter yoghurt dip','Apple and cinnamon yoghurt bowls']
},
{title:'55+ No-Bake Dishes, Cheesecakes & Treats',intro:'No oven needed. A mix of savoury plates, fridge desserts, cheesecakes, fudge, bars and quick treats. Some recipes need chilling or a little hob time; each can be made with simple equipment.',items:[
'Classic no-bake vanilla cheesecake','Lemon no-bake cheesecake','Strawberry no-bake cheesecake','Chocolate no-bake cheesecake','Biscoff-style biscuit cheesecake','White chocolate and raspberry cheesecake','Mini cheesecake pots','No-bake lime cheesecake','No-bake blueberry cheesecake','No-bake banoffee cheesecake',
'Chocolate fudge','Three-ingredient condensed-milk fudge','Peanut butter fudge','Vanilla fudge','Chocolate and walnut fudge','No-bake marshmallow chocolate squares','White chocolate rocky road','Chocolate fridge cake','Chocolate biscuit cake','Millionaire-style fridge bars',
'No-bake oat bars','Peanut butter oat bites','Coconut energy balls','Date and cocoa energy bites','Cereal treats','Chocolate cornflake cakes','Chocolate rice crispy treats','Coconut ice','Chocolate truffles','No-bake cocoa tahini bites','Homemade chocolate bark','Yoghurt and berry bark','No-bake lemon bars','Jammy coconut fridge squares','Peanut butter chocolate squares',
'Apple and cinnamon overnight oats','Bircher-style muesli','Yoghurt and fruit parfaits','Chia pudding pots','No-cook strawberry fool','Eton mess cups','Banoffee pudding cups','Orange and vanilla posset','Chocolate mousse pots','No-bake tiramisu-style cups','Icebox cake','No-bake strawberry icebox cake','Fruit and custard dessert cups','Fresh fruit salad','Watermelon and mint salad',
'Greek-style chopped salad','Tomato, cucumber and feta salad','Classic coleslaw','Creamy pasta salad (using cooked, cooled pasta)','Three-bean salad','Chickpea and cucumber salad','Hummus and vegetable snack plates','Tuna and sweetcorn jacket-potato filling','Coronation chickpea sandwiches','Cream cheese and cucumber sandwiches','Avocado and tomato wraps','No-cook mezze platter','No-bake peanut butter cheesecake bites','Chocolate-dipped frozen banana coins','Fresh cucumber and yoghurt raita'
]}
];

const sweetTreats = [
{id:'sweet-crepes',name:'French Crêpes',region:'France',time:25,servings:4,image:appImage('images/food/sweet-crepes.jpg'),intro:'Thin, tender French pancakes for lemon and sugar, fruit or chocolate.',chefTip:'Rest the batter for 15 minutes if possible. Use a well-heated non-stick pan and a thin layer of batter.',ingredients:['125 g plain flour','2 eggs','300 ml milk','1 tbsp melted butter, plus a little for the pan','1 tsp sugar (optional)','Pinch of salt','Lemon wedges and sugar, or your favourite filling'],steps:['Put the flour and salt in a bowl. Make a well and add the eggs.','Whisk while gradually pouring in the milk until smooth and about the thickness of single cream. Stir in the melted butter. Rest for 15 minutes if possible.','Warm a lightly buttered non-stick frying pan over medium heat. Pour in a small ladle of batter and swirl into a thin layer.','Cook for 60–90 seconds until the edges lift and the underside is lightly golden. Loosen, turn carefully and cook the other side for 30–45 seconds.','Repeat with the remaining batter. Serve with lemon and sugar, fresh fruit or a filling you enjoy.'],tags:['flour','egg','milk','butter','lemon'],fact:'Crêpes are especially associated with Brittany in north-western France. La Chandeleur is a French celebration traditionally linked with making and eating crêpes.'},
{id:'sweet-baklava',name:'Easy Turkish-Style Baklava',region:'Türkiye',time:55,servings:8,image:appImage('images/food/sweet-baklava.jpg'),intro:'Crisp filo layers with chopped nuts and a fragrant lemon syrup.',chefTip:'Keep unused filo covered with a clean, slightly damp tea towel. Pour cooled syrup over hot baklava, or hot syrup over cooled pastry.',ingredients:['200 g filo pastry, thawed if frozen','150 g chopped pistachios or walnuts','100 g melted butter','100 g sugar','100 ml water','1 tbsp lemon juice','1 tsp honey (optional)'],steps:['Heat the oven to 180°C conventional / 160°C fan. Lightly butter a small baking tin, about 20 cm square.','Unroll the filo. Cut sheets to fit and keep the stack covered. Brush the tin with butter, add a sheet of filo and brush lightly with butter. Repeat with about half the sheets.','Scatter the chopped nuts evenly over the pastry. Layer the remaining filo on top, brushing each sheet with butter.','With a sharp knife, cut into small diamonds or squares before baking. Bake for 30–35 minutes until deeply golden and crisp.','Simmer the sugar and water for 5 minutes. Remove from the heat and stir in the lemon juice and honey.','Pour the syrup evenly over the hot pastry. Leave to cool completely so the syrup can soak in, then separate the pieces and serve.'],tags:['filo','pistachio','walnut','butter','lemon','honey'],fact:'Baklava has a long history across the former Ottoman culinary world. Recipes vary by region, nut, shape and syrup.'},
{id:'sweet-churros',name:'Cinnamon-Sugar Churros',region:'Spain / Mexico',time:35,servings:4,image:appImage('images/food/photo-1702896287488-0a83b9baaab9.webp'),intro:'Golden ridged dough sticks rolled in cinnamon sugar, lovely with chocolate dip.',chefTip:'Use a sturdy piping bag and star nozzle. Never pipe directly over hot oil.',ingredients:['150 ml water','40 g butter','1 tbsp sugar','Pinch of salt','125 g plain flour','1 egg','Oil for frying','3 tbsp caster sugar','1 tsp ground cinnamon','100 g chocolate and 100 ml milk for an optional dip'],steps:['Stir the water, butter, 1 tbsp sugar and salt in a saucepan. Bring just to a boil, then remove from the heat.','Add the flour all at once and stir firmly until a smooth dough forms and pulls away from the sides. Cool for 5 minutes, then beat in the egg until combined.','Spoon into a sturdy piping bag fitted with a large star nozzle. Mix the caster sugar and cinnamon in a shallow bowl.','Heat frying oil in a deep, heavy pan, never more than one-third full, to 170–175°C. Use a thermometer and never leave it unattended.','Pipe short lengths onto a clean tray, then lower carefully into the oil in small batches. Fry for 3–4 minutes, turning, until golden and cooked through. Drain on a rack or kitchen paper.','While warm, roll in cinnamon sugar. For a dip, gently warm the chocolate with the milk, stirring until smooth. Serve straight away.'],tags:['flour','butter','egg','cinnamon','chocolate'],fact:'Churros are enjoyed in Spain and across Latin America, but their shape, thickness and favourite accompaniments differ from place to place.'},
{id:'sweet-cannoli',name:'Traditional Sicilian Cannoli',region:'Sicily, Italy',time:60,servings:8,image:appImage('images/food/sweet-cannoli.jpg'),intro:'Crisp fried pastry tubes filled with sweet ricotta, chocolate chips and pistachio.',chefTip:'Drain the ricotta until thick and dry. Wrap the pastry firmly around metal cannoli tubes and seal the edge with a little beaten egg.',ingredients:['250 g plain flour','25 g caster sugar','25 g cold butter, cubed','1 egg yolk','75 ml water, added gradually','1 tsp vinegar','Pinch of salt','1 egg white, lightly beaten, to seal','Neutral oil for deep-frying','300 g ricotta, well drained','75 g icing sugar','40 g mini chocolate chips','25 g chopped pistachios','½ tsp vanilla extract','Icing sugar, to dust'],steps:['Mix the flour, caster sugar and salt in a bowl. Rub in the cold butter until the mixture resembles fine breadcrumbs.','Add the egg yolk, vinegar and most of the water. Mix to a firm dough, adding the remaining water a little at a time only if needed. Knead briefly until smooth, wrap and chill for 30 minutes.','Roll the dough very thinly on a lightly floured surface. Cut circles about 10 cm wide, then wrap each around a lightly oiled metal cannoli tube. Brush one edge with egg white and press firmly to seal.','Heat oil in a deep, heavy pan, never more than one-third full, to 170–175°C. Fry the shells in small batches for about 1–2 minutes until blistered and golden. Use metal tongs, keep the tubes away from the pan sides and never leave hot oil unattended. Drain on a rack and allow to cool before carefully sliding off the tubes.','Beat the drained ricotta with the icing sugar and vanilla until smooth. Fold in the chocolate chips. Keep the filling chilled until needed.','Pipe the ricotta filling into both ends of each completely cooled shell. Dip the ends in chopped pistachios, dust with icing sugar and serve soon after filling so the shells stay crisp.'],tags:['flour','ricotta','icing sugar','chocolate','pistachio'],fact:'Traditional Sicilian cannoli are fried pastry tubes filled with sweetened ricotta. The word cannoli is the plural of cannolo, meaning a little tube.'}
,{id:'sweet-welsh-cakes',name:'Welsh Cakes',region:'Wales',time:25,servings:8,image:appImage('images/food/sweet-welsh-cakes.jpg'),intro:'Soft little griddle cakes with sultanas and a light sugar finish. No oven needed.',chefTip:'Keep the heat medium-low so the centres cook before the outside gets too dark. They are lovely warm, with no filling needed.',ingredients:['225 g self-raising flour','½ tsp mixed spice (optional)','75 g cold butter or baking spread','50 g caster sugar, plus a little to dust','50 g sultanas','1 egg','1–2 tbsp milk, only if needed'],steps:['Tip the flour and mixed spice into a bowl. Rub in the butter until the mixture looks like fine crumbs.','Stir in the sugar and sultanas. Add the egg and mix to a soft dough, adding a splash of milk only if it feels dry.','Roll out on a lightly floured surface to about 1 cm thick. Cut into rounds with a glass or cutter.','Warm a lightly greased heavy frying pan or flat griddle over medium-low heat. Cook in batches for about 3–4 minutes on each side until golden and cooked through.','Dust lightly with sugar and serve warm or cooled.'],tags:['flour','butter','sugar','sultanas','egg'],fact:'Welsh cakes are traditionally cooked on a bakestone or griddle rather than baked in an oven. A heavy frying pan works well at home.'}
,{id:'sweet-shortbread',name:'Three-Ingredient Scottish Shortbread',region:'Scotland',time:35,servings:16,image:appImage('images/food/sweet-shortbread.jpg'),intro:'Buttery, crumbly biscuits made with three everyday ingredients.',chefTip:'A little rice flour can make the texture especially delicate, but plain flour works perfectly well and keeps the shopping list short.',ingredients:['200 g plain flour','125 g softened butter','60 g caster sugar, plus a little to sprinkle'],steps:['Heat the oven to 160°C conventional / 140°C fan. Line a baking tray with baking paper.','Beat the butter and sugar until creamy. Mix in the flour until a soft dough forms; bring it together gently with your hands.','Press into a round or rectangle about 1 cm thick, or roll and cut into fingers. Prick the top lightly with a fork.','Bake for 20–25 minutes until set and only lightly golden at the edges. Shortbread should stay pale.','Sprinkle with a little sugar while warm, then leave on the tray to cool and firm up.'],tags:['flour','butter','sugar'],fact:'Traditional shortbread is often remembered by a simple ratio: three parts flour, two parts butter and one part sugar by weight.'}
,{id:'sweet-brigadeiros',name:'Brazilian Chocolate Brigadeiros',region:'Brazil',time:25,servings:18,image:appImage('images/food/sweet-brigadeiros.jpg'),intro:'Soft chocolate fudge truffles rolled in sprinkles. Just a few ingredients make a generous batch.',chefTip:'Use a low heat and keep stirring so the mixture does not catch. Lightly butter your hands before rolling once the mixture is cool.',ingredients:['1 x 397 g tin sweetened condensed milk','2 tbsp cocoa powder','1 tbsp butter','Chocolate sprinkles for coating'],steps:['Put the condensed milk, cocoa and butter in a non-stick saucepan. Stir over low heat until the cocoa dissolves.','Keep stirring gently for about 10–15 minutes, until the mixture is very thick and you can briefly see the bottom of the pan when you drag the spoon through it.','Scrape into a lightly buttered plate and leave to cool completely. Chill briefly if it is still too soft to handle.','Butter your hands lightly and roll teaspoonfuls into small balls. Roll each in chocolate sprinkles.','Place in small paper cases if you have them, and keep chilled until serving.'],tags:['condensed milk','cocoa','butter','chocolate sprinkles'],fact:'Brigadeiros are a much-loved Brazilian party sweet, especially at birthdays. The classic version uses condensed milk, cocoa and butter.'}
,{id:'sweet-coconut-ladoo',name:'Easy Indian Coconut Ladoo',region:'India',time:20,servings:12,image:appImage('images/food/sweet-coconut-ladoo.jpg'),intro:'Little coconut sweets that need no oven and only a handful of ingredients.',chefTip:'Desiccated coconut and condensed milk make this a simple, budget-friendly version. Add the milk gradually because brands and coconut dryness vary.',ingredients:['200 g desiccated coconut, plus extra for rolling','150 g sweetened condensed milk, approximately','¼ tsp ground cardamom (optional)'],steps:['Keep a few tablespoons of coconut aside for coating. Put the rest in a bowl with the cardamom, if using.','Add most of the condensed milk and mix. Add a little more only until the mixture holds together when pressed.','Lightly grease your hands. Take small spoonfuls and roll into bite-sized balls.','Roll each ball in the reserved coconut and place on a plate.','Chill for 20–30 minutes to firm up. Keep refrigerated in a covered container.'],tags:['desiccated coconut','condensed milk','cardamom'],fact:'Ladoo (also spelled laddu) is a family of round sweets made in many regions of India, with ingredients and traditions varying widely.'}
];

const seenRecipeIds = new Set<string>();
const seenRecipeNames = new Set<string>();
const data = [...recipeData, ...sweetTreats].filter((recipe) => {
  const id = String(recipe.id || '').trim().toLowerCase();
  const name = String(recipe.name || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  if (!id || !name || seenRecipeIds.has(id) || seenRecipeNames.has(name)) return false;
  seenRecipeIds.add(id);
  seenRecipeNames.add(name);
  return true;
});
const nav = [
  ['home', 'Home'],
  ['heart', 'Heart of Red'],
  ['budget', 'Budget Kitchen'],
  ['community', 'Community & Music'],
  ['tips', 'Tips & How To’s'],
  ['grow', 'Grow Your Own'],
  ['laughs', 'The Laughs'],
  ['discover', 'Recipes'],
  ['sweets', 'Baking & Sweets'],
  ['ingredients', 'Ingredients'],
  ['places', 'Explore'],
  ['book', 'Cookbook'],
  ['assistant', 'AI Helper'],
  ['live', 'Live Voice'],
  ['saved', 'My Recipe Box'],
  ['gallery', 'Gallery'],
  ['about', 'Save & Help'],
  ['feedback', 'Feedback'],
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
    { title: 'The substitution trick: match the job, not the ingredient', intro: 'When you are missing an ingredient, ask what it does in the recipe. Is it there for moisture, richness, structure, acidity, sweetness or crunch?', steps: ['For moisture in many savoury dishes, try stock, water, tomato, milk or plain yoghurt depending on the flavour.', 'For acidity, use lemon juice or vinegar a little at a time.', 'For creaminess, try plain yoghurt, blended beans, coconut milk or a small amount of cheese where suitable.', 'For crunch, consider toasted breadcrumbs, seeds, nuts or crisp vegetables.', 'For thickening, use a little cornflour slurry, mashed potato, blended beans or a flour-based roux as appropriate.'], fact: 'Substitutions are not always one-for-one. Add gradually and taste as you go.' },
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
    { title: 'Cool and store leftovers safely', intro: 'Good storage protects both the food and the effort that went into cooking it.', steps: ['Get perishable food into the fridge promptly; do not leave it sitting out for hours.', 'Divide large amounts into shallow containers so they cool more quickly.', 'Keep the fridge at 5°C or colder and the freezer around -18°C.', 'As a general UK household guide, use refrigerated leftovers within 48 hours unless reliable food-specific guidance says otherwise.', 'Reheat leftovers until steaming hot throughout and only reheat once. Follow stricter guidance for particular foods.'], fact: 'A crowded fridge can struggle to stay cold. Leave space for cool air to circulate.' },
    { title: 'Rice deserves special care', intro: 'Cooked rice can contain spores that survive cooking. If it is left warm for too long, bacteria can multiply and produce toxins.', steps: ['Cool rice as quickly as possible, ideally within one hour.', 'Divide it into shallow portions rather than leaving a large warm pot on the counter.', 'Refrigerate promptly and use within 24 hours, following UK Food Standards Agency advice.', 'Reheat only once, until steaming hot all the way through.', 'If rice has been left at room temperature for too long, do not rely on smell or appearance; discard it.'], fact: 'Fried rice is often made with chilled rice because the grains are drier and separate more easily. Safety comes from quick cooling and cold storage, not from leaving rice out overnight.' }
  ]},
  { id: 'store-smarter', number: '05', title: 'Keep It Fresh: Storage & Freezer Know-How', subtitle: 'Make ingredients last longer and waste less.', guides: [
    { title: 'Give herbs the right treatment', intro: 'Soft herbs and woody herbs behave differently. A single storage trick will not suit every bunch.', steps: ['Treat parsley and coriander like a small bouquet: trim the stems, stand them in a little water and loosely cover if there is room in the fridge.', 'Alternatively wrap soft herbs in a barely damp paper towel and keep them in a container in the fridge.', 'Keep woody herbs such as rosemary and thyme loosely wrapped and refrigerated.', 'Wash herbs close to use, or dry them thoroughly before storing; excess moisture encourages decay.', 'Chop and freeze surplus herbs in small portions for cooked dishes.'], fact: 'Basil is often happier at cool room temperature than in a very cold fridge, where its leaves can darken.' },
    { title: 'Freeze food so it is easy to use', intro: 'The freezer works best when food is portioned, sealed and labelled.', steps: ['Freeze food while it is still in good condition, not after it has started to spoil.', 'Use freezer-safe containers or bags and remove excess air where practical.', 'Freeze in meal-sized portions so you only defrost what you need.', 'Label the food and date it. Keep a simple freezer list on the fridge door.', 'Defrost safely in the fridge or use a microwave defrost setting, then cook promptly.'], fact: 'Flat bags of soup, sauce or cooked beans stack neatly and thaw faster than deep solid blocks.' },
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
    { title: 'Make breadcrumbs and use every crumb', intro: 'Dry bread can still be useful. Mouldy bread is different and should be thrown away whole.', steps: ['Tear dry bread into pieces and pulse into crumbs, or grate it carefully.', 'Toast crumbs in a little oil or butter with herbs for a crunchy topping.', 'Use plain crumbs to coat vegetables or make a savoury bake.', 'Freeze extra dry crumbs in a labelled airtight container.', 'If bread shows mould, discard the whole loaf because mould can spread beyond what you can see.'], fact: 'Fresh breadcrumbs and dry breadcrumbs behave differently in recipes. Fresh crumbs hold moisture; dry crumbs add crispness.' }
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
    { title: 'Why resting meat matters', intro: 'After cooking, the juices and heat inside a piece of meat are still moving. A short rest can make carving easier and reduce juice loss.', steps: ['Cook meat to a safe internal temperature using a food thermometer where appropriate.', 'Move it to a clean plate or board, not the one used for raw meat.', 'Rest larger cuts loosely covered for an appropriate time.', 'Keep food hot while resting and do not leave it at room temperature for extended periods.', 'Slice across the grain where suitable for a more tender bite.'], fact: 'Resting improves texture, but it is not a substitute for cooking meat safely.' },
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
    { title: 'Grow garlic from a clove', intro: 'Garlic is a slow crop that can grow in a deep pot or a garden bed with good drainage.', steps: ['Buy planting garlic or suitable healthy bulbs rather than relying on treated cooking bulbs.', 'Separate the cloves shortly before planting and keep their papery skins intact.', 'Plant each clove point-up at the depth and spacing recommended for your climate and variety.', 'Keep the soil weed-free and water during dry spells without waterlogging.', 'Harvest when the lower leaves turn yellow and dry; cure bulbs in an airy sheltered place.'], fact: 'Planting seasons vary by variety and climate; follow local supplier guidance for the best timing.' },
    { title: 'Make more plants from kitchen-friendly cuttings', intro: 'Some herbs can be propagated from healthy stems, giving you more plants for very little cost.', steps: ['Take a healthy, non-flowering stem from mint, basil or rosemary.', 'Remove leaves from the lower part of the stem.', 'Place the lower stem in clean water or a suitable propagation medium, depending on the herb.', 'Keep it bright but out of harsh direct sun and refresh water regularly if using water.', 'Pot up once roots are established and allow the plant to settle before harvesting.'], fact: 'Not every herb roots equally well in water; rosemary often roots more reliably in a propagation medium.' },
    { title: 'Compost scraps safely and use them well', intro: 'Composting can turn suitable plant scraps into a useful soil improver while reducing household waste.', steps: ['Use fruit and vegetable scraps, coffee grounds, tea leaves and dry leaves in a suitable compost system.', 'Balance moist green material with dry brown material such as torn cardboard or dry leaves.', 'Avoid meat, fish, dairy and cooked oily food in a basic open garden compost heap because they attract pests.', 'Keep the pile damp like a wrung-out sponge and turn it when practical.', 'Use finished, earthy-smelling compost as a soil improver, not as a complete substitute for potting compost.'], fact: 'Local council composting guidance may differ, especially for food-waste caddies and closed systems.' },
    { title: 'Save seeds from suitable crops', intro: 'Seed saving can be rewarding, but not every vegetable produces seed that grows true to the parent plant.', steps: ['Start with open-pollinated or heirloom varieties rather than F1 hybrids if you want similar offspring.', 'Choose healthy, disease-free plants and allow seed heads or pods to mature fully.', 'Dry seeds thoroughly before storing them.', 'Label each packet with crop, variety and harvest year.', 'Store in a cool, dry, dark place and test older seed with a small germination trial.'], fact: 'Seeds from F1 hybrid plants may grow, but the next generation can vary considerably.' },
    { title: 'Grow food through the seasons', intro: 'A small growing calendar helps you choose crops suited to the weather rather than fighting the season.', steps: ['In cooler months, look at hardy leaves, broad beans and garlic where locally suitable.', 'In spring, start salad leaves, radishes, peas and herbs as temperatures allow.', 'In warm months, grow tomatoes, beans, courgettes and herbs with regular watering.', 'In autumn, consider hardy leaves, garlic and crops suited to overwintering in your area.', 'Use local seed packets and climate guidance because sowing dates differ by region and microclimate.'], fact: 'A sheltered balcony can be warmer than an exposed garden, while a shaded courtyard can be much cooler.' },
    { title: 'Keep pests away without harming pollinators', intro: 'Check plants regularly and use the least disruptive control that works.', steps: ['Inspect the underside of leaves and new shoots before pests spread.', 'Remove small numbers of aphids by hand or with a gentle water spray where appropriate.', 'Encourage biodiversity with suitable flowers and avoid disturbing beneficial insects.', 'Use barriers such as mesh where they suit the crop and allow ventilation.', 'If using any garden treatment, check the label, crop approval, timing and pollinator warnings exactly.'], fact: 'Ladybirds, hoverfly larvae and lacewings are natural predators of aphids.' },
    { title: 'How can you cut mustard?', intro: 'A little kitchen wordplay belongs in a cookbook — and mustard greens really can be cut for repeated harvests.', steps: ['Grow mustard greens in a container or bed with moist, fertile soil.', 'When leaves are large enough to use, cut a few outer leaves with clean scissors.', 'Leave the central growing point intact so the plant can produce more leaves.', 'Harvest young leaves for a milder flavour; older leaves become stronger and pepperier.', 'Sow small batches at intervals and protect plants from pests such as flea beetles.'], fact: 'The phrase “cut the mustard” means to meet the required standard. In the garden, cut the outer leaves and let the plant keep growing.' }
  ]},
  { id: 'ingredient-encyclopedia', number: '14', title: 'The Ingredient Encyclopedia', subtitle: 'A growing A–Z guide to choosing, storing, preparing and substituting everyday ingredients.', guides: [
    { title: 'Beans and lentils', intro: 'Affordable pantry staples with different textures and cooking needs.', steps: ['Rinse dried pulses and check for debris.', 'Soak beans when the packet or variety recommends it; lentils often need no soaking.', 'Cook dried kidney beans thoroughly according to trusted food-safety guidance; never use slow-cooker-only cooking for raw kidney beans.', 'Drain and rinse canned beans if you want to reduce their salty liquid.', 'Add acidic ingredients near the end if pulses are taking a long time to soften.'], fact: 'Different lentils cook at different speeds: red lentils soften quickly, while green and brown lentils tend to hold their shape.' },
    { title: 'Herbs and spices', intro: 'Learn when to use fresh herbs, dried herbs and whole spices.', steps: ['Use dried herbs earlier in cooking so they have time to soften and release flavour.', 'Add delicate fresh herbs near the end for a brighter aroma.', 'Toast whole spices briefly in a dry pan where appropriate, watching closely so they do not burn.', 'Store spices airtight, away from heat, light and steam.', 'Smell older spices before using; replace them when their aroma has faded.'], fact: 'Ground spices generally lose their aroma faster than whole spices.' },
    { title: 'Flour, grains and rice', intro: 'A quick guide to the pantry ingredients that form the base of countless dishes.', steps: ['Choose flour according to the job: plain, bread, self-raising or wholemeal.', 'Keep flour dry and sealed; follow pack guidance for wholegrain flours.', 'Rinse rice only when appropriate to the dish and the packet directions.', 'Use the correct water ratio and cooking method for the rice variety.', 'Cool cooked rice quickly and refrigerate promptly; reheat only once until steaming hot.'], fact: 'Rice varieties differ in starch and texture, so one cooking method does not suit every type.' }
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

function App() {
  const [authUser, setAuthUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) console.warn('Could not restore Supabase session:', error.message);
      setAuthUser(data.session?.user ?? null);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthUser(session?.user ?? null);
      setAuthLoading(false);
    });
    return () => { alive = false; subscription.unsubscribe(); };
  }, []);
  const [favoriteMusicOpen, setFavoriteMusicOpen] = useState(true);
  const [favoriteMusicSize, setFavoriteMusicSize] = useState<'tiny' | 'small' | 'large'>('tiny');
  const [favoriteMusicWidth, setFavoriteMusicWidth] = useState(216);
  const [favoriteMusicHeight, setFavoriteMusicHeight] = useState(270);
  const [favoriteMusicPosition, setFavoriteMusicPosition] = useState<{ x: number; y: number } | null>(null);
  const [favoriteMusicPrefsReady, setFavoriteMusicPrefsReady] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);
  const [musicReady, setMusicReady] = useState(false);
  const [musicPlaylist, setMusicPlaylist] = useState('cooking');
  const [musicPosition, setMusicPosition] = useState<{ x: number; y: number } | null>(null);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [installStatus, setInstallStatus] = useState('');
  const [installModalOpen, setInstallModalOpen] = useState(false);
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
  const musicDrag = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number } | null>(null);
  const favoriteMusicDrag = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number } | null>(null);
  const favoriteMusicResize = useRef<{ pointerId: number; startX: number; startY: number; width: number; height: number } | null>(null);
  const favoriteMusicFrame = useRef<HTMLIFrameElement | null>(null);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('little-red-favourite-music-v1') || 'null');
      if (saved && typeof saved === 'object') {
        if (Number.isFinite(saved.width)) setFavoriteMusicWidth(Math.max(150, Math.min(window.innerWidth - 16, saved.width)));
        if (Number.isFinite(saved.height)) setFavoriteMusicHeight(Math.max(120, Math.min(window.innerHeight - 16, saved.height)));
        if (Number.isFinite(saved.x) && Number.isFinite(saved.y)) setFavoriteMusicPosition({
          x: Math.max(0, Math.min(window.innerWidth - 150, saved.x)),
          y: Math.max(0, Math.min(window.innerHeight - 120, saved.y))
        });
        if (saved.open === false) setFavoriteMusicOpen(false);
      }
    } catch {}
    setFavoriteMusicPrefsReady(true);
  }, []);
  useEffect(() => {
    if (!favoriteMusicPrefsReady) return;
    try {
      localStorage.setItem('little-red-favourite-music-v1', JSON.stringify({
        width: favoriteMusicWidth, height: favoriteMusicHeight,
        x: favoriteMusicPosition?.x ?? null, y: favoriteMusicPosition?.y ?? null,
        open: favoriteMusicOpen
      }));
    } catch {}
  }, [favoriteMusicPrefsReady, favoriteMusicWidth, favoriteMusicHeight, favoriteMusicPosition, favoriteMusicOpen]);
  useEffect(() => {
    const tryStartWithSound = () => {
      const target = favoriteMusicFrame.current?.contentWindow;
      if (!target) return;
      target.postMessage(JSON.stringify({ event: 'command', func: 'unMute', args: [] }), '*');
      target.postMessage(JSON.stringify({ event: 'command', func: 'playVideo', args: [] }), '*');
    };
    const unlockOnFirstInteraction = () => tryStartWithSound();
    const retry = window.setTimeout(tryStartWithSound, 1200);
    window.addEventListener('pointerdown', unlockOnFirstInteraction, { once: true, capture: true });
    window.addEventListener('keydown', unlockOnFirstInteraction, { once: true, capture: true });
    return () => {
      window.clearTimeout(retry);
      window.removeEventListener('pointerdown', unlockOnFirstInteraction, true);
      window.removeEventListener('keydown', unlockOnFirstInteraction, true);
    };
  }, []);
  const musicPlaylists = {
    love: { title: 'Love Songs By LittleRedBigSmile', id: 'PLP6Bh2QOhlDM', url: 'https://www.youtube.com/playlist?list=PLP6Bh2QOhlDM' },
    puff: { title: 'Puff On This! Playlist By LittleRedBigSmile', id: 'PLL6ycCI-V4bw', url: 'https://www.youtube.com/playlist?list=PLL6ycCI-V4bw' },
    beats: { title: 'Instrumentals & Beats By LittleRedBigSmile', id: 'PLJFApLzOaNXQ', url: 'https://www.youtube.com/playlist?list=PLJFApLzOaNXQ' },
    cooking: { title: 'Red’s Original Music', id: 'PLJjpSU2JUfak', url: 'https://www.youtube.com/playlist?list=PLJjpSU2JUfak' },
    healing: { title: 'Healing Frequencies By LittleRedBigSmile', id: 'PLdsayy-nZWw8', url: 'https://www.youtube.com/playlist?list=PLdsayy-nZWw8' },
    christmas: { title: 'Red’s Original Christmas Songs', id: 'PLKPBHrxHnFNo', url: 'https://www.youtube.com/playlist?list=PLKPBHrxHnFNo' },
  };
  const activeMusicPlaylist = musicPlaylists[musicPlaylist as keyof typeof musicPlaylists];

  const welcomeBackLines = [
    "Lovely to see you again. What would you like to make today?",
    "Back for another little kitchen adventure? Let's do it.",
    "Your kitchen missed you. Fancy making something brilliant?",
    "Ready for another round of delicious mischief?",
    "Pull up a chair. There's always room for one more good idea.",
    "Back in the kitchen, where the good stuff happens!"
  ];
  const [welcomeBackLine] = useState(() => welcomeBackLines[Math.floor(Math.random() * welcomeBackLines.length)]);
  const welcomeName = String(authUser?.user_metadata?.full_name || authUser?.user_metadata?.name || authUser?.user_metadata?.display_name || "there").trim().split(/\\s+/)[0] || "there";
  const [heroSlide, setHeroSlide] = useState(0);
  const [page, setPage] = useState('home'),
    [gallery, setGallery] = useState<GalleryImage[]>([]),
    [galleryReady, setGalleryReady] = useState(false),
    [query, setQuery] = useState(''),
    [region, setRegion] = useState('All'),
    [likedIngredients, setLikedIngredients] = useState(() => { try { return localStorage.getItem('little-red-cookbook-liked-ingredients-v1') || ''; } catch { return ''; } }),
    [dislikedIngredients, setDislikedIngredients] = useState(() => { try { return localStorage.getItem('little-red-cookbook-disliked-ingredients-v1') || ''; } catch { return ''; } }),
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
    [language, setLanguage] = useState('en-GB'),
    [speechStatus, setSpeechStatus] = useState('Cloud voice service ready. No downloads required.'),
    [selectedVoice, setSelectedVoice] = useState(() => { try { const saved = localStorage.getItem('little-red-cookbook-voice-v1') || ''; const allowed = ['Aoede','Kore','Leda','Zephyr','Charon','Puck','Fenrir','Orus']; const selected = allowed.includes(saved) ? saved : 'Aoede'; if (selected !== saved) localStorage.setItem('little-red-cookbook-voice-v1', selected); return selected; } catch { return 'Aoede'; } }),
    [imagePrompt, setImagePrompt] = useState(''),
    [generatedImage, setGeneratedImage] = useState(''),
    [imageBusy, setImageBusy] = useState(false),
    [imageError, setImageError] = useState(''),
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
  const handsFreeRef = useRef(false);
  const askLockRef = useRef(false);
  const recognitionRef = useRef<any>(null);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const speechRequestRef = useRef(0);
  useEffect(() => {
    const timer = window.setInterval(() => setHeroSlide(current => (current + 1) % 7), 6500);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    try { localStorage.removeItem('little-red-cookbook-search-gateway-v1'); } catch {}
    readGalleryImages().then(setGallery).catch(() => setGallery([])).finally(() => setGalleryReady(true));
  }, []);
  useEffect(() => { try { localStorage.setItem('little-red-cookbook-saved-v1', JSON.stringify(saved)); } catch {} }, [saved]);
  useEffect(() => { try { localStorage.setItem('little-red-cookbook-liked-ingredients-v1', likedIngredients); } catch {} }, [likedIngredients]);
  useEffect(() => { try { localStorage.setItem('little-red-cookbook-disliked-ingredients-v1', dislikedIngredients); } catch {} }, [dislikedIngredients]);
  useEffect(() => { try { localStorage.setItem('little-red-cookbook-my-recipes-v1', JSON.stringify(myRecipes)); } catch {} }, [myRecipes]);
  useEffect(() => { try { localStorage.setItem('little-red-cookbook-chat-v1', JSON.stringify(chat.slice(-100))); } catch {} }, [chat]);
  useEffect(() => {
    try { localStorage.setItem('little-red-cookbook-memories-v1', JSON.stringify(memories)); } catch {}
  }, [memories]);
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
    setSpeechStatus('Cloud neural voices are ready. Speech is generated online; no voice packs are downloaded or stored on this device.');
    return () => {
      speechRequestRef.current += 1;
      if (voiceAudioRef.current) { voiceAudioRef.current.pause(); voiceAudioRef.current = null; }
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
        setTranslationStatus(code === 'en' ? 'Page language set to English.' : 'Page translated. Spoken reading uses the selected online neural voice.');
      });
    };
    (window as any).googleTranslateElementInit = () => {
      const google = (window as any).google;
      if (google?.translate?.TranslateElement) {
        new google.translate.TranslateElement({ pageLanguage:'en', includedLanguages:'es,fr,de,it,pt,nl,pl,ar,hi,zh-CN,ja,ko,ru,tr,sv,el,uk,vi,tl,sw,ur,bn,th,ro,fa', autoDisplay:false, layout:google.translate.TranslateElement.InlineLayout.SIMPLE }, 'google_translate_element');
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
    voiceAudioRef.current?.pause(); voiceAudioRef.current = null;
    setVoiceSpeaking(false); setPageAudioBusy(false); setSpeechStatus('Speech stopped.');
    if (handsFreeRef.current && !listening) window.setTimeout(() => mic(), 250);
  }
  function previewSelectedVoice() {
    void speakReply('Hello! This is a preview of your selected cloud neural voice. You can change the voice at any time.', language, true);
  }
  async function speakReply(text: string, locale = language, preview = false) {
    if (!voice && !handsFreeRef.current && !preview) return;
    const clean = String(text || '').trim().slice(0, 4200);
    if (!clean) return;
    const requestId = ++speechRequestRef.current;
    voiceAudioRef.current?.pause(); voiceAudioRef.current = null;
    setVoiceSpeaking(true); setSpeechStatus('Creating your spoken reply with the online neural voice service…');
    try {
      const response = await api.post('/api/tts', { text: clean, voice: selectedVoice, language: locale || 'en-GB' });
      if (requestId !== speechRequestRef.current) return;
      const encoded = String(response?.data?.audioBase64 || '');
      if (!encoded) throw new Error(response?.data?.error || 'The voice service returned no audio.');
      const binary = atob(encoded);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
      const audioUrl = URL.createObjectURL(new Blob([bytes], { type: response?.data?.mimeType || 'audio/wav' }));
      const audio = new Audio(audioUrl); voiceAudioRef.current = audio;
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        if (voiceAudioRef.current === audio) voiceAudioRef.current = null;
        setVoiceSpeaking(false); setPageAudioBusy(false); setSpeechStatus('Spoken reply finished.');
        if (handsFreeRef.current) window.setTimeout(() => mic(), 500);
      };
      audio.onerror = () => {
        URL.revokeObjectURL(audioUrl);
        if (voiceAudioRef.current === audio) voiceAudioRef.current = null;
        setVoiceSpeaking(false); setPageAudioBusy(false);
        setSpeechStatus('The online voice could not play. Check your connection and try again.');
        if (handsFreeRef.current) window.setTimeout(() => mic(), 900);
      };
      await audio.play();
    } catch (error: any) {
      if (requestId !== speechRequestRef.current) return;
      setVoiceSpeaking(false); setPageAudioBusy(false);
      setSpeechStatus(String(error?.message || 'The online voice service is temporarily unavailable.'));
      if (handsFreeRef.current) window.setTimeout(() => mic(), 900);
    }
  }
  function readTranslatedPage() {
    const pageCopy = document.querySelector('.app')?.cloneNode(true) as HTMLElement | null;
    pageCopy?.querySelectorAll('input,textarea,button,select,iframe,script,style').forEach(node => node.remove());
    const textToRead = (pageCopy?.textContent || document.body.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 12000);
    if (!textToRead) { setTranslationStatus('There is no page text to read yet.'); return; }
    const code = document.querySelector<HTMLSelectElement>('.goog-te-combo')?.value || 'en';
    const locale = code === 'pt' ? 'pt-BR' : code === 'zh-CN' ? 'zh-CN' : code === 'en' ? 'en-GB' : code;
    setLanguage(locale); setPageAudioBusy(true);
    setTranslationStatus('Reading this page with the selected online neural voice.');
    speakReply(textToRead, locale, true);
  }
    const preferenceFiltered = useMemo(
    () => filterRecipesByIngredientPreferences(data, likedIngredients, dislikedIngredients),
    [likedIngredients, dislikedIngredients]
  );
  const filtered = useMemo(
    () => preferenceFiltered.filter(
      r =>
        (region === 'All' || r.region.toLowerCase().includes(region.toLowerCase())) &&
        (r.name + ' ' + r.region + ' ' + r.tags.join(' ') + ' ' + r.ingredients.join(' '))
          .toLowerCase()
          .includes(query.toLowerCase())
    ),
    [region, query, preferenceFiltered]
  );
  const matches = useMemo(() => findIngredientMatches(data, ingredients), [ingredients]);
  function startNewChat() {
    const id = 'chat-' + Date.now() + '-' + Math.random().toString(36).slice(2,7);
    setActiveChatId(id);
    setChat([{ role: 'assistant', content: 'A fresh conversation, with your saved memories available when memory is switched on. What would you like to talk about?' }]);
    setInput('');
    setPage('assistant');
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
  function saveMemory() {
    const value = memoryDraft.trim();
    if (!value) return;
    if (memories.some(item => item.toLowerCase() === value.toLowerCase())) {
      setMemoryDraft('');
      return;
    }
    setMemories(current => [value, ...current].slice(0,100));
    setMemoryDraft('');
  }
  function removeMemory(value: string) {
    setMemories(current => current.filter(item => item !== value));
  }
  function clearSavedFavourites() {
    if (!window.confirm('Remove all cookbook favourites saved on this device? Your own recipes will not be deleted.')) return;
    setSaved([]);
  }
  function clearPersonalRecipes() {
    if (!window.confirm('Permanently delete all recipes you created in My Recipe Box on this device? This cannot be undone.')) return;
    setMyRecipes([]);
  }
  function clearIngredientPreferences() {
    if (!window.confirm('Clear all liked and avoided ingredient preferences on this device?')) return;
    setLikedIngredients('');
    setDislikedIngredients('');
  }
  function clearSavedMemories() {
    if (!window.confirm('Delete all saved memories from this browser on this device?')) return;
    setMemories([]);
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
    if (!window.confirm('Reset the saved neural voice choice to Jenny, British English?')) return;
    setSelectedVoice('en_GB-jenny_dioco-medium');
    try { localStorage.setItem('little-red-cookbook-voice-v1', 'en_GB-jenny_dioco-medium'); } catch {}
  }
  async function ask(text = input) {
    // AI is available to guests; signing in is optional and never blocks a conversation.
    if (!text.trim() || askLockRef.current) return;
    askLockRef.current = true;
    const msgs = [...chat, { role: 'user', content: text.trim() }];
    setChat(msgs);
    setInput('');
    setBusy(true);
    try {
      if (isImageGenerationCapabilityQuestion(text)) {
        const capabilityReply = 'Yes. I can create original images from your description and save successful creations to My Gallery. Tell me what you would like to see.';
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
        const imageResult = await api.post('/api/generate-image', { prompt: text.trim() });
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
      const memoryContext = memoryEnabled && memories.length
        ? [{ role: 'system', content: 'USER-APPROVED SAVED MEMORIES. Use these details only when relevant. Do not claim to remember anything beyond this list and the current conversation. The user can review or delete these memories in the Memory panel.\\n' + memories.map(item => '• ' + item).join('\\n') }]
        : [];
      const r = await api.post('/api/ask', { messages: [...memoryContext, ...msgs.slice(-24)], language });
      const answer =
        r.data?.answer ||
        'Tell me the outcome you want, and I’ll help break it into practical steps.';
      setChat(m => [...m, { role: 'assistant', content: answer }]);
      speakReply(answer);
    } catch (e) {
      // Keep technical diagnostics out of the public chat; record them for troubleshooting.
      console.error('Red AI request failed:', e);
      const errorMessage = 'I’m having trouble connecting right now. Please try again in a moment.';
      setChat(m => [...m, { role: 'assistant', content: errorMessage }]);
      speakReply(errorMessage);
    } finally {
      askLockRef.current = false;
      setBusy(false);
      setImageBusy(false);
      // The speech playback completion handler restarts the microphone after the reply is spoken.
    }
  }
  function chooseCameraPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;    if (!file.type.startsWith('image/')) { alert('Please choose an image from your camera or gallery.'); return; }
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
    try {
      const r = await api.post('/api/generate-image', { prompt: imagePrompt.trim() });
      const data = r.data?.image;
      const mime = r.data?.mimeType || 'image/png';
      const dataUrl = r.data?.imageUrl || (typeof data === 'string' && data.startsWith('data:') ? data : data ? 'data:' + mime + ';base64,' + data : '');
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
    if (!SR) {
      alert('Voice input is not available in this browser. Try Chrome or use the keyboard.');
      return;
    }
    if (listening || busy) return;
    const rec = new SR();
    recognitionRef.current = rec;
    let heardSpeech = false;
    let canRetry = true;
    rec.lang = language;
    rec.continuous = false;
    rec.interimResults = false;
    rec.onstart = () => setListening(true);
    rec.onresult = (e: any) => {
      const transcript = String(e.results?.[0]?.[0]?.transcript || '').trim();
      if (transcript) {
        heardSpeech = true;
        setInput(transcript);
        ask(transcript);
      }
    };
    rec.onerror = (event: any) => {
      setListening(false);
      const error = String(event?.error || '');
      if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(error)) {
        canRetry = false;
        handsFreeRef.current = false;
        setHandsFree(false);
        setChat(current => [...current, {
          role: 'assistant',
          content: error === 'audio-capture'
            ? 'The microphone could not be accessed. Check that your microphone is connected and that this browser has permission to use it.'
            : 'Microphone permission is blocked. Allow microphone access for this site in your browser settings, then start hands-free conversation again.',
        }]);
      } else if (error && error !== 'no-speech') {
        canRetry = false;
        if (handsFreeRef.current) setChat(current => [...current, {
          role: 'assistant',
          content: 'Speech recognition stopped unexpectedly. You can try the microphone again or continue by typing.',
        }]);
      }
    };
    rec.onend = () => {
      setListening(false);
      if (recognitionRef.current === rec) recognitionRef.current = null;
      if (handsFreeRef.current && !heardSpeech && !busy && canRetry) window.setTimeout(() => mic(), 700);
    };
    try { rec.start(); }
    catch {
      canRetry = false;
      setListening(false);
      if (handsFreeRef.current) {
        handsFreeRef.current = false;
        setHandsFree(false);
      }
    }
  }
  function toggleHandsFree(enabled: boolean) {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (enabled && !SR) { alert('Live voice input is not supported by this browser. Try Chrome on Android, allow microphone access, or use typed chat.'); return; }
    handsFreeRef.current = enabled;
    setHandsFree(enabled);
    if (!enabled) {
      speechRequestRef.current += 1;
      recognitionRef.current?.stop?.();
      recognitionRef.current = null;
      voiceAudioRef.current?.pause();
      voiceAudioRef.current = null;
      setVoiceSpeaking(false);
      setListening(false);
    } else {
      window.setTimeout(() => mic(), 250);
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
          {r.image ? <img src={r.image} alt={r.name} loading="lazy" decoding="async" onError={showFoodFallback} referrerPolicy="no-referrer" /> : <div className="photo-no-image" role="img" aria-label="No photograph saved for this personal recipe"><strong>YOUR RECIPE</strong><small>No photograph saved</small></div>}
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
  // The AI assistant, hands-free voice, saved recipes and local gallery are guest-accessible.
  // Signing in is only needed when someone deliberately opens the account page.
  const protectedPages: string[] = [];
  if (authLoading && (protectedPages.includes(page) || page === 'account')) {
    return <main style={{minHeight:'100vh',display:'grid',placeItems:'center',background:'#08090b',color:'#f5f0e9'}}>Checking your secure session…</main>;
  }
  if (page === 'account' || (protectedPages.includes(page) && !authUser)) {
    return <AuthScreen user={authUser} onContinue={() => setPage('home')} />;
  }
  return (
    <div className="app">
      <div className="ambient-lights" aria-hidden="true"><i/><i/><i/><i/></div>
      <header>
        <div className="brand-mark" aria-label="Little Red’s Big Cookbook app icon">
          <img src={appImage('images/cookbook-app-icon.svg')} alt="Little Red’s Big Cookbook" width="58" height="58" />
        </div>
        <div className="brand brand-wordmark" aria-label="Little Red’s Big Cookbook and AI Helper">
          <b>Little Red’s</b>
          <span>Big Cookbook</span>
          <small>BY LittleRedBigSmile · AND AI HELPER</small>
        </div>
        <nav role="tablist" aria-label="Main cookbook sections">
          {nav.map(n => (
            <button
              key={n[0]}
              type="button"
              role="tab"
              aria-selected={page === n[0]}
              aria-current={page === n[0] ? 'page' : undefined}
              className={page === n[0] ? 'on' : ''}
              onClick={() => {
                setPage(n[0]);
                setActive(null);
              }}
            >
              {n[1]}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <button type="button" className="install-app-button" onClick={handleInstall} aria-label="Install Little Red’s Big Cookbook">{installPrompt ? '↓ INSTALL APP' : '＋ INSTALL APP'}</button>
          <button type="button" className="account-link" onClick={() => setPage('account')}>{authUser ? 'MY ACCOUNT' : 'SIGN IN'}</button>
        </div>
      </header>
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
              <div className="install-modal-steps">
                <b>On Android</b>
                <ol>
                  <li>Open this page in Chrome or Brave.</li>
                  <li>Tap the browser’s three-dot menu (⋮).</li>
                  <li>Choose <b>Install app</b> or <b>Add to Home screen</b>, then confirm.</li>
                </ol>
                <p className="install-modal-note">If “Install app” is shown, that opens your phone’s real installation confirmation. The cookbook cover is used as its home-screen icon.</p>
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
          <button type="button" onClick={() => { voiceAudioRef.current?.pause(); voiceAudioRef.current = null; setPageAudioBusy(false); setVoiceSpeaking(false); setTranslationStatus('Page reading stopped.'); }}>STOP</button>
        </div>
        <small role="status">{translationStatus}</small>
      </section>
      {installStatus && <div className="install-status" role="status"><span>{installStatus}</span><button type="button" onClick={() => setInstallStatus('')} aria-label="Dismiss install message">×</button></div>}
      <section
        className={'red-favourite-music size-' + favoriteMusicSize + (favoriteMusicOpen ? ' is-open' : ' is-minimized')}
        style={{ width: favoriteMusicWidth + 'px', height: favoriteMusicHeight + 'px', ...(favoriteMusicPosition ? { left: favoriteMusicPosition.x, top: favoriteMusicPosition.y, right: 'auto', bottom: 'auto' } : {}) }}
        aria-label="Movable and touch-resizable favourite background music player"
        onPointerMove={e => {
          const resize = favoriteMusicResize.current;
          if (resize && resize.pointerId === e.pointerId) {
            setFavoriteMusicWidth(Math.max(150, Math.min(window.innerWidth - 16, resize.width + e.clientX - resize.startX)));
            setFavoriteMusicHeight(Math.max(120, Math.min(window.innerHeight - 16, resize.height + e.clientY - resize.startY)));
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
        <div className="red-favourite-music-heading"
          onPointerDown={e => { if ((e.target as HTMLElement).closest('button')) return; const rect = e.currentTarget.parentElement!.getBoundingClientRect(); favoriteMusicDrag.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, originX: rect.left, originY: rect.top }; e.currentTarget.parentElement!.setPointerCapture(e.pointerId); e.preventDefault(); }}
        >
          <span><b>A COUPLE OF MY FAVOURITE ONES</b><small>DRAG TO MOVE</small></span>
          <div className="red-favourite-music-actions">
            <button type="button" onPointerDown={e => e.stopPropagation()} onClick={() => { setFavoriteMusicSize('tiny'); setFavoriteMusicWidth(180); setFavoriteMusicHeight(150); }} aria-label="Make music player tiny">S</button>
            <button type="button" onPointerDown={e => e.stopPropagation()} onClick={() => { setFavoriteMusicSize('small'); setFavoriteMusicWidth(240); setFavoriteMusicHeight(210); }} aria-label="Make music player small">M</button>
            <button type="button" onPointerDown={e => e.stopPropagation()} onClick={() => { setFavoriteMusicSize('large'); setFavoriteMusicWidth(Math.min(340, window.innerWidth - 16)); setFavoriteMusicHeight(300); }} aria-label="Make music player large">L</button>
            <button type="button" onPointerDown={e => e.stopPropagation()} onClick={() => setFavoriteMusicHeight(h => Math.max(120, h - 40))} aria-label="Make video window shorter">↕−</button>
            <button type="button" onPointerDown={e => e.stopPropagation()} onClick={() => setFavoriteMusicHeight(h => Math.min(window.innerHeight - 16, h + 40))} aria-label="Make video window taller">↕+</button>
            <button type="button" onPointerDown={e => e.stopPropagation()} onClick={() => setFavoriteMusicOpen(false)} aria-label="Minimise Red’s favourite music player">−</button>
          </div>
        </div>
        <iframe
          ref={favoriteMusicFrame}
          title="Red’s two favourite background tracks"
          src={'https://www.youtube-nocookie.com/embed/nxWqswMOoDE?playlist=nxWqswMOoDE%2C2L-8AEAJ1FY&loop=1&autoplay=1&mute=0&controls=1&playsinline=1&rel=0&enablejsapi=1&origin=' + encodeURIComponent(window.location.origin)}
          allow="autoplay; encrypted-media; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          onLoad={() => {
            const target = favoriteMusicFrame.current?.contentWindow;
            if (target) {
              target.postMessage(JSON.stringify({ event: 'command', func: 'unMute', args: [] }), '*');
              target.postMessage(JSON.stringify({ event: 'command', func: 'playVideo', args: [] }), '*');
            }
          }}
        />
        <small className="red-favourite-music-note">Music tries to start with sound as soon as the cookbook opens. If your browser blocks sound, tap anywhere on the page once; you can mute or pause it with the YouTube controls.</small>
        <div className="red-favourite-music-resize" role="button" aria-label="Drag to resize the music window" onPointerDown={e => { e.stopPropagation(); const rect = e.currentTarget.parentElement!.getBoundingClientRect(); favoriteMusicResize.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, width: rect.width, height: rect.height }; e.currentTarget.parentElement!.setPointerCapture(e.pointerId); e.preventDefault(); }} />
      </section>
      {!favoriteMusicOpen && <button type="button" className="red-favourite-music-toggle" onClick={() => setFavoriteMusicOpen(true)}>♥ MUSIC</button>}
      {musicReady && <div className={'global-music-player' + (musicOpen ? ' is-open' : ' is-minimized')} style={musicPosition ? { left: musicPosition.x, top: musicPosition.y, right: 'auto', bottom: 'auto' } : undefined} aria-label="Movable and resizable YouTube music player">
        <div className="global-music-heading" onPointerDown={e => { if ((e.target as HTMLElement).closest('button')) return; const rect = e.currentTarget.parentElement!.getBoundingClientRect(); musicDrag.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, originX: rect.left, originY: rect.top }; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={e => { const drag = musicDrag.current; if (!drag || drag.pointerId !== e.pointerId) return; const x = Math.max(0, Math.min(window.innerWidth - 120, drag.originX + e.clientX - drag.startX)); const y = Math.max(0, Math.min(window.innerHeight - 90, drag.originY + e.clientY - drag.startY)); setMusicPosition({ x, y }); }} onPointerUp={e => { if (musicDrag.current?.pointerId === e.pointerId) musicDrag.current = null; }} onPointerCancel={() => { musicDrag.current = null; }}><span>⠿ &nbsp;♫ {activeMusicPlaylist.title} · DRAG TO MOVE</span><button type="button" onPointerDown={e => e.stopPropagation()} onClick={() => setMusicOpen(false)} aria-label="Minimise music player">MINIMISE −</button></div>
        <iframe title={activeMusicPlaylist.title + ' playlist'} src={'https://www.youtube-nocookie.com/embed/videoseries?list=' + activeMusicPlaylist.id} allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen></iframe>
        <a className="global-music-songlist" href={activeMusicPlaylist.url} target="_blank" rel="noopener noreferrer">VIEW SONGS & CHOOSE A TRACK ↗</a>
      </div>}
      <button type="button" className="global-music-toggle" aria-expanded={musicOpen} onClick={() => { if (!musicReady) setMusicReady(true); setMusicOpen(current => !current); }}>♫ {musicOpen ? 'HIDE PLAYER' : 'MUSIC PLAYER'}</button>
      <div className="always-ai" role="region" aria-label="Quick access to Red’s AI Helper">
        <div className="always-ai-label"><Sparkles size={17}/><span><b>RED’S AI HELPER</b><small>Recipes · cooking help · everyday answers · creative ideas</small></span></div>
        <form className="always-ai-form" onSubmit={e => { e.preventDefault(); const question = dockInput.trim(); if (!question || busy) return; setDockInput(''); setActive(null); setPage('assistant'); ask(question); }}>
          <input aria-label="Ask Red’s AI Helper" value={dockInput} onChange={e => setDockInput(e.target.value)} placeholder="Ask Red’s AI Helper anything…" />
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
          <section className="opening-slideshow" aria-label="Featured cookbook and food photography">
            <div className="opening-slide-frame">
              {[
                { image: appImage('images/cookbook-cover-original.png'), title: 'Little Red’s Big Cookbook', eyebrow: 'THE ORIGINAL EDITION', copy: 'A beautiful collection of food, ideas and inspiration by LittleRedBigSmile.', recipe: null, cover: true },
                { image: appImage('images/food/photo-1739790397103-f1736c44235a.webp'), title: 'Homemade Lasagne', eyebrow: 'COMFORT FOOD · ITALIAN-INSPIRED', copy: 'Layers of pasta, rich tomato sauce and a golden baked top.', recipe: null, cover: false },
                { image: appImage('images/food/photo-1696177004990-d565c634f935.webp'), title: 'Prawn Pasta', eyebrow: 'FRESHLY PREPARED · SEAFOOD', copy: 'A colourful pasta dish with prawns, ready for a lovely meal.', recipe: null, cover: false },
                { image: appImage('images/food/photo-1630564510761-a560db92a09b.webp'), title: 'Roast Chicken', eyebrow: 'A FAMILY FAVOURITE', copy: 'Golden roast chicken, photographed as a real finished dish.', recipe: null, cover: false },
                { image: appImage('images/food/photo-1673021889619-0677506b56ac.webp'), title: 'Homemade Tomato Soup', eyebrow: 'SIMPLE · COMFORTING · BUDGET-FRIENDLY', copy: 'A warming bowl made for dipping, sharing and enjoying.', recipe: null, cover: false }
              ].map((slide, index) => (
                <div key={index} className={'opening-slide ' + (heroSlide === index ? 'is-active' : '')} aria-hidden={heroSlide !== index}>
                  <img src={slide.image} onError={showFoodFallback} alt={slide.cover ? 'Original Little Red’s Big Cookbook cover by LittleRedBigSmile' : ('creator' in slide && slide.creator) ? slide.title + ', photograph of cookbook creator LittleRedBigSmile' : slide.title} className={slide.cover ? 'slide-cover-image' : ''} fetchPriority={index === 0 ? 'high' : 'auto'} decoding="async"/>
                  <div className="opening-slide-shade"/>
                  <div className="opening-slide-caption">
                    <small>{slide.eyebrow}</small><h2>{slide.title}</h2><p>{slide.copy}</p>
                    {slide.recipe && <button className="slide-cta" onClick={() => { setActive(slide.recipe); setServings(slide.recipe.servings); }}>VIEW THIS RECIPE <span>↗</span></button>}
                    {slide.cover && <button className="slide-cta" onClick={() => setPage('book')}>EXPLORE THE COOKBOOK <span>↗</span></button>}
                  </div>
                </div>
              ))}
              <div className="opening-slide-controls">
                <button type="button" aria-label="Previous slide" onClick={() => setHeroSlide(current => (current + 4) % 5)}>‹</button>
                <div className="opening-slide-dots">{Array.from({length:5}, (_, index) => <button key={index} type="button" aria-label={'Show slide ' + (index + 1)} className={heroSlide === index ? 'active' : ''} onClick={() => setHeroSlide(index)}/>)}</div>
                <button type="button" aria-label="Next slide" onClick={() => setHeroSlide(current => (current + 1) % 5)}>›</button>
              </div>
            </div>
          </section>
          <section className="signature-cover">
            <div className="signature-copy">
              
              <div className="cookbook-welcome">
                <p className="cookbook-welcome-slogan">Hey Good Lookin! Let’s Get To Cooking!</p>
                <p className="cookbook-welcome-back">Welcome back, <strong>{welcomeName}</strong>! {welcomeBackLine}</p>
              </div>
              <div className="signature-overline"><span>THE LITTLE RED EDITION</span><b>NO. 01</b></div>
              <p className="signature-kicker">A COOKBOOK FROM MY KITCHEN TO YOURS</p>
              <h1>Good food.<br/><em>Big-hearted</em><br/>cooking.</h1>
              <p className="signature-description">Good, honest recipes, ideas for using what you have, and handy kitchen know-how. No set meal plans. Just plenty of ways to make something lovely with what’s already in your kitchen.</p>
              <div className="signature-actions">
                <button className="signature-primary" onClick={() => setPage('discover')}>OPEN THE COOKBOOK <span>↗</span></button>
                <button className="signature-link" onClick={() => setPage('ingredients')}>I’VE GOT INGREDIENTS <span>→</span></button>
                <button className="signature-save-link" onClick={() => setPage('about')}>SAVE TO MY HOME SCREEN <span>↓</span></button>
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
              <p>Now, let's get one thing straight: <strong>having less money does not mean you should have to live on instant noodles and call it a day.</strong> Top Ramen has its place, bless its little salty heart, but it doesn't need to become your entire food group. You deserve proper, satisfying, delicious meals too. A tight budget calls for imagination, not a lifetime sentence to the same packet dinner.</p>
              <p>That's what I want this cookbook to help with. Start with what you've got. Discover what those everyday ingredients can become. Find affordable ideas, explore flavours from different corners of the world, try something healthier, or make a little treat just because Tuesday needs cheering up. No rigid meal plan, no food snobbery and absolutely no judgement if your first attempt looks like it took a wrong turn on the way to the plate. I’ve certainly made meals that looked better in my imagination. Some of mine may yet testify.</p>
              <div className="red-letter-aside"><span>AND YOU DON'T HAVE TO FIGURE IT ALL OUT ALONE.</span><p>I know you might have your hands full while cooking, so I've installed a hands-free chat option with your AI Helper that I truly hope you find to be actually helpful. Ask it about ingredients, recipes, quantities, substitutions, cooking steps or the little kitchen mystery currently staring back at you. I wanted a helpful voice close by while your hands are busy doing the good stuff.</p></div>
              <p>One little thought to carry into the kitchen: the words you say to yourself matter. Try speaking to yourself as you would to someone you love. A gentle “I am learning”, “I am worthy of care”, or “I can take this one step at a time” is a kinder place to begin than criticism. These words are not magic spells or a substitute for practical care; they're a reminder that you deserve respect, especially from yourself.</p>
              <p>There's room here for healthier choices and weight-loss goals, too — approached with kindness, sensible information and no shame. Maybe you're learning to cook, feeding a family, cooking for one, stretching every penny, or simply trying to feel a bit better in yourself. Wherever you're starting from, I hope you find ideas that fit your real life, your tastes and your budget. You don't need a perfect kitchen or a perfect plan. You just need somewhere to begin.</p>
              <p>And because I am me, this couldn't be just recipes and sensible advice. There's music, because cooking with a favourite tune on can turn an ordinary evening into a tiny celebration. And don't worry — I'm not here to tell you what music to listen to, especially if it isn't mine! 😂 I'm simply inviting you to have a little look (or listen) around my own musical corner if you're curious.

I've added a few of my main playlists so you can watch or simply listen to my released music. And I've picked one of my personal favourites to welcome you in: it is set to start automatically with sound where your browser allows it, and you can mute, pause or resume it whenever you fancy. The other playlists never start by themselves — you choose those.

If you find a song you enjoy, I'd love it if you popped over to its video and left me a comment. Your feedback genuinely means a lot to me. I read and respond to every comment, so I hope I'll get to say hello to you in one of them soon.

And there’s a whole Laughs section, because onions make people cry enough already — a good laugh can help put things right. Expect food jokes, roasts, sketches and kitchen comedy for those moments when the saucepan is boiling over and your dignity has quietly left the building. Have a look around, make yourself at home, and enjoy whatever takes your fancy.</p>
              <p className="red-letter-personal">Now for the bit behind it all. I'm one person, making this happen with limited resources, no big company behind me and no bottomless budget. Just a phone, a stubborn streak, a head full of ideas and a heart that apparently didn't get the memo about keeping projects small. I've had to think creatively, learn as I go and find ways to build something meaningful with what I have. It isn't the size of the team or the money behind an idea that gives it heart. Sometimes it's simply one person deciding to give it a go — and refusing to let a small budget mean a small dream.</p>
              <p>I have put real thought, time and care into this original creation. I hope that shows in the details, and I hope you feel a little piece of me here with you. If this place helps you make a lovely meal for less, try something new, feel encouraged on your health journey, learn a useful trick, discover a song, or laugh so hard you forget what you walked into the kitchen for, then it has already done something worthwhile.</p>
              <p>I'm not here to tell you how to live. I just hope to leave you with a few more possibilities, a little encouragement and as many reasons to smile as I can manage. As I always say, “An attitude of gratitude will get you to a higher latitude.” And don't be giving me the thanks to the credit now — I don't mind if you do, don't get me wrong, but don't be trying to put too much cream on my tacos! Stay too blessed to be stressed, and keep on smiling.</p>
              <section aria-labelledby="meet-red-title" style={{margin:'34px 0',padding:'clamp(20px,4vw,38px)',border:'1px solid #8d4b58',borderRadius:22,background:'linear-gradient(145deg,#211317,#120f12)',color:'#fff'}}>
                <p style={{letterSpacing:'.16em',fontSize:11,fontWeight:800,color:'#f0a6ad'}}>A LITTLE MORE ABOUT THE GIRL BEHIND THE COOKBOOK</p>
                <h3 id="meet-red-title" style={{fontFamily:'Georgia,serif',fontSize:'clamp(30px,5vw,48px)',lineHeight:1.05,margin:'10px 0 18px'}}>Meet the girl<br/><em>behind the cookbook.</em></h3>
                <p>Right, so who is the girl behind all this, then? Well, I'm the person wearing rather a lot of hats behind the scenes! I'm a creator, developer, designer, YouTube creator and musician. I write and make my own music, build things, dream up ideas and generally find all sorts of ways to try to put a smile on somebody's face. I have other creative projects on the go too, but those can remain my little mysteries for now!</p>
                <p>This cookbook is one of the ways I get to bring all those interests together. It takes a lot of different skills, patience, problem-solving and a fair bit of figuring things out as I go. I'm not a big company with a big team and a bottomless budget. I'm one person who cared enough about an idea to keep working at it.</p>
                <p>And I hope you can feel that care when you use it. This is meant to be a deep dive, not just a quick look. So open your hearts and your eyes, have a proper look around, and make yourself at home.</p>
              </section>
              <section aria-labelledby="free-cookbook-title" style={{margin:'34px 0',padding:'clamp(20px,4vw,38px)',border:'1px solid #a36a46',borderRadius:22,background:'#191412',color:'#fff'}}>
                <p style={{letterSpacing:'.16em',fontSize:11,fontWeight:800,color:'#e9b98e'}}>A NOTE ABOUT KEEPING THIS FREE</p>
                <h3 id="free-cookbook-title" style={{fontFamily:'Georgia,serif',fontSize:'clamp(27px,4vw,40px)',lineHeight:1.1,margin:'10px 0 18px'}}>Made to enrich lives, not to make people pay.</h3>
                <p>I want to be really clear about something. I'm fully aware that I could charge for something like this. I know it has value, and I am not going to pretend that the time, effort and work that goes into creating and looking after it are worth nothing. Money helps keep the lights on and food in the home, just as it does for most people.</p>
                <p>But I deliberately chose not to charge people to use this cookbook. I want you to be able to come in, explore it, use it and enjoy it without having to pay me a penny. Unlimited use of the cookbook itself is not conditional on donating, joining a membership or buying anything. If money is tight, please don't feel you are being left out. That is one of the very reasons I want this to be available.</p>
                <p>What I'm really asking is simple: please give it a fair try. Enjoy it. If you feel like telling me what you think, I'd genuinely love to hear your feedback. Visit my YouTube channel, watch a video, listen to a song, join a livestream, share something that made you smile or tell somebody about a recipe you enjoyed. A new subscriber isn't just another number to me; it's another person joining my YouTube family. When I call you brother or sister, I mean it with affection.</p>
                <p>If you do have it on your heart and in your means to support me financially, I appreciate that more than I can easily put into words. You can explore my YouTube memberships, Super Thanks, Super Chats and shop through my channel. I also have different support options for people in the US and internationally, including Cash App and Buy Me a Coffee. There is absolutely no pressure, and none of those things is an entrance fee. Memberships also let me give something back through special stickers, live chats, shout-outs, community posts and sometimes a little creative surprise.</p>
                <p>And if you'd like to suggest merchandise you'd actually wear or use, please tell me. I love hearing community ideas and have already made things based on requests. But whether you ever spend a penny or not, you are welcome here. I didn't make this to get rich. I made it in the hope of enriching somebody else's day, kitchen or life. If it brings you something useful, a new idea or a good laugh, that means a great deal to me.</p>
                <p style={{fontFamily:'Georgia,serif',fontSize:22,color:'#f0b6bd',fontStyle:'italic'}}>Thank you for being here. Your company and your smile mean a great deal to me.</p>
              </section>
              <section aria-labelledby="power-one-title" style={{margin:'34px 0',padding:'clamp(20px,4vw,38px)',border:'1px solid #8d4b58',borderRadius:22,background:'linear-gradient(145deg,#211317,#100e11)',color:'#fff'}}>
                <p style={{letterSpacing:'.16em',fontSize:11,fontWeight:800,color:'#f0a6ad'}}>A THOUGHT FROM RED · MINDFULNESS OVER MINDLESSNESS</p>
                <h3 id="power-one-title" style={{fontFamily:'Georgia,serif',fontSize:'clamp(30px,5vw,48px)',lineHeight:1.05,margin:'10px 0 8px'}}>The Power of 1</h3>
                <p style={{fontSize:15,color:'#f0b6bd',letterSpacing:'.08em'}}>One thought. One feeling. One choice. One action. One life at a time.</p>
                <p>I read somewhere something along these lines: if you want the world outside of you to change, you should start by changing the world inside of you first. That's my way of putting the idea into words, rather than claiming those are somebody else's exact words. The thought is often associated with the wider idea that lasting change begins with the person looking back in the mirror. The Hermetic phrase “All is Mind” is also explored in <em>The Kybalion</em>, published in 1908 by the Three Initiates; I find that idea particularly meaningful. I'm giving the book its credit here, rather than pretending I can verify it as a direct quotation from the historical Hermes or Thoth.</p>
                <p>Now, back to what I was saying. I am under the firm belief that if you want anything to be better outside of yourself, you must start within yourself first. Inside your own mind is where so much of it starts. What you think matters. What you repeatedly tell yourself matters. What you say about yourself to yourself and to other people matters.</p>
                <p>And I'm not just talking about what you cook or eat. I'm talking about everything you consume: what you watch, what you listen to, what you read, the conversations you have, the thoughts you entertain and the words you put out into the world around you. Mindfulness over mindlessness, with every thought and choice. In my own humble little opinion, a better You starts with You.</p>
                <p>That better You isn't attained in one grand moment and then kept forever without effort. It's attained and maintained one thought, one choice, one decision and one action at a time, time after time, to the very best of your own known abilities. You don't need to become somebody else, and you don't need somebody outside of you to give you permission to begin. Give yourself a fair chance to become the very best version of You that you can be.</p>
                <p>It's the thought that counts. So make sure every one counts. Positive thoughts can encourage more constructive choices; those choices can lead to actions, and those actions can influence the results a person experiences. Nothing is guaranteed, and life can throw all sorts your way, but the way you choose to meet it can make a difference. The alternative is worth thinking about too: if you constantly feed yourself harsh, hopeless thoughts, how might that affect the way you feel, decide and act?</p>
                <h4 style={{fontFamily:'Georgia,serif',fontSize:25,margin:'26px 0 8px',color:'#f0b6bd'}}>The ripple effect</h4>
                <p>Think about a little pebble tossed into a pond. The ripple doesn't affect only the one spot where the pebble first landed. It travels outwards. Much like that, one kind word, one helpful action or one positive choice can reach further than the moment in which it began. You may never see all the places those ripples go.</p>
                <p>I also find the rice experiment an interesting conversation starter about thoughts, words and possible effects we may not immediately see. I am sharing it as something to think about, not presenting it as proof. What I do believe is that your thoughts and actions can affect other people and the world you help shape, sometimes in ways you cannot see with your own eyes.</p>
                <p>I do hope you find this encouraging. Whatever you're doing, thinking, feeling or creating, remember that it most likely has an effect beyond just you and your own day. You make a difference whether you believe it or not. So be the change you want to see in your own life. It starts with 1. One thought, one choice, one life at a time. All life can change, one ripple at a time.</p>
                <h4 style={{fontFamily:'Georgia,serif',fontSize:25,margin:'26px 0 8px',color:'#f0b6bd'}}>A few reasons to smile</h4>
                <p>And because I believe a little laughter belongs in every kitchen, here’s a reminder: it takes fewer muscles to smile than to frown is a popular saying, although the exact muscle-count comparison isn't settled. The lovely part doesn't need a calculator: a smile can brighten an interaction, and laughter can make a tough moment feel a little lighter. So here's your occasional reminder to give those smile muscles a turn. No gym membership required.</p>
                <p>And don't forget the most important ingredient in this kitchen: a little Extra Love. Put some care into what you make, enjoy the process, and if the music's on, have a little dance while you're at it. Just mind the hot pan, superstar.</p>
                <p style={{fontFamily:'Georgia,serif',fontSize:24,color:'#f0b6bd',fontStyle:'italic'}}>The Power of 1. Starting with You.</p>
              </section>
              <div className="red-letter-mantra"><span>COOK WELL.</span><span>EAT WELL.</span><span>TAKE CARE OF YOURSELF WELL.</span><span>REST WELL.</span><span>LIVE WELL.</span><span>BE WELL.</span><strong>LOVE AND BE LOVED WELL.</strong></div>
              <p className="red-letter-signoff">Thank you for being here. I hope you find something genuinely useful, something that makes you feel good, and perhaps a little bit of joy you weren't expecting.</p>
              <p className="red-letter-signature">With love,<br/><strong>LittleRedBigSmile</strong> <span>♥</span></p>
              <p className="red-letter-last">And remember... whatever life puts on your plate, don't forget to leave room for a smile.</p>
              <button className="red-letter-cta" onClick={() => setPage('discover')}>RIGHT THEN — LET'S GET COOKING <span>↗</span></button>
            </div>
          </section>
          <section className="editorial-feature">
            <div className="feature-heading"><div><small>01 / THE RECIPE SHELF</small><h2>Something good<br/><em>is always cooking.</em></h2></div><button onClick={() => setPage('discover')}>BROWSE EVERY RECIPE <span>↗</span></button></div>
            <div className="feature-layout">
              <button className="feature-main" onClick={() => {setActive(data[5]);setServings(data[5].servings);}}>
                <img src={data[5].image} alt={data[5].name} decoding="async" onError={showFoodFallback} referrerPolicy="no-referrer"/>
                <span className="feature-label">A LITTLE RED FAVOURITE · {data[5].region.toUpperCase()}</span>
                <span className="feature-title">{data[5].name}</span>
                <span className="feature-meta">{data[5].time} MINUTES <i>·</i> {data[5].servings} SERVINGS <b>READ THE RECIPE ↗</b></span>
              </button>
              <div className="feature-side">{data.slice(0,4).map((r,index) => <button className="side-recipe" key={r.id} onClick={() => {setActive(r);setServings(r.servings);}}><span className="side-number">0{index+1}</span><img src={r.image} alt={r.name} loading="lazy" decoding="async" onError={showFoodFallback} referrerPolicy="no-referrer"/><span className="side-info"><small>{r.region.toUpperCase()} · {r.time} MIN</small><b>{r.name}</b><i>VIEW RECIPE ↗</i></span></button>)}</div>
            </div>
          </section>
          <section className="ingredient-callout">
            <div className="ingredient-art"><img src={appImage('images/food/photo-1540420773420-3366772f4999.webp')} alt="Fresh colourful ingredients ready to be turned into an affordable homemade meal" loading="lazy" decoding="async" onError={showFoodFallback} referrerPolicy="no-referrer"/><span className="ingredient-stamp">USE WHAT<br/>YOU’VE GOT</span></div>
            <div className="ingredient-copy"><small>02 / MAKE THE MOST OF IT</small><h2>Your fridge.<br/><em>Your rules.</em></h2><p>Got half a bag of potatoes? A tin of chickpeas? A few bits and pieces that need using up? Start with what you have and see what you can make. Spend wisely, use things up and make a meal that suits you. No lectures — just useful ideas.</p><button onClick={() => setPage('ingredients')}>FIND SOMETHING TO MAKE <span>↗</span></button></div>
          </section>

          <section className="collection-preview">
            <div className="feature-heading"><div><small>03 / FOLLOW YOUR APPETITE</small><h2>Choose a craving.<br/><em>Meet your next favourite.</em></h2></div><p>Comforting favourites, fresh flavours and dishes inspired by different cuisines. Pick what sounds good today.</p></div>
            <div className="collection-grid">{data.slice(6,12).map((r,index) => <button className="collection-card" key={r.id} onClick={() => {setActive(r);setServings(r.servings);}}><div className="collection-image"><img src={r.image} alt={r.name} loading="lazy" decoding="async" onError={showFoodFallback} referrerPolicy="no-referrer"/><span>0{index+1}</span></div><small>{r.region.toUpperCase()} · {r.time} MIN</small><b>{r.name}</b><i>DISCOVER RECIPE ↗</i></button>)}</div>
          </section>
          <section className="creator-music" aria-labelledby="creator-music-title">
            <div className="creator-music-copy">
              <small>05 / FROM THE CREATOR</small>
              <p className="creator-eyebrow">SUPPORT MY CREATIVE WORK</p>
              <h2 id="creator-music-title">A little support helps me keep creating.</h2>
              <p>If you’re enjoying the cookbook, you can support my creative work here. Have a look at LittleRedBigSmile on YouTube for my music, videos and other projects. Every view, listen, like, comment, share and subscription means a lot. Thank you.</p>
              <div className="creator-support-links">
                <small>SUPPORT LINKS</small>
                <div className="creator-music-links">
                  <a href="https://littleredbigsmile-shop.fourthwall.com/" target="_blank" rel="noopener noreferrer">🛍 LittleRedBigSmile's Shop</a>
                  <a href="https://cash.app/$LittleRedBigSmile" target="_blank" rel="noopener noreferrer">💚 CashApp</a>
                  <a href="https://buymeacoffee.com/littleredbigsmile" target="_blank" rel="noopener noreferrer">☕ 💕 Buymeacoffee (International)</a>
                </div>
              </div>
              <div className="creator-music-links">
                <a href="https://youtube.com/@little-red-big-smile?si=U1pBT09zB91GBrW3" target="_blank" rel="noopener noreferrer">❤️ Visit My YouTube Channel</a>
                <a href="https://youtube.com/playlist?list=PLJjpSU2JUfak&si=8svXKNDe92XFA7__" target="_blank" rel="noopener noreferrer">🎶 Open The Music Playlists</a>
              </div>
            </div>
            <div className="creator-player">
              <div className="creator-player-heading"><span>✦</span><div><b>RED’S MUSIC, YOUR WAY</b><small>Choose a playlist, then choose what to hear.</small></div></div>
              <p className="creator-player-description">Red’s personal favourite starts automatically in the background when the cookbook opens (muted first, so you stay in control). The playlists below are different: choose one, browse its tracks and press play yourself whenever you fancy listening.</p>
              <div className="creator-playlist-choices">
                <button type="button" className={musicPlaylist === 'love' ? 'is-selected' : ''} onClick={() => setMusicPlaylist('love')}>❤️ LOVE SONGS</button>
                <button type="button" className={musicPlaylist === 'puff' ? 'is-selected' : ''} onClick={() => setMusicPlaylist('puff')}>🌬🔥 PUFF ON THIS!</button>
                <button type="button" className={musicPlaylist === 'beats' ? 'is-selected' : ''} onClick={() => setMusicPlaylist('beats')}>🎧 INSTRUMENTALS &amp; BEATS</button>
                <button type="button" className={musicPlaylist === 'cooking' ? 'is-selected' : ''} onClick={() => setMusicPlaylist('cooking')}>♫ RED’S ORIGINAL MUSIC</button>
                <button type="button" className={musicPlaylist === 'healing' ? 'is-selected' : ''} onClick={() => setMusicPlaylist('healing')}>✧ RED’S FREQUENCIES</button>
                <button type="button" className={musicPlaylist === 'christmas' ? 'is-selected' : ''} onClick={() => setMusicPlaylist('christmas')}>❄ RED’S ORIGINAL CHRISTMAS SONGS</button>
              </div>
              <a className="creator-playlist-browse" href={activeMusicPlaylist.url} target="_blank" rel="noopener noreferrer">VIEW SONGS & CHOOSE A TRACK ↗</a>
              <button type="button" className="creator-player-open" onClick={() => { setMusicReady(true); setMusicOpen(true); }}>OPEN PLAYER <span>♫</span></button>
              <small className="creator-player-note">Only this selected favourite track starts automatically. These playlists stay paused until you choose to play one.</small>
            </div>
          </section>
          <section className="companion-strip"><div className="companion-mark">✳</div><div><small>06 / A HELPFUL EXTRA HAND</small><h2>A hand in the kitchen. Help with the rest of life, too.</h2><p>Get help with recipe steps, quantities, conversions and substitutions — or ask about anything beyond the kitchen.</p></div><button onClick={() => setPage('assistant')}>MEET YOUR AI COMPANION <span>↗</span></button></section>
          <p className="creator-signoff">MADE FOR CURIOUS COOKS · <b>LittleRedBigSmile</b> <span>♥</span></p>
        </main>
      ) : page === 'heart' ? (
        <main className="content information-page">
          <small>THE HEART OF LITTLE RED’S BIG COOKBOOK</small>
          <h1>A little heart.<br/><em>A lot of love.</em></h1>
          <section>
            <h2>More than ingredients and instructions</h2>
            <p>This cookbook is here to make everyday life a little easier, brighter and more delicious. It is a place to learn without feeling judged, experiment without needing expensive ingredients, and enjoy food without turning every meal into a test.</p>
            <p>Start with what you have. Make substitutions. Ask questions. Try flavours from different kitchens and keep the discoveries that make you smile. A recipe is a guide, not a set of handcuffs.</p>
            <h2>The Power of 1</h2>
            <p>One ingredient can become a meal. One small skill can change the way you cook. One kind thought can change the tone of a difficult day. Small choices do not solve everything, but they can give you a useful place to begin.</p>
            <p>Look after yourself and the people around your table. Be curious, be kind, waste less where you can, and give yourself permission to learn as you go.</p>
            <p><strong>Cook well. Eat well. Rest well. Live well. Love and be loved well.</strong></p>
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
        <main className="content information-page">
          <small>THE LITTLE REDBIGSMILE COMMUNITY CORNER</small>
          <h1>Good food.<br/><em>Good music. Good company.</em></h1>
          <p className="about-intro">The cookbook is one part of a wider creative corner. Find the channel, listen to original music and playlists, join public livestreams when they are announced, or send an idea for the next update.</p>
          <section><h2>Find LittleRedBigSmile</h2><p>Visit the YouTube channel for videos, community posts, livestream announcements and ways to leave feedback.</p><p><a href="https://youtube.com/@little-red-big-smile" target="_blank" rel="noopener noreferrer">VISIT THE YOUTUBE CHANNEL ↗</a></p></section>
          <section><h2>Music to cook, create or unwind to</h2><ul><li><a href="https://youtube.com/playlist?list=PLJjpSU2JUfak" target="_blank" rel="noopener noreferrer">Music playlists ↗</a></li><li><a href="https://www.youtube.com/playlist?list=PLP6Bh2QOhlDM" target="_blank" rel="noopener noreferrer">Love Songs by LittleRedBigSmile ↗</a></li><li><a href="https://www.youtube.com/playlist?list=PLL6ycCI-V4bw" target="_blank" rel="noopener noreferrer">Puff On This! playlist ↗</a></li><li><a href="https://www.youtube.com/playlist?list=PLJFApLzOaNXQ" target="_blank" rel="noopener noreferrer">Instrumentals &amp; Beats ↗</a></li></ul></section>
          <section><h2>Take part</h2><p>Share a recipe idea, tell me what needs fixing, suggest a growing guide or let me know what made you smile.</p><p><a href="https://www.youtube.com/@little-red-big-smile/about" target="_blank" rel="noopener noreferrer">CONTACT LITTLE REDBIGSMILE ↗</a></p><p><a href="https://littleredbigsmile-shop.fourthwall.com/" target="_blank" rel="noopener noreferrer">VISIT THE CREATOR’S SHOP ↗</a></p><p>Support is always optional. The cookbook remains free to browse and use.</p></section>
        </main>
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
            <div className="book-cover-image"><img src={appImage('images/cookbook-cover-original.png')} alt="Original Little Red’s Big Cookbook And AI Helper cover by LittleRedBigSmile" decoding="async" fetchPriority="high"/></div>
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
           <section className="grid">{sweetTreats.map(card)}</section>
           <section className="sweet-facts"><small>THE LITTLE-KNOWN BITS</small><h2>Sweet facts worth sharing.</h2>{sweetTreats.map(treat => <article key={treat.id}><b>{treat.name}</b><p>{treat.fact}</p></article>)}</section>
           <section className="idea-library"><small>YOUR BAKING & SWEETS IDEA BOOK</small><h2>More than 70 baking and sweet ideas</h2><p>From simple biscuits to puddings and chilled treats, there is plenty more to discover. These are idea starters rather than finished recipes. Tap any dish to open Red’s AI Helper and build a complete recipe with quantities, timings, clear steps, substitutions and budget-friendly options.</p>{ideaCollections.slice(1,3).map(group => <article key={group.title}><h3>{group.title}</h3><p>{group.intro}</p><ul>{group.items.map(item => <li key={item}><button type="button" className="idea-recipe-link" onClick={() => { setPage('assistant'); void ask('Please turn ' + item + ' into a complete, dependable recipe for 4 servings. Give metric quantities, preparation time, cooking time, equipment, clear numbered steps, sensible substitutions, budget-friendly options, and safe cooking and storage notes. Respect these ingredient preferences: liked ingredients: ' + (likedIngredients || 'none saved') + '; ingredients to avoid: ' + (dislikedIngredients || 'none saved') + '. Do not invent exact live prices; explain any cost assumptions.'); }}><span>{item}</span><b>MAKE THIS RECIPE WITH RED’S AI →</b></button></li>)}</ul></article>)}</section>
           <section className="idea-library no-bake-library"><small>NO OVEN? NO PROBLEM.</small><h2>65+ no-bake ideas — sweet and savoury</h2><p>Cheesecake, fudge, fridge cake, quick lunches and fresh plates. No oven required. Tap any idea to have Red’s AI Helper build the full method, quantities and affordable swaps.</p>{ideaCollections.slice(3,4).map(group => <article key={group.title}><h3>{group.title}</h3><p>{group.intro}</p><ul>{group.items.map(item => <li key={item}><button type="button" className="idea-recipe-link" onClick={() => { setPage('assistant'); void ask('Please turn ' + item + ' into a complete, dependable recipe for 4 servings. Give metric quantities, preparation time, cooking time, equipment, clear numbered steps, sensible substitutions, budget-friendly options, and safe cooking and storage notes. Respect these ingredient preferences: liked ingredients: ' + (likedIngredients || 'none saved') + '; ingredients to avoid: ' + (dislikedIngredients || 'none saved') + '. Do not invent exact live prices; explain any cost assumptions.'); }}><span>{item}</span><b>MAKE THIS RECIPE WITH RED’S AI →</b></button></li>)}</ul></article>)}</section>
           <section className="idea-library"><small>MORE THAN A HUNDRED WAYS TO MAKE SOMETHING DELICIOUS</small><h2>50+ meals and savoury dishes</h2><p>Need dinner inspiration? Tap any dish and Red’s AI Helper will build a complete recipe around your saved likes, dislikes and budget-friendly choices.</p>{ideaCollections.slice(0,1).map(group => <article key={group.title}><h3>{group.title}</h3><p>{group.intro}</p><ul>{group.items.map(item => <li key={item}><button type="button" className="idea-recipe-link" onClick={() => { setPage('assistant'); void ask('Please turn ' + item + ' into a complete, dependable recipe for 4 servings. Give metric quantities, preparation time, cooking time, equipment, clear numbered steps, sensible substitutions, budget-friendly options, and safe cooking and storage notes. Respect these ingredient preferences: liked ingredients: ' + (likedIngredients || 'none saved') + '; ingredients to avoid: ' + (dislikedIngredients || 'none saved') + '. Do not invent exact live prices; explain any cost assumptions.'); }}><span>{item}</span><b>MAKE THIS RECIPE WITH RED’S AI →</b></button></li>)}</ul></article>)}</section>
           <section className="idea-library kindness-note"><h2>Kindness is contagious. Pass it on.</h2><p>And for all the other dishes not listed here, Red’s AI Helper is here and happy to assist you. Feel free to ask!</p><p>If you find yourself making something you absolutely love, perhaps consider a random act of kindness: share a picture, a recipe, a tip, a smile or a meal with someone you love, or someone you think could really use one. It can’t hurt to think about doing it. A little kindness can go a long way. Pass it on.</p></section>
           <p className="sweets-note">Kitchen safety: take extra care with hot oil and hot syrup. Keep children and pets away from the hob, never leave hot oil unattended, and allow baked treats to cool before serving.</p>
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
          <section className="preference-filters" aria-label="Personal food preferences">
            <div className="preference-filters-heading">
              <div><small>MAKE THE COLLECTION YOURS</small><b>Food preferences.</b></div>
              <button type="button" onClick={() => { setLikedIngredients(''); setDislikedIngredients(''); }}>CLEAR PREFERENCES</button>
            </div>
            <div className="preference-inputs">
              <label>Ingredients you like
                <input value={likedIngredients} onChange={e => setLikedIngredients(e.target.value)} placeholder="e.g. chickpeas, mushrooms, spinach" aria-label="Ingredients you like, separated by commas"/>
                <small>Show recipes containing at least one of these.</small>
              </label>
              <label>Ingredients you want to avoid
                <input value={dislikedIngredients} onChange={e => setDislikedIngredients(e.target.value)} placeholder="e.g. prawns, olives, peanuts" aria-label="Ingredients to avoid, separated by commas"/>
                <small>Hide recipes containing any of these.</small>
              </label>
            </div>
            <p className="preference-filters-note">Separate ingredients with commas. Your choices are saved on this device. Check full ingredient labels every time, especially for allergens.</p>
          </section>
          <div className="preference-result-count" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'recipe' : 'recipes'} match your current search and preferences.</div>
          {filtered.length ? <div className="grid">{filtered.map(card)}</div> : <section className="recipe-empty-state"><h2>No recipes match those filters.</h2><p>Try another ingredient, remove a region or search term, or clear your food preferences to see the full collection again.</p><button type="button" onClick={() => { setQuery(''); setRegion('All'); setLikedIngredients(''); setDislikedIngredients(''); }}>CLEAR ALL FILTERS</button></section>}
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
              {matches.length ? <div className="grid">{matches.map(card)}</div> : <p className="ingredient-no-match">Try a broader ingredient name, or ask Red’s AI Helper for ideas beyond the cookbook collection.</p>}
              <button className="ingredient-ai-link" type="button" onClick={() => { setPage('assistant'); ask('Give me several practical dish ideas using these ingredients: ' + ingredients + '. Tell me which extra basics I might need, and give clear quantities and steps for the best options.'); }}>ASK RED’S AI FOR MORE IDEAS <span>↗</span></button>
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
          <small>A QUICK GUIDE</small><h1>Everything you can do.<br/><em>And how to do it.</em></h1>
          <p className="about-intro">The cookbook, kitchen tools and AI Helper are all together here. This guide shows you what’s included, where to find it and how to use it. <a href={appImage('photo-credits.html')} target="_blank" rel="noreferrer">View food photograph credits and licences.</a></p>
          <section className="install-guide" aria-labelledby="install-guide-title">
            <div className="install-guide-art"><img src={appImage('images/cookbook-cover-original.png')} alt="The cookbook cover used as the app icon" decoding="async"/></div>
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
          <section><h2>01 · The cookbook</h2><p><b>Browse Recipes:</b> explore the recipe collection, search by dish or ingredient, filter by region, and personalise results with ingredients you like or want to avoid. Open any recipe to read the ingredients, detailed method and chef’s notes. Adjust serving sizes and use the AI to calculate quantities.</p><p><b>Ingredients:</b> enter what you already have, separated by commas. The ingredient finder looks for matching recipes; if you want more ideas beyond the current collection, ask the AI Helper.</p><p><b>Explore:</b> discover regional food traditions and open recipes from different cuisines. <b>Cookbook:</b> browse the collection in a print-friendly layout and use your Android browser’s print menu to save a PDF.</p></section>
          <section><h2>02 · Red’s AI Helper</h2><p>Open <b>AI Helper</b> to ask general questions, learn something, explore ideas, work through problems, get cooking help, calculate or scale ingredients, suggest substitutions, and request explanations. It is not limited to food.</p><p>The free-only build does not currently have an in-app live search provider, so current information cannot be verified against fresh web pages. Red’s AI Helper will tell you when a reply is not live-verified. For photos, choose or take a picture, write what you want to know, then tap <b>Analyse Photo</b>. The AI Creative Studio can save successful creations to My Gallery, but image generation is currently unavailable: the free Vexa image service is returning errors, and paid Pollinations is disabled. Photo analysis and the rest of the AI Helper remain available.</p></section>
          <section className="about-live-guide"><h2>03 · Live hands-free voice</h2><p>Open <b>Live Voice</b>, choose a cloud neural voice and conversation language, then tap <b>Start Hands-Free Chat</b>. Allow microphone access when Android asks. Speak after the status says Listening. Red’s AI Helper’s reply is spoken aloud; when it finishes, the microphone opens again for your next turn. Tap <b>Stop Speaking</b> to cancel the current spoken reply, or <b>End Voice Session</b> to stop listening and speaking.</p><p><b>Spoken replies:</b> Cloud neural voices are generated on demand by the online service. Nothing is downloaded or installed on this device. An internet connection is required, and free service limits apply.</p><p><b>Important:</b> the app listens while you speak, then pauses to speak its reply before listening again. Keep the page open and the screen awake for the most reliable session. Chrome on Android is the best first browser to try.</p><button type="button" className="about-open-live" onClick={() => setPage('live')}>OPEN LIVE VOICE ↗</button></section>
          <section><h2>04 · Your personal spaces</h2><p><b>My Recipe Box:</b> save your own recipes with ingredients, steps, notes and collections. Edit or delete your entries and download a JSON backup. Favourites from the main cookbook appear here too.</p><p><b>My Gallery:</b> find images you have successfully created, download them or remove them. <b>Chat History:</b> search, reopen, rename and delete conversations. <b>Saved Memory:</b> manually add useful details, switch memory use on or off, and remove individual saved items.</p></section>
          <section><h2>05 · Voice, access and device tips</h2><p>Turn spoken replies on or off. Choose a voice from the list and test it before using it. If the microphone does not start, check the site’s microphone permission, close other apps using the microphone, or try Chrome.</p><p>The app is a responsive Progressive Web App. In a supported Android browser, open the browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>. Some pages and recipes may remain available offline, but AI and media tools need an internet connection.</p></section>
          <section><h2>06 · Privacy in plain English</h2><p>Your favourites, recipes, ingredient preferences, chat history, saved memories and gallery images are stored locally in this browser on this device. They are not automatically synced to a cloud account or another phone. Keep a backup of anything important.</p><p>When you ask Red’s AI Helper a question, your message and relevant recent conversation context are sent to an AI provider. If that provider fails, the app may try another. Photo analysis may send the photo and your question to Gemini, Kilo or Vexa until one returns a usable answer. Image creation sends your prompt to the Vexa community image service. Translation is handled by Google when you use it. Live Voice uses your browser’s speech-recognition service to turn microphone audio into text; depending on the browser, its provider may process that audio. The resulting transcript is then sent to the AI provider, with the same fallback behaviour if needed. The free Gemini API tier currently states that submitted data may be used to improve Google products; provider policies can change, so check their current terms before sharing anything sensitive.</p><p>These are third-party services. Their own terms, privacy policies, retention and data-use practices apply; LittleRedBigSmile cannot control what those providers do with requests after they receive them. Do not submit passwords, payment details, confidential material or private photographs unless you are comfortable sharing them with the relevant provider.</p><p>Your saved Gallery is stored on this device, not uploaded to a public gallery. For allergens, read the full packaging label and recipe ingredient list; follow the cooking and storage steps shown.</p></section>
          <section><h2>A note from the creator</h2><p>I’m LittleRedBigSmile, and I created this cookbook myself to make a useful, welcoming space for food, curiosity, learning and creativity. Thank you for being here and supporting my work.</p></section>
          <section><h2>What the app does</h2><p>Use the cookbook to find recipes, discover dishes from ingredients, calculate quantities, ask Red’s AI Helper questions, analyse photos and enjoy spoken conversations. Image generation is currently unavailable in the free-only build. Some features need an internet connection.</p></section>
          <section><h2>Translate & listen in your language</h2><p>Use the language drop-down near the top of every page to translate visible cookbook text from English into frequently chosen languages. Tap <b>Listen in this language</b> to hear the translated page read aloud using a selected cloud neural voice. No voice pack is installed or saved on this device. Red’s AI Helper and Live Voice also use the selected conversation language. Translation is provided by Google and needs an internet connection. Spoken playback is generated online; some languages may have limited voice support. Some embedded content, images and third-party players may remain in their original language.</p></section>
          <section className="local-data-management"><h2>Manage what this device remembers</h2><p>These controls only remove the selected category from this browser on this device. Each action asks you to confirm first. Download a backup of anything important before deleting it.</p><div className="local-data-actions">
            <button type="button" onClick={deleteAllChatHistory}>DELETE ALL CHAT HISTORY</button>
            <button type="button" onClick={clearSavedFavourites}>CLEAR COOKBOOK FAVOURITES</button>
            <button type="button" onClick={clearPersonalRecipes}>DELETE MY OWN RECIPES</button>
            <button type="button" onClick={clearSavedMemories}>DELETE ALL SAVED MEMORIES</button>
            <button type="button" onClick={clearGalleryImages}>CLEAR MY GALLERY</button>
            <button type="button" onClick={clearIngredientPreferences}>CLEAR LIKED / AVOIDED INGREDIENTS</button>
            <button type="button" onClick={resetSavedVoice}>RESET SAVED VOICE</button>
          </div><small>These actions are separate so one clean-up never wipes everything by accident. Browser cache and files downloaded outside the app must be managed in your browser or Android settings.</small></section>
        </main>
      ) : page === 'laughs' ? (
        <main className="content laughs-page">
          <section className="laughs-hero">
            <small>THE LITTLE RED COMEDY KITCHEN · NO CALORIES, JUST CRYING WITH LAUGHTER</small>
            <h1>THE LAUGHS.<br/><em>Come hungry. Leave wheezing.</em></h1>
            <p>They say laughter is the best medicine. This cookbook makes no medical claims — just a generous serving of food, funny truths, affectionate roasts and stories from the glorious chaos of getting dinner on the table. If laughter is thy best medicine, let this kitchen serve you some serious laughs.</p>
            <div className="laughs-stamp">100% ORIGINAL<br/>FRESHLY COOKED<br/>NO REHEATED JOKES</div>
          </section>
          <section className="laughs-section">
            <div className="laughs-heading"><small>01 / QUICK BITES</small><h2>Little jokes. <em>Big damage.</em></h2><p>For the moments when dinner is late, the fridge is suspicious and the kitchen has personally betrayed you.</p></div>
            <div className="laughs-joke-grid">{kitchenLaughs.jokes.map((joke,i)=><article className="laughs-joke-card" key={joke.title}><span>THE DAILY CRUMB #{String(i+1).padStart(2,'0')}</span><h3>{joke.title}</h3><p>{joke.text}</p></article>)}</div>
          </section>
          <section className="laughs-section laughs-roasts">
            <div className="laughs-heading"><small>02 / THE ROASTING TRAY</small><h2>Absolutely <em>well done.</em></h2><p>Nothing personal. Unless you’re a burnt slice of toast. Then we need to talk.</p></div>
            <div className="laughs-roast-list">{kitchenLaughs.roasts.map((roast,i)=><article key={roast.title}><b>ROAST #{String(i+1).padStart(2,'0')} · {roast.title}</b><p>{roast.text}</p></article>)}</div>
          </section>
          <section className="laughs-section">
            <div className="laughs-heading"><small>03 / LIVE FROM THE KITCHEN</small><h2>Sketches from <em>the hot mess.</em></h2><p>Read them aloud. Give everyone a voice. The fridge is a surprisingly good dramatic actor.</p></div>
            <div className="laughs-sketches">{kitchenLaughs.sketches.map((sketch,i)=><details className="laughs-sketch" key={sketch.title} open={i===0}><summary><span>SKETCH {String(i+1).padStart(2,'0')}</span><b>{sketch.title}</b><small>{sketch.cast}</small></summary><div className="laughs-script">{sketch.lines.map(([speaker,line],n)=><p key={n}><b>{speaker}</b><span>{line}</span></p>)}</div></details>)}</div>
          </section>
          <section className="laughs-section laughs-monologues">
            <div className="laughs-heading"><small>04 / THE LONGER SET</small><h2>Give it a minute. <em>It gets worse.</em></h2><p>Longer stand-up style bits for anyone who has ever tried to cook while being a fully functioning adult.</p></div>
            {kitchenLaughs.monologues.map((piece,i)=><article className="laughs-monologue" key={piece.title}><small>STAND-UP SET #{i+1}</small><h3>{piece.title}</h3>{piece.text.split('\n\n').map((paragraph,n)=><p key={n}>{paragraph}</p>)}</article>)}
          </section>
          <section className="laughs-section laughs-truths">
            <div className="laughs-heading"><small>05 / A LITTLE LAUGHTER, A LITTLE KNOWLEDGE</small><h2>Have a giggle. <em>Leave a little wiser.</em></h2><p>A joke to warm you up, followed by a useful kitchen fact. No lectures, no food guilt — just good information served with a smile.</p></div>
            <div className="laughs-truth-grid">{kitchenLaughs.truths.map((item,i)=><article className="laughs-truth-card" key={item.title}><small>THE GOOD STUFF #{String(i+1).padStart(2,'0')}</small><h3>{item.title}</h3><p className="laughs-truth-joke">{item.laugh}</p><p><b>THE REAL-WORLD BIT:</b> {item.fact}</p></article>)}</div>
          </section>
          <section className="laughs-signoff"><small>YOU’VE BEEN A LOVELY AUDIENCE</small><h2>Now go make a mess.<br/><em>And call it dinner.</em></h2><p>Written fresh for Little Red’s Big Cookbook. Share the laughs, pass the potatoes and never trust a quiet fridge.</p><b>LittleRedBigSmile ♥</b></section>
        </main>
      ) : page === 'feedback' ? (
        <main className="content information-page"><small>HELP MAKE THE COOKBOOK BETTER</small><h1>Issues & ideas.</h1><section><h2>Tell me what needs attention</h2><p>Found a problem or have an idea that could make the cookbook better? Tell me about it. I read every message and will consider what’s practical and useful to add.</p><p>I look after this project myself, so replies may take a little time. The best way to reach me is through the About section of my YouTube channel.</p><div className="feedback-email"><div><a href="https://www.youtube.com/@little-red-big-smile/about" target="_blank" rel="noopener noreferrer">CONTACT LITTLE REDBIGSMILE ↗</a><a href="https://www.youtube.com/@little-red-big-smile/about" target="_blank" rel="noopener noreferrer">SEND A COOKBOOK SUGGESTION ↗</a></div></div></section><section className="feedback-youtube"><h2>The best way to reach the creator</h2><p>You can also find me on YouTube, join a livestream or leave a comment on one of my videos. Subscribe if you’d like to keep up with my songs, livestreams and other projects.</p><a href="https://youtube.com/@little-red-big-smile?si=U1pBT09zB91GBrW3" target="_blank" rel="noopener noreferrer">VISIT LITTLE REDBIGSMILE ON YOUTUBE ↗</a></section></main>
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
            <small>RED’S AI HELPER · LIVE VOICE</small>
            <h1>Let’s have a proper <em>conversation.</em></h1>
            <p>Talk naturally about cooking, ideas, everyday questions, learning and creative projects. Start hands-free, listen to spoken replies, and keep the conversation going without typing each turn.</p>
            <div className={'live-voice-status ' + (handsFree ? (listening ? 'is-listening' : voiceSpeaking || busy ? 'is-speaking' : 'is-active') : '')}><i/>{!handsFree ? 'VOICE SESSION OFF' : listening ? 'LISTENING — SPEAK WHEN READY' : voiceSpeaking ? 'RED’S AI HELPER IS SPEAKING' : busy ? 'THINKING' : 'VOICE SESSION ACTIVE'}</div>
            <div className="live-voice-actions"><button type="button" className="live-voice-start" onClick={() => toggleHandsFree(!handsFree)}>{handsFree ? 'END VOICE SESSION' : 'START HANDS-FREE CHAT'}</button><button type="button" className="live-voice-secondary" onClick={stopSpokenAudio}>STOP SPEAKING</button></div>
            <small className="live-voice-hint">Keep this screen open. The first start may ask for microphone permission. You can stop the session at any time.</small>
          </div>
          <section className="live-voice-settings"><div><small>MAKE IT SOUND RIGHT</small><h2>Your voice & language</h2><p>Choose a cloud-generated neural voice. Speech is created by the online service, so there are no voice-pack downloads and no dependence on the voices installed on your phone.</p></div>
            <div className="live-voice-fields">
              <label htmlFor="live-language">Conversation language<select id="live-language" value={language} onChange={e => setLanguage(e.target.value)}><option value="en-GB">English · United Kingdom</option><option value="en-US">English · United States</option><option value="es-ES">Spanish</option><option value="fr-FR">French</option><option value="de-DE">German</option><option value="it-IT">Italian</option><option value="pt-BR">Portuguese · Brazil</option><option value="nl-NL">Dutch</option><option value="pl-PL">Polish</option><option value="ar-SA">Arabic</option><option value="hi-IN">Hindi</option><option value="zh-CN">Chinese · Mandarin</option><option value="ja-JP">Japanese</option><option value="ko-KR">Korean</option><option value="ru-RU">Russian</option><option value="tr-TR">Turkish</option><option value="sv-SE">Swedish</option><option value="el-GR">Greek</option></select></label>
              <label htmlFor="live-voice">Voice selection<select id="live-voice" value={selectedVoice} onChange={e => { setSelectedVoice(e.target.value); try { localStorage.setItem('little-red-cookbook-voice-v1',e.target.value); } catch {} }}>
                <option value="Aoede">Aoede · warm feminine style</option><option value="Kore">Kore · clear feminine style</option><option value="Leda">Leda · gentle feminine style</option><option value="Zephyr">Zephyr · bright feminine style</option><option value="Charon">Charon · deep masculine style</option><option value="Puck">Puck · lively masculine style</option><option value="Fenrir">Fenrir · bold masculine style</option><option value="Orus">Orus · steady masculine style</option>
              </select></label>
              <small className="voice-device-help">Cloud neural speech is generated when you ask it to speak. Nothing is installed or stored as a voice pack on your phone. An internet connection is required; free Google AI Studio usage limits apply.</small>
              <div className="live-voice-buttons"><button type="button" onClick={previewSelectedVoice}>TEST VOICE NOW</button><button type="button" onClick={() => setVoice(current => !current)}>{voice ? 'SPOKEN REPLIES ON' : 'SPOKEN REPLIES OFF'}</button></div>
              <small role="status">{speechStatus}</small>
            </div>
          </section>
          <section className="live-voice-transcript"><div><small>YOUR CONVERSATION</small><h2>Chat transcript</h2></div><button type="button" onClick={() => setPage('assistant')}>OPEN FULL AI CHAT →</button><div className="live-voice-last">{chat.slice(-4).map((message:any,index:number)=><p key={index}><b>{message.role === 'user' ? 'YOU' : 'RED'}</b>{message.content}</p>)}</div></section>
        </main>
      ) : (
        <main className="content chatpage">
          <small>YOUR EVERYDAY AI COMPANION</small>
          <h1>Ask Red’s AI Helper.</h1>
          <p>
            Ask me about cooking, everyday life, ideas, technology, learning or anything you’re curious about. I can explain and explore subjects, but live web search is not currently enabled in this free-only build. I’ll tell you when something has not been checked against current sources.
          </p>
          <div className="chatlayout">
            <aside>
              <div className="aiicon">
                <Sparkles />
              </div>
              <h3>Red’s AI Helper</h3>
              <p>Everyday help · general AI · kitchen know-how</p><p style={{fontSize:11,lineHeight:1.55,color:'#c6b9b0',marginTop:6}}>Your chats and saved memories stay in this browser on this device. Don’t include passwords or private account details.</p>
              <section className="memory-history-panel" style={{margin:'18px 0',padding:14,border:'1px solid #59383c',borderRadius:12,background:'#111114'}}>
                <h4 style={{marginTop:0}}>CHAT HISTORY</h4>
                <button type="button" className="voice-toggle-action" onClick={startNewChat}><Plus size={15}/> START A NEW CHAT</button>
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
                <p style={{fontSize:11,lineHeight:1.6,color:'#c6b9b0'}}>Save useful details you want Red’s AI Helper to use in future chats. Nothing is added automatically.</p>
                <label style={{display:'flex',alignItems:'center',gap:8,fontSize:11,color:'#f4d8ce'}}><input type="checkbox" checked={memoryEnabled} onChange={e=>setMemoryEnabled(e.target.checked)}/> USE SAVED MEMORIES IN NEW QUESTIONS</label>
                <textarea value={memoryDraft} onChange={e=>setMemoryDraft(e.target.value)} rows={2} maxLength={500} placeholder="Add a detail to remember…" style={{width:'100%',marginTop:10,padding:10,borderRadius:8,background:'#090a0c',color:'#fff',border:'1px solid #493337',font:'inherit'}}/>
                <button type="button" className="voice-toggle-action" onClick={saveMemory} disabled={!memoryDraft.trim()}>SAVE MEMORY</button>
                <div style={{display:'grid',gap:7,marginTop:10}}>
                  {memories.map((memory:string,index:number)=><div key={index} style={{display:'flex',gap:8,alignItems:'start',padding:'8px',borderRadius:7,background:'#1b171a'}}><span style={{flex:1,fontSize:11,lineHeight:1.5,color:'#eee0d8'}}>{memory}</span><button type="button" onClick={()=>removeMemory(memory)} aria-label="Delete saved memory" style={{border:0,background:'transparent',color:'#ff9b87'}}><X size={14}/></button></div>)}
                  {!memories.length && <small style={{color:'#bbaaa2'}}>No saved memories yet.</small>}
                </div>
                <small style={{display:'block',marginTop:10,color:'#a99790',lineHeight:1.5}}>Chats and memories are stored in this browser on this device. They do not automatically sync to other devices. Browser data clearing can erase them. Export important chats with DOWNLOAD CHAT.</small>
              </section>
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
                'Use online neural voices that work across supported devices without downloading voice packs',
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
              <div className="assistant-preferences">
                <label htmlFor="assistant-language">AI reply and spoken language</label>
                <select id="assistant-language" value={language} onChange={e => setLanguage(e.target.value)}>
                  <option value="en-GB">English (UK)</option><option value="en-US">English (US)</option><option value="es-ES">Español</option><option value="fr-FR">Français</option><option value="de-DE">Deutsch</option><option value="it-IT">Italiano</option><option value="pt-BR">Português (Brasil)</option><option value="nl-NL">Nederlands</option><option value="pl-PL">Polski</option><option value="ar-SA">العربية</option><option value="hi-IN">हिन्दी</option><option value="zh-CN">中文（普通话）</option><option value="ja-JP">日本語</option><option value="ko-KR">한국어</option><option value="ru-RU">Русский</option><option value="tr-TR">Türkçe</option><option value="sv-SE">Svenska</option><option value="el-GR">Ελληνικά</option>
                </select>
                <label htmlFor="assistant-voice">Voice selection</label>
                <select id="assistant-voice" value={selectedVoice} onChange={e => { setSelectedVoice(e.target.value); try { localStorage.setItem('little-red-cookbook-voice-v1', e.target.value); } catch {} }}>
                  <option value="Aoede">Aoede · warm feminine style</option><option value="Kore">Kore · clear feminine style</option><option value="Leda">Leda · gentle feminine style</option><option value="Zephyr">Zephyr · bright feminine style</option><option value="Charon">Charon · deep masculine style</option><option value="Puck">Puck · lively masculine style</option><option value="Fenrir">Fenrir · bold masculine style</option><option value="Orus">Orus · steady masculine style</option>
                </select>
                <small className="voice-device-help">Online neural voices work across supported phones and browsers. No voice packs or device voices are needed. Internet access and the free service allowance are required.</small>
                <button type="button" className="voice-toggle-action" onClick={previewSelectedVoice}>TEST SELECTED VOICE</button>
                <small role="status">{speechStatus}</small>
              </div>
            </aside>
            <section className="chat">
              <div className="chathead">
                <div><b>● Red’s AI Helper</b><span>General AI · cooking help · photo questions</span></div>
                <div style={{display:'flex',gap:8,flexWrap:'wrap',justifyContent:'flex-end'}}>
                  <button className="chat-download" type="button" onClick={startNewChat}><Plus size={15}/> NEW CHAT</button>
                  <button className="chat-download" type="button" onClick={downloadConversation}><FileDown size={15}/> DOWNLOAD CHAT</button>
                </div>
              </div>
              <div className="messages" aria-live="polite">
                {chat.map((m, index) => (
                  <div className={'msg ' + m.role} key={index}>{m.role !== 'user' && <small className="ai-food-for-thought">Just a little bit of food for thought from Red’s AI and your Happy Helper</small>}{linkedMessage(m.content)}{m.image && <div className="chat-generated-image"><img src={m.image} alt="Image generated by Red’s AI Helper" style={{display:'block',width:'100%',maxWidth:520,height:'auto',borderRadius:14,marginTop:12}}/><a className="image-download" href={m.image} download="little-red-generated-image.png"><Download size={15}/> DOWNLOAD IMAGE</a></div>}<div className="answer-feedback"><button type="button" className="copy-answer" aria-label={m.role === 'user' ? 'Copy your message' : 'Copy this answer'} onClick={() => copyMessage(m.content, index)}><Copy size={15}/><span>{m.copied ? 'COPIED' : 'COPY'}</span></button></div></div>
                ))}
                {busy && <div className="msg assistant"><small className="ai-food-for-thought">Just a little bit of food for thought from Red’s AI and your Happy Helper</small>Thinking…</div>}
              </div>
              <div className="quick">
                {[
                  'What can I make with eggs and potatoes?',
                  'Scale a recipe to 6 people',
                  'Search the web for the latest guidance on storing cooked rice, with sources',
                ].map(x => (
                  <button onClick={() => ask(x)}>{x}</button>
                ))}
              </div>
              <section className="photo-question" aria-label="Ask about a photo" style={{margin:'16px 0',padding:16,border:'1px solid #59313b',borderRadius:14,background:'#171315',display:'grid',gap:12}}>
                <div style={{display:'flex',alignItems:'center',gap:9,fontWeight:800}}><Camera size={18}/> ASK ABOUT A PHOTO</div>
                <p style={{margin:0,fontSize:13,opacity:.8}}>Choose a photo from your phone or take a new one. Ask me to identify ingredients, read a label, or explain what is shown. Your photo is used to answer your question. Avoid sharing anything private or sensitive.</p>
                <label htmlFor="companion-photo" className="redbtn" style={{justifySelf:'start',cursor:'pointer'}}>
                  <ImagePlus size={16}/> {cameraFile ? 'CHANGE PHOTO' : 'CHOOSE / TAKE PHOTO'}
                </label>
                <input id="companion-photo" type="file" accept="image/*" onChange={chooseCameraPhoto} style={{position:'absolute',width:1,height:1,opacity:0,pointerEvents:'none'}} />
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
              <small className="disclaimer">For food storage and cooking temperatures, see the Food Standards Agency links in the Reference Shelf.</small>
            </section>
          </div>
          <section className="image-studio">
            <div className="image-studio-heading">
              <div><small>AI CREATIVE STUDIO</small><h2>Bring your ideas to life.</h2>
                <p>Describe the picture you want. The free Vexa image service is currently returning errors, so image creation is temporarily unavailable. Paid Pollinations generation is disabled to avoid spending; no paid image requests are made.</p>
              </div>
              <Sparkles size={30}/>
            </div>
            <form className="image-create-form" onSubmit={event => { event.preventDefault(); makeImage(); }} style={{display:'grid',gap:12,marginTop:18}}>
              <label htmlFor="image-prompt" style={{fontWeight:700}}>Describe your image</label>
              <textarea id="image-prompt" value={imagePrompt} onChange={event => setImagePrompt(event.target.value)} maxLength={1000} rows={3} placeholder="For example: A beautiful rustic kitchen with warm morning light, fresh herbs and a freshly baked loaf…" style={{width:'100%',minHeight:100,padding:14,borderRadius:12,background:'#171315',color:'#fff',border:'1px solid #59313b',font:'inherit',resize:'vertical'}} />
              <button className="redbtn" type="submit" disabled={imageBusy || !imagePrompt.trim()} style={{justifySelf:'start',display:'inline-flex',alignItems:'center',gap:8,opacity:imageBusy || !imagePrompt.trim()?0.6:1}}>
                <WandSparkles size={17}/>{imageBusy ? 'CREATING YOUR IMAGE…' : 'CREATE IMAGE'}
              </button>
            </form>
            {imageError && <p role="alert" style={{color:'#ff9aa8',marginTop:12}}>{imageError}</p>}
            {generatedImage && <div className="generated-image-preview" style={{marginTop:18}}>
              <img src={generatedImage} alt="Your AI-generated creation" style={{display:'block',width:'100%',maxWidth:640,height:'auto',borderRadius:14}}/>
              <a className="image-download" href={generatedImage} download="little-red-generated-image.png" style={{display:'inline-flex',marginTop:12,alignItems:'center',gap:8}}><Download size={15}/> DOWNLOAD IMAGE</a>
            </div>}
          </section>
          </main>
      )}
      <footer>
        <b>LITTLE RED’S BIG COOKBOOK AND AI HELPER</b>
        <span>By LittleRedBigSmile</span>
        <span>Good food. Big flavours. Creative ideas. Your kitchen, your way.</span>
        <a href="https://littleredbigsmile-shop.fourthwall.com/" target="_blank" rel="noopener noreferrer">LittleRedBigSmile's Shop</a>
        <a href="https://youtube.com/@little-red-big-smile?si=U1pBT09zB91GBrW3" target="_blank" rel="noopener noreferrer">❤️ Visit My YouTube Channel ↗</a>
        <a href="https://youtube.com/playlist?list=PLJjpSU2JUfak&si=8svXKNDe92XFA7__" target="_blank" rel="noopener noreferrer">🎶 Open The Music Playlists ↗</a>
        <a href="https://www.youtube.com/playlist?list=PLdsayy-nZWw8" target="_blank" rel="noopener noreferrer">💗 Healing Frequencies By LittleRedBigSmile ↗</a>
        <a href="https://www.youtube.com/playlist?list=PLP6Bh2QOhlDM" target="_blank" rel="noopener noreferrer">Love Songs By LittleRedBigSmile ↗</a>
        <a href="https://www.youtube.com/playlist?list=PLL6ycCI-V4bw" target="_blank" rel="noopener noreferrer">Puff On This! 🌬🔥♡ Playlist ♡ By LittleRedBigSmile ↗</a>
        <a href="https://www.youtube.com/playlist?list=PLJFApLzOaNXQ" target="_blank" rel="noopener noreferrer">Instrumentals &amp; Beats By LittleRedBigSmile ↗</a>
        <a href={appImage('references.html')} target="_blank" rel="noopener noreferrer">📚 Food, Growing &amp; Wellbeing Reference Shelf ↗</a>
      </footer>
    </div>
  );
}
export default App;
