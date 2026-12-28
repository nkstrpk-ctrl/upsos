// Оценка подарков в TON: лист «Баланс», 28.12.2026. Для подарков на чёрном фоне взята минимальная цена коллекции.
const GIFTS = {
  lootbag:['Loot Bag',208.9], lowrider:['Low Rider',119.8], voodoodoll:['Voodoo Doll',82.6], diamondring:['Diamond Ring',58.1],
  toybear:['Toy Bear',48.9], rarebird:['Rare Bird',44.9], skystilettos:['Sky Stilettos',42.5], trappedheart:['Trapped Heart',29.7],
  snoopcigar:['Snoop Cigar',25.9], valentinebox:['Valentine Box',23.7], crystalball:['Crystal Ball',22.7], recordplayer:['Record Player',21.7],
  lovecandle:['Love Candle',20], bunnymuffin:['Bunny Muffin',16.5], berrybox:['Berry Box',16.2], hangingstar:['Hanging Star',15.7],
  jinglebells:['Jingle Bells',15.6], mythmask:['Myth Mask',15.1], evileye:['Evil Eye',15], joyfulbundle:['Joyful Bundle',15],
  snowglobe:['Snow Globe',13.5], jollychimp:['Jolly Chimp',13.3], santahat:['Santa Hat',12.9], lightsword:['Light Sword',12],
  inputkey:['Input Key',10.7], gingercookie:['Ginger Cookie',10.1], snoopdogg:['Snoop Dogg',10], winterwreath:['Winter Wreath',9.79],
  springbasket:['Spring Basket',9.77], swagbag:['Swag Bag',9.29], stellarrocket:['Stellar Rocket',8.27], victorymedal:['Victory Medal',7.96],
  jesterhat:['Jester Hat',7.83], xmasstocking:['Xmas Stocking',7.81], candycane:['Candy Cane',7.8], easteregg:['Easter Egg',7.8],
  hypnolollipop:['Hypno Lollipop',7.76], bigyear:['Big Year',7.75], moodpack:['Mood Pack',7.75], jackinthebox:['Jack-in-the-Box',7.73],
  instantramen:['Instant Ramen',7.72], chillflame:['Chill Flame',7.7], happybrownie:['Happy Brownie',7.7], lolpop:['Lol Pop',7.7],
  whipcupcake:['Whip Cupcake',7.7], lunarsnake:['Lunar Snake',7.65], snakebox:['Snake Box',7.64], poolfloat:['Pool Float',7.5],
  icecream:['Ice Cream',7.47], vicecream:['Vice Cream',7.45], tamagadget:['Tama Gadget',6.89]
};
// Раздел: [название, цвет обложки, [кейс, цена в TON, 'главный подарок и остальные']]
const SECTIONS = [
  ['Новый год','#2f6fd6',[
    ['Снежок',1,'santahat candycane xmasstocking bigyear lunarsnake snakebox'],
    ['Ёлка',2,'hangingstar winterwreath candycane vicecream xmasstocking gingercookie'],
    ['Гирлянда',4,'jinglebells santahat snowglobe winterwreath gingercookie bigyear'],
    ['Полночь',7,'snowglobe jinglebells hangingstar recordplayer santahat winterwreath'],
    ['Под ёлкой',9,'toybear snowglobe jinglebells hangingstar gingercookie santahat'],
    ['Главный подарок',15,'diamondring toybear skystilettos hangingstar jinglebells snowglobe']]],
  ['Сладкое','#e0528c',[
    ['Леденец',0.5,'lolpop hypnolollipop candycane icecream vicecream whipcupcake'],
    ['Пломбир',1,'icecream vicecream whipcupcake happybrownie lolpop hypnolollipop'],
    ['Кекс',2,'bunnymuffin whipcupcake happybrownie gingercookie icecream lolpop'],
    ['Ягодный',4,'berrybox bunnymuffin gingercookie whipcupcake vicecream hypnolollipop'],
    ['Лава-кейк',6,'inputkey berrybox bunnymuffin gingercookie valentinebox happybrownie'],
    ['Кондитерская',10,'valentinebox berrybox bunnymuffin joyfulbundle inputkey gingercookie']]],
  ['Игрушки','#e2761b',[
    ['Детская',1,'tamagadget jackinthebox poolfloat jesterhat easteregg moodpack'],
    ['Сюрприз',2,'jackinthebox jollychimp tamagadget swagbag jesterhat snakebox'],
    ['Обезьянка',4,'jollychimp snoopdogg jackinthebox lightsword tamagadget poolfloat'],
    ['Плюшевый',9,'toybear jollychimp snoopdogg lightsword bunnymuffin springbasket'],
    ['Полка коллекционера',12,'voodoodoll toybear recordplayer jollychimp mythmask lightsword']]],
  ['Любовь','#c9303e',[
    ['Записка',2,'lovecandle joyfulbundle lolpop icecream berrybox whipcupcake'],
    ['Букет',5,'joyfulbundle lovecandle berrybox bunnymuffin valentinebox lolpop'],
    ['Свидание',10,'trappedheart lovecandle valentinebox joyfulbundle berrybox gingercookie'],
    ['Признание',15,'skystilettos valentinebox trappedheart lovecandle joyfulbundle berrybox'],
    ['Кольцо',22,'diamondring skystilettos toybear trappedheart valentinebox lovecandle']]],
  ['Магия','#6a4bd0',[
    ['Взгляд',2,'evileye mythmask snakebox chillflame easteregg hypnolollipop'],
    ['Факел',4,'chillflame evileye mythmask springbasket crystalball snakebox'],
    ['Предсказание',8,'crystalball evileye mythmask lovecandle springbasket jesterhat'],
    ['Паутина',12,'trappedheart crystalball rarebird evileye mythmask lovecandle'],
    ['Вуду',18,'voodoodoll trappedheart rarebird crystalball evileye mythmask']]],
  ['Лето','#1a9a8c',[
    ['Бассейн',0.5,'poolfloat icecream lolpop tamagadget instantramen victorymedal'],
    ['Пикник',1.5,'springbasket poolfloat instantramen icecream chillflame berrybox'],
    ['Рюкзак',3,'moodpack springbasket victorymedal swagbag poolfloat jollychimp'],
    ['Райская птица',9,'rarebird poolfloat springbasket evileye recordplayer berrybox']]],
  ['Улица','#c79a12',[
    ['Лапша',0.5,'instantramen swagbag chillflame victorymedal stellarrocket tamagadget'],
    ['Квартал',3,'snoopdogg swagbag instantramen chillflame lightsword recordplayer'],
    ['Пластинка',6,'recordplayer snoopdogg snoopcigar swagbag lightsword inputkey'],
    ['Дым',10,'snoopcigar recordplayer snoopdogg swagbag mythmask lightsword'],
    ['Лоурайдер',16,'lowrider snoopcigar recordplayer rarebird snoopdogg toybear']]],
  ['Люкс','#7b5a3c',[
    ['Витрина',20,'skystilettos rarebird toybear recordplayer snoopcigar crystalball'],
    ['Бутик',26,'lootbag skystilettos diamondring rarebird valentinebox snoopcigar'],
    ['Чёрная карта',45,'lowrider lootbag voodoodoll diamondring skystilettos toybear'],
    ['Хранилище',60,'lootbag lowrider voodoodoll diamondring']]]
];
// Фоны ваших подарков, цвета взяты с Fragment: [название, центр, край]
const BACKDROPS = [
  ['Satin Gold','#bf9b47','#8d7739'], ['Onyx Black','#4d5254','#313638'], ['Cyberpunk','#858ff3','#865fd3'],
  ['Pure Gold','#ccab41','#987b32'], ['Black','#363738','#0e0f0f'], ['Sapphire','#58a3c8','#5379c2'],
  ['Midnight Blue','#5c6985','#354057'], ['Ivory White','#bab6b1','#a19d97'], ['Electric Purple','#ca70c6','#9662d4'],
  ['Emerald','#78c585','#42a171'], ['Navy Blue','#6c9edd','#5c6ec9'], ['Malachite','#95b457','#3d9755'],
  ['Desert Sand','#b39f82','#7e735b'], ['English Violet','#b186bb','#875a91'], ['Coral Red','#da896b','#c4654f'],
  ['Raspberry','#e07b85','#b65980'], ['Platinum','#b2aea7','#88847e'], ['Dark Green','#516341','#2b452f'],
  ['Carrot Juice','#db9867','#c76f4f'], ['Persimmon','#e7a75a','#c5675f'], ['Battleship Grey','#8c8c85','#6c6c66'],
  ['Mustard','#d4980d','#c47712'], ['Steel Grey','#97a2ac','#63727c'], ['Cappuccino','#b1907e','#7c6356'],
  ['Burgundy','#a35e66','#6d414a'], ['Light Olive','#c2af64','#887e45'], ['Azure Blue','#5db1cb','#448bab']
];
// Кейсы 50 на 50: [главный подарок, второй подарок]. Второй всегда дешевле кейса, а кейс дешевле главного.
const PAIRS = [
  ['joyfulbundle','tamagadget'],['evileye','vicecream'],['mythmask','icecream'],['jinglebells','poolfloat'],['hangingstar','snakebox'],
  ['berrybox','lunarsnake'],['bunnymuffin','whipcupcake'],['lovecandle','lolpop'],['recordplayer','instantramen'],['crystalball','chillflame'],
  ['valentinebox','happybrownie'],['snoopcigar','jackinthebox'],['trappedheart','easteregg'],['skystilettos','swagbag'],['rarebird','springbasket'],
  ['toybear','snoopdogg'],['diamondring','lightsword'],['voodoodoll','berrybox'],['lowrider','recordplayer'],['lootbag','skystilettos']
];
