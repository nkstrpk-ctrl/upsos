// Цены в TON на 28.12.2026: [название, средняя цена сделки за неделю, минимальная цена на рынке]. Источник: ygift.app
const GIFTS = {
  lootbag:['Loot Bag',256.21,207], lowrider:['Low Rider',136.22,119.29], voodoodoll:['Voodoo Doll',103.06,83.64], diamondring:['Diamond Ring',73.07,59.8],
  toybear:['Toy Bear',60.42,49], rarebird:['Rare Bird',60.5,44.51], skystilettos:['Sky Stilettos',58.03,43.58], trappedheart:['Trapped Heart',34.22,30],
  snoopcigar:['Snoop Cigar',32.26,27], valentinebox:['Valentine Box',28.56,24.04], crystalball:['Crystal Ball',27.06,23.01], recordplayer:['Record Player',27.31,22.92],
  lovecandle:['Love Candle',24.95,20], bunnymuffin:['Bunny Muffin',21.25,17], berrybox:['Berry Box',19.03,17.19], hangingstar:['Hanging Star',22.7,17.37],
  jinglebells:['Jingle Bells',20.81,15.77], mythmask:['Myth Mask',22.75,15.53], evileye:['Evil Eye',21.25,15], joyfulbundle:['Joyful Bundle',19.72,16.2],
  snowglobe:['Snow Globe',18.66,14.69], jollychimp:['Jolly Chimp',19.25,13.73], santahat:['Santa Hat',15.75,13.62], lightsword:['Light Sword',15.59,13],
  inputkey:['Input Key',17.22,10.87], gingercookie:['Ginger Cookie',13.07,10.79], snoopdogg:['Snoop Dogg',14.45,11], winterwreath:['Winter Wreath',12.23,10.15],
  springbasket:['Spring Basket',17,10.47], swagbag:['Swag Bag',14.24,9.79], stellarrocket:['Stellar Rocket',14.79,8.89], victorymedal:['Victory Medal',13.83,8.31],
  jesterhat:['Jester Hat',12.67,8.23], xmasstocking:['Xmas Stocking',9.09,8.28], candycane:['Candy Cane',9.45,8.48], easteregg:['Easter Egg',10.36,8.29],
  hypnolollipop:['Hypno Lollipop',11.55,8.35], bigyear:['Big Year',9.38,8], moodpack:['Mood Pack',12.47,8.2], jackinthebox:['Jack-in-the-Box',9.97,8.28],
  instantramen:['Instant Ramen',8.87,8], chillflame:['Chill Flame',9.04,7.92], happybrownie:['Happy Brownie',9.92,8.22], lolpop:['Lol Pop',9.35,8],
  whipcupcake:['Whip Cupcake',9.5,8.29], lunarsnake:['Lunar Snake',8.76,8.27], snakebox:['Snake Box',8.69,7.8], poolfloat:['Pool Float',9.63,8],
  icecream:['Ice Cream',10.82,8.28], vicecream:['Vice Cream',9.23,8], tamagadget:['Tama Gadget',11.75,8.29]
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
  ['joyfulbundle','bigyear'],['evileye','vicecream'],['mythmask','icecream'],['jinglebells','poolfloat'],['hangingstar','snakebox'],
  ['berrybox','lunarsnake'],['bunnymuffin','whipcupcake'],['lovecandle','lolpop'],['recordplayer','instantramen'],['crystalball','chillflame'],
  ['valentinebox','happybrownie'],['snoopcigar','jackinthebox'],['trappedheart','easteregg'],['skystilettos','swagbag'],['rarebird','springbasket'],
  ['toybear','snoopdogg'],['diamondring','lightsword'],['voodoodoll','berrybox'],['lowrider','recordplayer'],['lootbag','skystilettos']
];
