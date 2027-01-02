// Минимальные цены на рынке в GRAM на 02.01.2027: [название, цена для расчёта, минимальная цена]. Источник: floorprice.is
const GIFTS = {
  resistancedog:["Resistance Dog",712.5,712.5], durovscap:["Durov's Cap",599.9,599.9], preciouspeach:["Precious Peach",397.8,397.8], scaredcat:["Scared Cat",359.0,359.0],
  heroichelmet:["Heroic Helmet",268.0,268.0], durovsglasses:["Durov's Glasses",245.0,245.0], lootbag:["Loot Bag",235.5,235.5], westsidesign:["Westside Sign",222.0,222.0],
  nailbracelet:["Nail Bracelet",218.3,218.3], astralshard:["Astral Shard",194.0,194.0], mightyarm:["Mighty Arm",187.7,187.7], hoarsehorse:["Hoarse Horse",183.6,183.6],
  lowrider:["Low Rider",144.5,144.5], perfumebottle:["Perfume Bottle",130.0,130.0], iongem:["Ion Gem",123.1,123.1], minioscar:["Mini Oscar",123.0,123.0],
  artisanbrick:["Artisan Brick",119.0,119.0], swisswatch:["Swiss Watch",111.8,111.8], gemsignet:["Gem Signet",98.0,98.0], magicpotion:["Magic Potion",97.0,97.0],
  voodoodoll:["Voodoo Doll",85.8,85.8], sharptongue:["Sharp Tongue",79.0,79.0], vintagecigar:["Vintage Cigar",76.8,76.8], kissedfrog:["Kissed Frog",75.0,75.0],
  bondedring:["Bonded Ring",70.5,70.5], diamondring:["Diamond Ring",68.9,68.9], nekohelmet:["Neko Helmet",68.2,68.2], genielamp:["Genie Lamp",60.6,60.6],
  signetring:["Signet Ring",60.1,60.1], toybear:["Toy Bear",55.0,55.0], eternalrose:["Eternal Rose",54.7,54.7], electricskull:["Electric Skull",51.6,51.6],
  rarebird:["Rare Bird",49.4,49.4], skystilettos:["Sky Stilettos",45.4,45.4], blingbinky:["Bling Binky",42.5,42.5], cupidcharm:["Cupid Charm",39.7,39.7],
  valentinebox:["Valentine Box",35.0,35.0], trappedheart:["Trapped Heart",34.9,34.9], snoopcigar:["Snoop Cigar",32.2,32.2], lovepotion:["Love Potion",30.0,30.0],
  ionicdryer:["Ionic Dryer",29.8,29.8], crystalball:["Crystal Ball",27.0,27.0], recordplayer:["Record Player",24.9,24.9], madpumpkin:["Mad Pumpkin",24.0,24.0],
  skullflower:["Skull Flower",23.3,23.3], lovecandle:["Love Candle",23.1,23.1], sleighbell:["Sleigh Bell",22.9,22.9], flyingbroom:["Flying Broom",21.9,21.9],
  luckylocket:["Lucky Locket",21.8,21.8], tophat:["Top Hat",20.0,20.0], hangingstar:["Hanging Star",19.6,19.6], berrybox:["Berry Box",19.5,19.5],
  sakuraflower:["Sakura Flower",19.2,19.2], joyfulbundle:["Joyful Bundle",19.0,19.0], bunnymuffin:["Bunny Muffin",18.9,18.9], evileye:["Evil Eye",18.9,18.9],
  jellybunny:["Jelly Bunny",18.9,18.9], mythmask:["Myth Mask",18.0,18.0], finepen:["Fine Pen",16.8,16.8], jinglebells:["Jingle Bells",16.6,16.6],
  snowglobe:["Snow Globe",16.2,16.2], jollychimp:["Jolly Chimp",15.7,15.7], lightsword:["Light Sword",14.5,14.5], santahat:["Santa Hat",14.0,14.0],
  moonpendant:["Moon Pendant",14.0,14.0], surgeboard:["Surge Board",14.0,14.0], snowmittens:["Snow Mittens",13.9,13.9], spyagaric:["Spy Agaric",13.5,13.5],
  eternalcandle:["Eternal Candle",13.0,13.0], lushbouquet:["Lush Bouquet",12.5,12.5], holidaydrink:["Holiday Drink",12.4,12.4], swagbag:["Swag Bag",12.3,12.3],
  cookieheart:["Cookie Heart",12.2,12.2], snoopdogg:["Snoop Dogg",12.1,12.1], gingercookie:["Ginger Cookie",12.1,12.1], springbasket:["Spring Basket",12.0,12.0],
  faithamulet:["Faith Amulet",11.9,11.9], prettyposy:["Pretty Posy",11.9,11.9], inputkey:["Input Key",11.3,11.3], winterwreath:["Winter Wreath",11.0,11.0],
  bowtie:["Bow Tie",10.9,10.9], creamybowl:["Creamy Bowl",10.9,10.9], restlessjar:["Restless Jar",10.9,10.9], cloverpin:["Clover Pin",10.8,10.8],
  moussecake:["Mousse Cake",10.8,10.8], libertyfigure:["Liberty Figure",10.7,10.7], partysparkler:["Party Sparkler",10.7,10.7], witchhat:["Witch Hat",10.7,10.7],
  hexpot:["Hex Pot",10.0,10.0], spicedwine:["Spiced Wine",9.89,9.89], timelessbook:["Timeless Book",9.85,9.85], freshsocks:["Fresh Socks",9.78,9.78],
  homemadecake:["Homemade Cake",9.57,9.57], starnotepad:["Star Notepad",9.5,9.5], victorymedal:["Victory Medal",9.49,9.49], jackinthebox:["Jack-in-the-Box",9.41,9.41],
  petsnake:["Pet Snake",9.34,9.34], deskcalendar:["Desk Calendar",9.3,9.3], stellarrocket:["Stellar Rocket",9.3,9.3], moneypot:["Money Pot",9.2,9.2],
  candycane:["Candy Cane",9.14,9.14], happybrownie:["Happy Brownie",9.1,9.1], tamagadget:["Tama Gadget",9.07,9.07], hypnolollipop:["Hypno Lollipop",9.0,9.0],
  jesterhat:["Jester Hat",9.0,9.0], xmasstocking:["Xmas Stocking",8.97,8.97], moodpack:["Mood Pack",8.79,8.79], bdaycandle:["B-Day Candle",8.69,8.69],
  easteregg:["Easter Egg",8.57,8.57], icecream:["Ice Cream",8.54,8.54], bigyear:["Big Year",8.53,8.53], miragelamp:["Mirage Lamp",8.51,8.51],
  chillflame:["Chill Flame",8.5,8.5], instantramen:["Instant Ramen",8.5,8.5], lolpop:["Lol Pop",8.5,8.5], poolfloat:["Pool Float",8.5,8.5],
  snakebox:["Snake Box",8.5,8.5], lunarsnake:["Lunar Snake",8.49,8.49], vicecream:["Vice Cream",8.49,8.49], whipcupcake:["Whip Cupcake",8.49,8.49]
};
// Подарки, которых нет в запасе. Они только украшают ленту: в розыгрыше не участвуют, приложение помечает их для игрока.
const EXTRA = {
  plushpepe:'Plush Pepe', plushpepe2:'Plush Pepe', plushpepe3:'Plush Pepe', intelligencecup:'Intelligence Cup', algorithmcup:'Algorithm Cup', heartlocket:'Heart Locket'
};
// Другие расцветки подарков для ленты: сколько картинок вида имя-1.webp есть у коллекции
const LOOKS = Object.fromEntries([...'berrybox bunnymuffin candycane cookieheart crystalball electricskull eternalrose evileye genielamp hangingstar heroichelmet hexpot homemadecake hypnolollipop jellybunny jinglebells jollychimp kissedfrog lolpop lootbag lovecandle lowrider nekohelmet perfumebottle poolfloat preciouspeach rarebird recordplayer santahat scaredcat skystilettos snowglobe snowmittens swisswatch tamagadget toybear trappedheart voodoodoll whipcupcake witchhat'.split(' ').map(g => [g, 2]), ...'diamondring durovscap icecream mythmask sakuraflower vicecream'.split(' ').map(g => [g, 1])]);
// Тематика: [название, цвета кейсов одной гаммы, [кейс, цена в звёздах при курсе START_RATE, 'главный подарок и остальные']]
const SECTIONS = [
  ['Новый год',['#3f8ef0','#1f9a5b','#c42e3a','#e0a11d','#33449e','#d8392f'],[
    ['Снежок',165,'santahat snowmittens candycane xmasstocking bigyear lunarsnake snakebox holidaydrink deskcalendar'],
    ['Ёлка',185,'hangingstar winterwreath candycane vicecream xmasstocking gingercookie snowmittens partysparkler bdaycandle'],
    ['Глинтвейн',210,'sleighbell spicedwine gingercookie holidaydrink winterwreath homemadecake eternalcandle xmasstocking santahat'],
    ['Гирлянда',260,'jinglebells snowglobe partysparkler santahat hangingstar stellarrocket bigyear snowmittens sleighbell'],
    ['Полночь',290,'swisswatch snowglobe partysparkler sleighbell jinglebells hangingstar spicedwine deskcalendar recordplayer'],
    ['Главный подарок',445,'hoarsehorse diamondring toybear sleighbell hangingstar jinglebells snowglobe santahat holidaydrink']]],
  ['Сладкое',['#f0609c','#7cc9e8','#a8683f','#c98af0','#e03a5e','#f5935a'],[
    ['Леденец',165,'hypnolollipop lolpop candycane icecream vicecream whipcupcake creamybowl jellybunny cookieheart'],
    ['Пломбир',170,'creamybowl icecream vicecream whipcupcake happybrownie moussecake lolpop bdaycandle restlessjar'],
    ['Торт',195,'homemadecake bdaycandle moussecake happybrownie whipcupcake cookieheart bunnymuffin creamybowl gingercookie'],
    ['Кролик',230,'jellybunny bunnymuffin cookieheart homemadecake moussecake springbasket lolpop restlessjar easteregg'],
    ['Ягодный',300,'berrybox jellybunny bunnymuffin valentinebox cookieheart moussecake creamybowl gingercookie hypnolollipop'],
    ['Персик',360,'preciouspeach valentinebox berrybox bunnymuffin jellybunny restlessjar homemadecake cookieheart bdaycandle']]],
  ['Игрушки и лето',['#27b6cf','#f2b21f','#e2483d','#3d7fe0','#58b53a','#12977f'],[
    ['Бассейн',100,'poolfloat surgeboard icecream tamagadget instantramen freshsocks victorymedal libertyfigure petsnake'],
    ['Детская',170,'tamagadget jackinthebox moodpack jesterhat easteregg freshsocks starnotepad poolfloat petsnake'],
    ['Цирк',215,'jesterhat jackinthebox jollychimp tophat poolfloat snoopdogg springbasket bowtie victorymedal'],
    ['Плюшевый',300,'toybear blingbinky jollychimp snoopdogg bunnymuffin springbasket surgeboard libertyfigure jackinthebox'],
    ['Лягушка',285,'kissedfrog petsnake rarebird surgeboard jollychimp springbasket easteregg lightsword poolfloat'],
    ['Райская птица',470,'rarebird kissedfrog blingbinky evileye recordplayer libertyfigure berrybox jollychimp springbasket']]],
  ['Любовь',['#ff6f61','#d93a7c','#ef4f4f','#8f1f35','#ff3d5a','#b5173a'],[
    ['Записка',220,'lovecandle joyfulbundle starnotepad cookieheart lushbouquet prettyposy berrybox lolpop spicedwine'],
    ['Букет',310,'lushbouquet prettyposy sakuraflower joyfulbundle skullflower lovecandle eternalrose cookieheart springbasket'],
    ['Амур',410,'cupidcharm lovepotion luckylocket valentinebox sakuraflower lovecandle joyfulbundle prettyposy lushbouquet'],
    ['Свидание',525,'eternalrose perfumebottle trappedheart lovepotion valentinebox lovecandle skystilettos spicedwine berrybox'],
    ['Признание',690,'skystilettos cupidcharm valentinebox trappedheart eternalrose lovepotion luckylocket joyfulbundle sakuraflower'],
    ['Кольцо',1140,'diamondring bondedring signetring eternalrose skystilettos gemsignet cupidcharm trappedheart luckylocket']]],
  ['Магия',['#7a5ae0','#4f9b3c','#4a49c9','#56346f','#c2459c','#8d2bd1'],[
    ['Взгляд',185,'evileye mythmask snakebox chillflame spyagaric hexpot witchhat miragelamp easteregg'],
    ['Котёл',230,'hexpot witchhat spyagaric madpumpkin flyingbroom eternalcandle chillflame petsnake moonpendant'],
    ['Предсказание',270,'crystalball moonpendant miragelamp mythmask evileye faithamulet eternalcandle skullflower timelessbook'],
    ['Паутина',435,'electricskull trappedheart skullflower madpumpkin crystalball mythmask witchhat flyingbroom evileye'],
    ['Джинн',425,'genielamp magicpotion miragelamp crystalball electricskull faithamulet moonpendant lovepotion mythmask'],
    ['Вуду',840,'voodoodoll magicpotion electricskull genielamp madpumpkin skullflower trappedheart crystalball flyingbroom']]],
  ['Улица',['#f0701f','#3c9bd6','#2f9e4a','#d84f8c','#8a5430','#e0452b'],[
    ['Лапша',160,'instantramen swagbag chillflame moneypot tamagadget freshsocks stellarrocket victorymedal snoopdogg'],
    ['Тетрадь',180,'starnotepad finepen timelessbook deskcalendar inputkey cloverpin bowtie moodpack happybrownie'],
    ['Клевер',240,'cloverpin luckylocket moneypot tophat bowtie inputkey faithamulet lightsword swagbag'],
    ['Пластинка',335,'recordplayer ionicdryer snoopdogg snoopcigar lightsword swagbag finepen tophat inputkey'],
    ['Сигара',465,'vintagecigar snoopcigar sharptongue recordplayer tophat ionicdryer bowtie finepen snoopdogg'],
    ['Лоурайдер',705,'lowrider nekohelmet sharptongue vintagecigar snoopcigar ionicdryer recordplayer tophat snoopdogg']]],
  ['Люкс',['#d99a1c','#e78fb0','#b8860f','#2f6e8f','#9a5a2c','#26262e'],[
    ['Печатка',690,'gemsignet signetring bondedring diamondring luckylocket cupidcharm ionicdryer bowtie skystilettos'],
    ['Аромат',1180,'perfumebottle skystilettos magicpotion eternalrose cupidcharm ionicdryer lovepotion gemsignet toybear'],
    ['Премия',2000,'minioscar artisanbrick iongem swisswatch nekohelmet rarebird bondedring genielamp vintagecigar'],
    ['Часы',2050,'swisswatch iongem perfumebottle gemsignet voodoodoll diamondring signetring blingbinky sharptongue'],
    ['Сумка',2250,'lootbag lowrider perfumebottle swisswatch minioscar gemsignet skystilettos diamondring toybear'],
    ['Чёрная карта',3900,'nailbracelet lootbag mightyarm astralshard lowrider iongem artisanbrick swisswatch voodoodoll']]],
  ['Легенды',['#1f7ad1','#b0392c','#e5801f','#39424f','#d41f4c','#0f9a72'],[
    ['Очки',4500,'durovsglasses westsidesign mightyarm astralshard hoarsehorse nailbracelet lowrider iongem artisanbrick'],
    ['Шлем',3900,'heroichelmet astralshard mightyarm lootbag westsidesign hoarsehorse nekohelmet minioscar perfumebottle'],
    ['Кот',3800,'scaredcat preciouspeach heroichelmet durovsglasses nailbracelet lootbag magicpotion voodoodoll kissedfrog'],
    ['Кепка',5450,'durovscap resistancedog scaredcat durovsglasses westsidesign mightyarm hoarsehorse lowrider swisswatch'],
    ['Пёс',3600,'resistancedog hoarsehorse kissedfrog scaredcat preciouspeach heroichelmet durovsglasses nailbracelet toybear'],
    ['Легенда',7750,'preciouspeach durovscap scaredcat resistancedog heroichelmet durovsglasses westsidesign mightyarm astralshard']]]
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
// Кейсы Это или это: [дорогой подарок, шанс 30%, и дешёвый, шанс 70%]. Цена считается в econ.js.
const PAIRS = [
  ['skystilettos','lunarsnake'],['toybear','snakebox'],['rarebird','instantramen'],['diamondring','easteregg'],['voodoodoll','swagbag'],['lowrider','jollychimp'],['lootbag','trappedheart']
];
