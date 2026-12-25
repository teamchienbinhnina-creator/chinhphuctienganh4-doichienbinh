import type { PassageItem, QuestionItem } from '../types/curriculum';
import { G5_SCENE_IMAGES } from './assets';
import { G5_WB_T2_SOURCE_DOC } from './workbookBank/catalog';
import {
  wbColumnSort,
  wbError,
  wbFillBlank,
  wbFillLetters,
  wbLetterReorder,
  wbMatch,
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
    id: 'g5-wbt2-p-u19-r1',
    title: 'Unit 19 – Reading 1: Discovering Peaceful Hoi An Old Town',
    page: 114,
    sourceDocument: DOC,
    imageAsset: G5_SCENE_IMAGES.placesInterest,
    content:
      'Hoi An Old Town is a charming (1) ___ of interest in central Viet Nam. It is about twenty-nine (2) ___ south of Da Nang, so travellers can easily reach it by car or bus. Visitors love strolling along narrow yellow streets lined with colourful silk lanterns. Many tourists think the ancient town is wonderfully (3) ___ in the early morning before crowds arrive. In the evening, families gather by the river to watch a sparkling music and (4) ___ show and enjoy tasty local (5) ___.',
  }),
  wbPassage({
    id: 'g5-wbt2-p-u19-r2',
    title: 'Unit 19 – Reading 2: Famous Landmarks Around Southeast Asia',
    page: 115,
    sourceDocument: DOC,
    imageAsset: G5_SCENE_IMAGES.placesInterest,
    content:
      'Our class just finished a geography (1) ___ about famous places across Asia. In northern Viet Nam, Ban Gioc Waterfall is famous for its roaring white water and green valleys. Down south, Mui Ne Beach is ideal for swimming and building (2) ___. Across the sea in Malaysia, the Petronas Twin (3) ___ shine brightly against the night sky. Meanwhile, Sentosa Island in Singapore offers a huge (4) ___ of exciting parks and beaches. Every place is truly (5) ___!',
  }),
  wbPassage({
    id: 'g5-wbt2-p-u19-r3',
    title: 'Unit 19 – Reading 3: Khoa’s Weekend Trip to Ba Vi National Park',
    page: 115,
    sourceDocument: DOC,
    imageAsset: 'wb-u12-park',
    content:
      'Last Sunday, Khoa and his classmates went on a nature trip to Ba Vi National Park. The park is about sixty kilometres west of Ha Noi city centre, so the school bus ride took roughly ninety minutes. When they arrived, the mountain air felt fresh and cool. They walked under tall pine trees, spotted colourful butterflies, and took lots of group photos. Khoa thought Ba Vi National Park was both peaceful and exciting.',
  }),
  wbPassage({
    id: 'g5-wbt2-p-u20-r1',
    title: 'Unit 20 – Reading 1: Mai’s Exciting Summer Holiday Plan',
    page: 126,
    sourceDocument: DOC,
    imageAsset: G5_SCENE_IMAGES.summerHolidays,
    content:
      'Summer is almost here, and Mai is very (1) ___ about her holiday plan! In June, she is going to (2) ___ a guitar club at the youth centre and practise swimming three times a week. In July, her parents are going to take her to Phong Nha (3) ___ in Quang Binh to admire the giant rock formations. After that, they are going to visit her grandparents’ green (4) ___ to learn how to grow vegetables. Mai is also going to (5) ___ a picture of every place she visits.',
  }),
  wbPassage({
    id: 'g5-wbt2-p-u20-r2',
    title: 'Unit 20 – Reading 2: Fun Ways to Spend Your Summer Free Time',
    page: 127,
    sourceDocument: DOC,
    imageAsset: 'wb-summer',
    content:
      'A long summer break gives Grade 5 students a wonderful chance to (1) ___ new skills outside the classroom. Some children are going to join a sports club or take swimming (2) ___ to stay healthy. Others are going to visit Dam Sen (3) ___ to see sharks, sea turtles, and bright coral fish. Many curious learners are even going to practise a foreign (4) ___ with international penfriends. Whatever you choose, make a smart (5) ___ and enjoy every sunny day!',
  }),
  wbPassage({
    id: 'g5-wbt2-p-u20-r3',
    title: 'Unit 20 – Reading 3: Ben’s Eco-Farm Adventure in Da Lat',
    page: 127,
    sourceDocument: DOC,
    imageAsset: 'wb-u12-farm',
    content:
      'This July, Ben is going to travel to Da Lat with his older sister and parents. They are going to stay near an eco-farm surrounded by misty pine hills and strawberry gardens. Every morning, Ben is going to help the farmers water young vegetables and feed friendly rabbits. In the afternoon, the family is going to visit Cam Ly Waterfall and try delicious local food at the night market. Ben wants to take plenty of photos to show his teacher in September.',
  }),
  wbPassage({
    id: 'g5-wbt2-p-r4-r1',
    title: 'Review 4 – Reading: Linh’s Four-Season Travel Diary',
    page: 138,
    sourceDocument: DOC,
    imageAsset: G5_SCENE_IMAGES.placesInterest,
    content:
      'Linh loves exploring Viet Nam with her family throughout the year. Last spring, they travelled to Hue by train and visited Ngo Mon Square on foot. In summer, they flew to Phu Quoc Island, where the weather was sunny and warm, and swam in clear blue water. Now, Linh is studying hard for her final Grade 5 exams. Next month, when summer holiday starts, she is going to join a music club and visit Ba Be Lake, which is about 230 kilometres from Ha Noi.',
  }),
];

const RAW_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 19: PLACES OF INTEREST
  // =========================================================================
  wbColumnSort({
    id: 'g5-wbt2-u19-p1',
    unitId: 'g5-unit-19',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Unit 19 · Phonetics Ex 1',
    page: 109,
    num: 1,
    instruction: 'Phân loại các câu hỏi danh lam thắng cảnh theo ngữ điệu: Wh-question xuống giọng (↘) hay Yes/No lên giọng (↗).',
    questionText: 'Sort each Places of Interest question by its ending intonation.',
    grammarPoint: 'Falling Intonation in Wh-Questions (Unit 19)',
    columns: [
      { id: 'fall', title: 'Xuống giọng ↘', subtitle: 'Wh-question (What / How far)', accentColor: 'sky' },
      { id: 'rise', title: 'Lên giọng ↗', subtitle: 'Yes/No Question', accentColor: 'rose' },
    ],
    items: [
      { text: 'What do you think of Hoi An Old Town?', correctColumnId: 'fall', ipa: '↘ Wh-question' },
      { text: 'How far is it from Ha Noi to Hue?', correctColumnId: 'fall', ipa: '↘ Wh-question' },
      { text: 'What is the distance between Da Nang and Hoi An?', correctColumnId: 'fall', ipa: '↘ Wh-question' },
      { text: 'Where is Ban Gioc Waterfall?', correctColumnId: 'fall', ipa: '↘ Wh-question' },
      { text: 'Is Hoi An Old Town peaceful?', correctColumnId: 'rise', ipa: '↗ Yes/No' },
      { text: 'Are Petronas Twin Towers fantastic?', correctColumnId: 'rise', ipa: '↗ Yes/No' },
    ],
    explanationVi: 'Unit 19: Câu hỏi Wh- (What do you think of...? / How far is it...?) HẠ giọng cuối câu ↘; câu hỏi Yes/No LÊN giọng ↗.',
  }),
  wbMcq({ id: 'g5-wbt2-u19-p3-1', unitId: 'g5-unit-19', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 19 · Phonetics Ex 3', page: 110, num: 1, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['peaceful', 'beautiful', 'waterfall', 'fantastic'], correctIndex: 3, grammarPoint: 'Word Stress (Unit 19)', explanationVi: "fan'tastic (-ic) nhấn âm 2; 'peaceful, 'beautiful, 'waterfall nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-u19-p3-2', unitId: 'g5-unit-19', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 19 · Phonetics Ex 3', page: 110, num: 2, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['exciting', 'national', 'famous', 'centre'], correctIndex: 0, grammarPoint: 'Word Stress (Unit 19)', explanationVi: "ex'citing nhấn âm 2; 'national, 'famous, 'centre nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-u19-p3-3', unitId: 'g5-unit-19', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 19 · Phonetics Ex 3', page: 110, num: 3, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['hundred', 'tower', 'vacation', 'forty'], correctIndex: 2, grammarPoint: 'Word Stress (Unit 19)', explanationVi: "va'cation (-tion) nhấn âm 2; 'hundred, 'tower, 'forty nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-u19-p3-4', unitId: 'g5-unit-19', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 19 · Phonetics Ex 3', page: 110, num: 4, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['variety', 'pity', 'project', 'walking'], correctIndex: 0, grammarPoint: 'Word Stress (Unit 19)', explanationVi: "va'riety nhấn âm 2; 'pity, 'project, 'walking nhấn âm 1." }),

  // Unit 19 Vocabulary
  wbFillLetters({ id: 'g5-wbt2-u19-v1-1', unitId: 'g5-unit-19', part: 'vocabulary', exerciseLabel: 'Unit 19 · Vocab Ex 1', page: 111, num: 1, imageAsset: 'peaceful', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: yên bình', template: 'P__C__U_', answer: 'PEACEFUL', explanationVi: 'PEACEFUL (yên bình).' }),
  wbFillLetters({ id: 'g5-wbt2-u19-v1-2', unitId: 'g5-unit-19', part: 'vocabulary', exerciseLabel: 'Unit 19 · Vocab Ex 1', page: 111, num: 2, imageAsset: 'waterfall', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: thác nước', template: 'W__E__A__', answer: 'WATERFALL', explanationVi: 'WATERFALL (thác nước).' }),
  wbFillLetters({ id: 'g5-wbt2-u19-v1-3', unitId: 'g5-unit-19', part: 'vocabulary', exerciseLabel: 'Unit 19 · Vocab Ex 1', page: 111, num: 3, imageAsset: 'tower', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: tòa tháp', template: 'T__E_', answer: 'TOWER', explanationVi: 'TOWER (tòa tháp).' }),
  wbFillLetters({ id: 'g5-wbt2-u19-v1-4', unitId: 'g5-unit-19', part: 'vocabulary', exerciseLabel: 'Unit 19 · Vocab Ex 1', page: 111, num: 4, imageAsset: 'post office', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: bưu điện', template: 'P__T O__I__', answer: 'POST OFFICE', explanationVi: 'POST OFFICE (bưu điện).' }),
  wbLetterReorder({ id: 'g5-wbt2-u19-v2-1', unitId: 'g5-unit-19', part: 'vocabulary', exerciseLabel: 'Unit 19 · Vocab Ex 2', page: 111, num: 1, scrambled: 'F-T-A-N-S-A-T-I-C', answer: 'FANTASTIC', explanationVi: 'FANTASTIC (tuyệt vời).' }),
  wbLetterReorder({ id: 'g5-wbt2-u19-v2-2', unitId: 'g5-unit-19', part: 'vocabulary', exerciseLabel: 'Unit 19 · Vocab Ex 2', page: 111, num: 2, scrambled: 'R-E-N-D-U-H-D', answer: 'HUNDRED', explanationVi: 'HUNDRED (một trăm).' }),

  // Unit 19 Grammar (What do you think of...? + How far / What is the distance)
  wbMcq({ id: 'g5-wbt2-u19-g1-1', unitId: 'g5-unit-19', part: 'grammar', exerciseLabel: 'Unit 19 · Grammar Ex 1', page: 112, num: 1, instruction: 'Chọn đáp án đúng nhất.', questionText: 'What do you think of Petronas Twin Towers? — I think ___ fantastic.', options: ["it's", "they're", 'he is', 'we are'], correctIndex: 1, grammarPoint: "I think it's vs they're", explanationVi: 'Petronas Twin Towers là danh từ số nhiều → they’re.' }),
  wbMcq({ id: 'g5-wbt2-u19-g1-2', unitId: 'g5-unit-19', part: 'grammar', exerciseLabel: 'Unit 19 · Grammar Ex 1', page: 112, num: 2, instruction: 'Chọn cặp giới từ đúng khi hỏi khoảng cách.', questionText: 'How far is it ___ Da Nang ___ Hoi An? — About 29 kilometres.', options: ['between - and', 'from - to', 'to - from', 'in - on'], correctIndex: 1, grammarPoint: 'How far is it from A to B?', explanationVi: 'Cấu trúc cố định: How far is it from A to B?' }),
  wbMcq({ id: 'g5-wbt2-u19-g1-3', unitId: 'g5-unit-19', part: 'grammar', exerciseLabel: 'Unit 19 · Grammar Ex 1', page: 113, num: 3, instruction: 'Chọn cặp giới từ đúng với "distance".', questionText: 'What is the distance ___ Can Tho ___ Vinh Long?', options: ['from - to', 'between - to', 'between - and', 'from - and'], correctIndex: 2, grammarPoint: 'What is the distance between A and B?', explanationVi: 'Cấu trúc tương đương: What is the distance between A and B?' }),
  wbError({ id: 'g5-wbt2-u19-g2-1', unitId: 'g5-unit-19', part: 'grammar', exerciseLabel: 'Unit 19 · Grammar Ex 3', page: 113, num: 1, sentence: "It's about one hundred twenty-nine kilometre from here.", wrongToken: 'kilometre', replacements: ['kilometres'], correctedSentence: "It's about one hundred twenty-nine kilometres from here.", explanationVi: 'Số lớn hơn 1 phải dùng danh từ số nhiều: kilometres.' }),

  // Unit 19 Reading & Writing
  wbWordBank({ id: 'g5-wbt2-u19-r1-1', unitId: 'g5-unit-19', part: 'reading', exerciseLabel: 'Unit 19 · Reading Ex 1', page: 114, num: 1, passageId: 'g5-wbt2-p-u19-r1', instruction: 'Chọn từ trong hộp điền vào chỗ trống (2).', questionText: 'It is about twenty-nine (2) ___ south of Da Nang.', wordBank: ['place', 'kilometres', 'peaceful', 'light', 'food'], answers: ['kilometres'], explanationVi: 'Twenty-nine kilometres (29 km).' }),
  wbWordBank({ id: 'g5-wbt2-u19-r1-2', unitId: 'g5-unit-19', part: 'reading', exerciseLabel: 'Unit 19 · Reading Ex 1', page: 114, num: 2, passageId: 'g5-wbt2-p-u19-r1', instruction: 'Chọn từ trong hộp điền vào chỗ trống (3).', questionText: 'Many tourists think the ancient town is wonderfully (3) ___.', wordBank: ['place', 'kilometres', 'peaceful', 'light', 'food'], answers: ['peaceful'], explanationVi: 'Peaceful (yên bình).' }),
  wbWordBank({ id: 'g5-wbt2-u19-r2-1', unitId: 'g5-unit-19', part: 'reading', exerciseLabel: 'Unit 19 · Reading Ex 2', page: 115, num: 1, passageId: 'g5-wbt2-p-u19-r2', instruction: 'Chọn từ trong hộp điền vào chỗ trống (2).', questionText: 'Mui Ne Beach is ideal for swimming and building (2) ___.', wordBank: ['project', 'sandcastles', 'Towers', 'variety', 'fantastic'], answers: ['sandcastles'], explanationVi: 'Building sandcastles (xây lâu đài cát).' }),
  wbTrueFalse({ id: 'g5-wbt2-u19-r3-1', unitId: 'g5-unit-19', part: 'reading', exerciseLabel: 'Unit 19 · Reading Ex 3', page: 115, num: 1, passageId: 'g5-wbt2-p-u19-r3', statement: 'Ba Vi National Park is about 60 kilometres from Ha Noi city centre.', isTrue: true, explanationVi: 'Đúng (T): Đoạn văn nêu rõ "about sixty kilometres west of Ha Noi".' }),
  wbTrueFalse({ id: 'g5-wbt2-u19-r3-2', unitId: 'g5-unit-19', part: 'reading', exerciseLabel: 'Unit 19 · Reading Ex 3', page: 115, num: 2, passageId: 'g5-wbt2-p-u19-r3', statement: 'Khoa went to the park by train.', isTrue: false, explanationVi: 'Sai (F): Họ đi bằng xe buýt trường (school bus).' }),
  wbWordReorder({ id: 'g5-wbt2-u19-w1', unitId: 'g5-unit-19', part: 'writing', exerciseLabel: 'Unit 19 · Writing Ex 2', page: 117, num: 1, tokens: ['What', 'do', 'you', 'think', 'of', 'Hoi', 'An', 'Old', 'Town?'], answers: ['What do you think of Hoi An Old Town?'], explanationVi: 'What do you think of Hoi An Old Town?' }),
  wbWordReorder({ id: 'g5-wbt2-u19-w2', unitId: 'g5-unit-19', part: 'writing', exerciseLabel: 'Unit 19 · Writing Ex 2', page: 117, num: 2, tokens: ['How', 'far', 'is', 'it', 'from', 'Can', 'Tho', 'to', 'Vinh', 'Long?'], answers: ['How far is it from Can Tho to Vinh Long?'], explanationVi: 'How far is it from Can Tho to Vinh Long?' }),

  // =========================================================================
  // UNIT 20: OUR SUMMER HOLIDAYS
  // =========================================================================
  wbColumnSort({
    id: 'g5-wbt2-u20-p1',
    unitId: 'g5-unit-20',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Unit 20 · Phonetics Ex 1',
    page: 121,
    num: 1,
    instruction: 'Phân loại các câu hỏi kỳ nghỉ hè theo ngữ điệu chuẩn: Xuống giọng (↘) hay Lên giọng (↗).',
    questionText: 'Sort each summer holiday question by its ending intonation.',
    grammarPoint: 'Falling Intonation in Wh-Questions (Unit 20)',
    columns: [
      { id: 'fall', title: 'Xuống giọng ↘', subtitle: 'Wh-question (Where / What)', accentColor: 'sky' },
      { id: 'rise', title: 'Lên giọng ↗', subtitle: 'Yes/No Question', accentColor: 'rose' },
    ],
    items: [
      { text: 'Where are you going to visit this summer?', correctColumnId: 'fall', ipa: '↘ Wh-question' },
      { text: 'What are you going to do this summer?', correctColumnId: 'fall', ipa: '↘ Wh-question' },
      { text: 'What nationality is your penfriend?', correctColumnId: 'fall', ipa: '↘ Wh-question' },
      { text: 'How can I get to the aquarium?', correctColumnId: 'fall', ipa: '↘ Wh-question' },
      { text: 'Are you going to join a guitar club?', correctColumnId: 'rise', ipa: '↗ Yes/No' },
      { text: 'Is she going to visit Phu Quoc Island?', correctColumnId: 'rise', ipa: '↗ Yes/No' },
    ],
    explanationVi: 'Unit 20: Câu hỏi Wh- (Where / What / How...?) HẠ giọng cuối câu ↘; câu hỏi Yes/No (Are you...? / Is she...?) LÊN giọng ↗.',
  }),
  wbMcq({ id: 'g5-wbt2-u20-p3-1', unitId: 'g5-unit-20', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 20 · Phonetics Ex 3', page: 122, num: 1, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['river', 'practise', 'mountain', 'guitar'], correctIndex: 3, grammarPoint: 'Word Stress (Unit 20)', explanationVi: "gui'tar nhấn âm 2; 'river, 'practise, 'mountain nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-u20-p3-2', unitId: 'g5-unit-20', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 20 · Phonetics Ex 3', page: 122, num: 2, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['aquarium', 'supermarket', 'waterfall', 'language'], correctIndex: 0, grammarPoint: 'Word Stress (Unit 20)', explanationVi: "a'quarium nhấn âm 2; 'supermarket, 'waterfall, 'language nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-u20-p3-3', unitId: 'g5-unit-20', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 20 · Phonetics Ex 3', page: 122, num: 3, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['lesson', 'foreign', 'excited', 'local'], correctIndex: 2, grammarPoint: 'Word Stress (Unit 20)', explanationVi: "ex'cited nhấn âm 2; 'lesson, 'foreign, 'local nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-u20-p3-4', unitId: 'g5-unit-20', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Unit 20 · Phonetics Ex 3', page: 122, num: 4, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['collection', 'picture', 'camping', 'holiday'], correctIndex: 0, grammarPoint: 'Word Stress (Unit 20)', explanationVi: "col'lection (-tion) nhấn âm 2; 'picture, 'camping, 'holiday nhấn âm 1." }),

  // Unit 20 Vocabulary
  wbFillLetters({ id: 'g5-wbt2-u20-v1-1', unitId: 'g5-unit-20', part: 'vocabulary', exerciseLabel: 'Unit 20 · Vocab Ex 1', page: 123, num: 1, imageAsset: 'aquarium', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: thủy cung', template: 'A__A____', answer: 'AQUARIUM', explanationVi: 'AQUARIUM (thủy cung).' }),
  wbFillLetters({ id: 'g5-wbt2-u20-v1-2', unitId: 'g5-unit-20', part: 'vocabulary', exerciseLabel: 'Unit 20 · Vocab Ex 1', page: 123, num: 2, imageAsset: 'mountain', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: ngọn núi', template: 'M__N____', answer: 'MOUNTAIN', explanationVi: 'MOUNTAIN (ngọn núi).' }),
  wbFillLetters({ id: 'g5-wbt2-u20-v1-3', unitId: 'g5-unit-20', part: 'vocabulary', exerciseLabel: 'Unit 20 · Vocab Ex 1', page: 123, num: 3, imageAsset: 'eco-farm', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: nông trại', template: 'F__M', answer: 'FARM', explanationVi: 'FARM (nông trại).' }),
  wbFillLetters({ id: 'g5-wbt2-u20-v1-4', unitId: 'g5-unit-20', part: 'vocabulary', exerciseLabel: 'Unit 20 · Vocab Ex 1', page: 123, num: 4, imageAsset: 'guitar club', instruction: 'Quan sát tranh và điền chữ cái còn thiếu.', questionText: 'Complete the word: đàn ghi-ta', template: 'G__T__', answer: 'GUITAR', explanationVi: 'GUITAR (đàn ghi-ta).' }),
  wbLetterReorder({ id: 'g5-wbt2-u20-v2-1', unitId: 'g5-unit-20', part: 'vocabulary', exerciseLabel: 'Unit 20 · Vocab Ex 2', page: 123, num: 1, scrambled: 'N-L-G-A-U-A-E-G', answer: 'LANGUAGE', explanationVi: 'LANGUAGE (ngôn ngữ).' }),
  wbLetterReorder({ id: 'g5-wbt2-u20-v2-2', unitId: 'g5-unit-20', part: 'vocabulary', exerciseLabel: 'Unit 20 · Vocab Ex 2', page: 123, num: 2, scrambled: 'S-I-C-P-R-T-A-E', answer: 'PRACTISE', explanationVi: 'PRACTISE (luyện tập).' }),

  // Unit 20 Grammar (Near Future: be going to + 5 Tenses Synthesis)
  wbMcq({ id: 'g5-wbt2-u20-g1-1', unitId: 'g5-unit-20', part: 'grammar', exerciseLabel: 'Unit 20 · Grammar Ex 1', page: 124, num: 1, instruction: 'Chọn đáp án đúng ở thì Tương lai gần (be going to).', questionText: 'Where ___ you going to visit this summer? — I’m going to visit Phong Nha Cave.', options: ['is', 'am', 'are', 'do'], correctIndex: 2, grammarPoint: 'Near Future (be going to)', explanationVi: 'Chủ ngữ "you" đi với to be "are".' }),
  wbMcq({ id: 'g5-wbt2-u20-g1-2', unitId: 'g5-unit-20', part: 'grammar', exerciseLabel: 'Unit 20 · Grammar Ex 1', page: 124, num: 2, instruction: 'Chọn đáp án đúng nhất.', questionText: 'She is going to ___ a music club during the summer holiday.', options: ['joins', 'joining', 'join', 'joined'], correctIndex: 2, grammarPoint: 'be going to + V-inf', explanationVi: 'Sau "be going to" luôn dùng động từ nguyên mẫu: join.' }),
  wbMcq({ id: 'g5-wbt2-u20-g1-3', unitId: 'g5-unit-20', part: 'grammar', exerciseLabel: 'Unit 20 · Grammar Ex 2', page: 125, num: 3, instruction: 'Phân biệt 5 thì trọng tâm Lớp 5.', questionText: 'Look! The children ___ pictures of the waterfall right now.', options: ['draw', 'drew', 'are drawing', 'will draw'], correctIndex: 2, grammarPoint: '5 Tenses Comparison (Present Continuous)', explanationVi: 'Look! + right now → Hiện tại tiếp diễn: are drawing.' }),
  wbMcq({ id: 'g5-wbt2-u20-g1-4', unitId: 'g5-unit-20', part: 'grammar', exerciseLabel: 'Unit 20 · Grammar Ex 2', page: 125, num: 4, instruction: 'Phân biệt 5 thì trọng tâm Lớp 5.', questionText: 'Yesterday, our class ___ an eco-farm and learned how to grow vegetables.', options: ['visit', 'visited', 'are visiting', 'will visit'], correctIndex: 1, grammarPoint: '5 Tenses Comparison (Past Simple)', explanationVi: 'Yesterday → Quá khứ đơn: visited.' }),
  wbWordForm({ id: 'g5-wbt2-u20-g2-1', unitId: 'g5-unit-20', part: 'grammar', exerciseLabel: 'Unit 20 · Grammar Ex 3', page: 125, num: 1, instruction: 'Chia động từ trong ngoặc theo thì Tương lai gần (be going to).', questionText: 'We (go camping) ___ in the mountains next month.', baseWord: 'go camping', answers: ['are going to go camping'], explanationVi: 'We are going to go camping.' }),
  wbError({ id: 'g5-wbt2-u20-g3-1', unitId: 'g5-unit-20', part: 'grammar', exerciseLabel: 'Unit 20 · Grammar Ex 4', page: 125, num: 1, sentence: 'He is going to practising swimming this summer.', wrongToken: 'practising', replacements: ['practise'], correctedSentence: 'He is going to practise swimming this summer.', explanationVi: 'Sau "be going to" dùng V nguyên mẫu → practise.' }),

  // Unit 20 Reading & Writing
  wbWordBank({ id: 'g5-wbt2-u20-r1-1', unitId: 'g5-unit-20', part: 'reading', exerciseLabel: 'Unit 20 · Reading Ex 1', page: 126, num: 1, passageId: 'g5-wbt2-p-u20-r1', instruction: 'Chọn từ trong hộp điền vào chỗ trống (2).', questionText: 'She is going to (2) ___ a guitar club at the youth centre.', wordBank: ['excited', 'join', 'Cave', 'eco-farm', 'draw'], answers: ['join'], explanationVi: 'Join a guitar club (tham gia câu lạc bộ ghi-ta).' }),
  wbWordBank({ id: 'g5-wbt2-u20-r1-2', unitId: 'g5-unit-20', part: 'reading', exerciseLabel: 'Unit 20 · Reading Ex 1', page: 126, num: 2, passageId: 'g5-wbt2-p-u20-r1', instruction: 'Chọn từ trong hộp điền vào chỗ trống (4).', questionText: 'They are going to visit her grandparents’ green (4) ___.', wordBank: ['excited', 'join', 'Cave', 'eco-farm', 'draw'], answers: ['eco-farm'], explanationVi: 'Eco-farm (nông trại sinh thái).' }),
  wbWordBank({ id: 'g5-wbt2-u20-r2-1', unitId: 'g5-unit-20', part: 'reading', exerciseLabel: 'Unit 20 · Reading Ex 2', page: 127, num: 1, passageId: 'g5-wbt2-p-u20-r2', instruction: 'Chọn từ trong hộp điền vào chỗ trống (3).', questionText: 'Others are going to visit Dam Sen (3) ___ to see sharks.', wordBank: ['learn', 'lessons', 'Aquarium', 'language', 'plan'], answers: ['Aquarium'], explanationVi: 'Dam Sen Aquarium (Thủy cung Đầm Sen).' }),
  wbTrueFalse({ id: 'g5-wbt2-u20-r3-1', unitId: 'g5-unit-20', part: 'reading', exerciseLabel: 'Unit 20 · Reading Ex 3', page: 127, num: 1, passageId: 'g5-wbt2-p-u20-r3', statement: 'Ben is going to stay near an eco-farm in Da Lat.', isTrue: true, explanationVi: 'Đúng (T): Ben sẽ ở gần một nông trại sinh thái tại Đà Lạt.' }),
  wbTrueFalse({ id: 'g5-wbt2-u20-r3-2', unitId: 'g5-unit-20', part: 'reading', exerciseLabel: 'Unit 20 · Reading Ex 3', page: 127, num: 2, passageId: 'g5-wbt2-p-u20-r3', statement: 'Ben is going to feed elephants every morning.', isTrue: false, explanationVi: 'Sai (F): Ben cho thỏ (friendly rabbits) ăn, không phải voi.' }),
  wbWordReorder({ id: 'g5-wbt2-u20-w1', unitId: 'g5-unit-20', part: 'writing', exerciseLabel: 'Unit 20 · Writing Ex 2', page: 129, num: 1, tokens: ['Where', 'are', 'you', 'going', 'to', 'visit', 'this', 'summer?'], answers: ['Where are you going to visit this summer?'], explanationVi: 'Where are you going to visit this summer?' }),
  wbWordReorder({ id: 'g5-wbt2-u20-w2', unitId: 'g5-unit-20', part: 'writing', exerciseLabel: 'Unit 20 · Writing Ex 2', page: 129, num: 2, tokens: ["I'm", 'going', 'to', 'visit', 'an', 'eco-farm', 'and', 'grow', 'vegetables.'], answers: ["I'm going to visit an eco-farm and grow vegetables."], explanationVi: "I'm going to visit an eco-farm and grow vegetables." }),

  // =========================================================================
  // REVIEW 4 (UNITS 16–20)
  // =========================================================================
  wbMcq({ id: 'g5-wbt2-r4-p1-1', unitId: 'g5-review-4', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Review 4 · Ex 1', page: 132, num: 1, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['autumn', 'weather', 'outside', 'jumper'], correctIndex: 2, grammarPoint: 'Word Stress (Review 4)', explanationVi: "out'side nhấn âm 2; 'autumn, 'weather, 'jumper nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-r4-p1-2', unitId: 'g5-review-4', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Review 4 · Ex 1', page: 132, num: 2, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['fantastic', 'peaceful', 'beautiful', 'national'], correctIndex: 0, grammarPoint: 'Word Stress (Review 4)', explanationVi: "fan'tastic (-ic) nhấn âm 2; 'peaceful, 'beautiful, 'national nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-r4-p1-3', unitId: 'g5-review-4', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Review 4 · Ex 1', page: 132, num: 3, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['tortoise', 'bicycle', 'opera', 'aquarium'], correctIndex: 3, grammarPoint: 'Word Stress (Review 4)', explanationVi: "a'quarium nhấn âm 2; 'tortoise, 'bicycle, 'opera nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-r4-p1-4', unitId: 'g5-review-4', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Review 4 · Ex 1', page: 132, num: 4, instruction: 'Chọn từ có trọng âm chính KHÁC với các từ còn lại.', questionText: 'Which word has a different main stress position?', options: ['guitar', 'river', 'mountain', 'island'], correctIndex: 0, grammarPoint: 'Word Stress (Review 4)', explanationVi: "gui'tar nhấn âm 2; 'river, 'mountain, 'island nhấn âm 1." }),
  wbMcq({ id: 'g5-wbt2-r4-p1-5', unitId: 'g5-review-4', part: 'phonetics', skillId: 'phonics', exerciseLabel: 'Review 4 · Ex 1', page: 132, num: 5, instruction: 'Chọn câu có ngữ điệu LÊN GIỌNG (↗) ở cuối câu.', questionText: 'Which sentence ends with RISING intonation (↗)?', options: ["It's cool in autumn.", 'How far is it from Ha Noi to Hue?', 'Can I get there by bicycle?', 'Where are you going to visit?'], correctIndex: 2, grammarPoint: 'Intonation Synthesis (Review 4)', explanationVi: 'Can I get there by bicycle? là câu hỏi Yes/No → lên giọng ↗; 3 câu còn lại xuống giọng ↘.' }),

  // Review 4 Illustrated Picture Match & Q-A Match
  wbMatch({
    id: 'g5-wbt2-r4-e5',
    unitId: 'g5-review-4',
    part: 'review',
    exerciseLabel: 'Review 4 · Ex 5',
    page: 135,
    num: 1,
    instruction: 'Quan sát hình ảnh minh họa và nối đúng từ vựng Units 16–20.',
    questionText: 'Match each picture with the correct word or phrase.',
    pairs: [
      { leftText: '1', leftImageAsset: 'jumper', rightLetter: 'A', rightText: 'Jumper' },
      { leftText: '2', leftImageAsset: 'tortoise', rightLetter: 'B', rightText: 'Tortoise' },
      { leftText: '3', leftImageAsset: 'by bicycle', rightLetter: 'C', rightText: 'By bicycle' },
      { leftText: '4', leftImageAsset: 'waterfall', rightLetter: 'D', rightText: 'Waterfall' },
      { leftText: '5', leftImageAsset: 'aquarium', rightLetter: 'E', rightText: 'Aquarium' },
      { leftText: '6', leftImageAsset: 'eco-farm', rightLetter: 'F', rightText: 'Eco-farm' },
    ],
    explanationVi: '1-Jumper, 2-Tortoise, 3-By bicycle, 4-Waterfall, 5-Aquarium, 6-Eco-farm.',
  }),
  wbMatch({
    id: 'g5-wbt2-r4-e8',
    unitId: 'g5-review-4',
    part: 'review',
    exerciseLabel: 'Review 4 · Ex 8',
    page: 137,
    num: 1,
    instruction: 'Nối câu hỏi (cột trái) với câu trả lời tương ứng (cột phải) tổng hợp Units 16–20.',
    questionText: 'Match each question with the right answer.',
    pairs: [
      { leftText: "1. How's the weather in Ha Noi in winter?", rightLetter: 'A', rightText: "It's cold and windy." },
      { leftText: '2. How did the crow sing?', rightLetter: 'B', rightText: 'She sang beautifully.' },
      { leftText: '3. How can I get to Hoan Kiem Lake?', rightLetter: 'C', rightText: 'You can get there on foot.' },
      { leftText: '4. What do you think of Hoi An Old Town?', rightLetter: 'D', rightText: "I think it's peaceful." },
      { leftText: '5. How far is it from Da Nang to Hoi An?', rightLetter: 'E', rightText: "It's about 29 kilometres." },
      { leftText: '6. What are you going to do this summer?', rightLetter: 'F', rightText: "I'm going to join a guitar club." },
    ],
    explanationVi: 'Nối đúng 6 mẫu câu trọng tâm của Học kỳ 2 (Units 16–20).',
  }),

  // Review 4 Grammar, Reading & Writing
  wbMcq({ id: 'g5-wbt2-r4-e9-1', unitId: 'g5-review-4', part: 'review', exerciseLabel: 'Review 4 · Ex 9', page: 138, num: 1, instruction: 'Chọn đáp án đúng nhất.', questionText: 'What is the distance ___ Ha Noi ___ Ba Be Lake?', options: ['from - to', 'between - and', 'at - to', 'on - in'], correctIndex: 1, explanationVi: 'What is the distance between A and B?' }),
  wbMcq({ id: 'g5-wbt2-r4-e9-2', unitId: 'g5-review-4', part: 'review', exerciseLabel: 'Review 4 · Ex 9', page: 138, num: 2, instruction: 'Chọn đáp án đúng nhất.', questionText: 'My sister ___ going to practise swimming this summer.', options: ['am', 'are', 'is', 'will'], correctIndex: 2, explanationVi: 'Chủ ngữ số ít "My sister" → is going to.' }),
  wbTrueFalse({ id: 'g5-wbt2-r4-r1-1', unitId: 'g5-review-4', part: 'review', exerciseLabel: 'Review 4 · Reading', page: 138, num: 1, passageId: 'g5-wbt2-p-r4-r1', statement: 'Linh’s family travelled to Hue by train last spring.', isTrue: true, explanationVi: 'Đúng (T): Mùa xuân trước họ đi Huế bằng tàu hỏa.' }),
  wbTrueFalse({ id: 'g5-wbt2-r4-r1-2', unitId: 'g5-review-4', part: 'review', exerciseLabel: 'Review 4 · Reading', page: 138, num: 2, passageId: 'g5-wbt2-p-r4-r1', statement: 'Ba Be Lake is about 230 kilometres from Ha Noi.', isTrue: true, explanationVi: 'Đúng (T): Hồ Ba Bể cách Hà Nội khoảng 230 km.' }),
  wbWordReorder({ id: 'g5-wbt2-r4-w1', unitId: 'g5-review-4', part: 'review', exerciseLabel: 'Review 4 · Writing', page: 140, num: 1, tokens: ['What', 'is', 'the', 'distance', 'between', 'Ha', 'Noi', 'and', 'Hue?'], answers: ['What is the distance between Ha Noi and Hue?'], explanationVi: 'What is the distance between Ha Noi and Hue?' }),
  wbWordReorder({ id: 'g5-wbt2-r4-w2', unitId: 'g5-review-4', part: 'review', exerciseLabel: 'Review 4 · Writing', page: 140, num: 2, tokens: ['She', 'is', 'going', 'to', 'visit', 'Dam', 'Sen', 'Aquarium', 'this', 'summer.'], answers: ['She is going to visit Dam Sen Aquarium this summer.'], explanationVi: 'She is going to visit Dam Sen Aquarium this summer.' }),
];

export const G5_WBT2_U19_R4_PASSAGES: PassageItem[] = RAW_PASSAGES.map((p) => ({
  ...p,
  grade: 5 as const,
  sourceDocument: DOC,
}));

export const G5_WBT2_U19_R4_QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q) => ({
  ...q,
  grade: 5 as const,
  sourceDocument: DOC,
}));
