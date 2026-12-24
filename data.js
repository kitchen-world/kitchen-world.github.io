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
  water:{'splash':1/16,'1/4 cup':0.25,'1/2 cup':0.5,'1 cup':1},
  butter:{'1 tbsp':1,'2 tbsp':2,'1/2 cup':8},
  flour:{'1/4 cup':0.25,'1/2 cup':0.5,'1 cup':1}, milk:{'splash':1/16,'1/4 cup':0.25,'1/2 cup':0.5,'1 cup':1},
  sugar:{'1 tsp':1,'1 tbsp':3,'1/2 cup':24,'1 cup':48},
  vanilla:{'1 tsp':1}, 'chocolate chips':{'1/4 cup':0.25,'1/2 cup':0.5,'1 cup':1}, 'baking powder':{'1 tsp':1,'1 tbsp':3}
};
const UNIT = {water:'cup', butter:'tbsp', flour:'cup', milk:'cup', sugar:'tsp', 'baking powder':'tsp',
  vanilla:'tsp', 'chocolate chips':'cup'};
const USES = {water:MIX, egg:MIX, milk:MIX, cheese:MIX, basil:MIX, butter:MIX, oil:MIX, pasta:COOK, 'crushed tomatoes':COOK,
  bread:COOK, rice:COOK, flour:MIX, sugar:MIX, 'baking powder':MIX, tomato:['board'], onion:['board'], garlic:['board'], 'ground beef':COOK, 'kidney beans':COOK,
  vanilla:['bowl'], 'chocolate chips':MIX};
const RECIPES = [{
  id:'eggs', name:'Scrambled eggs', icon:'egg', info:'1-2 people · about 5 min · easy',
  need:[['egg','3 eggs'],['butter','1 tbsp butter'],['salt','a pinch of salt (up to 1/4 tsp)'],['pepper','a pinch of pepper'],['milk','a splash of milk']],
  steps:['Crack 3 {egg|3:eggs} into the bowl. Fish out any shell.','Add the {salt|0.0625:salt}, {pepper|0.0625:pepper} and {milk|0.0625:milk}, then whisk.',
    'Heat the pan on low or medium and let the {butter@pan|1:butter} melt fully.','Pour in the eggs.',
    'Stir gently at least three times, pushing the set parts aside. Never go to high heat.',
    'Plate while they still look a bit glossy. They keep cooking in a hot pan.'],
  sources:[]
},{
  id:'pasta', name:'Tomato garlic spaghetti', icon:'pasta', info:'2 people · about 30 min · easy',
  need:[['pasta','1 box spaghetti (8 oz)'],['oil','olive oil (2 tbsp)'],['garlic','3 cloves of garlic'],['crushed tomatoes','1 can crushed tomatoes'],
    ['salt','1 tbsp salt for the water, plus a pinch to 1 tsp for the sauce'],['chili flakes','a pinch of chili flakes'],['basil','fresh basil'],['cheese','grated cheese']],
  steps:['Fill the pot at the sink, turn its burner to high and add 1 tbsp {salt@pot|3:salt}.',
    'Slice 3 {garlic@board|3:garlic cloves} on the cutting board.',
    'Put {oil@pan|1:oil} in the pan on medium. Add the {garlic@pan|3:garlic} and cook about a minute, only until pale gold.',
    'Add the {crushed tomatoes@pan|1:crushed tomatoes}, {salt@pan|0.0625:salt} and {chili flakes@pan|0.0625:chili flakes}. Simmer on low or medium for 10 to 15 minutes, stirring now and then.',
    'When the water boils, add the {pasta@pot|1:spaghetti} and stir right away. It takes about 9 minutes; taste a strand.',
    'Save a cup of pasta water, then drain the spaghetti at the sink.',
    'Add the spaghetti to the sauce with a splash of pasta water and toss.',
    'Add {basil|1:basil} and {cheese|1:cheese}, then plate.'],
  sources:[['Food Network: simple spaghetti with tomato sauce','https://www.foodnetwork.com/recipes/food-network-kitchen/simple-spaghetti-with-tomato-sauce-3362665'],
    ['Lidia\'s Italy: quick garlic-tomato sauce','https://lidiasitaly.com/recipes/spaghetti-quick-garlic-tomato-sauce-2/'],
    ['Barilla: how to cook pasta','https://www.barilla.com/en-us/help-with/pasta-kitchen-tips/how-to-cook-pasta']]
},{
  id:'pancakes', name:'Pancakes', icon:'flour', info:'2 people · about 20 min · easy',
  need:[['flour','1 cup flour'],['sugar','1 tbsp sugar'],['baking powder','2 tsp baking powder'],['salt','1/4 tsp salt'],
    ['milk','3/4 cup milk (1/2 + 1/4)'],['egg','1 egg'],['butter','2 tbsp butter, melted into the batter, plus 1 for the pan']],
  steps:['Measure the {flour|1:flour}, {sugar|3:sugar}, {baking powder|2:baking powder} and {salt|0.25:salt} into the bowl.','Add the {milk|0.75:milk}, {egg|1:egg} and 2 tbsp {butter@bowl|2:butter}.',
    'Mix once, until just combined. A few lumps are good.','Put {butter@pan|1:butter} in the pan on low or medium.',
    'Ladle batter into the pan. It holds three at a time.',
    'Flip when bubbles pop and the edges look dry, usually after 1 to 2 minutes.',
    'Cook the second side 1 to 2 minutes, stack them, and do the rest.','Plate all six.'],
  sources:[['Love and Lemons: fluffy homemade pancakes (scaled down)','https://www.loveandlemons.com/pancakes/']]
},{
  id:'chili', name:'Classic beef chili', icon:'ground beef', info:'4 people · about 1 hr · easy',
  need:[['oil','1 tbsp oil'],['onion','1 onion'],['chili powder','2 tbsp chili powder'],['cumin','1 tsp cumin'],['oregano','1 tsp oregano'],
    ['ground beef','1 lb ground beef'],['salt','1 tsp salt'],['pepper','a pinch of pepper'],['kidney beans','1 can kidney beans'],['crushed tomatoes','1 can crushed tomatoes'],['water','1 cup water']],
  steps:['Dice the {onion@board|1:onion} on the cutting board.','Put {oil@pot|1:oil} in the dry pot on medium, add the {onion@pot|1:onion} and soften it for 5 to 7 minutes.',
    'Add the {chili powder@pot|6:chili powder}, {cumin@pot|1:cumin} and {oregano@pot|1:oregano} and let them toast for a minute or two.',
    'Add the {ground beef@pot|1:ground beef}, {salt@pot|1:salt} and {pepper@pot|0.0625:pepper}. Break it up and stir until no pink is left, about 3 to 4 minutes. It is safe at 160°F, so check with the thermometer.',
    'Add the {kidney beans@pot|1:kidney beans}, {crushed tomatoes@pot|1:crushed tomatoes} and {water@pot|1:1 cup of water}.','Turn the heat to low and simmer 35 to 45 minutes, stirring now and then.','Plate from the pot.'],
  sources:[['Food Network: classic chili (halved and simplified)','https://www.foodnetwork.com/recipes/food-network-kitchen/classic-chili-5592914'],
    ['USDA: safe minimum temperatures','https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart']]
},{
  id:'muffins', name:'Chocolate chip muffins', icon:'chocolate chips', info:'12 muffins · about 40 min · easy',
  need:[['butter','1/2 cup butter'],['sugar','1 cup sugar'],['egg','2 eggs'],['flour','2 cups flour'],['baking powder','2 tsp baking powder'],
    ['vanilla','1 tsp vanilla'],['milk','1/2 cup milk'],['salt','1/2 tsp salt'],['chocolate chips','1 cup chocolate chips']],
  steps:['Set the oven to 425°F. It beeps twice when preheated.','Mix {sugar|48:sugar} and {butter|8:butter} until light and fluffy.','Beat in {egg|2:eggs}.',
    'Add {flour|2:flour}, {baking powder|2:baking powder}, {vanilla|1:vanilla extract}, {milk|0.5:milk} and {salt|0.5:salt}.','Mix once, until just combined. Do not overmix.','Fold {chocolate chips|1:chocolate chips} into the batter.',
    'Scoop the batter into the muffin tin.',
    'Bake at 425°F for 7 minutes.','Without taking them out, turn the oven down to 350°F and bake 13 to 18 minutes more, until a toothpick comes out clean.','Take them out and plate.'],
  sources:[['The Stay At Home Chef: chocolate chip muffins','https://thestayathomechef.com/chocolate-chip-muffins/']]
}];
