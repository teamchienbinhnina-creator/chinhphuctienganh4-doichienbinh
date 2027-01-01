import type { PassageItem } from '../types/curriculum';
import { G5_SCENE_IMAGES } from './assets';
import { G5_WBT1_PASSAGES_PART1 } from './grade5WorkbookT1Part1';
import { G5_WBT1_PASSAGES_PART2 } from './grade5WorkbookT1Part2';
import { G5_WBT1_SUPP_PASSAGES_PART1 } from './grade5WorkbookT1SuppPart1';
import { G5_WBT1_SUPP_PASSAGES_PART2 } from './grade5WorkbookT1SuppPart2';
import { G5_WBT2_PASSAGES_PART1 } from './grade5WorkbookT2Part1';
import { G5_WBT2_PASSAGES_PART2 } from './grade5WorkbookT2Part2';
import { G5_INTENSIVE_HK1_U1_U2_PASSAGES } from './grade5IntensiveHk1U1to2';
import { G5_INTENSIVE_HK1_U3_U4_PASSAGES } from './grade5IntensiveHk1U3to4';
import { G5_INTENSIVE_HK1_U5_U6_PASSAGES } from './grade5IntensiveHk1U5to6';
import { G5_INTENSIVE_HK1_U7_U8_PASSAGES } from './grade5IntensiveHk1U7to8';
import { G5_INTENSIVE_HK1_U9_U10_PASSAGES } from './grade5IntensiveHk1U9to10';
import { G5_INTENSIVE_HK2_U11_U12_PASSAGES } from './grade5IntensiveHk2U11to12';
import { G5_INTENSIVE_HK2_U13_U14_PASSAGES } from './grade5IntensiveHk2U13to14';
import { G5_INTENSIVE_HK2_U15_U16_PASSAGES } from './grade5IntensiveHk2U15to16';
import { G5_INTENSIVE_HK2_U17_U18_PASSAGES } from './grade5IntensiveHk2U17to18';
import { G5_INTENSIVE_HK2_U19_U20_PASSAGES } from './grade5IntensiveHk2U19to20';
import { G5_HK2_PDF_U11_U12_PASSAGES } from './grade5Hk2ReviewPdfU11to12';
import { G5_HK2_PDF_U13_U14_PASSAGES } from './grade5Hk2ReviewPdfU13to14';
import { G5_HK2_PDF_U15_U16_PASSAGES } from './grade5Hk2ReviewPdfU15to16';
import { G5_HK2_PDF_U17_U18_PASSAGES } from './grade5Hk2ReviewPdfU17to18';
import { G5_HK2_PDF_U19_U20_PASSAGES } from './grade5Hk2ReviewPdfU19to20';
import { G5_ADV_HK1_U1_U2_PASSAGES } from './grade5AdvHk1U1to2';
import { G5_ADV_HK1_U3_U4_PASSAGES } from './grade5AdvHk1U3to4';
import { G5_ADV_HK1_U5_U6_PASSAGES } from './grade5AdvHk1U5to6';
import { G5_ADV_HK1_U7_U8_PASSAGES } from './grade5AdvHk1U7to8';
import { G5_ADV_HK1_U9_U10_PASSAGES } from './grade5AdvHk1U9to10';
import { G5_ADV_HK2_U11_U12_PASSAGES } from './grade5AdvHk2U11to12';
import { G5_ADV_HK2_U13_U14_PASSAGES } from './grade5AdvHk2U13to14';
import { G5_ADV_HK2_U15_U16_PASSAGES } from './grade5AdvHk2U15to16';
import { G5_ADV_HK2_U17_U18_PASSAGES } from './grade5AdvHk2U17to18';
import { G5_ADV_HK2_U19_U20_PASSAGES } from './grade5AdvHk2U19to20';

/**
 * 24 Authentic Reading Passages for Tiếng Anh 5 Global Success (Tập 1 & Tập 2)
 * Covers Units 1–20 + Reviews 1–4 with synchronized Pixar-style / workbook illustrations.
 */
export const GRADE_5_PASSAGES: PassageItem[] = [
  {
    id: 'g5-p-u1',
    grade: 5,
    title: 'Unit 1 — All about Lan and Minh',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 1',
    sourcePage: 14,
    originalPart: 501,
    imageAsset: G5_SCENE_IMAGES.aboutMe,
    content:
      "Hello! My name is Lan. I'm in Class 5A at Nguyen Du Primary School. I live in the city with my parents and my little brother. My favourite colour is pink and my favourite animal is a dolphin because it is smart and friendly. At weekends, I love eating chicken pho and playing table tennis with my best friend, Minh. Minh lives in the countryside. His favourite animal is a panda, and his favourite food is a sandwich.",
  },
  {
    id: 'g5-p-u2',
    grade: 5,
    title: 'Unit 2 — Our homes in Ha Noi',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 1',
    sourcePage: 20,
    originalPart: 502,
    imageAsset: 'wb-u11-flat',
    content:
      "Hi, I'm Nam. I live in a modern flat on the tenth floor of Sunrise Tower. My address is Flat 104, 65 Le Loi Street, Hoan Kiem Ward. The tower is big and clean, and there is a lovely playground downstairs. My best friend, Ben, does not live in a flat. He lives in a quiet house at 38 Quang Trung Road, about two kilometres from my tower. We often ride our bikes to school together.",
  },
  {
    id: 'g5-p-u3',
    grade: 5,
    title: 'Unit 3 — My foreign penfriends',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 1',
    sourcePage: 26,
    originalPart: 503,
    imageAsset: 'wb-flag-australia',
    content:
      "I have two foreign friends at my international club. Akiko is Japanese. She is from Tokyo, Japan. She has short black hair and a round face. She is very clever and helpful — she always helps me with my English homework. My other friend is Jack. He is Australian and comes from Sydney. He is tall and active. He loves playing football and talking about kangaroos in Australia.",
  },
  {
    id: 'g5-p-u4',
    grade: 5,
    title: 'Unit 4 — Our weekend free-time activities',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 1',
    sourcePage: 32,
    originalPart: 504,
    imageAsset: 'wb-waterflowers',
    content:
      "In my free time, I love doing different activities. I always water the flowers in the garden on Saturday mornings. After breakfast, I usually play the violin for thirty minutes. My sister, Mai, likes reading stories and surfing the Internet to learn new things. On Sunday afternoons, we often go for a walk in the park or ride our bikes together. We rarely watch cartoons on weekdays because we have a lot of homework.",
  },
  {
    id: 'g5-p-u5',
    grade: 5,
    title: 'Unit 5 — Our dream jobs in Class 5B',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 1',
    sourcePage: 38,
    originalPart: 505,
    imageAsset: 'wb-fireman',
    content:
      "Last week, our teacher did a survey about our future jobs in Class 5B. Linh would like to be a writer because she loves writing stories for children. Phong wants to be a firefighter because he would like to put out fires and help people. Hoa would like to be a gardener because she enjoys growing flowers and planting trees. As for me, I would like to be a reporter so I can travel and report the news on TV.",
  },
  {
    id: 'g5-p-r1',
    grade: 5,
    title: 'Review 1 — Meet Lucy from London',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 1',
    sourcePage: 41,
    originalPart: 521,
    imageAsset: 'wb-lm-bigben',
    content:
      "My name is Lucy. I am British and I live in a small house at 23 Green Street in London, near the River Thames. I am friendly and active. My favourite animal is a kitten and my favourite food is fish and chips. In my free time, I often play the violin and go roller skating with my friends. In the future, I would like to be a teacher because I would like to teach children.",
  },
  {
    id: 'g5-p-u6',
    grade: 5,
    title: 'Unit 6 — A tour of our primary school',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 1',
    sourcePage: 48,
    originalPart: 506,
    imageAsset: G5_SCENE_IMAGES.schoolFloors,
    content:
      "Welcome to Binh Minh Primary School! Our school has four floors. The library is on the ground floor, right next to the school garden. Go upstairs to the first floor, walk along the corridor and turn left — you will see our bright art room. The computer room is on the second floor, opposite Class 5A. Finally, the music room is on the third floor. We love singing and playing instruments there.",
  },
  {
    id: 'g5-p-u7',
    grade: 5,
    title: 'Unit 7 — Favourite school activities',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 1',
    sourcePage: 54,
    originalPart: 507,
    imageAsset: 'wb-chess',
    content:
      "At school, my friends have different favourite activities. Minh likes solving maths problems because he thinks it is useful and wants to be a scientist. Mary loves doing projects with her classmates because she thinks it is good for group work. Tony enjoys playing chess at break time because he thinks it is interesting — his dream is to become a world chess champion! I like reading books in the library because it is fun.",
  },
  {
    id: 'g5-p-u8',
    grade: 5,
    title: 'Unit 8 — Inside our tidy classroom',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 1',
    sourcePage: 60,
    originalPart: 508,
    imageAsset: G5_SCENE_IMAGES.classroomPreps,
    content:
      "Look at our tidy classroom in Class 5C! There are colourful pictures above the bookcase and a big map on the wall. On the teacher's desk, there is a red pencil sharpener beside a green notebook. In front of the yellow pencil case, you can see a glue stick, a set square, and some crayons. Whose blue school bag is under the desk? It's Hung's! Whose storybook is on the desk? It's Trang's.",
  },
  {
    id: 'g5-p-u9',
    grade: 5,
    title: 'Unit 9 — Our weekend outdoor activities',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 1',
    sourcePage: 66,
    originalPart: 509,
    imageAsset: 'wb-campsite',
    content:
      "Last Saturday, my class was at the campsite near a green hill. We were very excited! In the morning, we put up tents and jogged around the lake. In the afternoon, we played tug of war and listened to music. In the evening, we danced around the campfire and sang songs together. On Sunday, my cousin and I were at the aquarium. We watched the colourful fish and took lots of photos.",
  },
  {
    id: 'g5-p-u10',
    grade: 5,
    title: 'Unit 10 — Our school trip to Ba Na Hills',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 1',
    sourcePage: 72,
    originalPart: 510,
    imageAsset: G5_SCENE_IMAGES.schoolTrip,
    content:
      "Last weekend, Class 5A went on a school trip to Ba Na Hills in Da Nang. We arrived at eight o'clock in the morning and travelled up the mountain by cable car. First, we walked across the famous Golden Bridge and visited the old buildings in the French Village. At noon, we had a delicious lunch together. In the afternoon, we played games at the theme park and planted trees during an eco-tour. Everyone had a wonderful time!",
  },
  {
    id: 'g5-p-r2',
    grade: 5,
    title: 'Review 2 — A busy week at school',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 1',
    sourcePage: 75,
    originalPart: 522,
    imageAsset: G5_SCENE_IMAGES.classroom,
    content:
      "This week was very exciting for Hoa. On Monday, she went upstairs to the second floor for her IT lesson in the computer room. On Wednesday, she did a science project with Nam because they both think group work is useful. On Thursday, Hoa found a set square under her desk — it was Phong's! On Saturday, her whole class went to Bai Dinh Pagoda. They visited the old buildings and walked around the peaceful lake.",
  },
  {
    id: 'g5-p-u11',
    grade: 5,
    title: 'Unit 11 — Our family trip to Ha Long Bay',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 2',
    sourcePage: 10,
    originalPart: 511,
    imageAsset: G5_SCENE_IMAGES.haLongBay,
    content:
      "Last summer, my family went to Ha Long Bay for three days. On the first day, we took a boat trip around the bay and explored a huge cave. The rocks and water looked amazing! On the second day, my sister and I walked on the beach, swam in the clear blue sea, and collected seashells. In the evening, we ate fresh seafood at a restaurant by the sea. Before going home, my parents bought souvenirs and I made a photo journal.",
  },
  {
    id: 'g5-p-u12',
    grade: 5,
    title: 'Unit 12 — Getting ready for Tet holiday',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 2',
    sourcePage: 16,
    originalPart: 512,
    imageAsset: G5_SCENE_IMAGES.tetHoliday,
    content:
      "Tet is coming next week and my family is very excited! Tomorrow, my parents will do the shopping and buy a branch of pink peach blossoms for the living room. My grandparents and I will make banh chung and spring rolls together. We will also decorate the house with red lanterns for good luck. On New Year's Eve, we will have a big New Year party and watch a colourful fireworks show. On the first day of Tet, we will visit our grandparents' house.",
  },
  {
    id: 'g5-p-u13',
    grade: 5,
    title: "Unit 13 — Planning our Children's Day party",
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 2',
    sourcePage: 22,
    originalPart: 513,
    imageAsset: 'wb-party',
    content:
      "Next Sunday is Children's Day! Our class will have a special party in the school hall. We will sing songs, dance, and play fun guessing games together. For the party menu, we will have pizza, burgers, cakes, popcorn, and fresh mango salads. For drinks, we will have apple juice, milk tea, and mineral water. Our teachers will also give everyone a cute present. We can't wait for the big day!",
  },
  {
    id: 'g5-p-u14',
    grade: 5,
    title: 'Unit 14 — How Phong stays healthy',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 2',
    sourcePage: 28,
    originalPart: 514,
    imageAsset: G5_SCENE_IMAGES.healthyHabits,
    content:
      "Phong is a strong swimmer in Class 5A because he has a very healthy lifestyle. He does morning exercise every day at six o'clock. He practises swimming three times a week and plays badminton twice a week. His sister, Mai, does yoga once a week and does aerobics with her mum on Sundays. Every day, Phong eats healthy food such as vegetables, fish, and fresh fruit, and he drinks fresh orange juice instead of too many sugary drinks.",
  },
  {
    id: 'g5-p-u15',
    grade: 5,
    title: 'Unit 15 — At the school health clinic',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 2',
    sourcePage: 34,
    originalPart: 515,
    imageAsset: G5_SCENE_IMAGES.healthClinic,
    content:
      "Today, three students didn't feel well and came to the school health room. Minh had a bad headache, so the nurse gave him some warm water and told him to have a rest. Linh had a sore throat — the doctor advised her to drink warm water and rinse her mouth with salt water. Nam had a toothache because he ate too many sweets. The doctor said he should go to the dentist as soon as possible and brush his teeth regularly.",
  },
  {
    id: 'g5-p-r3',
    grade: 5,
    title: 'Review 3 — Balanced food and healthy holidays',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 2',
    sourcePage: 39,
    originalPart: 523,
    imageAsset: G5_SCENE_IMAGES.healthyHabits,
    content:
      "Last month, after a fun Tet holiday with lots of banh chung and sweets, Khoa had a stomach ache. He went to the doctor and took some medicine. Now Khoa follows good health advice every day. He eats balanced meals from four food groups: grains like rice and bread, vegetables and fruit like carrots and apples, meat and fish, and dairy like milk. He also plays sports four times a week and drinks plenty of mineral water.",
  },
  {
    id: 'g5-p-u16',
    grade: 5,
    title: 'Unit 16 — Seasons and clothes in Viet Nam',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 2',
    sourcePage: 44,
    originalPart: 516,
    imageAsset: 'wb-weather',
    content:
      "The climate in Viet Nam is very interesting. In Ha Noi, there are four seasons: spring, summer, autumn, and winter. Spring is warm and humid with light rain. Summer is very hot and sunny, so people usually wear T-shirts and shorts. Autumn is cool and windy, and people often wear blouses, jeans, or trousers. Winter is cold, so we wear warm jumpers, coats, and scarves. In Ho Chi Minh City, there are only two seasons: the dry season and the rainy season.",
  },
  {
    id: 'g5-p-u17',
    grade: 5,
    title: 'Unit 17 — The Tortoise and the Hare',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 2',
    sourcePage: 50,
    originalPart: 517,
    imageAsset: G5_SCENE_IMAGES.stories,
    content:
      "One of my favourite stories for children is The Tortoise and the Hare. The main characters are a fast hare and a slow tortoise. One day, they decided to have a race in the forest. The hare ran very fast at the beginning, so he stopped under a tree and fell asleep. The tortoise worked hard and walked slowly without stopping. Finally, the tortoise crossed the finish line first and won the race! Another story I love is Snow White and the Seven Dwarfs — Snow White cooked very well and sang beautifully.",
  },
  {
    id: 'g5-p-u18',
    grade: 5,
    title: 'Unit 18 — Travelling around famous cities',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 2',
    sourcePage: 56,
    originalPart: 518,
    imageAsset: G5_SCENE_IMAGES.transport,
    content:
      "When you visit big cities, you can choose many means of transport. In Ha Noi, you can get to Hoan Kiem Lake on foot if you stay near the Old Quarter, or you can take a red hop-on hop-off bus to visit the Ha Noi Opera House. In Da Nang, you can get to Dragon Bridge by taxi or bicycle, and go up Ba Na Hills by cable car. In London, tourists often cross Tower Bridge by bus or train. In Sydney, you can take a ferry across the harbour to Taronga Zoo!",
  },
  {
    id: 'g5-p-u19',
    grade: 5,
    title: 'Unit 19 — Amazing places of interest',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 2',
    sourcePage: 62,
    originalPart: 519,
    imageAsset: G5_SCENE_IMAGES.vietnamLandmarks,
    content:
      "Viet Nam has many wonderful places of interest. Last year, my family visited Hoi An Old Town. I think it is peaceful and pretty with its yellow houses and colourful lanterns. It is about 29 kilometres from Da Nang to Hoi An. We also want to visit Ban Gioc Waterfall in Cao Bang because the photos look fantastic! My Australian friend, Tom, loves Sydney Opera House in Australia, and my Malaysian friend, Siti, says Petronas Twin Towers in Kuala Lumpur are very exciting.",
  },
  {
    id: 'g5-p-u20',
    grade: 5,
    title: 'Unit 20 — Our summer holiday plans',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 2',
    sourcePage: 68,
    originalPart: 520,
    imageAsset: 'wb-campsite',
    content:
      "School is almost over, and my friends have exciting plans for this summer! Linh is going to visit Phu Quoc Island with her family. She is going to swim at the beach and visit Vinpearl Safari Park. Minh is going to visit Phong Nha Cave and take lots of photos of the river inside the cave. As for me, I am going to visit an eco-farm to grow vegetables, join a music club to take guitar lessons, and go camping in the forest with my cousins.",
  },
  {
    id: 'g5-p-r4',
    grade: 5,
    title: 'Review 4 — A summer diary from Da Nang to Hue',
    sourceDocument: 'Tiếng Anh 5 Global Success – Tập 2',
    sourcePage: 73,
    originalPart: 524,
    imageAsset: G5_SCENE_IMAGES.vietnamLandmarks,
    content:
      "This summer, our family is going to travel from Da Nang to Hue by train. It is about 100 kilometres from Da Nang to Hue. The weather in summer is hot and sunny, so I am going to pack T-shirts, shorts, and a sun hat. In Da Nang, we are going to swim at My Khe Beach and visit Dragon Bridge by taxi. In Hue, we are going to take a boat trip along the Huong River and visit Thien Mu Pagoda and Ngo Mon Square. I will also bring my favourite adventure story to read on the train!",
  },
  ...G5_WBT1_PASSAGES_PART1,
  ...G5_WBT1_PASSAGES_PART2,
  ...G5_WBT1_SUPP_PASSAGES_PART1,
  ...G5_WBT1_SUPP_PASSAGES_PART2,
  ...G5_WBT2_PASSAGES_PART1,
  ...G5_WBT2_PASSAGES_PART2,
  ...G5_INTENSIVE_HK1_U1_U2_PASSAGES,
  ...G5_INTENSIVE_HK1_U3_U4_PASSAGES,
  ...G5_INTENSIVE_HK1_U5_U6_PASSAGES,
  ...G5_INTENSIVE_HK1_U7_U8_PASSAGES,
  ...G5_INTENSIVE_HK1_U9_U10_PASSAGES,
  ...G5_INTENSIVE_HK2_U11_U12_PASSAGES,
  ...G5_INTENSIVE_HK2_U13_U14_PASSAGES,
  ...G5_INTENSIVE_HK2_U15_U16_PASSAGES,
  ...G5_INTENSIVE_HK2_U17_U18_PASSAGES,
  ...G5_INTENSIVE_HK2_U19_U20_PASSAGES,
  ...G5_HK2_PDF_U11_U12_PASSAGES,
  ...G5_HK2_PDF_U13_U14_PASSAGES,
  ...G5_HK2_PDF_U15_U16_PASSAGES,
  ...G5_HK2_PDF_U17_U18_PASSAGES,
  ...G5_HK2_PDF_U19_U20_PASSAGES,
  ...G5_ADV_HK1_U1_U2_PASSAGES,
  ...G5_ADV_HK1_U3_U4_PASSAGES,
  ...G5_ADV_HK1_U5_U6_PASSAGES,
  ...G5_ADV_HK1_U7_U8_PASSAGES,
  ...G5_ADV_HK1_U9_U10_PASSAGES,
  ...G5_ADV_HK2_U11_U12_PASSAGES,
  ...G5_ADV_HK2_U13_U14_PASSAGES,
  ...G5_ADV_HK2_U15_U16_PASSAGES,
  ...G5_ADV_HK2_U17_U18_PASSAGES,
  ...G5_ADV_HK2_U19_U20_PASSAGES,
];

const G5_PASSAGE_MAP = new Map<string, PassageItem>(GRADE_5_PASSAGES.map((p) => [p.id, p]));

export function getGrade5PassageById(id: string): PassageItem | undefined {
  return G5_PASSAGE_MAP.get(id);
}
