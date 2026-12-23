const SPICES = ['salt','pepper','paprika','garlic powder','cumin','oregano','chili flakes','cinnamon'];
const AMOUNTS = {'pinch':1/16, '1/4 tsp':1/4, '1 tsp':1, '1 tbsp':3};
// What each shelf holds, and where each ingredient can go.
const SHELVES = {
  fridge:['egg','butter','milk','cheese','tomato','basil'],
  pantry:['oil','pasta','crushed tomatoes','garlic','onion','bread','rice','flour','sugar'],
  spices:SPICES
};
const COOK = ['pan','pot'], MIX = ['bowl','pan','pot'];
const USES = {egg:MIX, milk:MIX, cheese:MIX, basil:MIX, butter:COOK, oil:COOK, pasta:COOK, 'crushed tomatoes':COOK,
  bread:COOK, rice:COOK, flour:COOK, sugar:COOK, tomato:['board'], onion:['board'], garlic:['board']};
const RECIPES = [{
  id:'eggs', name:'Scrambled eggs', icon:'egg', info:'1-2 people · about 5 min · easy',
  need:[['egg','3 eggs'],['butter','1 tbsp butter'],['salt','a pinch of salt (up to 1/4 tsp)'],['pepper','a pinch of pepper'],['milk','a splash of milk']],
  steps:['Crack 3 eggs into the bowl. Fish out any shell.','Add the salt, pepper and milk, then whisk.',
    'Heat the pan on low or medium and let the butter melt fully.','Pour in the eggs.',
    'Stir gently at least three times, pushing the set parts aside. Never go to high heat.',
    'Plate while they still look a bit glossy. They keep cooking in a hot pan.'],
  sources:[]
},{
  id:'pasta', name:'Tomato garlic spaghetti', icon:'pasta', info:'2 people · about 30 min · easy',
  need:[['pasta','1 box spaghetti (8 oz)'],['oil','olive oil (2 tbsp)'],['garlic','3 cloves of garlic'],['crushed tomatoes','1 can crushed tomatoes'],
    ['salt','1 tbsp salt for the water, plus a pinch to 1 tsp for the sauce'],['chili flakes','a pinch of chili flakes'],['basil','fresh basil'],['cheese','grated cheese']],
  steps:['Fill the pot at the sink, turn its burner to high and add 1 tbsp salt.',
    'Slice 3 garlic cloves on the cutting board.',
    'Put oil in the pan on medium. Add the garlic and cook about a minute, only until pale gold.',
    'Add the crushed tomatoes, salt and chili flakes. Simmer on low or medium for 10 to 15 minutes, stirring now and then.',
    'When the water boils, add the spaghetti and stir right away. It takes about 9 minutes; taste a strand.',
    'Save a cup of pasta water, then drain the spaghetti at the sink.',
    'Add the spaghetti to the sauce with a splash of pasta water and toss.',
    'Add basil and cheese, then plate.'],
  sources:[['Food Network: simple spaghetti with tomato sauce','https://www.foodnetwork.com/recipes/food-network-kitchen/simple-spaghetti-with-tomato-sauce-3362665'],
    ['Lidia\'s Italy: quick garlic-tomato sauce','https://lidiasitaly.com/recipes/spaghetti-quick-garlic-tomato-sauce-2/'],
    ['Barilla: how to cook pasta','https://www.barilla.com/en-us/help-with/pasta-kitchen-tips/how-to-cook-pasta']]
}];
