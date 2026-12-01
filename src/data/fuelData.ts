export type DietType = 'Vegetarian' | 'Eggetarian' | 'Vegan' | 'Non-Veg';
export type NumbersMode = 'Plate only' | 'Light' | 'Full';
export type FuelGoal =
  | 'Build muscle'
  | 'Lose fat'
  | 'Perform better'
  | 'Eat well, stay steady';

export interface FuelMeal {
  id: string;
  slot: 'Breakfast' | 'Lunch' | 'Snack' | 'Dinner';
  name: string;
  cuisine: 'Maharashtrian' | 'Punjabi' | 'South Indian' | 'Pan-Indian' | 'Hostel Fast';
  diet: DietType[];
  allergens: string[];
  timeMin: number;
  costInr: number;
  proteinG: number;
  kcal: number;
  carbsG: number;
  fatG: number;
  collection: string;
  reason: string;
  story: string;
  testedBy: string;
  ingredients: { item: string; qty: string }[];
  steps: string[];
}

export const FUEL_MEALS: FuelMeal[] = [
  // BREAKFAST
  {
    id: 'fm_moong_chilla',
    slot: 'Breakfast',
    name: 'Besan & Moong Chilla + Curd',
    cuisine: 'Maharashtrian',
    diet: ['Vegetarian', 'Eggetarian', 'Non-Veg'],
    allergens: ['Dairy'],
    timeMin: 15,
    costInr: 45,
    proteinG: 26,
    kcal: 420,
    carbsG: 48,
    fatG: 12,
    collection: '35 g protein vegetarian',
    reason: 'Chickpea & moong flour give real morning protein without heaviness',
    story: 'Crisp golden lentil crepes paired with cooling dahi. Light on the stomach 90 minutes before training.',
    testedBy: 'Chef Rohan · Reviewed by Dt. Kavita (Nov 2026)',
    ingredients: [
      { item: 'Yellow moong & besan batter', qty: '1.5 ladles' },
      { item: 'Curd (dahi)', qty: '1 katori (150 g)' },
      { item: 'Coriander & ginger', qty: '1 tbsp' },
    ],
    steps: [
      'Spread batter thinly on a hot greased tawa.',
      'Drizzle ½ tsp oil around edges; cook 2 minutes per side until crisp.',
      'Serve immediately with chilled curd.',
    ],
  },
  {
    id: 'fm_poha_peanuts',
    slot: 'Breakfast',
    name: 'Kanda Poha + Roasted Peanuts & Sattu',
    cuisine: 'Maharashtrian',
    diet: ['Vegetarian', 'Eggetarian', 'Vegan', 'Non-Veg'],
    allergens: ['Peanuts'],
    timeMin: 12,
    costInr: 35,
    proteinG: 22,
    kcal: 430,
    carbsG: 64,
    fatG: 9,
    collection: 'Hostel kitchen',
    reason: 'Fast morning carbs + 22 g plant protein in 12 minutes',
    story: 'Fluffy Pune-style poha with crunchy peanuts, paired with a salted sattu-lemon glass.',
    testedBy: 'Chef Rohan · Reviewed by Dt. Kavita (Nov 2026)',
    ingredients: [
      { item: 'Thick poha (rinsed)', qty: '1.5 katori' },
      { item: 'Roasted peanuts', qty: '2 tbsp' },
      { item: 'Sattu flour (in 250 ml water)', qty: '2.5 tbsp' },
    ],
    steps: [
      'Rinse poha gently and drain completely.',
      'Sauté mustard seeds, curry leaves, onions, and peanuts; toss in poha.',
      'Stir sattu with cold water, lemon, and black salt.',
    ],
  },
  {
    id: 'fm_egg_bhurji',
    slot: 'Breakfast',
    name: '3-Egg Masala Bhurji + Toast',
    cuisine: 'Pan-Indian',
    diet: ['Eggetarian', 'Non-Veg'],
    allergens: ['Eggs', 'Gluten'],
    timeMin: 10,
    costInr: 50,
    proteinG: 24,
    kcal: 410,
    carbsG: 32,
    fatG: 20,
    collection: 'Hostel kitchen',
    reason: '10-minute complete protein breakfast on one pan',
    story: 'Soft-scrambled masala eggs on multigrain toast when mornings are tight.',
    testedBy: 'Chef Rohan · Reviewed by Dt. Kavita (Nov 2026)',
    ingredients: [
      { item: 'Whole eggs', qty: '3' },
      { item: 'Multigrain bread', qty: '2 slices' },
      { item: 'Onion, tomato, coriander', qty: '½ cup' },
    ],
    steps: [
      'Sauté chopped onion and tomato in 1 tsp oil.',
      'Scramble eggs gently on medium-low heat until soft.',
      'Serve on toasted bread.',
    ],
  },
  {
    id: 'fm_idli_sambar',
    slot: 'Breakfast',
    name: 'Steamed Idli + Moong Dal Sambar',
    cuisine: 'South Indian',
    diet: ['Vegetarian', 'Eggetarian', 'Vegan', 'Non-Veg'],
    allergens: [],
    timeMin: 15,
    costInr: 40,
    proteinG: 16,
    kcal: 360,
    carbsG: 62,
    fatG: 5,
    collection: 'Allergen-free staples',
    reason: 'Fermented rice-lentil idlis digest easily before morning sessions',
    story: 'Light steamed idlis with thick moong sambar — zero dairy, zero nuts, gentle on the gut.',
    testedBy: 'Chef Rohan · Reviewed by Dt. Kavita (Nov 2026)',
    ingredients: [
      { item: 'Steamed idlis', qty: '3 pieces' },
      { item: 'Thick moong dal sambar', qty: '1.5 bowls' },
      { item: 'Roasted cumin & curry leaves', qty: '1 tsp' },
    ],
    steps: [
      'Steam fermented idli batter for 10 minutes until fluffy.',
      'Simmer moong dal sambar with drumstick, tomato, and curry-leaf tadka.',
      'Serve warm with extra sambar.',
    ],
  },

  // LUNCH
  {
    id: 'fm_paneer_bhurji',
    slot: 'Lunch',
    name: 'Paneer Bhurji + 2 Phulka',
    cuisine: 'Punjabi',
    diet: ['Vegetarian', 'Eggetarian', 'Non-Veg'],
    allergens: ['Dairy', 'Gluten'],
    timeMin: 18,
    costInr: 85,
    proteinG: 34,
    kcal: 540,
    carbsG: 48,
    fatG: 22,
    collection: '35 g protein vegetarian',
    reason: '34 g protein anchor that holds steady until evening training',
    story: 'Crumbled fresh paneer tossed with onions, tomatoes, and roasted cumin.',
    testedBy: 'Chef Ananya · Reviewed by Dt. Kavita (Nov 2026)',
    ingredients: [
      { item: 'Fresh paneer (crumbled)', qty: '150 g (1 katori)' },
      { item: 'Whole wheat phulka', qty: '2 pieces' },
      { item: 'Onion & tomato', qty: '1 small each' },
    ],
    steps: [
      'Heat 1 tsp oil in a tawa; crackle cumin seeds and sauté onions.',
      'Add tomatoes and spices; cook 3 minutes.',
      'Fold in crumbled paneer on low heat and serve with phulkas.',
    ],
  },
  {
    id: 'fm_rajma_chawal',
    slot: 'Lunch',
    name: 'Rajma Chawal + Soy Chunks & Kachumber',
    cuisine: 'Punjabi',
    diet: ['Vegetarian', 'Eggetarian', 'Vegan', 'Non-Veg'],
    allergens: ['Soy'],
    timeMin: 25,
    costInr: 65,
    proteinG: 30,
    kcal: 560,
    carbsG: 82,
    fatG: 10,
    collection: '35 g protein vegetarian',
    reason: 'Complementary plant proteins + iron for vegan and vegetarian days',
    story: 'Slow-simmered kidney beans and rice boosted with tender soy nuggets.',
    testedBy: 'Chef Ananya · Reviewed by Dt. Meera (Nov 2026)',
    ingredients: [
      { item: 'Cooked rajma + soy chunks', qty: '1.5 katori' },
      { item: 'Steamed rice', qty: '1 katori' },
      { item: 'Kachumber salad', qty: '1 katori' },
    ],
    steps: [
      'Simmer boiled rajma and soaked soy chunks in onion-tomato masala.',
      'Serve alongside steamed rice and lemon-dressed kachumber.',
    ],
  },
  {
    id: 'fm_chicken_pulao',
    slot: 'Lunch',
    name: 'One-Pot Chicken & Rice Pulao',
    cuisine: 'Pan-Indian',
    diet: ['Non-Veg'],
    allergens: ['Dairy'],
    timeMin: 28,
    costInr: 120,
    proteinG: 40,
    kcal: 580,
    carbsG: 62,
    fatG: 15,
    collection: 'Pre-long-run dinners',
    reason: '40 g lean protein + clean rice carbs in a single cooker',
    story: 'Whole spices, tender chicken breast, and fragrant rice cooked together.',
    testedBy: 'Chef Ananya · Reviewed by Dt. Meera (Nov 2026)',
    ingredients: [
      { item: 'Chicken breast (cubed)', qty: '170 g' },
      { item: 'Rice (soaked)', qty: '1 katori' },
      { item: 'Spices & curd', qty: '2 tbsp' },
    ],
    steps: [
      'Marinate chicken with curd and garam masala.',
      'Pressure cook with whole spices and rice for 2 whistles.',
    ],
  },

  // SNACK / AROUND TRAINING
  {
    id: 'fm_sattu_banana',
    slot: 'Snack',
    name: 'Roasted Chana, Banana & Sattu Drink',
    cuisine: 'Pan-Indian',
    diet: ['Vegetarian', 'Eggetarian', 'Vegan', 'Non-Veg'],
    allergens: [],
    timeMin: 5,
    costInr: 25,
    proteinG: 18,
    kcal: 310,
    carbsG: 48,
    fatG: 5,
    collection: 'Hostel kitchen',
    reason: 'Quick pre- or post-session carbs with 18 g natural protein',
    story: 'Zero cooking: ripe banana for fast energy and roasted chana/sattu for amino recovery.',
    testedBy: 'Chef Rohan · Reviewed by Dt. Kavita (Nov 2026)',
    ingredients: [
      { item: 'Ripe banana', qty: '1 medium' },
      { item: 'Sattu + roasted chana', qty: '3 tbsp + ¼ cup' },
    ],
    steps: [
      'Whisk sattu into 250 ml cold water with lemon and black salt.',
      'Pair with a ripe banana and roasted chana.',
    ],
  },
  {
    id: 'fm_curd_nuts',
    slot: 'Snack',
    name: 'Thick Dahi Bowl + Roasted Seeds & Fruit',
    cuisine: 'Pan-Indian',
    diet: ['Vegetarian', 'Eggetarian', 'Non-Veg'],
    allergens: ['Dairy'],
    timeMin: 5,
    costInr: 45,
    proteinG: 16,
    kcal: 280,
    carbsG: 26,
    fatG: 12,
    collection: 'Pune monsoon comfort',
    reason: 'Gut-friendly protein + healthy fats between meals',
    story: 'Cool, creamy curd topped with seasonal fruit and pumpkin seeds.',
    testedBy: 'Chef Ananya · Reviewed by Dt. Kavita (Nov 2026)',
    ingredients: [
      { item: 'Hung / thick curd', qty: '1 katori (200 g)' },
      { item: 'Pumpkin & flax seeds', qty: '1.5 tbsp' },
    ],
    steps: [
      'Whisk curd smooth in a bowl.',
      'Top with chopped fruit and toasted seeds.',
    ],
  },

  // DINNER
  {
    id: 'fm_dal_rice_ghee',
    slot: 'Dinner',
    name: 'Toor Dal, Steamed Rice & Ghee',
    cuisine: 'Maharashtrian',
    diet: ['Vegetarian', 'Eggetarian', 'Vegan', 'Non-Veg'],
    allergens: [],
    timeMin: 25,
    costInr: 55,
    proteinG: 22,
    kcal: 540,
    carbsG: 86,
    fatG: 11,
    collection: 'Pre-long-run dinners',
    reason: 'Easy-to-digest evening carbs to top up muscle glycogen',
    story: 'Warm, familiar, and gentle on digestion so sleep stays deep before morning training.',
    testedBy: 'Chef Ananya · Reviewed by Dt. Meera (Nov 2026)',
    ingredients: [
      { item: 'Steamed rice', qty: '1.5 katori' },
      { item: 'Thick toor dal', qty: '1.5 katori' },
      { item: 'Oil / ghee tadka', qty: '1 tsp' },
    ],
    steps: [
      'Pressure cook soaked toor dal with turmeric for 3 whistles.',
      'Temper with mustard seeds, curry leaves, and hing; pour over rice.',
    ],
  },
  {
    id: 'fm_tofu_bhurji',
    slot: 'Dinner',
    name: 'Masala Tofu Bhurji + 2 Jowar Bhakri',
    cuisine: 'Maharashtrian',
    diet: ['Vegetarian', 'Eggetarian', 'Vegan', 'Non-Veg'],
    allergens: ['Soy'],
    timeMin: 20,
    costInr: 75,
    proteinG: 30,
    kcal: 510,
    carbsG: 54,
    fatG: 18,
    collection: '35 g protein vegetarian',
    reason: '30 g vegan protein dinner paired with slow-release jowar',
    story: 'Spiced crumbled tofu with Maharashtrian jowar bhakri for steady overnight recovery.',
    testedBy: 'Chef Rohan · Reviewed by Dt. Kavita (Nov 2026)',
    ingredients: [
      { item: 'Firm tofu (crumbled)', qty: '160 g' },
      { item: 'Jowar bhakri', qty: '2 pieces' },
      { item: 'Onion, tomato, green peas', qty: '1 cup' },
    ],
    steps: [
      'Sauté onions, peas, and tomatoes with turmeric and chilli.',
      'Add crumbled tofu, toss 4 minutes, and serve with hot bhakri.',
    ],
  },
  {
    id: 'fm_curd_rice',
    slot: 'Dinner',
    name: 'Tempered Curd Rice + Pomegranate',
    cuisine: 'South Indian',
    diet: ['Vegetarian', 'Eggetarian', 'Non-Veg'],
    allergens: ['Dairy'],
    timeMin: 10,
    costInr: 45,
    proteinG: 16,
    kcal: 420,
    carbsG: 62,
    fatG: 10,
    collection: 'Pune monsoon comfort',
    reason: 'Cooling, light recovery dinner after intense heat or intervals',
    story: 'Creamy dahi folded into soft rice with crackling mustard seeds and pomegranate pearls.',
    testedBy: 'Chef Rohan · Reviewed by Dt. Kavita (Nov 2026)',
    ingredients: [
      { item: 'Soft cooked rice', qty: '1.5 katori' },
      { item: 'Fresh curd', qty: '1 katori' },
      { item: 'Pomegranate & tadka', qty: '2 tbsp' },
    ],
    steps: [
      'Cool cooked rice slightly, fold in curd and salt.',
      'Top with mustard-curry-leaf tadka and pomegranate.',
    ],
  },
];

export const ALLERGEN_OPTIONS = ['Dairy', 'Eggs', 'Gluten', 'Peanuts', 'Soy'];
