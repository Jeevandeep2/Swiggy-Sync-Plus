// Sync+ Central Restaurant Data Layer
// 16 restaurants across Bangalore micro-markets with kitchen telemetry
// for the Beat-the-Rush Radar (Smart Restaurant Availability engine).

import type { RestaurantWithTelemetry, MenuItem } from '../types';

const unsplash = (id: string, w = 600, h = 400) =>
  `https://images.unsplash.com/${id}?w=${w}&h=${h}&fit=crop`;

export const restaurants: RestaurantWithTelemetry[] = [
  {
    id: 'r1', name: 'Saravana Bhavan', cuisines: ['South Indian', 'Vegetarian', 'Tiffin'],
    rating: 4.5, reviewCount: 2341, imageUrl: unsplash('photo-1567188040759-fb8a883dc6d8'),
    deliveryTime: 25, deliveryFee: 0, minimumOrder: 99, discount: 'FLAT 30% OFF',
    isOpen: true, distance: 1.2, tags: ['pure-veg', 'top-rated', 'one-free'],
    coordinates: { lat: 12.9352, lng: 77.6245, address: '5th Block, Koramangala, Bangalore' },
    kitchen: { kotVolume: 8, avgPrepTime: 12, riderDensity: 8, openingHour: 7, closingHour: 23 },
    geoCell: 'koramangala-5a', priceBand: 2, signatureDish: 'Masala Dosa',
  },
  {
    id: 'r2', name: 'Beijing Bites', cuisines: ['Chinese', 'Asian', 'Noodles'],
    rating: 4.3, reviewCount: 1876, imageUrl: unsplash('photo-1525755662778-989d0524087e'),
    deliveryTime: 30, deliveryFee: 0, minimumOrder: 149, discount: 'UPTO 50% OFF',
    isOpen: true, distance: 2.1, tags: ['top-rated', 'one-free'],
    coordinates: { lat: 12.9378, lng: 77.6265, address: 'Jyoti Nivas College Road, Koramangala' },
    kitchen: { kotVolume: 14, avgPrepTime: 18, riderDensity: 6, openingHour: 11, closingHour: 23 },
    geoCell: 'koramangala-5a', priceBand: 2, signatureDish: 'Dragon Paneer',
  },
  {
    id: 'r3', name: 'Pizza Express', cuisines: ['Italian', 'Pizza', 'Fast Food'],
    rating: 4.2, reviewCount: 1543, imageUrl: unsplash('photo-1565299624946-b23f4036de5f'),
    deliveryTime: 35, deliveryFee: 49, minimumOrder: 199, isOpen: true, distance: 1.8,
    tags: ['offers'],
    coordinates: { lat: 12.9321, lng: 77.6212, address: '80 Feet Road, Koramangala' },
    kitchen: { kotVolume: 11, avgPrepTime: 20, riderDensity: 5, openingHour: 11, closingHour: 23 },
    geoCell: 'koramangala-6b', priceBand: 2, signatureDish: 'Margherita Supreme',
  },
  {
    id: 'r4', name: 'The Bowl Company', cuisines: ['Healthy', 'Salads', 'Bowls'],
    rating: 4.6, reviewCount: 987, imageUrl: unsplash('photo-1512621776951-a57141f2eefd'),
    deliveryTime: 20, deliveryFee: 0, minimumOrder: 129, discount: '20% OFF',
    isOpen: true, distance: 0.9, tags: ['pure-veg', 'one-free', 'healthy'],
    coordinates: { lat: 12.9389, lng: 77.6289, address: '4th Block, Koramangala' },
    kitchen: { kotVolume: 5, avgPrepTime: 10, riderDensity: 9, openingHour: 9, closingHour: 22 },
    geoCell: 'koramangala-4c', priceBand: 2, signatureDish: 'Protein Grain Bowl',
  },
  {
    id: 'r5', name: 'MTR 1924', cuisines: ['South Indian', 'North Indian', 'Vegetarian'],
    rating: 4.7, reviewCount: 3421, imageUrl: unsplash('photo-1596797038530-2c107229654b'),
    deliveryTime: 28, deliveryFee: 0, minimumOrder: 149, isOpen: true, distance: 2.5,
    tags: ['pure-veg', 'top-rated', 'one-free', 'heritage'],
    coordinates: { lat: 12.9312, lng: 77.6198, address: 'Lalbagh Road, Bangalore' },
    kitchen: { kotVolume: 16, avgPrepTime: 15, riderDensity: 7, openingHour: 6, closingHour: 22 },
    geoCell: 'lalbagh-1a', priceBand: 2, signatureDish: 'Rava Idli',
  },
  {
    id: 'r6', name: 'Burger Farm', cuisines: ['Burgers', 'Fast Food', 'American'],
    rating: 4.1, reviewCount: 2156, imageUrl: unsplash('photo-1571091718767-18b5b1457add'),
    deliveryTime: 22, deliveryFee: 29, minimumOrder: 99, discount: 'BUY 1 GET 1',
    isOpen: true, distance: 1.5, tags: ['offers'],
    coordinates: { lat: 12.9367, lng: 77.6234, address: '6th Block, Koramangala' },
    kitchen: { kotVolume: 9, avgPrepTime: 8, riderDensity: 8, openingHour: 11, closingHour: 23 },
    geoCell: 'koramangala-6b', priceBand: 1, signatureDish: 'Smoky BBQ Burger',
  },
  {
    id: 'r7', name: 'Anjappar Chettinad', cuisines: ['Chettinad', 'South Indian', 'Non-Veg'],
    rating: 4.4, reviewCount: 1678, imageUrl: unsplash('photo-1546833999-b9f581a1996d'),
    deliveryTime: 32, deliveryFee: 49, minimumOrder: 199, isOpen: false, distance: 3.1,
    tags: ['top-rated'],
    coordinates: { lat: 12.9298, lng: 77.6187, address: 'Jakkasandra, Koramangala' },
    kitchen: { kotVolume: 0, avgPrepTime: 25, riderDensity: 4, openingHour: 12, closingHour: 23 },
    geoCell: 'koramangala-8d', priceBand: 3, signatureDish: 'Chettinad Chicken',
  },
  {
    id: 'r8', name: 'Third Wave Coffee', cuisines: ['Cafe', 'Beverages', 'Desserts'],
    rating: 4.5, reviewCount: 1234, imageUrl: unsplash('photo-1501339847302-ac426a4a7cbb'),
    deliveryTime: 18, deliveryFee: 0, minimumOrder: 49, discount: 'FLAT 25% OFF',
    isOpen: true, distance: 0.7, tags: ['one-free', 'cafe'],
    coordinates: { lat: 12.9401, lng: 77.6301, address: '5th Block, Koramangala' },
    kitchen: { kotVolume: 6, avgPrepTime: 7, riderDensity: 9, openingHour: 8, closingHour: 23 },
    geoCell: 'koramangala-5a', priceBand: 2, signatureDish: 'Cold Brew Tonic',
  },
  // ── Expansion batch ──
  {
    id: 'r9', name: 'Meghana Foods', cuisines: ['Biryani', 'North Indian', 'Non-Veg'],
    rating: 4.6, reviewCount: 8912, imageUrl: unsplash('photo-1563379926898-05f4575a45d8'),
    deliveryTime: 24, deliveryFee: 0, minimumOrder: 249, discount: '₹100 OFF ABOVE ₹499',
    isOpen: true, distance: 2.8, tags: ['top-rated', 'one-free', 'biryani'],
    coordinates: { lat: 12.9345, lng: 77.6151, address: '5th Block, Koramangala' },
    kitchen: { kotVolume: 4, avgPrepTime: 16, riderDensity: 9, openingHour: 11, closingHour: 23 },
    geoCell: 'koramangala-5b', priceBand: 3, signatureDish: 'Boneless Chicken Biryani',
  },
  {
    id: 'r10', name: 'Biryani Blues', cuisines: ['Biryani', 'Hyderabadi', 'Non-Veg'],
    rating: 4.3, reviewCount: 6543, imageUrl: unsplash('photo-1589302168068-964664d93dc0'),
    deliveryTime: 55, deliveryFee: 29, minimumOrder: 199, isOpen: true, distance: 1.4,
    tags: ['biryani', 'rush-hour'],
    coordinates: { lat: 12.9371, lng: 77.6251, address: 'Jyoti Nivas, Koramangala' },
    kitchen: { kotVolume: 34, avgPrepTime: 45, riderDensity: 2, openingHour: 11, closingHour: 23 },
    geoCell: 'koramangala-5a', priceBand: 2, signatureDish: 'Hyderabadi Dum Biryani',
  },
  {
    id: 'r11', name: 'CTR Malleshwaram', cuisines: ['South Indian', 'Tiffin', 'Vegetarian'],
    rating: 4.6, reviewCount: 4230, imageUrl: unsplash('photo-1589301760014-d929f3979dbc'),
    deliveryTime: 34, deliveryFee: 39, minimumOrder: 99, isOpen: true, distance: 4.2,
    tags: ['pure-veg', 'top-rated', 'heritage'],
    coordinates: { lat: 13.0035, lng: 77.5716, address: '8th Cross, Malleshwaram' },
    kitchen: { kotVolume: 12, avgPrepTime: 10, riderDensity: 5, openingHour: 6, closingHour: 12 },
    geoCell: 'malleshwaram-2f', priceBand: 1, signatureDish: 'Benne Masala Dosa',
  },
  {
    id: 'r12', name: 'Karnataka Bhavan Bhavan', cuisines: ['South Indian', 'North Indian', 'Thali'],
    rating: 4.2, reviewCount: 2890, imageUrl: unsplash('photo-1504674900247-0877df9cc836'),
    deliveryTime: 26, deliveryFee: 0, minimumOrder: 149, discount: '₹75 OFF ABOVE ₹299',
    isOpen: true, distance: 2.2, tags: ['pure-veg', 'one-free'],
    coordinates: { lat: 12.9402, lng: 77.6242, address: 'KHB Colony, Koramangala' },
    kitchen: { kotVolume: 7, avgPrepTime: 13, riderDensity: 8, openingHour: 9, closingHour: 22 },
    geoCell: 'koramangala-5b', priceBand: 1, signatureDish: 'Unlimited Thali',
  },
  {
    id: 'r13', name: 'Shawarma Junction', cuisines: ['Arabian', 'Shawarma', 'Street Food'],
    rating: 4.0, reviewCount: 1985, imageUrl: unsplash('photo-1529006557810-274b9b2fc783'),
    deliveryTime: 19, deliveryFee: 25, minimumOrder: 79, discount: 'FLAT 20% OFF',
    isOpen: true, distance: 1.0, tags: ['offers', 'late-night'],
    coordinates: { lat: 12.9362, lng: 77.6218, address: 'Wazir Hassan Junction' },
    kitchen: { kotVolume: 6, avgPrepTime: 6, riderDensity: 10, openingHour: 16, closingHour: 2 },
    geoCell: 'koramangala-6b', priceBand: 1, signatureDish: 'Al Falak Shawarma',
  },
  {
    id: 'r14', name: 'Truffles', cuisines: ['Continental', 'Burgers', 'Steaks'],
    rating: 4.7, reviewCount: 12400, imageUrl: unsplash('photo-1550547660-d9450f859349'),
    deliveryTime: 38, deliveryFee: 49, minimumOrder: 249, isOpen: true, distance: 3.4,
    tags: ['top-rated', 'late-night'],
    coordinates: { lat: 12.9349, lng: 77.6101, address: 'St. Marks Road, Bangalore' },
    kitchen: { kotVolume: 21, avgPrepTime: 28, riderDensity: 4, openingHour: 11, closingHour: 23 },
    geoCell: 'stmarks-3a', priceBand: 3, signatureDish: 'Ultimate Chicken Burger',
  },
  {
    id: 'r15', name: 'Anand Sweets & Savouries', cuisines: ['Desserts', 'Sweets', 'North Indian'],
    rating: 4.4, reviewCount: 3120, imageUrl: unsplash('photo-1587314168485-3236d6710814'),
    deliveryTime: 27, deliveryFee: 0, minimumOrder: 99, discount: '₹50 OFF ABOVE ₹249',
    isOpen: true, distance: 1.9, tags: ['pure-veg', 'one-free'],
    coordinates: { lat: 12.9419, lng: 77.6265, address: 'Domlur, Bangalore' },
    kitchen: { kotVolume: 4, avgPrepTime: 9, riderDensity: 8, openingHour: 8, closingHour: 21 },
    geoCell: 'domlur-7c', priceBand: 1, signatureDish: 'Mysore Pak',
  },
  {
    id: 'r16', name: 'Nagarjuna', cuisines: ['Andhra', 'Non-Veg', 'Biryani'],
    rating: 4.5, reviewCount: 7845, imageUrl: unsplash('photo-1631515243349-e0cb75fb8d3a'),
    deliveryTime: 30, deliveryFee: 39, minimumOrder: 199, isOpen: true, distance: 2.6,
    tags: ['top-rated', 'biryani', 'late-night'],
    coordinates: { lat: 12.9719, lng: 77.6412, address: 'Residency Road, Bangalore' },
    kitchen: { kotVolume: 15, avgPrepTime: 22, riderDensity: 6, openingHour: 12, closingHour: 23 },
    geoCell: 'residency-4e', priceBand: 3, signatureDish: 'Andhra Chicken Curry',
  },
];

export function getRestaurant(id: string): RestaurantWithTelemetry | undefined {
  return restaurants.find((r) => r.id === id);
}

// ─── Menu items (60+ across key restaurants) ────────────────────────
const IMG = {
  dosa: unsplash('photo-1589301760014-d929f3979dbc', 400, 300),
  idli: unsplash('photo-1589301760014-d929f3979dbc', 400, 300),
  biryani: unsplash('photo-1563379926898-05f4575a45d8', 400, 300),
  biryani2: unsplash('photo-1589302168068-964664d93dc0', 400, 300),
  curry: unsplash('photo-1631515243349-e0cb75fb8d3a', 400, 300),
  noodles: unsplash('photo-1525755662778-989d0524087e', 400, 300),
  manchurian: unsplash('photo-1525755662778-989d0524087e', 400, 300),
  pizza: unsplash('photo-1565299624946-b23f4036de5f', 400, 300),
  burger: unsplash('photo-1571091718767-18b5b1457add', 400, 300),
  burger2: unsplash('photo-1550547660-d9450f859349', 400, 300),
  salad: unsplash('photo-1512621776951-a57141f2eefd', 400, 300),
  bowl: unsplash('photo-1546069901-ba9599a7e63c', 400, 300),
  coffee: unsplash('photo-1501339847302-ac426a4a7cbb', 400, 300),
  shake: unsplash('photo-1572490122747-3968b75cc699', 400, 300),
  shawarma: unsplash('photo-1529006557810-274b9b2fc783', 400, 300),
  thali: unsplash('photo-1504674900247-0877df9cc836', 400, 300),
  sweets: unsplash('photo-1587314168485-3236d6710814', 400, 300),
  chettinad: unsplash('photo-1546833999-b9f581a1996d', 400, 300),
  tandoori: unsplash('photo-1600891964092-4316c288032e', 400, 300),
  paneer: unsplash('photo-1631452180519-c014fe946bc7', 400, 300),
  paratha: unsplash('photo-1628294895950-9805252327bc', 400, 300),
  fries: unsplash('photo-1573080496219-bb080dd4f877', 400, 300),
  icecream: unsplash('photo-1560008581-09826d1de69e', 400, 300),
  cake: unsplash('photo-1578985545062-69928b1d9587', 400, 300),
};

// Helper to build menu items compactly
type Seed = [
  id: string, name: string, desc: string, price: number, img: string,
  isVeg: boolean, category: string, tags: string[],
  ingredients: string[], spice: 0 | 1 | 2 | 3,
  mealTypes: ('breakfast' | 'lunch' | 'snack' | 'dinner')[],
  calories: number, protein: number, carbs: number, fat: number,
  originalPrice?: number
];

function build(restaurantId: string, seeds: Seed[]): MenuItem[] {
  return seeds.map(([id, name, desc, price, img, isVeg, category, tags, ingredients, spice, mealTypes, cal, prot, carbs, fat, op]) => ({
    id, restaurantId, name, description: desc, price,
    originalPrice: op, imageUrl: img, isVeg, isAvailable: true,
    category, tags,
    vector: { ingredients, spiceLevel: spice, mealTypes },
    nutrition: { calories: cal, protein: prot, carbs, fat },
  }));
}

export const menuItems: MenuItem[] = [
  // ── r1 Saravana Bhavan (South Indian, veg) ──
  ...build('r1', [
    ['m1', 'Masala Dosa', 'Crispy rice crepe stuffed with spiced potato filling, sambar & coconut chutney', 120, IMG.dosa, true, 'Breakfast', ['popular', 'signature'], ['rice', 'potato', 'onion', 'mustard', 'curry leaves', 'ghee'], 1, ['breakfast'], 350, 8, 45, 12, 150],
    ['m2', 'Idli Sambar (4 pcs)', 'Steamed rice cakes with lentil sambar and fresh coconut chutney', 90, IMG.idli, true, 'Breakfast', ['healthy'], ['rice', 'urad dal', 'sambar', 'coconut'], 0, ['breakfast'], 200, 6, 38, 3],
    ['m3', 'Medu Vada (2 pcs)', 'Crispy lentil donuts, golden-fried, with sambar & chutney', 80, IMG.idli, true, 'Breakfast', ['popular'], ['urad dal', 'pepper', 'curry leaves'], 1, ['breakfast', 'snack'], 280, 7, 32, 14],
    ['m4', 'Rava Upma', 'Semolina tossed with vegetables, mustard seeds & curry leaves', 70, IMG.idli, true, 'Breakfast', ['healthy'], ['semolina', 'carrot', 'peas', 'mustard', 'ghee'], 0, ['breakfast'], 220, 5, 35, 6],
    ['m5', 'Pongal with Vada', 'Ghee-rich rice-lentil porridge with cashews and a crispy vada', 110, IMG.idli, true, 'Breakfast', ['signature'], ['rice', 'moong dal', 'ghee', 'cashew', 'pepper'], 1, ['breakfast'], 380, 9, 48, 16, 130],
    ['m6', 'Mini Tiffin', '2 Idli + 1 Vada + Mini Dosa with sambar and chutney', 140, IMG.idli, true, 'Main Course', ['combo'], ['rice', 'urad dal', 'potato', 'sambar'], 1, ['breakfast', 'lunch'], 420, 12, 55, 15],
    ['m7', 'Vegetable Biryani', 'Basmati layered with garden vegetables, saffron & served with raita', 180, IMG.biryani, true, 'Main Course', ['popular', 'signature'], ['basmati', 'carrot', 'beans', 'saffron', 'mint', 'yogurt'], 2, ['lunch', 'dinner'], 450, 10, 65, 14, 220],
    ['m8', 'Curd Rice', 'Comforting yogurt rice tempered with mustard, ginger & curry leaves', 90, IMG.thali, true, 'Main Course', ['healthy', 'comfort'], ['rice', 'yogurt', 'mustard', 'ginger'], 0, ['lunch', 'dinner'], 280, 8, 42, 8],
    ['m9', 'Lemon Rice', 'Tangy rice with lemon, peanuts, turmeric & curry leaves', 85, IMG.thali, true, 'Main Course', ['popular'], ['rice', 'lemon', 'peanut', 'turmeric'], 1, ['lunch'], 300, 6, 48, 10],
    ['m10', 'Bisibele Bath', 'Karnataka-style spicy rice-lentil medley with vegetables', 130, IMG.thali, true, 'Main Course', ['signature', 'spicy'], ['rice', 'toor dal', 'mixed vegetables', 'ghee', 'bisi bele masala'], 2, ['lunch', 'dinner'], 380, 11, 52, 12],
    ['m11', 'Filter Coffee', 'Traditional South Indian filter kaapi, frothy & strong', 35, IMG.coffee, true, 'Beverages', ['popular'], ['coffee', 'milk', 'sugar'], 0, ['breakfast'], 90, 2, 12, 3],
  ]),

  // ── r2 Beijing Bites (Chinese) ──
  ...build('r2', [
    ['m20', 'Dragon Paneer', 'Crisp paneer tossed in a fiery dragon chilli-garlic glaze', 240, IMG.paneer, true, 'Starters', ['popular', 'signature', 'spicy'], ['paneer', 'chilli', 'garlic', 'soy'], 3, ['dinner', 'snack'], 420, 16, 28, 24],
    ['m21', 'Veg Hakka Noodles', 'Wok-tossed noodles with julienned garden vegetables', 180, IMG.noodles, true, 'Main Course', ['popular'], ['noodles', 'cabbage', 'carrot', 'soy', 'spring onion'], 1, ['lunch', 'dinner'], 460, 11, 62, 14],
    ['m22', 'Chilli Paneer Dry', 'Indo-Chinese favourite — paneer, capsicum, onion in chilli sauce', 230, IMG.paneer, true, 'Starters', ['spicy'], ['paneer', 'capsicum', 'onion', 'chilli sauce'], 3, ['dinner'], 480, 17, 30, 26],
    ['m23', 'Gobi Manchurian', 'Cauliflower florets in tangy manchurian sauce', 170, IMG.manchurian, true, 'Starters', ['popular'], ['cauliflower', 'corn flour', 'garlic', 'soy'], 2, ['snack', 'dinner'], 390, 7, 42, 18],
    ['m24', 'Chicken Fried Rice', 'Classic wok rice with shredded chicken & burnt garlic', 210, IMG.noodles, false, 'Main Course', ['popular'], ['rice', 'chicken', 'garlic', 'soy', 'egg'], 1, ['lunch', 'dinner'], 520, 22, 58, 18],
    ['m25', 'Schezwan Paneer Roll', 'Flaky paratha rolled around schezwan paneer & crunchy veggies', 190, IMG.paneer, true, 'Rolls', ['spicy'], ['paneer', 'schezwan', 'paratha', 'cabbage'], 3, ['snack', 'dinner'], 450, 14, 46, 20],
  ]),

  // ── r3 Pizza Express ──
  ...build('r3', [
    ['m30', 'Margherita Supreme', 'Hand-stretched base, San Marzano sauce, double mozzarella & basil', 260, IMG.pizza, true, 'Pizza', ['popular', 'signature'], ['pizza base', 'mozzarella', 'tomato sauce', 'basil'], 0, ['lunch', 'dinner'], 540, 20, 58, 22],
    ['m31', 'Farmhouse Pizza', 'Loaded with capsicum, onion, corn, mushroom & olives', 320, IMG.pizza, true, 'Pizza', ['popular'], ['pizza base', 'mozzarella', 'capsicum', 'mushroom', 'olives'], 0, ['lunch', 'dinner'], 610, 22, 64, 26],
    ['m32', 'Peri Peri Chicken Pizza', 'Spiced peri-peri chicken, red paprika & cheese pull', 380, IMG.pizza, false, 'Pizza', ['spicy'], ['pizza base', 'chicken', 'peri peri', 'mozzarella'], 2, ['dinner'], 680, 30, 60, 30],
    ['m33', 'Garlic Bread Sticks', 'Buttery garlic bread with herb seasoning & dip', 130, IMG.fries, true, 'Sides', ['popular'], ['wheat flour', 'garlic', 'butter', 'oregano'], 0, ['snack'], 320, 7, 38, 14],
  ]),

  // ── r4 The Bowl Company ──
  ...build('r4', [
    ['m40', 'Protein Grain Bowl', 'Quinoa, millet, chickpea, paneer cubes & tahini drizzle', 280, IMG.bowl, true, 'Bowls', ['popular', 'signature', 'healthy'], ['quinoa', 'millets', 'chickpea', 'paneer', 'tahini'], 0, ['lunch', 'dinner'], 460, 24, 46, 16],
    ['m41', 'Caesar Salad Bowl', 'Romaine, parmesan, sourdough croutons & classic caesar', 240, IMG.salad, true, 'Salads', ['healthy'], ['romaine', 'parmesan', 'croutons', 'caesar dressing'], 0, ['lunch'], 310, 12, 22, 18],
    ['m42', 'Peanut Buddha Bowl', 'Brown rice, roasted veggies, crispy tofu & peanut sauce', 260, IMG.bowl, true, 'Bowls', ['healthy', 'vegan'], ['brown rice', 'tofu', 'broccoli', 'peanut butter'], 1, ['lunch', 'dinner'], 480, 18, 52, 20],
    ['m43', 'Mexican Fiesta Bowl', 'Brown rice, black beans, corn salsa, sour cream & cheese', 290, IMG.bowl, true, 'Bowls', ['popular'], ['brown rice', 'black beans', 'corn', 'salsa', 'cheese'], 1, ['lunch', 'dinner'], 520, 19, 58, 21],
  ]),

  // ── r5 MTR 1924 ──
  ...build('r5', [
    ['m50', 'Rava Idli', 'MTR signature pillowy semolina idlis with cashew & ghee', 110, IMG.idli, true, 'Breakfast', ['signature', 'popular'], ['semolina', 'yogurt', 'cashew', 'ghee'], 0, ['breakfast'], 260, 7, 40, 8],
    ['m51', 'Benne Masala Dosa', 'Buttery benne dosa with potato palya & chutney trio', 130, IMG.dosa, true, 'Breakfast', ['popular'], ['rice', 'benne ghee', 'potato', 'onion'], 1, ['breakfast'], 370, 8, 44, 15],
    ['m52', 'Kharabath', 'Upma-style semolina with vegetables & MTR masala', 100, IMG.thali, true, 'Breakfast', ['popular'], ['semolina', 'carrot', 'beans', 'ghee'], 1, ['breakfast'], 300, 6, 42, 10],
    ['m53', 'Kesari Bath', 'Saffron-semolina halwa with ghee, cashew & raisin', 90, IMG.sweets, true, 'Breakfast', ['sweet'], ['semolina', 'saffron', 'ghee', 'sugar', 'cashew'], 0, ['breakfast'], 330, 4, 48, 14],
    ['m54', 'North Indian Thali', 'Roti, paneer butter masala, dal, rice, salad, curd & dessert', 280, IMG.thali, true, 'Main Course', ['popular', 'combo'], ['roti', 'paneer', 'dal', 'rice', 'curd'], 1, ['lunch', 'dinner'], 720, 22, 88, 28],
  ]),

  // ── r6 Burger Farm ──
  ...build('r6', [
    ['m60', 'Smoky BBQ Burger', 'Char-grilled patty, smoky BBQ glaze, cheddar & onion rings', 180, IMG.burger, false, 'Burgers', ['popular', 'signature'], ['chicken patty', 'bbq sauce', 'cheddar', 'onion rings'], 1, ['dinner', 'snack'], 560, 26, 44, 28],
    ['m61', 'Crispy Veg Burger', 'Golden veg patty, lettuce, tomato & creamy mayo', 110, IMG.burger, true, 'Burgers', ['popular'], ['veg patty', 'lettuce', 'tomato', 'mayo'], 0, ['snack', 'dinner'], 420, 10, 42, 20],
    ['m62', 'Paneer Tikka Burger', 'Tandoori paneer steak with mint mayo & pickled onion', 160, IMG.burger, true, 'Burgers', ['spicy'], ['paneer', 'tandoori masala', 'mint mayo'], 2, ['dinner'], 490, 18, 40, 26],
    ['m63', 'Peri Peri Fries', 'Crispy fries dusted in fiery peri peri', 110, IMG.fries, true, 'Sides', ['popular', 'spicy'], ['potato', 'peri peri'], 2, ['snack'], 340, 5, 42, 16],
  ]),

  // ── r7 Anjappar Chettinad ──
  ...build('r7', [
    ['m70', 'Chettinad Chicken', 'Fiery Chettinad masala roast chicken, bone-in', 340, IMG.chettinad, false, 'Main Course', ['signature', 'spicy', 'popular'], ['chicken', 'chettinad masala', 'coconut', 'star anise'], 3, ['lunch', 'dinner'], 580, 38, 12, 38],
    ['m71', 'Chettinad Pepper Chicken', 'Black-pepper dominant dry roast with curry leaves', 350, IMG.chettinad, false, 'Main Course', ['spicy'], ['chicken', 'black pepper', 'curry leaves'], 3, ['dinner'], 540, 40, 10, 34],
    ['m72', 'Appam (2 pcs)', 'Lacy rice pancakes with soft centers', 70, IMG.idli, true, 'Breads', [], ['rice', 'coconut milk'], 0, ['breakfast', 'dinner'], 180, 3, 30, 5],
  ]),

  // ── r8 Third Wave Coffee ──
  ...build('r8', [
    ['m80', 'Cold Brew Tonic', '18-hour cold brew over tonic, orange & rosemary', 220, IMG.coffee, true, 'Beverages', ['signature', 'popular'], ['cold brew', 'tonic', 'orange', 'rosemary'], 0, ['snack'], 60, 0, 14, 0],
    ['m81', 'Cappuccino', 'Double-shot espresso with velvety micro-foam', 180, IMG.coffee, true, 'Beverages', ['popular'], ['espresso', 'milk'], 0, ['breakfast', 'snack'], 120, 6, 10, 6],
    ['m82', 'Chocolate Croissant', 'Flaky butter croissant with dark chocolate batons', 190, IMG.cake, true, 'Bakery', ['popular'], ['wheat', 'butter', 'dark chocolate'], 0, ['breakfast', 'snack'], 340, 6, 36, 18],
    ['m83', 'Blueberry Cheesecake', 'New York style baked cheesecake, blueberry compote', 280, IMG.cake, true, 'Desserts', ['popular', 'signature'], ['cream cheese', 'blueberry', 'biscuit base'], 0, ['snack'], 420, 7, 38, 26],
  ]),

  // ── r9 Meghana Foods (Biryani) ──
  ...build('r9', [
    ['m90', 'Boneless Chicken Biryani', 'Meghana signature — long-grain biryani, juicy boneless chicken', 380, IMG.biryani, false, 'Biryani', ['popular', 'signature'], ['basmati', 'chicken', 'saffron', 'mint', 'yogurt', 'biriyani masala'], 2, ['lunch', 'dinner'], 680, 32, 68, 26],
    ['m91', 'Andhra Chicken Biryani', 'Guntur chilli heat layered with dum-cooked rice', 360, IMG.biryani, false, 'Biryani', ['spicy', 'popular'], ['basmati', 'chicken', 'guntur chilli', 'mint'], 3, ['lunch', 'dinner'], 660, 31, 66, 25],
    ['m92', 'Veg Dum Biryani', 'Seasonal vegetables dum-cooked with saffron rice & raita', 280, IMG.biryani2, true, 'Biryani', [], ['basmati', 'mixed vegetables', 'saffron', 'yogurt'], 1, ['lunch', 'dinner'], 540, 12, 72, 18],
    ['m93', 'Chicken Kabab (4 pcs)', 'Charcoal-grilled juicy chicken kababs', 320, IMG.tandoori, false, 'Starters', ['popular'], ['chicken', 'yogurt', 'tandoori masala'], 2, ['dinner'], 410, 35, 6, 24],
  ]),

  // ── r10 Biryani Blues (the bottleneck) ──
  ...build('r10', [
    ['m100', 'Hyderabadi Dum Biryani', 'Slow-dum cooked, sealed-handi biryani with saffron & mint', 340, IMG.biryani2, false, 'Biryani', ['popular', 'signature'], ['basmati', 'chicken', 'saffron', 'mint', 'yogurt', 'biryani masala'], 2, ['lunch', 'dinner'], 650, 30, 66, 25],
    ['m101', 'Chicken 65', 'Crispy curry-leaf & chilli tossed chicken bites', 280, IMG.tandoori, false, 'Starters', ['spicy', 'popular'], ['chicken', 'curry leaves', 'chilli', 'yogurt'], 3, ['dinner'], 430, 33, 10, 26],
  ]),

  // ── r11 CTR Malleshwaram ──
  ...build('r11', [
    ['m110', 'Benne Masala Dosa', 'Legendary CTR benne dosa — crisp, ghee-roasted', 100, IMG.dosa, true, 'Breakfast', ['signature', 'popular'], ['rice', 'benne', 'potato', 'onion'], 1, ['breakfast'], 350, 8, 42, 14],
    ['m111', 'Idli Vada Combo', '2 idli + 1 vada with sambar & thick coconut chutney', 80, IMG.idli, true, 'Breakfast', ['popular'], ['rice', 'urad dal', 'sambar'], 0, ['breakfast'], 260, 8, 36, 8],
  ]),

  // ── r12 Karnataka Bhavan ──
  ...build('r12', [
    ['m120', 'Unlimited Veg Thali', 'Roti, rice, 2 sabzi, dal, sambar, curd, sweet — unlimited', 220, IMG.thali, true, 'Main Course', ['popular', 'signature', 'combo'], ['roti', 'rice', 'dal', 'mixed vegetables', 'curd'], 1, ['lunch', 'dinner'], 690, 20, 92, 22],
    ['m121', 'Masala Papad', 'Crisp papad topped with onion-tomato masala', 60, IMG.fries, true, 'Sides', [], ['papad', 'onion', 'tomato', 'coriander'], 0, ['snack'], 120, 3, 16, 5],
  ]),

  // ── r13 Shawarma Junction ──
  ...build('r13', [
    ['m130', 'Al Falak Shawarma', 'Signature chicken shawarma, garlic mayo, pickled turnip', 140, IMG.shawarma, false, 'Rolls', ['popular', 'signature'], ['chicken', 'pita', 'garlic mayo', 'pickles'], 1, ['snack', 'dinner'], 460, 28, 40, 20],
    ['m131', 'Jumbo Chicken Shawarma', 'Double meat, double fries loaded roll', 220, IMG.shawarma, false, 'Rolls', ['popular'], ['chicken', 'pita', 'fries', 'garlic mayo'], 1, ['dinner'], 680, 40, 55, 30],
    ['m132', 'Falafel Wrap', 'Chickpea falafel, hummus, tahini & crunchy salad', 130, IMG.shawarma, true, 'Rolls', ['vegan'], ['chickpea', 'hummus', 'tahini', 'pita'], 1, ['snack', 'lunch'], 420, 16, 48, 16],
  ]),

  // ── r14 Truffles ──
  ...build('r14', [
    ['m140', 'Ultimate Chicken Burger', 'Truffles legend — grilled chicken, baconnaise, cheese & egg', 320, IMG.burger2, false, 'Burgers', ['signature', 'popular'], ['chicken', 'egg', 'cheese', 'baconnaise', 'lettuce'], 1, ['lunch', 'dinner'], 720, 38, 46, 40],
    ['m141', 'Chilli Cheese Toast', 'Baked cheese-chilli on thick bread — the cult classic', 180, IMG.fries, true, 'Sides', ['popular'], ['bread', 'cheddar', 'green chilli'], 2, ['snack'], 380, 14, 28, 22],
    ['m142', 'Lamb Steak with Mash', 'Grilled lamb, herbed butter, creamy mashed potato', 520, IMG.curry, false, 'Main Course', ['signature'], ['lamb', 'potato', 'butter', 'herbs'], 1, ['dinner'], 780, 45, 30, 48],
  ]),

  // ── r15 Anand Sweets ──
  ...build('r15', [
    ['m150', 'Mysore Pak (250g)', 'Ghee-rich gram-flour melt-in-mouth classic', 180, IMG.sweets, true, 'Sweets', ['signature', 'popular'], ['gram flour', 'ghee', 'sugar'], 0, ['snack'], 480, 6, 58, 26],
    ['m151', 'Kaju Katli (250g)', 'Cashew fudge diamonds, silver-leafed', 320, IMG.sweets, true, 'Sweets', ['popular'], ['cashew', 'sugar', 'ghee'], 0, ['snack'], 520, 10, 56, 28],
    ['m152', 'Dry Fruit Laddu (4 pcs)', 'Ghee-laden laddus packed with nuts & raisins', 260, IMG.sweets, true, 'Sweets', ['healthy'], ['dates', 'cashew', 'almond', 'ghee'], 0, ['snack', 'breakfast'], 460, 9, 54, 24],
  ]),

  // ── r16 Nagarjuna ──
  ...build('r16', [
    ['m160', 'Andhra Chicken Curry', 'Nellore-style fiery curry with curry leaves & guntur', 360, IMG.curry, false, 'Main Course', ['signature', 'spicy', 'popular'], ['chicken', 'guntur chilli', 'curry leaves', 'coconut'], 3, ['lunch', 'dinner'], 590, 39, 14, 36],
    ['m161', 'Natu Kodi Biryani', 'Country-chicken biryani, rustic Andhra spice', 390, IMG.biryani, false, 'Biryani', ['spicy'], ['basmati', 'country chicken', 'andhra masala'], 3, ['dinner'], 670, 33, 64, 27],
    ['m162', 'Andhra Fish Fry', 'Rava-crusted river fish fry with nalimeen karam', 380, IMG.tandoori, false, 'Starters', ['popular'], ['fish', 'rava', 'andhra masala'], 2, ['dinner'], 440, 34, 12, 26],
  ]),
];

export function getMenuForRestaurant(restaurantId: string): MenuItem[] {
  return menuItems.filter((m) => m.restaurantId === restaurantId);
}

export function getMenuItem(id: string): MenuItem | undefined {
  return menuItems.find((m) => m.id === id);
}

// Instamart-style products reuse the same MenuItem pipeline
export const instamartProducts: MenuItem[] = [
  ...build('instamart-store', [
    ['im-1', 'Fresh Alphonso Mangoes - Pack of 6', '1 kg', 349, unsplash('photo-1553279768-865429fa0078', 400, 300), true, 'fresh', [], ['mango'], 0, ['snack'], 200, 2, 50, 1, 449],
    ['im-2', 'Amul Taaza Toned Milk', '1 L Packet', 54, unsplash('photo-1563636619-e9143da7973b', 400, 300), true, 'dairy', [], ['milk'], 0, ['breakfast'], 120, 6, 12, 5],
    ['im-3', 'Brown Bread - Whole Wheat', '400 g', 45, unsplash('photo-1509440159596-0249088772ff', 400, 300), true, 'dairy', [], ['wheat'], 0, ['breakfast'], 240, 8, 44, 3, 50],
    ['im-4', "Lay's India's Magic Masala Chips", '115 g', 30, unsplash('photo-1566478989037-eec170784d0b', 400, 300), true, 'munchies', [], ['potato', 'masala'], 1, ['snack'], 300, 3, 32, 17],
    ['im-5', 'Organic Hass Avocado - 2 Pcs', '300 g', 189, unsplash('photo-1523049673857-eb18f1d7b578', 400, 300), true, 'fresh', [], ['avocado'], 0, ['snack'], 320, 4, 16, 28, 240],
    ['im-6', 'Nutella Hazelnut Cocoa Spread', '350 g Jar', 385, unsplash('photo-1584308666744-24d5c474f2ae', 400, 300), true, 'munchies', [], ['hazelnut', 'cocoa'], 0, ['snack'], 400, 6, 44, 22, 420],
    ['im-7', 'Greek Yogurt Blueberry', '100 g Cup', 60, unsplash('photo-1488477181946-6428a0291777', 400, 300), true, 'dairy', [], ['yogurt', 'blueberry'], 0, ['snack'], 90, 8, 10, 2],
    ['im-8', 'Coca-Cola Zero Sugar Soft Drink', '750 ml Bottle', 40, unsplash('photo-1622483767028-3f66f32aef97', 400, 300), true, 'munchies', [], ['carbonated water'], 0, ['snack'], 0, 0, 0, 0],
    ['im-9', 'Farm Fresh Eggs (6 pcs)', 'Table Tray', 72, unsplash('photo-1518569656558-1f25e69d93d7', 400, 300), false, 'dairy', [], ['egg'], 0, ['breakfast'], 420, 36, 2, 30],
    ['im-10', 'Baby Spinach - 250g', 'Washed & Cut', 49, unsplash('photo-1576045057995-568f588f82fb', 400, 300), true, 'fresh', [], ['spinach'], 0, ['lunch'], 60, 7, 8, 1],
    ['im-11', 'Ice Cream - Belgian Chocolate', '700 ml Tub', 299, unsplash('photo-1560008581-09826d1de69e', 400, 300), true, 'instant', [], ['milk', 'cocoa'], 0, ['snack'], 280, 5, 32, 15, 350],
    ['im-12', 'Instant Ramen - Spicy Chicken', 'Pack of 4', 149, unsplash('photo-1525755662778-989d0524087e', 400, 300), false, 'instant', [], ['wheat', 'chicken', 'chilli'], 2, ['snack'], 380, 9, 52, 15],
  ]),
];
