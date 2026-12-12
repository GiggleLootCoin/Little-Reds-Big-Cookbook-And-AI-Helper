const FOOD_IMAGE_ALIASES: Record<string, string> = {
  'recipe-pie.jpg': 'photo-1504674900247-0877df9cc836',
  'recipe-bangers-and-mash.jpg': 'photo-1555939594-58d7cb561ad1',
  'recipe-irish-stew.jpg': 'photo-1547592180-85f173990554',
  'recipe-carbonara.jpg': 'photo-1551183053-bf91a1d81141',
  'recipe-red-lentil-dal.jpg': 'photo-1511690743698-d9d85f2fbf38',
  'recipe-chickpea-curry.jpg': 'photo-1476224203421-9ac39bcb3327',
  'recipe-jollof-rice.jpg': 'photo-1543353071-873f17a7a088',
  'recipe-rice-and-peas.jpg': 'photo-1540189549336-e6e99c3679fe',
  'recipe-shakshuka.jpg': 'photo-1630564510761-a560db92a09b',
  'recipe-chicken-shawarma.jpg': 'photo-1555939594-58d7cb561ad1',
  'recipe-apple-crumble.jpg': 'photo-1565958011703-44f9829ba187',
  'recipe-macaroni-cheese.jpg': 'photo-1551183053-bf91a1d81141',
  'recipe-falafel.jpg': 'photo-1490645935967-10de6ba17061',
  'recipe-ratatouille.jpg': 'photo-1512621776951-a57141f2eefd',
  'recipe-pancakes.jpg': 'photo-1525351484163-7529414344d8',
  'recipe-greek-lemon-potatoes.jpg': 'photo-1546069901-ba9599a7e63c',
  'recipe-chickpea-tagine.jpg': 'photo-1498837167922-ddd27525d352',
  'recipe-chicken-soup.jpg': 'photo-1540420773420-3366772f4999',
  'recipe-banana-bread.jpg': 'photo-1509440159596-0249088772ff',
  'recipe-roasted-vegetables.jpg': 'photo-1540189549336-e6e99c3679fe',
  'sweet-crepes.jpg': 'photo-1484723091739-30a097e8f929',
  'sweet-baklava.jpg': 'photo-1565299624946-b28f40a0ae38',
  'sweet-churros-food.jpg': 'photo-1565299507177-b0ac66763828',
  'sweet-cannoli.jpg': 'photo-1565958011703-44f9829ba187',
  'sweet-welsh-cakes.jpg': 'photo-1509440159596-0249088772ff',
  'sweet-shortbread.jpg': 'photo-1513104890138-7c749659a591',
  'sweet-brigadeiros.jpg': 'photo-1565299507177-b0ac66763828',
  'sweet-coconut-ladoo.jpg': 'photo-1484723091739-30a097e8f929',
  'stuffed-peppers.jpg': 'photo-1673021889619-0677506b56ac',
  'stuffed-mushrooms.jpg': 'photo-1696177004990-d565c634f935',
  'stuffed-apple-dumplings.jpg': 'photo-1565958011703-44f9829ba187',
  'stuffed-molten-chocolate-cakes.jpg': 'photo-1565299624946-b28f40a0ae38',
};

const LOCAL_IMAGE_ALIASES: Record<string, string> = {
  'recipe-roast-chicken.jpg': 'images/roast-chicken.webp',
  'recipe-tomato-soup.jpg': 'images/tomato-soup.webp',
  'recipe-lasagne.jpg': 'images/lasagne.webp',
};

export function foodImage(path: string): string {
  const cleanPath = String(path || '').replace(/^\\/+/, '');
  const filename = cleanPath.split('/').pop() || '';
  const base = import.meta.env.BASE_URL || '/';
  const basePath = base.endsWith('/') ? base : base + '/';
  const localAlias = LOCAL_IMAGE_ALIASES[filename];

  if (localAlias) return basePath + localAlias;

  const photoId = FOOD_IMAGE_ALIASES[filename]
    || (filename.startsWith('photo-') ? filename.replace(/\\.(?:webp|jpe?g)$/i, '') : '');

  if (photoId) {
    return 'https://images.unsplash.com/' + photoId + '?auto=format&fit=crop&w=1800&q=88';
  }

  return basePath + cleanPath;
}
