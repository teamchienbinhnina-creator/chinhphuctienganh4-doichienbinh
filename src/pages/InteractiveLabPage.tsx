import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Cake,
  CalendarDays,
  Clock,
  Headphones,
  Plane,
  Play,
  Puzzle,
  Search,
  TrainFront,
} from 'lucide-react';
import type { AppRoute, SimulationId } from '../types/curriculum';
import { useGame } from '../game-engine/GameContext';
import { soundService } from '../services/soundService';
import { TimeWorkshopSim } from '../simulations/TimeWorkshopSim';
import { SentenceTrainSim } from '../simulations/SentenceTrainSim';
import { WordBuilderSim } from '../simulations/WordBuilderSim';
import { GrammarDetectiveSim } from '../simulations/GrammarDetectiveSim';
import { TimetableBuilderSim } from '../simulations/TimetableBuilderSim';
import { BirthdayPartySim } from '../simulations/BirthdayPartySim';
import { BuildYourSchoolSim } from '../simulations/BuildYourSchoolSim';
import { HolidayAdventureSim } from '../simulations/HolidayAdventureSim';
import { VocabFlashcardsSim } from '../simulations/VocabFlashcardsSim';
import { ListeningSpeakingSim } from '../simulations/ListeningSpeakingSim';

interface InteractiveLabPageProps {
  initialSimId?: SimulationId;
  onNavigate: (route: AppRoute) => void;
}

interface SimCatalogItem {
  id: SimulationId;
  number: string;
  title: string;
  subtitleVi: string;
  unitLabel: string;
  objectiveVi: string;
  controlsVi: string;
  accent: string;
  icon: React.ReactNode;
}

const SIM_CATALOG: SimCatalogItem[] = [
  {
    id: 'time-workshop',
    number: '01',
    title: 'Time Workshop',
    subtitleVi: 'Xưởng đồng hồ kim kéo thả',
    unitLabel: 'Unit 2 · Time & Routines',
    objectiveVi: 'Kéo thả kim giờ/phút chính xác và đọc giờ Tiếng Anh chuẩn.',
    controlsVi: 'Kéo thả · Chạm · Phím mũi tên',
    accent: 'from-[#38BDF8] to-[#0284C7]',
    icon: <Clock className="w-6 h-6 text-white" />,
  },
  {
    id: 'sentence-train',
    number: '02',
    title: 'Sentence Train',
    subtitleVi: 'Đoàn tàu ghép câu',
    unitLabel: 'Units 1–10 · Word Order',
    objectiveVi: 'Nối toa tàu từ vựng đúng trật tự câu hỏi và câu khẳng định.',
    controlsVi: 'Kéo thả · Chạm · Phím 1–9',
    accent: 'from-[#7C3AED] to-[#5B21B6]',
    icon: <TrainFront className="w-6 h-6 text-white" />,
  },
  {
    id: 'word-builder',
    number: '03',
    title: 'Word Builder',
    subtitleVi: 'Xếp khối chữ cái',
    unitLabel: 'Units 1–10 · Spelling',
    objectiveVi: 'Ghép chữ cái chuẩn chính tả tên nước, tháng, môn học và địa điểm.',
    controlsVi: 'Kéo thả · Chạm · Gõ A–Z',
    accent: 'from-[#FB923C] to-[#EA580C]',
    icon: <Puzzle className="w-6 h-6 text-white" />,
  },
  {
    id: 'grammar-detective',
    number: '04',
    title: 'Grammar Detective',
    subtitleVi: 'Thám tử tìm & sửa lỗi',
    unitLabel: 'Units 1–10 · Grammar',
    objectiveVi: 'Soi kính lúp phát hiện từ sai ngữ pháp và sửa hoặc xóa từ thừa.',
    controlsVi: 'Chạm · Mũi tên ←/→ · Gõ sửa',
    accent: 'from-[#F43F5E] to-[#BE123C]',
    icon: <Search className="w-6 h-6 text-white" />,
  },
  {
    id: 'timetable-builder',
    number: '05',
    title: 'Timetable Builder',
    subtitleVi: 'Sắp xếp thời khóa biểu',
    unitLabel: 'Unit 7 · Our Timetables',
    objectiveVi: 'Đọc/nghe gợi ý Tiếng Anh rồi xếp môn học vào bảng Thứ 2–Thứ 6.',
    controlsVi: 'Kéo thả · Chạm · Phím 1–6',
    accent: 'from-[#0EA5E9] to-[#0369A1]',
    icon: <CalendarDays className="w-6 h-6 text-white" />,
  },
  {
    id: 'birthday-party',
    number: '06',
    title: 'Birthday Party',
    subtitleVi: 'Tiệc sinh nhật gọi món',
    unitLabel: 'Unit 4 · Food & Drinks',
    objectiveVi: 'Hiểu câu gọi món "I want some..." và bày đúng đồ ăn, thức uống.',
    controlsVi: 'Chạm · Phím 1–8 · Enter',
    accent: 'from-[#EC4899] to-[#BE185D]',
    icon: <Cake className="w-6 h-6 text-white" />,
  },
  {
    id: 'build-your-school',
    number: '07',
    title: 'Build Your School',
    subtitleVi: 'Xây dựng & đếm cơ sở vật chất',
    unitLabel: 'Unit 6 · Our School',
    objectiveVi: 'Quan sát mô tả, dựng trường học 3D và chia danh từ số ít/số nhiều.',
    controlsVi: 'Chạm · Nút +/– · Bàn phím',
    accent: 'from-[#22C55E] to-[#15803D]',
    icon: <Building2 className="w-6 h-6 text-white" />,
  },
  {
    id: 'holiday-adventure',
    number: '08',
    title: 'Holiday Adventure',
    subtitleVi: 'Phiêu lưu was/were & địa điểm',
    unitLabel: 'Unit 10 · Summer Holidays',
    objectiveVi: 'Ghim đúng địa điểm trên bản đồ, chia was/were và giới từ on/at/in.',
    controlsVi: 'Chạm bản đồ · Nút chọn',
    accent: 'from-[#14B8A6] to-[#0F766E]',
    icon: <Plane className="w-6 h-6 text-white" />,
  },
  {
    id: 'vocab-flashcards',
    number: '09',
    title: 'Vocabulary Flashcards',
    subtitleVi: 'Thẻ lật từ vựng 3D & IPA',
    unitLabel: 'Units 1–10 · Wordlist',
    objectiveVi: 'Ôn từ vựng kèm IPA, giọng đọc 1x/chậm và kiểm tra nghĩa nhanh.',
    controlsVi: 'Space lật · ←/→ · R nghe',
    accent: 'from-[#F59E0B] to-[#D97706]',
    icon: <BookOpen className="w-6 h-6 text-white" />,
  },
  {
    id: 'listening-speaking',
    number: '10',
    title: 'Listening & Speaking Studio',
    subtitleVi: 'Phòng luyện Nghe & Nói',
    unitLabel: 'Units 1–10 · Audio Studio',
    objectiveVi: 'Nghe chọn đáp án/chép chính tả và đọc to mẫu câu theo giọng chuẩn.',
    controlsVi: 'Loa 1x/0.78x · Micro cục bộ',
    accent: 'from-[#9333EA] to-[#6B21A8]',
    icon: <Headphones className="w-6 h-6 text-white" />,
  },
];

export const InteractiveLabPage: React.FC<InteractiveLabPageProps> = ({
  initialSimId,
  onNavigate,
}) => {
  const { progress } = useGame();
  const [activeSim, setActiveSim] = useState<SimulationId | null>(initialSimId || null);

  useEffect(() => {
    setActiveSim(initialSimId || null);
  }, [initialSimId]);

  const simAttemptsSummary = useMemo(() => {
    const simAttempts = progress.attemptsHistory.filter((a) => a.questionId.startsWith('sim-'));
    const ok = simAttempts.filter((a) => a.isCorrect).length;
    return { total: simAttempts.length, ok };
  }, [progress.attemptsHistory]);

  const activeMeta = SIM_CATALOG.find((s) => s.id === activeSim);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              if (activeSim) {
                setActiveSim(null);
              } else {
                onNavigate({ page: 'hub' });
              }
            }}
            className="text-sm font-bold text-[#0284C7] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {activeSim ? 'Quay lại danh sách 10 Mô phỏng' : 'Quay lại Adventure Hub'}
          </button>
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900">
            {activeMeta ? `${activeMeta.number}. ${activeMeta.title} — ${activeMeta.subtitleVi}` : 'Phòng Mô Phỏng Tương Tác (10 Interactive Labs)'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-semibold max-w-3xl">
            {activeMeta
              ? `${activeMeta.unitLabel} · Hỗ trợ chuột, cảm ứng và bàn phím. Không bắt làm lại từ đầu khi sai; kết quả tự động lưu vào Sổ tay câu sai & Báo cáo học tập.`
              : '10 mô phỏng giáo dục tương tác phong cách hoạt hình 3D bám sát Tiếng Anh 4 Global Success. Mọi bài làm đều đồng bộ với Question Engine, Sổ tay câu sai và Báo cáo học tập.'}
          </p>
        </div>

        <div className="text-left sm:text-right text-xs font-bold text-slate-600 tabular-nums space-y-0.5">
          <div className="text-[#7C3AED] font-extrabold text-sm">
            Phase 4 · 10 / 10 Mô phỏng sẵn sàng
          </div>
          <div>
            Lượt nhiệm vụ mô phỏng: {simAttemptsSummary.total} · Đúng {simAttemptsSummary.ok}
          </div>
        </div>
      </div>

      {/* Active Simulation Quick Switcher Bar */}
      {activeSim && (
        <div className="bg-white p-2 rounded-2xl border-2 border-slate-200 overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            {SIM_CATALOG.map((item) => {
              const selected = activeSim === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setActiveSim(item.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                    selected
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  {item.number}. {item.title}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Content: Either Active Simulation Stage or 10-Lab Gallery */}
      {activeSim ? (
        <section className="quest-card p-5 sm:p-7">
          {activeSim === 'time-workshop' && <TimeWorkshopSim />}
          {activeSim === 'sentence-train' && <SentenceTrainSim />}
          {activeSim === 'word-builder' && <WordBuilderSim />}
          {activeSim === 'grammar-detective' && <GrammarDetectiveSim />}
          {activeSim === 'timetable-builder' && <TimetableBuilderSim />}
          {activeSim === 'birthday-party' && <BirthdayPartySim />}
          {activeSim === 'build-your-school' && <BuildYourSchoolSim />}
          {activeSim === 'holiday-adventure' && <HolidayAdventureSim />}
          {activeSim === 'vocab-flashcards' && <VocabFlashcardsSim />}
          {activeSim === 'listening-speaking' && <ListeningSpeakingSim />}
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SIM_CATALOG.map((item) => (
            <div
              key={item.id}
              className="quest-card p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.accent} flex items-center justify-center shadow-md shrink-0`}
                  >
                    {item.icon}
                  </div>
                  <div className="text-right text-xs font-bold text-slate-500">
                    <div className="font-extrabold text-[#0284C7]">{item.unitLabel}</div>
                    <div>{item.controlsVi}</div>
                  </div>
                </div>

                <div>
                  <h2 className="text-xl font-display font-extrabold text-slate-900 leading-snug">
                    {item.number}. {item.title}
                  </h2>
                  <div className="text-xs font-bold text-slate-500">{item.subtitleVi}</div>
                </div>

                <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                  {item.objectiveVi}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setActiveSim(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="btn-3d btn-3d-sky w-full py-2.5 text-sm whitespace-nowrap"
              >
                <Play className="w-4 h-4" />
                Mở mô phỏng
              </button>
            </div>
          ))}
        </section>
      )}
    </div>
  );
};
