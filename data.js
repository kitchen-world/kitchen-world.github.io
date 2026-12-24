const SPICES = ['salt','pepper','paprika','garlic powder','cumin','oregano','chili flakes','cinnamon','chili powder'];
const AMOUNTS = {'pinch':1/16, '1/4 tsp':1/4, '1 tsp':1, '1 tbsp':3};
// What each shelf holds, and where each ingredient can go.
const SHELVES = {
  fridge:['egg','butter','milk','cheese','tomato','basil','ground beef'],
  pantry:['oil','pasta','crushed tomatoes','garlic','onion','bread','rice','flour','sugar','baking powder','kidney beans',
    'vanilla','chocolate chips'],
  spices:SPICES
};
const COOK = ['pan','pot'], MIX = ['bowl','pan','pot'];
// Ingredients you measure out: cups for flour and milk, spoons for the rest.
const MEASURES = {
  butter:{'1 tbsp':1,'2 tbsp':2,'1/2 cup':8},
  flour:{'1/4 cup':0.25,'1/2 cup':0.5,'1 cup':1}, milk:{'splash':1/16,'1/4 cup':0.25,'1/2 cup':0.5,'1 cup':1},
  sugar:{'1 tsp':1,'1 tbsp':3,'1/2 cup':24,'1 cup':48},
  vanilla:{'1 tsp':1}, 'chocolate chips':{'1/4 cup':0.25,'1/2 cup':0.5,'1 cup':1}, 'baking powder':{'1 tsp':1,'1 tbsp':3}
};
const UNIT = {butter:'tbsp', flour:'cup', milk:'cup', sugar:'tsp', 'baking powder':'tsp',
  vanilla:'tsp', 'chocolate chips':'cup'};
const USES = {egg:MIX, milk:MIX, cheese:MIX, basil:MIX, butter:MIX, oil:MIX, pasta:COOK, 'crushed tomatoes':COOK,
  bread:COOK, rice:COOK, flour:MIX, sugar:MIX, 'baking powder':MIX, tomato:['board'], onion:['board'], garlic:['board'], 'ground beef':COOK, 'kidney beans':COOK,
  vanilla:['bowl'], 'chocolate chips':MIX};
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
},{
  id:'pancakes', name:'Pancakes', icon:'flour', info:'2 people · about 20 min · easy',
  need:[['flour','1 cup flour'],['sugar','1 tbsp sugar'],['baking powder','2 tsp baking powder'],['salt','1/4 tsp salt'],
    ['milk','3/4 cup milk (1/2 + 1/4)'],['egg','1 egg'],['butter','2 tbsp butter, melted into the batter, plus 1 for the pan']],
  steps:['Measure the flour, sugar, baking powder and salt into the bowl.','Add the milk, egg and 2 tbsp butter.',
    'Mix once, until just combined. A few lumps are good.','Put butter in the pan on low or medium.',
    'Ladle batter into the pan. It holds three at a time.',
    'Flip when bubbles pop and the edges look dry, usually after 1 to 2 minutes.',
    'Cook the second side 1 to 2 minutes, stack them, and do the rest.','Plate all six.'],
  sources:[['Love and Lemons: fluffy homemade pancakes (scaled down)','https://www.loveandlemons.com/pancakes/']]
},{
  id:'chili', name:'Classic beef chili', icon:'ground beef', info:'4 people · about 1 hr · easy',
  need:[['oil','1 tbsp oil'],['onion','1 onion'],['chili powder','2 tbsp chili powder'],['cumin','1 tsp cumin'],['oregano','1 tsp oregano'],
    ['ground beef','1 lb ground beef'],['salt','1 tsp salt'],['pepper','a pinch of pepper'],['kidney beans','1 can kidney beans'],['crushed tomatoes','1 can crushed tomatoes']],
  steps:['Dice the onion on the cutting board.','Put oil in the dry pot on medium, add the onion and soften it for 5 to 7 minutes.',
    'Add the chili powder, cumin and oregano and let them toast for a minute or two.',
    'Add the ground beef, salt and pepper. Break it up and stir until no pink is left, about 3 to 4 minutes. It is safe at 160°F, so check with the thermometer.',
    'Add the kidney beans and crushed tomatoes.','Turn the heat to low and simmer 35 to 45 minutes, stirring now and then.','Plate from the pot.'],
  sources:[['Food Network: classic chili (halved and simplified)','https://www.foodnetwork.com/recipes/food-network-kitchen/classic-chili-5592914'],
    ['USDA: safe minimum temperatures','https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart']]
},{
  id:'muffins', name:'Chocolate chip muffins', icon:'chocolate chips', info:'12 muffins · about 40 min · easy',
  need:[['flour','2 cups flour'],['sugar','1 cup sugar'],['baking powder','2 tsp baking powder'],['vanilla','1 tsp vanilla'],['chocolate chips','1 cup chocolate chips'],
    ['salt','1/2 tsp salt'],['butter','1/2 cup butter'],['milk','1/2 cup milk'],['egg','2 eggs']],
  steps:['Set the oven to 425°F. It beeps twice when preheated.',
    'Put the flour, sugar, baking powder, vanilla and chocolate chips in the bowl.','Add the salt.','Add the butter, milk and eggs.',
    'Mix once, until just combined. Do not overmix.','Scoop the batter into the muffin tin.',
    'Bake at 425°F for 7 minutes.','Without taking them out, turn the oven down to 350°F and bake 13 to 18 minutes more, until a toothpick comes out clean.','Take them out and plate.'],
  sources:[['The Stay At Home Chef: chocolate chip muffins','https://thestayathomechef.com/chocolate-chip-muffins/']]
}];
