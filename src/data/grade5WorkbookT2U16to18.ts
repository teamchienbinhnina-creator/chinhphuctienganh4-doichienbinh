import type { PassageItem, QuestionItem } from '../types/curriculum';
import { G5_SCENE_IMAGES } from './assets';
import { G5_WB_T2_SOURCE_DOC } from './workbookBank/catalog';
import {
  wbColumnSort,
  wbError,
  wbFillBlank,
  wbFillLetters,
  wbLetterReorder,
  wbMcq,
  wbPassage,
  wbTrueFalse,
  wbWordBank,
  wbWordForm,
  wbWordReorder,
} from './workbookBank/helpers';

const DOC = G5_WB_T2_SOURCE_DOC;

const RAW_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'g5-wbt2-p-u16-r1',
    title: 'Unit 16 – Reading 1: Four Seasons Across Northern Viet Nam',
    page: 78,
    sourceDocument: DOC,
    imageAsset: G5_SCENE_IMAGES.seasonsWeather,
    content:
      'Northern Viet Nam enjoys four clear (1) ___ every year: spring, summer, autumn, and winter. In (2) ___, warm sunshine and gentle rain help blooming flowers open across the parks. Summer brings hot, sunny afternoons when families love visiting the (3) ___ to swim. When autumn arrives, the air turns cool and breezy, making it (4) ___ for outdoor picnics. Finally, winter is cold and windy, so everyone puts on a thick (5) ___ and a warm scarf.',
  }),
  wbPassage({
    id: 'g5-wbt2-p-u16-r2',
    title: 'Unit 16 – Reading 2: Choosing the Right Outfit Each Season',
    page: 79,
    sourceDocument: DOC,
    imageAsset: 'wb-weather',
    content:
      'Picking the right outfit (1) ___ you stay comfortable in every kind of weather. On sunny summer days, cotton T-shirts, shorts, and light dresses (2) ___ the best choices. During cool autumn mornings, a soft blouse (3) ___ long trousers keeps the wind away. When winter temperatures drop, students wear coats, jumpers, and woollen scarves before stepping (4) ___. Checking the daily weather forecast makes getting dressed fast and (5) ___.',
  }),
  wbPassage({
    id: 'g5-wbt2-p-u16-r3',
    title: 'Unit 16 – Reading 3: Minh’s Favourite Season in Ha Noi',
    page: 79,
    sourceDocument: DOC,
    imageAsset: G5_SCENE_IMAGES.seasonsWeather,
    content:
      'Hello! My name is Minh, and I live in Ha Noi in northern Viet Nam. My favourite season is autumn, which lasts from September to November. Unlike hot summer or freezing winter, autumn has mild sunlight and crisp, cool breezes. I usually wear a light sweater and jeans when cycling to school. On weekends, my family likes walking around Hoan Kiem Lake, admiring golden leaves, and eating sweet green rice flakes.',
  }),
  wbPassage({
    id: 'g5-wbt2-p-u17-r1',
    title: 'Unit 17 – Reading 1: The Ant and the Grasshopper',
    page: 90,
    sourceDocument: DOC,
    imageAsset: G5_SCENE_IMAGES.storiesChildren,
    content:
      'All summer long, a hardworking ant (1) ___ heavy grains of wheat back to his cosy underground nest. Nearby, a cheerful grasshopper spent every sunny afternoon (2) ___ music and resting in the tall grass. When icy winter arrived, snow covered the (3) ___ and the grasshopper had nothing left to eat. Shivering with cold, he knocked on the ant’s door to ask for (4) ___. The wise ant shared a warm meal and reminded his friend to (5) ___ ahead for difficult days.',
  }),
  wbPassage({
    id: 'g5-wbt2-p-u17-r2',
    title: 'Unit 17 – Reading 2: The Clever Fox and the Crow',
    page: 91,
    sourceDocument: DOC,
    imageAsset: 'wb-u20-story',
    content:
      'Once upon a time, a black crow perched on a high branch holding a juicy (1) ___ of meat in her beak. A hungry fox spotted the meat and walked quietly under the tree. Wanting to play a clever (2) ___, the fox praised the crow’s shiny feathers and asked to hear her sweet voice. Feeling very proud, the crow opened her (3) ___ wide to sing a loud note. Instantly, the meat (4) ___ straight to the ground, and the fox grabbed it and ran (5) ___ into the woods.',
  }),
  wbPassage({
    id: 'g5-wbt2-p-u17-r3',
    title: 'Unit 17 – Reading 3: The Tortoise Wins the Race',
    page: 91,
    sourceDocument: DOC,
    imageAsset: 'wb-u12-turtle',
    content:
      'One sunny morning, a boastful hare laughed at a slow tortoise and challenged him to a running race across the forest. As soon as the whistle blew, the hare dashed far ahead in seconds. Feeling sure he would win easily, the hare lay down under a shady oak tree and fell fast asleep. Meanwhile, the patient tortoise kept walking step by step without stopping once. When the hare finally woke up and sprinted toward the finish line, the tortoise was already cheering on the other side!',
  }),
  wbPassage({
    id: 'g5-wbt2-p-u18-r1',
    title: 'Unit 18 – Reading 1: Exploring Ha Noi with Friends',
    page: 102,
    sourceDocument: DOC,
    imageAsset: G5_SCENE_IMAGES.meansTransport,
    content:
      'Last Saturday, my cousin Hoa visited Ha Noi for the first time, so we planned an exciting city (1) ___. First, we walked on (2) ___ around Hoan Kiem Lake and admired the bright red bridge. Next, we hopped on a double-decker sightseeing (3) ___ to reach the Museum of History. In the afternoon, we rented two (4) ___ to ride calmly around West Lake. Just before evening, we stopped by the water to watch a peaceful orange (5) ___.',
  }),
  wbPassage({
    id: 'g5-wbt2-p-u18-r2',
    title: 'Unit 18 – Reading 2: Getting to Phu Quoc and Vinpearl Island',
    page: 103,
    sourceDocument: DOC,
    imageAsset: G5_SCENE_IMAGES.meansTransport,
    content:
      'Travellers have many fun ways to (1) ___ famous tourist spots across Viet Nam. Inside busy towns, riding a bicycle or walking is a healthy and eco-friendly (2) ___. When crossing wide water to visit an (3) ___, families can take a ferry, a speedboat, or even a scenic cable car high above the waves. Hop-on hop-off buses (4) ___ also popular because visitors can get off at any square, museum, or zoo they (5) ___ to explore.',
  }),
  wbPassage({
    id: 'g5-wbt2-p-u18-r3',
    title: 'Unit 18 – Reading 3: How Vy’s Family Travels Around Town',
    page: 103,
    sourceDocument: DOC,
    imageAsset: 'wb-ridebike',
    content:
      'My name is Vy, and I live in Da Nang with my parents and younger brother. My primary school is only one kilometre from our home, so I always go to school by bicycle. My father works at a hospital across Han River Bridge, and he rides his motorbike there every morning. On sunny Sundays, our whole family takes the city bus to visit Dragon Bridge and My Khe Beach. Sometimes, when Grandma visits us, we take a taxi so she feels comfortable.',
  }),
];

const RAW_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 16: SEASONS AND THE WEATHER
  // =========================================================================
  wbColumnSort({
    id: 'g5-wbt2-u16-p1',
    unitId: 'g5-unit-16',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Unit 16 · Phonetics Ex 1',
    page: 73,
    num: 1,
    instruction: 'Phân loại các câu sau theo ngữ điệu chuẩn: Câu kể xuống giọng (↘) hay Câu hỏi Yes/No lên giọng (↗).',
    questionText: 'Sort each sentence by its correct ending intonation (Falling ↘ vs Rising ↗).',
    grammarPoint: 'Intonation in Statements (↘) vs Yes/No Questions (↗)',
    columns: [
      { id: 'fall', title: 'Xuống giọng ↘', subtitle: 'Statement / Wh-question', accentColor: 'sky' },
      { id: 'rise', title: 'Lên giọng ↗', subtitle: 'Yes/No Question', accentColor: 'rose' },
    ],
    items: [
      { text: "It's warm in spring.", correctColumnId: 'fall', ipa: '↘ Statement' },
      { text: "It's hot and dry in summer.", correctColumnId: 'fall', ipa: '↘ Statement' },
      { text: 'I wear a jumper in winter.', correctColumnId: 'fall', ipa: '↘ Statement' },
      { text: "What's the weather like today?", correctColumnId: 'fall', ipa: '↘ Wh-question' },
      { text: 'Autumn is cool and breezy.', correctColumnId: 'fall', ipa: '↘ Statement' },
      { text: 'Is it cold in Ha Noi today?', correctColumnId: 'rise', ipa: '↗ Yes/No' },
      { text: 'Do you wear a coat in winter?', correctColumnId: 'rise', ipa: '↗ Yes/No' },
      { text: 'Is summer your favourite season?', correctColumnId: 'rise', ipa: '↗ Yes/No' },
    ],
    explanationVi: 'Unit 16: Câu trần thuật (It’s warm in spring ↘) và câu hỏi Wh- HẠ giọng cuối câu ↘; câu hỏi Yes/No (Is it...? / Do you...?) LÊN giọng cuối câu ↗.',
  }),
  wbMcq({ id: 'g5-wbt2-u16-p2-1', unitId: 'g5-unit-16', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 16 · Phonetics Ex 2', page: 74, num: 1, instruction: 'Chọn ngữ điệu đúng ở cuối câu trần thuật sau.', questionText: 'Choose the right ending intonation: "It is cool and cloudy in autumn."', options: ['Xuống giọng (Falling ↘)', 'Lên giọng (Rising ↗)'], correctIndex: 0, grammarPoint: 'Falling Intonation in Statements', explanationVi: 'Câu kể/trần thuật (Statement) luôn xuống giọng ↘ ở cuối câu.' }),
  wbMcq({ id: 'g5-wbt2-u16-p3-1', unitId: 'g5-unit-16', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 16 · Phonetics Ex 3', page: 74, num: 1, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['autumn', 'summer', 'outside', 'winter'], correctIndex: 2, grammarPoint: 'Word Stress (Unit 16)', explanationVi: "out'side nhấn âm 2; 'autumn, 'summer, 'winter nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-u16-p3-2', unitId: 'g5-unit-16', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 16 · Phonetics Ex 3', page: 74, num: 2, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['climate', 'relax', 'weather', 'season'], correctIndex: 1, grammarPoint: 'Word Stress (Unit 16)', explanationVi: "re'lax (động từ 2 âm tiết) nhấn âm 2; 'climate, 'weather, 'season nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-u16-p3-3', unitId: 'g5-unit-16', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 16 · Phonetics Ex 3', page: 74, num: 3, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['jumper', 'trousers', 'humid', 'include'], correctIndex: 3, grammarPoint: 'Word Stress (Unit 16)', explanationVi: "in'clude nhấn âm 2; 'jumper, 'trousers, 'humid nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-u16-p3-4', unitId: 'g5-unit-16', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 16 · Phonetics Ex 3', page: 74, num: 4, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['festival', 'holiday', 'ideal', 'perfect'], correctIndex: 2, grammarPoint: 'Word Stress (Unit 16)', explanationVi: "i'deal nhấn âm 2; 'festival, 'holiday, 'perfect nhấn âm 1." }),

  // Unit 16 Vocabulary
  wbFillLetters({ id: 'g5-wbt2-u16-v1-1', unitId: 'g5-unit-16', part: 'vocabulary', exerciseLabel: 'Unit 16 · Vocab Ex 1', page: 75, num: 1, imageAsset: 'autumn', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: mùa thu', template: 'A__U__', answer: 'AUTUMN', explanationVi: 'AUTUMN (mùa thu).' }),
  wbFillLetters({ id: 'g5-wbt2-u16-v1-2', unitId: 'g5-unit-16', part: 'vocabulary', exerciseLabel: 'Unit 16 · Vocab Ex 1', page: 75, num: 2, imageAsset: 'winter', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: mùa đông', template: 'W__T__', answer: 'WINTER', explanationVi: 'WINTER (mùa đông).' }),
  wbFillLetters({ id: 'g5-wbt2-u16-v1-3', unitId: 'g5-unit-16', part: 'vocabulary', exerciseLabel: 'Unit 16 · Vocab Ex 1', page: 75, num: 3, imageAsset: 'jumper', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: áo len chui đầu', template: 'J__P__', answer: 'JUMPER', explanationVi: 'JUMPER (áo len).' }),
  wbFillLetters({ id: 'g5-wbt2-u16-v1-4', unitId: 'g5-unit-16', part: 'vocabulary', exerciseLabel: 'Unit 16 · Vocab Ex 1', page: 75, num: 4, imageAsset: 'scarf', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: khăn quàng cổ', template: 'S__R_', answer: 'SCARF', explanationVi: 'SCARF (khăn quàng cổ).' }),
  wbFillLetters({ id: 'g5-wbt2-u16-v1-5', unitId: 'g5-unit-16', part: 'vocabulary', exerciseLabel: 'Unit 16 · Vocab Ex 1', page: 75, num: 5, imageAsset: 'weather', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: thời tiết', template: 'W__T___', answer: 'WEATHER', explanationVi: 'WEATHER (thời tiết).' }),
  wbLetterReorder({ id: 'g5-wbt2-u16-v2-1', unitId: 'g5-unit-16', part: 'vocabulary', exerciseLabel: 'Unit 16 · Vocab Ex 2', page: 75, num: 1, scrambled: 'M-C-L-I-T-A-E', answer: 'CLIMATE', explanationVi: 'CLIMATE (khí hậu).' }),
  wbLetterReorder({ id: 'g5-wbt2-u16-v2-2', unitId: 'g5-unit-16', part: 'vocabulary', exerciseLabel: 'Unit 16 · Vocab Ex 2', page: 75, num: 2, scrambled: 'H-D-M-I-U', answer: 'HUMID', explanationVi: 'HUMID (ẩm ướt).' }),
  wbLetterReorder({ id: 'g5-wbt2-u16-v2-3', unitId: 'g5-unit-16', part: 'vocabulary', exerciseLabel: 'Unit 16 · Vocab Ex 2', page: 75, num: 3, scrambled: 'F-O-U-T-I-T', answer: 'OUTFIT', explanationVi: 'OUTFIT (trang phục).' }),
  wbMcq({ id: 'g5-wbt2-u16-v3-1', unitId: 'g5-unit-16', part: 'vocabulary', exerciseLabel: 'Unit 16 · Vocab Ex 3', page: 76, num: 1, instruction: 'Chọn từ khác loại (Odd one out).', questionText: 'Odd one out:', options: ['spring', 'summer', 'jumper', 'autumn'], correctIndex: 2, explanationVi: 'jumper là trang phục; các từ còn lại là tên mùa.' }),
  wbMcq({ id: 'g5-wbt2-u16-v3-2', unitId: 'g5-unit-16', part: 'vocabulary', exerciseLabel: 'Unit 16 · Vocab Ex 3', page: 76, num: 2, instruction: 'Chọn từ khác loại (Odd one out).', questionText: 'Odd one out:', options: ['blouse', 'trousers', 'dress', 'humid'], correctIndex: 3, explanationVi: 'humid là tính từ thời tiết; các từ còn lại là trang phục.' }),

  // Unit 16 Grammar
  wbMcq({ id: 'g5-wbt2-u16-g1-1', unitId: 'g5-unit-16', part: 'grammar', exerciseLabel: 'Unit 16 · Grammar Ex 1', page: 76, num: 1, instruction: 'Chọn đáp án đúng nhất.', questionText: '___ the weather in Ha Noi in winter? — It is cold and windy.', options: ['How’s', 'What', 'Where’s', 'When’s'], correctIndex: 0, grammarPoint: "How's the weather...?", explanationVi: "Hỏi thời tiết dùng 'How's the weather...?' hoặc 'What's the weather like...?'." }),
  wbMcq({ id: 'g5-wbt2-u16-g1-2', unitId: 'g5-unit-16', part: 'grammar', exerciseLabel: 'Unit 16 · Grammar Ex 1', page: 76, num: 2, instruction: 'Chọn đáp án đúng nhất.', questionText: 'What do you usually ___ in summer? — I wear a T-shirt and shorts.', options: ['wears', 'wore', 'wear', 'wearing'], correctIndex: 2, grammarPoint: 'Present Simple (wear)', explanationVi: 'Sau trợ động từ do dùng động từ nguyên mẫu wear.' }),
  wbMcq({ id: 'g5-wbt2-u16-g1-3', unitId: 'g5-unit-16', part: 'grammar', exerciseLabel: 'Unit 16 · Grammar Ex 1', page: 77, num: 3, instruction: 'Chọn đáp án đúng nhất.', questionText: 'It is freezing outside. You should put on your warm ___.', options: ['shorts', 'coat', 'swimsuit', 'T-shirt'], correctIndex: 1, grammarPoint: 'Seasonal Clothes', explanationVi: 'Trời rét buốt (freezing) → mặc áo khoác ấm (coat).' }),
  wbMcq({ id: 'g5-wbt2-u16-g1-4', unitId: 'g5-unit-16', part: 'grammar', exerciseLabel: 'Unit 16 · Grammar Ex 1', page: 77, num: 4, instruction: 'Chọn đáp án đúng nhất.', questionText: 'How many seasons ___ there in southern Viet Nam? — Two: the dry season and the rainy season.', options: ['is', 'be', 'are', 'am'], correctIndex: 2, grammarPoint: 'How many ... are there?', explanationVi: 'Danh từ số nhiều "seasons" → dùng are.' }),
  wbError({ id: 'g5-wbt2-u16-g2-1', unitId: 'g5-unit-16', part: 'grammar', exerciseLabel: 'Unit 16 · Grammar Ex 3', page: 77, num: 1, sentence: 'What is the weather in spring?', wrongToken: 'What', replacements: ['How'], correctedSentence: 'How is the weather in spring?', explanationVi: 'Không có "like" ở cuối câu thì dùng "How is the weather...?" (hoặc thêm like).' }),
  wbError({ id: 'g5-wbt2-u16-g2-2', unitId: 'g5-unit-16', part: 'grammar', exerciseLabel: 'Unit 16 · Grammar Ex 3', page: 77, num: 2, sentence: 'She usually wear a warm blouse in autumn.', wrongToken: 'wear', replacements: ['wears'], correctedSentence: 'She usually wears a warm blouse in autumn.', explanationVi: 'Chủ ngữ ngôi 3 số ít She → wears.' }),

  // Unit 16 Reading & Writing
  wbWordBank({ id: 'g5-wbt2-u16-r1-1', unitId: 'g5-unit-16', part: 'reading', exerciseLabel: 'Unit 16 · Reading Ex 1', page: 78, num: 1, passageId: 'g5-wbt2-p-u16-r1', instruction: 'Chọn từ trong hộp điền vào chỗ trống (1).', questionText: 'Northern Viet Nam enjoys four clear (1) ___ every year.', wordBank: ['seasons', 'spring', 'beach', 'ideal', 'coat'], answers: ['seasons'], explanationVi: 'Four seasons (bốn mùa).' }),
  wbWordBank({ id: 'g5-wbt2-u16-r1-2', unitId: 'g5-unit-16', part: 'reading', exerciseLabel: 'Unit 16 · Reading Ex 1', page: 78, num: 2, passageId: 'g5-wbt2-p-u16-r1', instruction: 'Chọn từ trong hộp điền vào chỗ trống (2).', questionText: 'In (2) ___, warm sunshine and gentle rain help blooming flowers open.', wordBank: ['seasons', 'spring', 'beach', 'ideal', 'coat'], answers: ['spring'], explanationVi: 'In spring (vào mùa xuân).' }),
  wbWordBank({ id: 'g5-wbt2-u16-r1-3', unitId: 'g5-unit-16', part: 'reading', exerciseLabel: 'Unit 16 · Reading Ex 1', page: 78, num: 3, passageId: 'g5-wbt2-p-u16-r1', instruction: 'Chọn từ trong hộp điền vào chỗ trống (5).', questionText: 'Everyone puts on a thick (5) ___ and a warm scarf.', wordBank: ['seasons', 'spring', 'beach', 'ideal', 'coat'], answers: ['coat'], explanationVi: 'A thick coat (chiếc áo khoác dày).' }),
  wbMcq({ id: 'g5-wbt2-u16-r2-1', unitId: 'g5-unit-16', part: 'reading', exerciseLabel: 'Unit 16 · Reading Ex 2', page: 79, num: 1, passageId: 'g5-wbt2-p-u16-r2', instruction: 'Chọn đáp án đúng cho chỗ trống (1).', questionText: 'Picking the right outfit (1) ___ you stay comfortable.', options: ['help', 'helps', 'helping', 'helped'], correctIndex: 1, explanationVi: 'Danh động từ "Picking..." làm chủ ngữ số ít → helps.' }),
  wbMcq({ id: 'g5-wbt2-u16-r2-2', unitId: 'g5-unit-16', part: 'reading', exerciseLabel: 'Unit 16 · Reading Ex 2', page: 79, num: 2, passageId: 'g5-wbt2-p-u16-r2', instruction: 'Chọn đáp án đúng cho chỗ trống (4).', questionText: 'Students wear coats and scarves before stepping (4) ___.', options: ['outside', 'indoor', 'under', 'between'], correctIndex: 0, explanationVi: 'Stepping outside (bước ra ngoài trời).' }),
  wbTrueFalse({ id: 'g5-wbt2-u16-r3-1', unitId: 'g5-unit-16', part: 'reading', exerciseLabel: 'Unit 16 · Reading Ex 3', page: 79, num: 1, passageId: 'g5-wbt2-p-u16-r3', statement: 'Minh’s favourite season in Ha Noi is winter.', isTrue: false, explanationVi: 'Sai (F): Mùa yêu thích của Minh là mùa thu (autumn).' }),
  wbTrueFalse({ id: 'g5-wbt2-u16-r3-2', unitId: 'g5-unit-16', part: 'reading', exerciseLabel: 'Unit 16 · Reading Ex 3', page: 79, num: 2, passageId: 'g5-wbt2-p-u16-r3', statement: 'Autumn in Ha Noi lasts from September to November.', isTrue: true, explanationVi: 'Đúng (T): Từ tháng 9 đến tháng 11.' }),
  wbWordReorder({ id: 'g5-wbt2-u16-w1', unitId: 'g5-unit-16', part: 'writing', exerciseLabel: 'Unit 16 · Writing Ex 2', page: 81, num: 1, tokens: ['What', 'do', 'you', 'usually', 'wear', 'in', 'winter?'], answers: ['What do you usually wear in winter?'], explanationVi: 'What do you usually wear in winter?' }),
  wbWordReorder({ id: 'g5-wbt2-u16-w2', unitId: 'g5-unit-16', part: 'writing', exerciseLabel: 'Unit 16 · Writing Ex 2', page: 81, num: 2, tokens: ["How's", 'the', 'weather', 'in', 'Da', 'Nang', 'in', 'summer?'], answers: ["How's the weather in Da Nang in summer?"], explanationVi: "How's the weather in Da Nang in summer?" }),

  // =========================================================================
  // UNIT 17: STORIES FOR CHILDREN
  // =========================================================================
  wbColumnSort({
    id: 'g5-wbt2-u17-p1',
    unitId: 'g5-unit-17',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Unit 17 · Phonetics Ex 1',
    page: 85,
    num: 1,
    instruction: 'Phân loại các câu sau: Câu hỏi Yes/No lên giọng (↗) hay Câu kể / Câu hỏi Wh- xuống giọng (↘).',
    questionText: 'Sort each story sentence by its ending intonation (Rising ↗ vs Falling ↘).',
    grammarPoint: 'Rising Intonation in Yes/No Questions (Unit 17)',
    columns: [
      { id: 'rise', title: 'Lên giọng ↗', subtitle: 'Yes/No Question', accentColor: 'rose' },
      { id: 'fall', title: 'Xuống giọng ↘', subtitle: 'Wh-question / Statement', accentColor: 'sky' },
    ],
    items: [
      { text: 'Did the tortoise win the race?', correctColumnId: 'rise', ipa: '↗ Yes/No' },
      { text: 'Did Snow White cook well?', correctColumnId: 'rise', ipa: '↗ Yes/No' },
      { text: 'Was the fox clever?', correctColumnId: 'rise', ipa: '↗ Yes/No' },
      { text: 'Do you like fairy tales?', correctColumnId: 'rise', ipa: '↗ Yes/No' },
      { text: 'Who are the main characters?', correctColumnId: 'fall', ipa: '↘ Wh-question' },
      { text: 'How did the ant work?', correctColumnId: 'fall', ipa: '↘ Wh-question' },
      { text: 'The crow sang beautifully.', correctColumnId: 'fall', ipa: '↘ Statement' },
      { text: 'The hare fell asleep.', correctColumnId: 'fall', ipa: '↘ Statement' },
    ],
    explanationVi: 'Unit 17: Câu hỏi Yes/No (Did...? / Was...? / Do...?) LÊN giọng ở cuối câu ↗; câu hỏi Wh- và câu kể HẠ giọng ↘.',
  }),
  wbMcq({ id: 'g5-wbt2-u17-p3-1', unitId: 'g5-unit-17', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 17 · Phonetics Ex 3', page: 86, num: 1, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['tortoise', 'forest', 'asleep', 'story'], correctIndex: 2, grammarPoint: 'Word Stress (Unit 17)', explanationVi: "a'sleep (tiền tố a-) nhấn âm 2; 'tortoise, 'forest, 'story nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-u17-p3-2', unitId: 'g5-unit-17', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 17 · Phonetics Ex 3', page: 86, num: 2, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['character', 'animal', 'grasshopper', 'amazing'], correctIndex: 3, grammarPoint: 'Word Stress (Unit 17)', explanationVi: "a'mazing nhấn âm 2; 'character, 'animal, 'grasshopper nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-u17-p3-3', unitId: 'g5-unit-17', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 17 · Phonetics Ex 3', page: 86, num: 3, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['reply', 'answer', 'clever', 'finish'], correctIndex: 0, grammarPoint: 'Word Stress (Unit 17)', explanationVi: "re'ply nhấn âm 2; 'answer, 'clever, 'finish nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-u17-p3-4', unitId: 'g5-unit-17', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 17 · Phonetics Ex 3', page: 86, num: 4, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['beautiful', 'intelligent', 'interesting', 'hard-working'], correctIndex: 1, grammarPoint: 'Word Stress (Unit 17)', explanationVi: "in'telligent nhấn âm 2; 'beautiful, 'interesting nhấn âm 1." }),

  // Unit 17 Vocabulary
  wbFillLetters({ id: 'g5-wbt2-u17-v1-1', unitId: 'g5-unit-17', part: 'vocabulary', exerciseLabel: 'Unit 17 · Vocab Ex 1', page: 87, num: 1, imageAsset: 'tortoise', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: con rùa cạn', template: 'T__T____', answer: 'TORTOISE', explanationVi: 'TORTOISE (rùa cạn).' }),
  wbFillLetters({ id: 'g5-wbt2-u17-v1-2', unitId: 'g5-unit-17', part: 'vocabulary', exerciseLabel: 'Unit 17 · Vocab Ex 1', page: 87, num: 2, imageAsset: 'fox', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: con cáo', template: 'F__', answer: 'FOX', explanationVi: 'FOX (con cáo).' }),
  wbFillLetters({ id: 'g5-wbt2-u17-v1-3', unitId: 'g5-unit-17', part: 'vocabulary', exerciseLabel: 'Unit 17 · Vocab Ex 1', page: 87, num: 3, imageAsset: 'crow', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: con quạ', template: 'C___', answer: 'CROW', explanationVi: 'CROW (con quạ).' }),
  wbFillLetters({ id: 'g5-wbt2-u17-v1-4', unitId: 'g5-unit-17', part: 'vocabulary', exerciseLabel: 'Unit 17 · Vocab Ex 1', page: 87, num: 4, imageAsset: 'forest', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: khu rừng', template: 'F__E__', answer: 'FOREST', explanationVi: 'FOREST (khu rừng).' }),
  wbLetterReorder({ id: 'g5-wbt2-u17-v2-1', unitId: 'g5-unit-17', part: 'vocabulary', exerciseLabel: 'Unit 17 · Vocab Ex 2', page: 87, num: 1, scrambled: 'H-E-A-R', answer: 'HARE', explanationVi: 'HARE (thỏ rừng).' }),
  wbLetterReorder({ id: 'g5-wbt2-u17-v2-2', unitId: 'g5-unit-17', part: 'vocabulary', exerciseLabel: 'Unit 17 · Vocab Ex 2', page: 87, num: 2, scrambled: 'E-P-L-R-Y', answer: 'REPLY', explanationVi: 'REPLY (đáp lại).' }),
  wbLetterReorder({ id: 'g5-wbt2-u17-v2-3', unitId: 'g5-unit-17', part: 'vocabulary', exerciseLabel: 'Unit 17 · Vocab Ex 2', page: 87, num: 3, scrambled: 'C-K-R-I-T', answer: 'TRICK', explanationVi: 'TRICK (mẹo lừa).' }),

  // Unit 17 Grammar (Adverbs of Manner & Story Questions)
  wbMcq({ id: 'g5-wbt2-u17-g1-1', unitId: 'g5-unit-17', part: 'grammar', exerciseLabel: 'Unit 17 · Grammar Ex 1', page: 88, num: 1, instruction: 'Chọn trạng từ chỉ cách thức đúng.', questionText: 'How did the crow sing? — She sang ___.', options: ['beautiful', 'beautifully', 'beauty', 'beautify'], correctIndex: 1, grammarPoint: 'Adverbs of Manner (-ly)', explanationVi: 'Bổ nghĩa cho động từ "sang" dùng trạng từ: beautifully.' }),
  wbMcq({ id: 'g5-wbt2-u17-g1-2', unitId: 'g5-unit-17', part: 'grammar', exerciseLabel: 'Unit 17 · Grammar Ex 1', page: 88, num: 2, instruction: 'Chọn trạng từ bất quy tắc đúng.', questionText: 'How did Snow White cook for the seven dwarfs? — She cooked very ___.', options: ['good', 'goodly', 'well', 'bestly'], correctIndex: 2, grammarPoint: 'Irregular Adverbs (well)', explanationVi: 'Trạng từ của good là well (cooked well).' }),
  wbMcq({ id: 'g5-wbt2-u17-g1-3', unitId: 'g5-unit-17', part: 'grammar', exerciseLabel: 'Unit 17 · Grammar Ex 1', page: 88, num: 3, instruction: 'Chọn trạng từ đúng.', questionText: 'How did the hare run at the start? — He ran very ___.', options: ['fast', 'fastly', 'fasterly', 'fastest'], correctIndex: 0, grammarPoint: 'Irregular Adverbs (fast/hard)', explanationVi: 'Fast vừa là tính từ vừa là trạng từ (KHÔNG có "fastly").' }),
  wbMcq({ id: 'g5-wbt2-u17-g1-4', unitId: 'g5-unit-17', part: 'grammar', exerciseLabel: 'Unit 17 · Grammar Ex 1', page: 89, num: 4, instruction: 'Chọn đáp án đúng nhất.', questionText: '___ are the main characters in the story? — The ant and the grasshopper.', options: ['What', 'Who', 'Where', 'When'], correctIndex: 1, grammarPoint: 'Who are the main characters?', explanationVi: 'Hỏi nhân vật chính → dùng Who.' }),
  wbWordForm({ id: 'g5-wbt2-u17-g2-1', unitId: 'g5-unit-17', part: 'grammar', exerciseLabel: 'Unit 17 · Grammar Ex 2', page: 89, num: 1, instruction: 'Đổi tính từ trong ngoặc sang trạng từ phù hợp.', questionText: 'The fox picked up the piece of meat (quick) ___.', baseWord: 'quick', answers: ['quickly'], explanationVi: 'quick → quickly.' }),
  wbError({ id: 'g5-wbt2-u17-g3-1', unitId: 'g5-unit-17', part: 'grammar', exerciseLabel: 'Unit 17 · Grammar Ex 3', page: 89, num: 1, sentence: 'The ant worked hardly to store food for winter.', wrongToken: 'hardly', replacements: ['hard'], correctedSentence: 'The ant worked hard to store food for winter.', explanationVi: 'Làm việc chăm chỉ là "work hard" (hardly mang nghĩa "hầu như không").' }),

  // Unit 17 Reading & Writing
  wbWordBank({ id: 'g5-wbt2-u17-r1-1', unitId: 'g5-unit-17', part: 'reading', exerciseLabel: 'Unit 17 · Reading Ex 1', page: 90, num: 1, passageId: 'g5-wbt2-p-u17-r1', instruction: 'Chọn từ trong hộp điền vào chỗ trống (1).', questionText: 'A hardworking ant (1) ___ heavy grains of wheat back to his nest.', wordBank: ['carried', 'playing', 'forest', 'food', 'plan'], answers: ['carried'], explanationVi: 'Carried (đã mang/vác).' }),
  wbWordBank({ id: 'g5-wbt2-u17-r1-2', unitId: 'g5-unit-17', part: 'reading', exerciseLabel: 'Unit 17 · Reading Ex 1', page: 90, num: 2, passageId: 'g5-wbt2-p-u17-r1', instruction: 'Chọn từ trong hộp điền vào chỗ trống (2).', questionText: 'A grasshopper spent every afternoon (2) ___ music.', wordBank: ['carried', 'playing', 'forest', 'food', 'plan'], answers: ['playing'], explanationVi: 'Spend time + V-ing → playing music.' }),
  wbWordBank({ id: 'g5-wbt2-u17-r2-1', unitId: 'g5-unit-17', part: 'reading', exerciseLabel: 'Unit 17 · Reading Ex 2', page: 91, num: 1, passageId: 'g5-wbt2-p-u17-r2', instruction: 'Chọn từ trong hộp điền vào chỗ trống (1).', questionText: 'A black crow held a juicy (1) ___ of meat in her beak.', wordBank: ['piece', 'trick', 'mouth', 'dropped', 'away'], answers: ['piece'], explanationVi: 'A piece of meat (một miếng thịt).' }),
  wbWordBank({ id: 'g5-wbt2-u17-r2-2', unitId: 'g5-unit-17', part: 'reading', exerciseLabel: 'Unit 17 · Reading Ex 2', page: 91, num: 2, passageId: 'g5-wbt2-p-u17-r2', instruction: 'Chọn từ trong hộp điền vào chỗ trống (4).', questionText: 'Instantly, the meat (4) ___ straight to the ground.', wordBank: ['piece', 'trick', 'mouth', 'dropped', 'away'], answers: ['dropped'], explanationVi: 'Dropped (rơi xuống).' }),
  wbTrueFalse({ id: 'g5-wbt2-u17-r3-1', unitId: 'g5-unit-17', part: 'reading', exerciseLabel: 'Unit 17 · Reading Ex 3', page: 91, num: 1, passageId: 'g5-wbt2-p-u17-r3', statement: 'The hare fell asleep under a shady oak tree.', isTrue: true, explanationVi: 'Đúng (T): Thỏ nằm ngủ dưới gốc cây sồi.' }),
  wbTrueFalse({ id: 'g5-wbt2-u17-r3-2', unitId: 'g5-unit-17', part: 'reading', exerciseLabel: 'Unit 17 · Reading Ex 3', page: 91, num: 2, passageId: 'g5-wbt2-p-u17-r3', statement: 'The tortoise stopped twice during the race.', isTrue: false, explanationVi: 'Sai (F): Rùa bước đều đặn không dừng lại lần nào (without stopping once).' }),
  wbWordReorder({ id: 'g5-wbt2-u17-w1', unitId: 'g5-unit-17', part: 'writing', exerciseLabel: 'Unit 17 · Writing Ex 2', page: 93, num: 1, tokens: ['Who', 'are', 'the', 'main', 'characters', 'in', 'the', 'story?'], answers: ['Who are the main characters in the story?'], explanationVi: 'Who are the main characters in the story?' }),
  wbWordReorder({ id: 'g5-wbt2-u17-w2', unitId: 'g5-unit-17', part: 'writing', exerciseLabel: 'Unit 17 · Writing Ex 2', page: 93, num: 2, tokens: ['The', 'tortoise', 'walked', 'slowly', 'and', 'won', 'the', 'race.'], answers: ['The tortoise walked slowly and won the race.'], explanationVi: 'The tortoise walked slowly and won the race.' }),

  // =========================================================================
  // UNIT 18: MEANS OF TRANSPORT
  // =========================================================================
  wbColumnSort({
    id: 'g5-wbt2-u18-p1',
    unitId: 'g5-unit-18',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Unit 18 · Phonetics Ex 1',
    page: 97,
    num: 1,
    instruction: 'Phân loại các câu hỏi phương tiện & du lịch theo ngữ điệu: Lên giọng (↗) hay Xuống giọng (↘).',
    questionText: 'Sort each transport question by its correct ending intonation.',
    grammarPoint: 'Intonation in Yes/No (↗) vs Wh-Questions (↘) (Unit 18)',
    columns: [
      { id: 'rise', title: 'Lên giọng ↗', subtitle: 'Yes/No Question', accentColor: 'rose' },
      { id: 'fall', title: 'Xuống giọng ↘', subtitle: 'Wh-question', accentColor: 'sky' },
    ],
    items: [
      { text: 'Can I get there by bus?', correctColumnId: 'rise', ipa: '↗ Yes/No' },
      { text: 'Will they visit the museum?', correctColumnId: 'rise', ipa: '↗ Yes/No' },
      { text: 'Do you want to visit Ngo Mon Square?', correctColumnId: 'rise', ipa: '↗ Yes/No' },
      { text: 'Is it near Hoan Kiem Lake?', correctColumnId: 'rise', ipa: '↗ Yes/No' },
      { text: 'Where do you want to visit?', correctColumnId: 'fall', ipa: '↘ Wh-question' },
      { text: 'How can I get to Dragon Bridge?', correctColumnId: 'fall', ipa: '↘ Wh-question' },
    ],
    explanationVi: 'Unit 18: Câu hỏi Có/Không (Can I...? / Will they...? / Do you...?) LÊN giọng ↗; câu hỏi Wh- (Where...? / How...?) XUỐNG giọng ↘.',
  }),
  wbMcq({ id: 'g5-wbt2-u18-p3-1', unitId: 'g5-unit-18', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 18 · Phonetics Ex 3', page: 98, num: 1, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['bicycle', 'opera', 'museum', 'history'], correctIndex: 2, grammarPoint: 'Word Stress (Unit 18)', explanationVi: "mu'seum nhấn âm 2; 'bicycle, 'opera, 'history nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-u18-p3-2', unitId: 'g5-unit-18', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 18 · Phonetics Ex 3', page: 98, num: 2, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['island', 'sunset', 'taxi', 'idea'], correctIndex: 3, grammarPoint: 'Word Stress (Unit 18)', explanationVi: "i'dea nhấn âm 2; 'island, 'sunset, 'taxi nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-u18-p3-3', unitId: 'g5-unit-18', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 18 · Phonetics Ex 3', page: 98, num: 3, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['explore', 'centre', 'ferry', 'city'], correctIndex: 0, grammarPoint: 'Word Stress (Unit 18)', explanationVi: "ex'plore nhấn âm 2; 'centre, 'ferry, 'city nhấn âm 1." }),

  // Unit 18 Vocabulary
  wbFillLetters({ id: 'g5-wbt2-u18-v1-1', unitId: 'g5-unit-18', part: 'vocabulary', exerciseLabel: 'Unit 18 · Vocab Ex 1', page: 98, num: 1, imageAsset: 'by bicycle', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: xe đạp', template: 'B__Y___', answer: 'BICYCLE', explanationVi: 'BICYCLE (xe đạp).' }),
  wbFillLetters({ id: 'g5-wbt2-u18-v1-2', unitId: 'g5-unit-18', part: 'vocabulary', exerciseLabel: 'Unit 18 · Vocab Ex 1', page: 98, num: 2, imageAsset: 'museum', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: bảo tàng', template: 'M__E__', answer: 'MUSEUM', explanationVi: 'MUSEUM (bảo tàng).' }),
  wbFillLetters({ id: 'g5-wbt2-u18-v1-3', unitId: 'g5-unit-18', part: 'vocabulary', exerciseLabel: 'Unit 18 · Vocab Ex 1', page: 99, num: 3, imageAsset: 'bridge', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: cây cầu', template: 'B___G_', answer: 'BRIDGE', explanationVi: 'BRIDGE (cây cầu).' }),
  wbFillLetters({ id: 'g5-wbt2-u18-v1-4', unitId: 'g5-unit-18', part: 'vocabulary', exerciseLabel: 'Unit 18 · Vocab Ex 1', page: 99, num: 4, imageAsset: 'island', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: hòn đảo', template: 'I__A__', answer: 'ISLAND', explanationVi: 'ISLAND (hòn đảo).' }),
  wbLetterReorder({ id: 'g5-wbt2-u18-v2-1', unitId: 'g5-unit-18', part: 'vocabulary', exerciseLabel: 'Unit 18 · Vocab Ex 2', page: 99, num: 1, scrambled: 'Q-U-S-A-E-R', answer: 'SQUARE', explanationVi: 'SQUARE (quảng trường).' }),
  wbLetterReorder({ id: 'g5-wbt2-u18-v2-2', unitId: 'g5-unit-18', part: 'vocabulary', exerciseLabel: 'Unit 18 · Vocab Ex 2', page: 99, num: 2, scrambled: 'U-S-N-T-E-S', answer: 'SUNSET', explanationVi: 'SUNSET (hoàng hôn).' }),

  // Unit 18 Grammar (by + transport vs on foot)
  wbMcq({ id: 'g5-wbt2-u18-g1-1', unitId: 'g5-unit-18', part: 'grammar', exerciseLabel: 'Unit 18 · Grammar Ex 1', page: 100, num: 1, instruction: 'Chọn giới từ đúng với phương tiện đi lại.', questionText: 'Hoan Kiem Lake is very near here. We can get there ___ foot.', options: ['by', 'on', 'in', 'with'], correctIndex: 1, grammarPoint: 'on foot vs by + transport', explanationVi: 'Đi bộ luôn dùng "on foot" (KHÔNG dùng by foot).' }),
  wbMcq({ id: 'g5-wbt2-u18-g1-2', unitId: 'g5-unit-18', part: 'grammar', exerciseLabel: 'Unit 18 · Grammar Ex 1', page: 100, num: 2, instruction: 'Chọn đáp án đúng nhất.', questionText: 'How can I get to Ha Noi Opera House? — You can get there ___ taxi.', options: ['on', 'at', 'by', 'to'], correctIndex: 2, grammarPoint: 'by + transport', explanationVi: 'Dùng "by + phương tiện" (by taxi, by bus, by bicycle).' }),
  wbMcq({ id: 'g5-wbt2-u18-g1-3', unitId: 'g5-unit-18', part: 'grammar', exerciseLabel: 'Unit 18 · Grammar Ex 1', page: 101, num: 3, instruction: 'Chọn đáp án đúng nhất.', questionText: 'Where do you want ___ this weekend? — I want to visit Ngo Mon Square.', options: ['visit', 'visiting', 'to visit', 'visited'], correctIndex: 2, grammarPoint: 'want + to V', explanationVi: 'Sau want dùng to + V nguyên mẫu: want to visit.' }),
  wbError({ id: 'g5-wbt2-u18-g2-1', unitId: 'g5-unit-18', part: 'grammar', exerciseLabel: 'Unit 18 · Grammar Ex 3', page: 101, num: 1, sentence: 'You can get to Hoan Kiem Lake by foot.', wrongToken: 'by', replacements: ['on'], correctedSentence: 'You can get to Hoan Kiem Lake on foot.', explanationVi: 'Đi bộ là "on foot", không dùng "by foot".' }),

  // Unit 18 Reading & Writing
  wbWordBank({ id: 'g5-wbt2-u18-r1-1', unitId: 'g5-unit-18', part: 'reading', exerciseLabel: 'Unit 18 · Reading Ex 1', page: 102, num: 1, passageId: 'g5-wbt2-p-u18-r1', instruction: 'Chọn từ trong hộp điền vào chỗ trống (2).', questionText: 'First, we walked on (2) ___ around Hoan Kiem Lake.', wordBank: ['trip', 'foot', 'bus', 'bicycles', 'sunset'], answers: ['foot'], explanationVi: 'On foot (đi bộ).' }),
  wbWordBank({ id: 'g5-wbt2-u18-r1-2', unitId: 'g5-unit-18', part: 'reading', exerciseLabel: 'Unit 18 · Reading Ex 1', page: 102, num: 2, passageId: 'g5-wbt2-p-u18-r1', instruction: 'Chọn từ trong hộp điền vào chỗ trống (5).', questionText: 'We stopped by the water to watch a peaceful orange (5) ___.', wordBank: ['trip', 'foot', 'bus', 'bicycles', 'sunset'], answers: ['sunset'], explanationVi: 'Watch a sunset (ngắm hoàng hôn).' }),
  wbTrueFalse({ id: 'g5-wbt2-u18-r3-1', unitId: 'g5-unit-18', part: 'reading', exerciseLabel: 'Unit 18 · Reading Ex 3', page: 103, num: 1, passageId: 'g5-wbt2-p-u18-r3', statement: 'Vy always goes to school by bicycle.', isTrue: true, explanationVi: 'Đúng (T): Trường cách nhà 1 km nên Vy đi xe đạp.' }),
  wbTrueFalse({ id: 'g5-wbt2-u18-r3-2', unitId: 'g5-unit-18', part: 'reading', exerciseLabel: 'Unit 18 · Reading Ex 3', page: 103, num: 2, passageId: 'g5-wbt2-p-u18-r3', statement: 'Vy’s father goes to the hospital by bus.', isTrue: false, explanationVi: 'Sai (F): Bố đi làm bằng xe máy (motorbike).' }),
  wbWordReorder({ id: 'g5-wbt2-u18-w1', unitId: 'g5-unit-18', part: 'writing', exerciseLabel: 'Unit 18 · Writing Ex 2', page: 105, num: 1, tokens: ['How', 'can', 'I', 'get', 'to', 'Dragon', 'Bridge?'], answers: ['How can I get to Dragon Bridge?'], explanationVi: 'How can I get to Dragon Bridge?' }),
  wbWordReorder({ id: 'g5-wbt2-u18-w2', unitId: 'g5-unit-18', part: 'writing', exerciseLabel: 'Unit 18 · Writing Ex 2', page: 105, num: 2, tokens: ['You', 'can', 'get', 'there', 'by', 'bus', 'or', 'taxi.'], answers: ['You can get there by bus or taxi.'], explanationVi: 'You can get there by bus or taxi.' }),
  wbFillBlank({ id: 'g5-wbt2-u18-w3', unitId: 'g5-unit-18', part: 'writing', exerciseLabel: 'Unit 18 · Writing Ex 1', page: 104, num: 1, instruction: 'Hoàn thành câu từ gợi ý.', questionText: 'I / want / visit / Museum of History / by taxi → ___', answers: ['I want to visit the Museum of History by taxi.', 'I want to visit Museum of History by taxi.'], explanationVi: 'I want to visit the Museum of History by taxi.' }),
];

export const G5_WBT2_U16_U18_PASSAGES: PassageItem[] = RAW_PASSAGES.map((p) => ({
  ...p,
  grade: 5 as const,
  sourceDocument: DOC,
}));

export const G5_WBT2_U16_U18_QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q) => ({
  ...q,
  grade: 5 as const,
  sourceDocument: DOC,
}));
