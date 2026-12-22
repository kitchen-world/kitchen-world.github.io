const SPICES = ['salt','pepper','paprika','garlic powder','cumin','oregano','chili flakes','cinnamon'];
const AMOUNTS = {'pinch':1/16, '1/4 tsp':1/4, '1 tsp':1, '1 tbsp':3};
// What each shelf holds, and where each ingredient can go.
const SHELVES = {
  fridge:['egg','butter','milk','cheese','tomato'],
  pantry:['oil','onion','bread','pasta','rice','flour','sugar'],
  spices:SPICES
};
const USES = {egg:['bowl','pan'], butter:['pan'], oil:['pan'], milk:['bowl'], cheese:['bowl','pan'], tomato:['board'], onion:['board']};
const RECIPES = [{
  name:'Scrambled eggs',
  need:['3 eggs','1 tbsp butter','a pinch of salt (up to 1/4 tsp)','splash of milk (optional)','pepper, or whatever you like'],
  steps:['Crack 3 eggs into the bowl. Fish out any shell.','Add salt (and milk if you want) and whisk.',
    'Heat the pan on low or medium and let the butter melt fully.','Pour in the eggs.',
    'Stir gently at least twice, pushing the set parts aside. Never go to high heat.',
    'Plate while they still look a bit glossy. They keep cooking in a hot pan.']
}];
