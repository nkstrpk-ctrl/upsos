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
// Подарки, которых нет в запасе. Они только украшают ленту: в розыгрыше не участвуют, приложение помечает их для игрока.
const EXTRA = {
  plushpepe:'Plush Pepe', plushpepe2:'Plush Pepe', plushpepe3:'Plush Pepe', intelligencecup:'Intelligence Cup', algorithmcup:'Algorithm Cup', heartlocket:'Heart Locket', resistancedog:'Resistance Dog',
  durovscap:"Durov's Cap", preciouspeach:'Precious Peach', scaredcat:'Scared Cat', heroichelmet:'Heroic Helmet', durovsglasses:"Durov's Glasses", westsidesign:'Westside Sign', nailbracelet:'Nail Bracelet',
  mightyarm:'Mighty Arm', astralshard:'Astral Shard', hoarsehorse:'Hoarse Horse', iongem:'Ion Gem', perfumebottle:'Perfume Bottle', minioscar:'Mini Oscar', artisanbrick:'Artisan Brick', magicpotion:'Magic Potion',
  swisswatch:'Swiss Watch', gemsignet:'Gem Signet', kissedfrog:'Kissed Frog', sharptongue:'Sharp Tongue', vintagecigar:'Vintage Cigar', bondedring:'Bonded Ring', nekohelmet:'Neko Helmet', genielamp:'Genie Lamp',
  signetring:'Signet Ring', electricskull:'Electric Skull', eternalrose:'Eternal Rose', blingbinky:'Bling Binky', cupidcharm:'Cupid Charm', lovepotion:'Love Potion', ionicdryer:'Ionic Dryer', sleighbell:'Sleigh Bell',
  skullflower:'Skull Flower', madpumpkin:'Mad Pumpkin', flyingbroom:'Flying Broom', luckylocket:'Lucky Locket', tophat:'Top Hat', sakuraflower:'Sakura Flower', jellybunny:'Jelly Bunny', finepen:'Fine Pen',
  snowmittens:'Snow Mittens', eternalcandle:'Eternal Candle', moonpendant:'Moon Pendant', surgeboard:'Surge Board', spyagaric:'Spy Agaric', lushbouquet:'Lush Bouquet', holidaydrink:'Holiday Drink', bowtie:'Bow Tie',
  faithamulet:'Faith Amulet', libertyfigure:'Liberty Figure', cookieheart:'Cookie Heart', moussecake:'Mousse Cake', witchhat:'Witch Hat', partysparkler:'Party Sparkler', prettyposy:'Pretty Posy', restlessjar:'Restless Jar',
  cloverpin:'Clover Pin', hexpot:'Hex Pot', creamybowl:'Creamy Bowl', homemadecake:'Homemade Cake', timelessbook:'Timeless Book', deskcalendar:'Desk Calendar', starnotepad:'Star Notepad', spicedwine:'Spiced Wine',
  moneypot:'Money Pot', freshsocks:'Fresh Socks', petsnake:'Pet Snake', bdaycandle:'B-Day Candle', miragelamp:'Mirage Lamp'
};
// Другие расцветки подарков для ленты: сколько картинок вида имя-1.webp есть у коллекции
const LOOKS = Object.fromEntries([...'berrybox bunnymuffin candycane cookieheart crystalball electricskull eternalrose evileye genielamp hangingstar heroichelmet hexpot homemadecake hypnolollipop jellybunny jinglebells jollychimp kissedfrog lolpop lootbag lovecandle lowrider nekohelmet perfumebottle poolfloat preciouspeach rarebird recordplayer santahat scaredcat skystilettos snowglobe snowmittens swisswatch tamagadget toybear trappedheart voodoodoll whipcupcake witchhat'.split(' ').map(g => [g, 2]), ...'diamondring durovscap icecream mythmask sakuraflower vicecream'.split(' ').map(g => [g, 1])]);
// Тематика: [название, цвета кейсов одной гаммы, [кейс, цена в TON, 'главный подарок и остальные', 'только в ленте', обложка]]
const SECTIONS = [
  ['Новый год',['#2f7fe0','#5aa9ee','#2a5fc0','#86c3f5','#3b4fae'],[
    ['Снежок',1,'santahat candycane xmasstocking bigyear lunarsnake snakebox','snowmittens holidaydrink partysparkler deskcalendar bdaycandle'],
    ['Ёлка',2,'hangingstar winterwreath candycane vicecream xmasstocking gingercookie','sleighbell spicedwine eternalcandle holidaydrink snowmittens'],
    ['Гирлянда',4,'jinglebells santahat snowglobe winterwreath gingercookie bigyear','partysparkler deskcalendar sleighbell homemadecake hoarsehorse'],
    ['Полночь',7,'snowglobe jinglebells hangingstar recordplayer santahat winterwreath','swisswatch partysparkler spicedwine deskcalendar minioscar'],
    ['Главный подарок',15,'diamondring toybear skystilettos hangingstar jinglebells snowglobe','iongem astralshard sleighbell hoarsehorse preciouspeach']]],
  ['Сладкое',['#f0609c','#ff94bb','#cf3f7e','#f9b3ca','#a93569'],[
    ['Леденец',0.5,'lolpop hypnolollipop candycane icecream vicecream whipcupcake','creamybowl jellybunny cookieheart homemadecake'],
    ['Пломбир',1,'icecream vicecream whipcupcake happybrownie lolpop hypnolollipop','creamybowl moussecake cookieheart bdaycandle'],
    ['Кекс',2,'bunnymuffin whipcupcake happybrownie gingercookie icecream lolpop','homemadecake moussecake bdaycandle jellybunny restlessjar'],
    ['Ягодный',4,'berrybox bunnymuffin gingercookie whipcupcake vicecream hypnolollipop','preciouspeach jellybunny cookieheart creamybowl'],
    ['Кондитерская',10,'valentinebox berrybox bunnymuffin joyfulbundle inputkey gingercookie','preciouspeach homemadecake restlessjar moussecake']]],
  ['Игрушки и лето',['#22b39a','#63d6bd','#128a7b','#97e3cf','#0f6f73'],[
    ['Бассейн',0.5,'poolfloat icecream lolpop tamagadget instantramen victorymedal','surgeboard petsnake freshsocks libertyfigure'],
    ['Детская',1,'tamagadget jackinthebox poolfloat jesterhat easteregg moodpack','petsnake freshsocks starnotepad finepen blingbinky'],
    ['Обезьянка',4,'jollychimp snoopdogg jackinthebox lightsword tamagadget poolfloat','kissedfrog petsnake blingbinky resistancedog'],
    ['Плюшевый',9,'toybear jollychimp snoopdogg lightsword bunnymuffin springbasket','plushpepe2 resistancedog scaredcat kissedfrog blingbinky'],
    ['Райская птица',9,'rarebird poolfloat springbasket evileye recordplayer berrybox','kissedfrog surgeboard libertyfigure hoarsehorse sakuraflower']]],
  ['Любовь',['#ff4b33','#ff8a75','#cf2b25','#ffb09f','#9d2226'],[
    ['Записка',2,'lovecandle joyfulbundle lolpop icecream berrybox whipcupcake','lovepotion cookieheart starnotepad sakuraflower lushbouquet'],
    ['Букет',5,'joyfulbundle lovecandle berrybox bunnymuffin valentinebox lolpop','lushbouquet prettyposy sakuraflower eternalrose cupidcharm'],
    ['Свидание',10,'trappedheart lovecandle valentinebox joyfulbundle berrybox gingercookie','perfumebottle eternalrose spicedwine lovepotion luckylocket'],
    ['Признание',15,'skystilettos valentinebox trappedheart lovecandle joyfulbundle berrybox','heartlocket cupidcharm luckylocket eternalrose'],
    ['Кольцо',22,'diamondring skystilettos toybear trappedheart valentinebox lovecandle','bondedring gemsignet signetring heartlocket nailbracelet']]],
  ['Магия',['#7a5ae0','#a58cf5','#5a3dc4','#c3b2fa','#4a3096'],[
    ['Взгляд',2,'evileye mythmask snakebox chillflame easteregg hypnolollipop','spyagaric witchhat hexpot petsnake scaredcat'],
    ['Факел',4,'chillflame evileye mythmask springbasket crystalball snakebox','flyingbroom madpumpkin eternalcandle hexpot skullflower'],
    ['Предсказание',8,'crystalball evileye mythmask lovecandle springbasket jesterhat','genielamp miragelamp magicpotion moonpendant faithamulet'],
    ['Паутина',12,'trappedheart crystalball rarebird evileye mythmask lovecandle','scaredcat electricskull skullflower witchhat magicpotion'],
    ['Вуду',18,'voodoodoll trappedheart rarebird crystalball evileye mythmask','madpumpkin scaredcat electricskull astralshard magicpotion']]],
  ['Улица и люкс',['#e3a51f','#f3c95c','#bd7d14','#f8dc97','#93610f'],[
    ['Лапша',0.5,'instantramen swagbag chillflame victorymedal stellarrocket tamagadget','moneypot freshsocks cloverpin timelessbook'],
    ['Пластинка',6,'recordplayer snoopdogg snoopcigar swagbag lightsword inputkey','cloverpin ionicdryer tophat sharptongue bowtie'],
    ['Лоурайдер',16,'lowrider snoopcigar recordplayer rarebird snoopdogg toybear','westsidesign vintagecigar artisanbrick nekohelmet ionicdryer'],
    ['Чёрная карта',45,'lowrider lootbag voodoodoll diamondring skystilettos toybear','durovscap swisswatch mightyarm nailbracelet perfumebottle vintagecigar minioscar'],
    ['Пепе',60,'lootbag lowrider voodoodoll diamondring','plushpepe plushpepe2 plushpepe3 intelligencecup algorithmcup heartlocket resistancedog durovscap preciouspeach scaredcat heroichelmet durovsglasses','plushpepe']]]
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
