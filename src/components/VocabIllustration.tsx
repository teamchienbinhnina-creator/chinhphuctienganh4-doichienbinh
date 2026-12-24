import React from 'react';

interface VocabIllustrationProps {
  word: string;
  category?: string;
  className?: string;
}

const ILLUSTRATION_ALIASES: Record<string, string> = {
  guitar: 'play the guitar',
  piano: 'play the piano',
  breakfast: 'have breakfast',
  housework: 'do housework',
  geography: 'history and geography',
  badminton: 'play badminton',
  teacher: 'english teacher',
  'go swimming': 'swim',
  vietnam: 'viet nam',
  grape: 'grapes',
  wash: 'wash my face',
  study: 'study at school',
  jumping: 'jump',
  kicking: 'kick',
  cycling: 'cycle',
  weekdays: 'weekday',
  activities: 'activity',
  'have a bath': 'take a bath',
};

/**
 * Unified full-color PNG illustration map covering ALL 299 vocabulary items
 * across Starter + Units 1–20 (Global Success Grade 4 — HK1 & HK2).
 * Zero inline SVG illustrations: 100% consistent vivid raster PNG assets.
 */
const VOCAB_PNG_MAP: Record<string, string> = {
  // Starter
  activity: 'wb-sports.png',
  outdoor: 'scene-playground.png',
  jump: 'wb-pe.png',
  kick: 'wb-football.png',
  cycle: 'wb-ridebike.png',
  hobby: 'wb-music-headphones.png',
  'come in': 'wb-door.png',
  'sit down': 'wb-classroom.png',
  'stand up': 'wb-students.png',
  'open your books': 'wb-books.png',
  'read aloud': 'wb-readbook.png',
  'say goodbye': 'wb-goodbye.png',

  // Unit 1: My friends
  america: 'wb-flag-america.png',
  australia: 'wb-flag-australia.png',
  britain: 'wb-lm-bigben.png',
  japan: 'wb-flag-japan.png',
  malaysia: 'wb-flag-malaysia.png',
  singapore: 'wb-flag-singapore.png',
  thailand: 'wb-flag-thailand.png',
  'viet nam': 'wb-flag-vietnam.png',
  england: 'wb-flag-england.png',
  france: 'wb-flag-france.png',
  russia: 'wb-skiing.png',
  canada: 'wb-flag-canada.png',
  laos: 'wb-lm-pagoda.png',
  friend: 'wb-talkfriends.png',
  friendly: 'wb-meet.png',

  // Unit 2: Time and daily routines
  at: 'wb-time.png',
  "o'clock": 'wb-time.png',
  fifteen: 'wb-clock-1215.png',
  thirty: 'wb-time.png',
  'forty-five': 'wb-time.png',
  morning: 'wb-morning.png',
  afternoon: 'wb-afternoon.png',
  evening: 'wb-dinner.png',
  night: 'wb-night.png',
  'get up': 'wb-getup.png',
  'wash my face': 'wb-washface.png',
  'clean my teeth': 'wb-brushteeth.png',
  'have breakfast': 'wb-bread.png',
  'go to school': 'wb-gotoschool.png',
  'have lunch': 'wb-chicken.png',
  'have dinner': 'wb-dinner.png',
  'do homework': 'wb-homework.png',
  'read a book': 'wb-readbook.png',
  'watch tv': 'wb-tv.png',
  'go to bed': 'wb-gotobed.png',
  'take a bath': 'wb-takebath.png',

  // Unit 3: My week
  monday: 'wb-timetable.png',
  tuesday: 'wb-study.png',
  wednesday: 'wb-calendar.png',
  thursday: 'wb-week.png',
  friday: 'wb-today.png',
  saturday: 'scene-playground.png',
  sunday: 'wb-family.png',
  today: 'wb-today.png',
  weekday: 'wb-week.png',
  weekend: 'wb-campsite.png',
  'do housework': 'wb-housework.png',
  'listen to music': 'scene-listen-music.png',
  'study at school': 'wb-study.png',
  'stay at home': 'wb-home.png',
  'play football': 'scene-football.png',
  'clean the house': 'wb-act-cleanfloor.png',
  'visit my grandparents': 'wb-family.png',
  'help my mom': 'wb-act-cook.png',

  // Unit 4: My birthday party
  january: 'wb-calendar.png',
  february: 'wb-present.png',
  march: 'wb-garden.png',
  april: 'wb-rainy.png',
  may: 'wb-june.png',
  when: 'wb-calendar.png',
  birthday: 'wb-birthday.png',
  party: 'wb-party.png',
  hat: 'wb-u18-cap.png',
  'birthday cake': 'wb-birthday.png',
  candle: 'wb-birthday-girl.png',
  chips: 'wb-chips.png',
  grapes: 'wb-greengrocers.png',
  jam: 'wb-sweetshop.png',
  chicken: 'wb-chicken.png',
  bread: 'wb-bread.png',
  fish: 'wb-dinner.png',
  apple: 'wb-greengrocers.png',
  banana: 'wb-greengrocers.png',
  juice: 'wb-juice.png',
  'orange juice': 'wb-juice.png',
  lemonade: 'wb-lemonade.png',
  water: 'wb-water.png',
  milk: 'wb-milk.png',

  // Unit 5: Things we can do
  can: 'wb-can-bike-yes.png',
  but: 'wb-can-swim-no.png',
  cook: 'wb-cook.png',
  draw: 'wb-draw.png',
  'play the guitar': 'wb-guitar.png',
  'play the piano': 'wb-piano.png',
  'ride a bike': 'wb-ridebike.png',
  'ride a horse': 'wb-horse.png',
  'roller skate': 'wb-rollerskate.png',
  swim: 'wb-swim.png',
  'fly a kite': 'wb-kite.png',
  skip: 'wb-pe.png',
  'play badminton': 'wb-badminton.png',
  sing: 'wb-sing.png',
  dance: 'wb-act-dance.png',
  run: 'wb-run.png',
  basketball: 'wb-basketball.png',
  volleyball: 'wb-volleyball.png',

  // Unit 6: Our school facilities
  city: 'wb-city.png',
  mountains: 'wb-mountain.png',
  town: 'wb-hometown.png',
  village: 'wb-village.png',
  building: 'wb-building.png',
  'computer room': 'wb-computerroom.png',
  garden: 'wb-garden.png',
  'school garden': 'wb-waterflowers.png',
  playground: 'scene-playground.png',
  tree: 'wb-garden.png',
  flower: 'wb-waterflowers.png',
  'play sports': 'wb-sports.png',

  // Unit 7: Our timetables
  subject: 'wb-timetable.png',
  art: 'p22-art.png',
  english: 'p22-english.png',
  'history and geography': 'p22-history.png',
  maths: 'p22-maths.png',
  music: 'p22-music.png',
  science: 'p22-science.png',
  vietnamese: 'p22-vietnamese.png',
  'every school day': 'wb-school.png',

  // Unit 8: My favourite subjects
  it: 'wb-computerroom.png',
  pe: 'wb-pe.png',
  'english teacher': 'wb-teacher.png',
  'maths teacher': 'wb-maths.png',
  'it teacher': 'wb-computerroom.png',
  painter: 'wb-paint.png',
  singer: 'wb-sing.png',
  why: 'wb-exam.png',
  because: 'wb-classroom.png',
  story: 'wb-books.png',
  'write a story': 'wb-dictation.png',
  'write a letter': 'wb-letter.png',
  drawing: 'wb-act-draw.png',
  singing: 'wb-sing.png',
  computers: 'wb-computerroom.png',
  'be good at': 'wb-exam.png',

  // Unit 9: Our sports day
  june: 'wb-june.png',
  july: 'wb-summer.png',
  august: 'p22-august.png',
  september: 'p22-september.png',
  october: 'wb-halloween.png',
  november: 'wb-calendar.png',
  december: 'wb-skiing.png',
  'sports day': 'wb-sports.png',
  'school gym': 'wb-gym.png',
  'a lot of fun': 'wb-party.png',

  // Unit 10: Our summer holidays
  beach: 'scene-beach.png',
  campsite: 'scene-campsite.png',
  countryside: 'scene-countryside.png',
  zoo: 'scene-zoo.png',
  bay: 'wb-beach.png',
  bangkok: 'wb-lm-pagoda.png',
  london: 'wb-lm-bigben.png',
  sydney: 'wb-lm-opera.png',
  tokyo: 'wb-lm-fuji.png',
  yesterday: 'wb-calendar.png',
  last: 'wb-lastnight.png',
  'last weekend': 'wb-campsite.png',
  'last month': 'wb-calendar.png',
  'last summer': 'wb-summer.png',
  'on holiday': 'wb-plane.png',
  busy: 'wb-city.png',
  noisy: 'wb-street.png',
  quiet: 'wb-village.png',
  beautiful: 'wb-garden.png',
  'tall buildings': 'wb-building.png',
  fields: 'wb-countryside.png',

  // Unit 11: My home
  home: 'wb-home.png',
  house: 'wb-home.png',
  flat: 'wb-building.png',
  street: 'wb-street.png',
  road: 'wb-road.png',

  // Unit 12: Jobs
  farmer: 'wb-farmer.png',
  nurse: 'wb-nurse.png',
  doctor: 'wb-hospital.png',
  teacher: 'wb-teacher.png',
  worker: 'wb-worker.png',
  driver: 'wb-driver.png',
  'office worker': 'wb-engineer.png',
  actor: 'wb-sing.png',
  hospital: 'wb-hospital.png',
  factory: 'wb-worker.png',
  farm: 'wb-farmer.png',
  'nursing home': 'wb-hospital.png',

  // Unit 13: Appearance
  tall: 'wb-tall.png',
  short: 'wb-tall.png',
  big: 'wb-tall.png',
  slim: 'wb-face.png',
  old: 'wb-family.png',
  young: 'wb-students.png',
  'long hair': 'wb-hair.png',
  'short hair': 'wb-hair.png',
  'round face': 'wb-face.png',
  'big eyes': 'wb-eyes.png',
  nose: 'wb-nose.png',
  handsome: 'wb-dad.png',

  // Unit 14: Daily activities
  'read books': 'wb-books.png',
  'wash the clothes': 'wb-clothes.png',
  'wash the dishes': 'wb-dishes.png',
  'clean the floor': 'wb-floor.png',
  'cook meals': 'wb-cook.png',
  'do the housework': 'wb-housework.png',
  'help my mum': 'wb-act-cook.png',
  'in the morning': 'wb-morning.png',
  'at noon': 'wb-clock-1215.png',
  'in the afternoon': 'wb-afternoon.png',
  'in the evening': 'wb-night.png',

  // Unit 15: My family's weekends
  cinema: 'wb-cinema.png',
  'swimming pool': 'wb-swimmingpool.png',
  'shopping centre': 'wb-shopping.png',
  'sports centre': 'wb-sports.png',
  bakery: 'wb-bakery.png',
  bookstore: 'wb-bookstore.png',
  gym: 'wb-gym.png',
  'do yoga': 'wb-yoga.png',
  'play tennis': 'wb-tennis.png',
  'watch films': 'wb-cinema.png',

  // Unit 16: Weather
  sunny: 'wb-sunny.png',
  rainy: 'wb-rainy.png',
  windy: 'wb-windy.png',
  cloudy: 'wb-cloudy.png',
  stormy: 'wb-rainy.png',
  weather: 'wb-weather.png',
  bookshop: 'wb-bookstore.png',
  'food stall': 'wb-bread.png',
  'water park': 'wb-waterpark.png',
  supermarket: 'wb-supermarket.png',

  // Unit 17: In the city
  stop: 'wb-street.png',
  'go straight': 'wb-road.png',
  'turn left': 'wb-road.png',
  'turn right': 'wb-road.png',
  'turn round': 'wb-road.png',
  'cross the road': 'wb-street.png',
  signpost: 'wb-road.png',
  'on the left': 'wb-street.png',
  'on the right': 'wb-street.png',
  library: 'wb-library.png',
  station: 'wb-airport.png',
  pavement: 'wb-street.png',

  // Unit 18: At the shopping centre
  near: 'wb-prep-dog-next-house.png',
  behind: 'wb-prep-wolf-behind-tree.png',
  between: 'wb-shopping.png',
  opposite: 'wb-shop.png',
  'gift shop': 'wb-gift.png',
  'pet shop': 'wb-pet.png',
  'clothes shop': 'wb-clothes.png',
  't-shirt': 'wb-tshirt.png',
  skirt: 'wb-skirt.png',
  'school bag': 'wb-bag.png',
  thousand: 'wb-coins.png',

  // Unit 19: The animal world
  lion: 'wb-lion.png',
  giraffe: 'wb-giraffe.png',
  hippo: 'wb-hippo.png',
  peacock: 'wb-peacock.png',
  crocodile: 'wb-crocodile.png',
  tiger: 'wb-tiger.png',
  bird: 'wb-bird.png',
  parrot: 'wb-bird.png',
  'roar loudly': 'wb-lion.png',
  'run quickly': 'wb-cheetah.png',
  'sing merrily': 'wb-bird.png',
  'dance beautifully': 'wb-peacock.png',

  // Unit 20: At summer camp
  tent: 'wb-tent.png',
  campfire: 'wb-campsite.png',
  'put up a tent': 'wb-tent.png',
  'build a campfire': 'wb-campsite.png',
  'tell a story': 'wb-readbook.png',
  'take a photo': 'wb-photo.png',
  'play card games': 'wb-party.png',
  'play tug of war': 'wb-sports.png',
  'dance around the campfire': 'wb-act-dance.png',
  'sing songs': 'wb-sing.png',
  email: 'wb-email.png',

  // Enriched HK1 Phonics words (Unit 1–10 + Bổ trợ & Nâng cao HK1)
  time: 'wb-time.png',
  beard: '/assets/adv-hk1/ph-beard.svg',
  deer: '/assets/adv-hk1/ph-deer.svg',
  uniform: '/assets/adv-hk1/ph-uniform.svg',
  cube: '/assets/adv-hk1/ph-cube.svg',
  orange: '/assets/adv-hk1/ph-orange.svg',
  sky: '/assets/adv-hk1/ph-sky.svg',
  chair: '/assets/adv-hk1/ph-chair.svg',
  bear: '/assets/adv-hk1/ph-bear.svg',

  // Enriched HK2 Phonics & Stress words (Unit 11–20 + Bổ trợ & Nâng cao HK2)
  little: 'wb-u11-little.png',
  green: 'wb-u11-green.png',
  bee: 'wb-u11-bee.png',
  car: 'wb-u12-car.png',
  park: 'wb-u12-park.png',
  purple: 'wb-u12-purple.png',
  turtle: 'wb-u12-turtle.png',
  leg: 'wb-u13-leg.png',
  red: 'wb-u13-red-flowers.png',
  shoes: 'wb-u14-shoes.png',
  sheep: 'wb-u14-sheep.png',
  catch: 'wb-u14-catch.png',
  switch: 'wb-u14-switch.png',
  girl: 'wb-u15-girl.png',
  game: 'wb-u15-game.png',
  visual: 'wb-u15-glasses.png',
  pleasure: 'wb-party.png',
  hotel: 'wb-hotel.png',
  around: 'wb-u17-turn-round.png',
  beside: '/assets/adv-hk2/u18-prep-beside.svg',
  under: '/assets/adv-hk2/u18-prep-under.svg',
  slowly: 'wb-u19-slowly.png',
  visit: 'wb-u20-visit.png',
  listen: '/assets/adv-hk2/u17-listen.svg',
  decide: '/assets/adv-hk2/u17-think.svg',
};

const CATEGORY_FALLBACK_PNG: Record<string, string> = {
  Country: 'wb-flag-vietnam.png',
  Time: 'wb-time.png',
  Routine: 'wb-getup.png',
  Day: 'wb-calendar.png',
  Food: 'wb-bread.png',
  Drink: 'wb-juice.png',
  Ability: 'wb-sports.png',
  Subject: 'wb-timetable.png',
  Job: 'wb-teacher.png',
  Place: 'wb-city.png',
  Weather: 'wb-weather.png',
  Animal: 'wb-lion.png',
};

export const VocabIllustration: React.FC<VocabIllustrationProps> = ({
  word,
  category = '',
  className = 'w-16 h-16',
}) => {
  const rawKey = word.trim().toLowerCase().replace(/’/g, "'");
  const key = ILLUSTRATION_ALIASES[rawKey] || rawKey;
  const assetPath = VOCAB_PNG_MAP[key] || CATEGORY_FALLBACK_PNG[category] || 'wb-books.png';
  const isCustomSvg = assetPath.startsWith('/');
  const src = isCustomSvg ? assetPath : `/assets/illustrations/${assetPath}`;

  return (
    <div
      className={`${className} rounded-2xl overflow-hidden ${
        isCustomSvg ? 'bg-white p-1' : 'bg-sky-50'
      } border border-slate-200/80 shadow-xs shrink-0`}
    >
      <img
        src={src}
        alt={word}
        loading="lazy"
        referrerPolicy="no-referrer"
        className={`w-full h-full ${isCustomSvg ? 'object-contain' : 'object-cover'}`}
      />
    </div>
  );
};
