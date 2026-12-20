import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Cake,
  CalendarDays,
  CheckCircle2,
  Clock,
  Headphones,
  Lock,
  Plane,
  Play,
  Puzzle,
  Search,
  TrainFront,
} from 'lucide-react';
import type { AppRoute, SimulationId } from '../types/curriculum';
import { getExploredSimLabsCount } from '../data/gamificationCatalog';
import { ALL_20_UNITS } from '../data/hk2Units';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { GuestLockedFeatureModal } from '../components/GuestLockedFeatureModal';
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
  titleVi: string;
  shortLabelVi: string;
  unitLabelVi: string;
  unitId?: string;
  objectiveVi: string;
  eventPrefix: string;
  extraEventPrefix?: string;
  accent: string;
  icon: React.ReactNode;
}

const SIM_CATALOG: SimCatalogItem[] = [
  {
    id: 'time-workshop',
    number: '01',
    titleVi: 'Xưởng đồng hồ kim',
    shortLabelVi: 'Đồng hồ',
    unitLabelVi: 'Unit 2 · Thời gian & Sinh hoạt',
    unitId: 'unit-2',
    objectiveVi: 'Kéo xoay kim giờ, kim phút và viết giờ bằng tiếng Anh chuẩn.',
    eventPrefix: 'q:sim-time-workshop:',
    accent: 'from-[#38BDF8] to-[#0284C7]',
    icon: <Clock className="w-5 h-5 text-white" />,
  },
  {
    id: 'sentence-train',
    number: '02',
    titleVi: 'Đoàn tàu ghép câu',
    shortLabelVi: 'Ghép câu',
    unitLabelVi: 'Unit 1–20 · Sắp xếp câu',
    objectiveVi: 'Nối các toa tàu từ vựng thành câu hỏi và câu khẳng định đúng trật tự.',
    eventPrefix: 'q:sim-sentence-train:',
    accent: 'from-[#7C3AED] to-[#5B21B6]',
    icon: <TrainFront className="w-5 h-5 text-white" />,
  },
  {
    id: 'word-builder',
    number: '03',
    titleVi: 'Xếp khối chữ cái',
    shortLabelVi: 'Xếp chữ',
    unitLabelVi: 'Unit 1–20 · Chính tả từ vựng',
    objectiveVi: 'Ghép chữ cái chuẩn chính tả tên quốc gia, tháng, môn học và địa điểm.',
    eventPrefix: 'q:sim-word-builder:',
    accent: 'from-[#FB923C] to-[#EA580C]',
    icon: <Puzzle className="w-5 h-5 text-white" />,
  },
  {
    id: 'grammar-detective',
    number: '04',
    titleVi: 'Thám tử tìm & sửa lỗi',
    shortLabelVi: 'Sửa lỗi',
    unitLabelVi: 'Unit 1–20 · Ngữ pháp',
    objectiveVi: 'Soi kính lúp phát hiện từ sai ngữ pháp rồi sửa đúng hoặc bỏ từ thừa.',
    eventPrefix: 'q:sim-grammar-detective:',
    accent: 'from-[#F43F5E] to-[#BE123C]',
    icon: <Search className="w-5 h-5 text-white" />,
  },
  {
    id: 'timetable-builder',
    number: '05',
    titleVi: 'Sắp xếp thời khóa biểu',
    shortLabelVi: 'Thời khóa biểu',
    unitLabelVi: 'Unit 7 · Các môn học',
    unitId: 'unit-7',
    objectiveVi: 'Đọc và nghe gợi ý tiếng Anh rồi xếp môn học vào bảng Thứ 2–Thứ 6.',
    eventPrefix: 'q:sim-timetable-builder:',
    accent: 'from-[#0EA5E9] to-[#0369A1]',
    icon: <CalendarDays className="w-5 h-5 text-white" />,
  },
  {
    id: 'birthday-party',
    number: '06',
    titleVi: 'Tiệc sinh nhật gọi món',
    shortLabelVi: 'Sinh nhật',
    unitLabelVi: 'Unit 4 · Đồ ăn & Thức uống',
    unitId: 'unit-4',
    objectiveVi: 'Hiểu mẫu câu “I want some...” và bày đúng món ăn, đồ uống lên bàn tiệc.',
    eventPrefix: 'q:sim-birthday-party:',
    accent: 'from-[#EC4899] to-[#BE185D]',
    icon: <Cake className="w-5 h-5 text-white" />,
  },
  {
    id: 'build-your-school',
    number: '07',
    titleVi: 'Xây dựng trường học',
    shortLabelVi: 'Trường học',
    unitLabelVi: 'Unit 6 · Cơ sở trường học',
    unitId: 'unit-6',
    objectiveVi: 'Dựng phòng học, sân chơi theo mô tả và chia danh từ số ít, số nhiều.',
    eventPrefix: 'q:sim-build-your-school:',
    accent: 'from-[#22C55E] to-[#15803D]',
    icon: <Building2 className="w-5 h-5 text-white" />,
  },
  {
    id: 'holiday-adventure',
    number: '08',
    titleVi: 'Phiêu lưu kỳ nghỉ hè',
    shortLabelVi: 'Kỳ nghỉ hè',
    unitLabelVi: 'Unit 10 · Quá khứ was / were',
    unitId: 'unit-10',
    objectiveVi: 'Ghim địa điểm trên bản đồ, chia was/were và chọn đúng giới từ on/at/in.',
    eventPrefix: 'q:sim-holiday-adventure:',
    accent: 'from-[#14B8A6] to-[#0F766E]',
    icon: <Plane className="w-5 h-5 text-white" />,
  },
  {
    id: 'vocab-flashcards',
    number: '09',
    titleVi: 'Thẻ lật từ vựng & IPA',
    shortLabelVi: 'Thẻ từ vựng',
    unitLabelVi: 'Unit 1–20 · Ôn nhớ từ',
    objectiveVi: 'Lật thẻ từ vựng kèm phiên âm IPA, nghe đọc chuẩn và tự kiểm tra nghĩa.',
    eventPrefix: 'sim-flashcards-',
    accent: 'from-[#F59E0B] to-[#D97706]',
    icon: <BookOpen className="w-5 h-5 text-white" />,
  },
  {
    id: 'listening-speaking',
    number: '10',
    titleVi: 'Phòng luyện Nghe & Nói',
    shortLabelVi: 'Nghe & Nói',
    unitLabelVi: 'Unit 1–20 · Nghe hiểu & Phát âm',
    objectiveVi: 'Nghe chọn đáp án, chép chính tả và đọc to mẫu câu theo giọng chuẩn.',
    eventPrefix: 'q:sim-listening-studio:',
    extraEventPrefix: 'sim-speak-',
    accent: 'from-[#9333EA] to-[#6B21A8]',
    icon: <Headphones className="w-5 h-5 text-white" />,
  },
];

export const InteractiveLabPage: React.FC<InteractiveLabPageProps> = ({
  initialSimId,
  onNavigate,
}) => {
  const { progress } = useGame();
  const { isUnitVisible, isVocabUnitVisible, isGuestMode, siteConfig } = useAdmin();
  const [lockedLabPromptTitle, setLockedLabPromptTitle] = useState<string | null>(null);

  const hasVisibleVocabUnit = useMemo(
    () => ALL_20_UNITS.some((u) => isVocabUnitVisible(u.id)),
    [isVocabUnitVisible]
  );

  const isSimAllowed = (item: SimCatalogItem): boolean => {
    if (item.unitId && !isUnitVisible(item.unitId)) return false;
    if (item.id === 'vocab-flashcards' && !hasVisibleVocabUnit) return false;
    return true;
  };

  const displaySims = useMemo(() => {
    const hiddenUnitsForMembers = new Set(
      Array.isArray(siteConfig.hiddenUnitIds) ? siteConfig.hiddenUnitIds : []
    );
    return SIM_CATALOG.filter((item) => {
      if (isSimAllowed(item)) return true;
      if (isGuestMode) {
        if (item.unitId && hiddenUnitsForMembers.has(item.unitId)) return false;
        return true;
      }
      return false;
    });
  }, [isUnitVisible, hasVisibleVocabUnit, isGuestMode, siteConfig.hiddenUnitIds]);

  const initialAllowedSim = useMemo(() => {
    if (!initialSimId) return null;
    const found = SIM_CATALOG.find((s) => s.id === initialSimId);
    return found && isSimAllowed(found) ? initialSimId : null;
  }, [initialSimId, isUnitVisible, hasVisibleVocabUnit]);

  const [activeSim, setActiveSim] = useState<SimulationId | null>(initialAllowedSim);

  useEffect(() => {
    setActiveSim(initialAllowedSim);
  }, [initialAllowedSim]);

  const exploredCount = useMemo(() => getExploredSimLabsCount(progress), [progress]);

  const simAttemptsSummary = useMemo(() => {
    const simAttempts = progress.attemptsHistory.filter((a) => a.questionId.startsWith('sim-'));
    const ok = simAttempts.filter((a) => a.isCorrect).length;
    return { total: simAttempts.length, ok };
  }, [progress.attemptsHistory]);

  const labProgressMap = useMemo(() => {
    const map: Record<string, number> = {};
    SIM_CATALOG.forEach((item) => {
      const count = progress.awardedEventIds.filter(
        (ev) =>
          ev.startsWith(item.eventPrefix) ||
          (item.extraEventPrefix ? ev.startsWith(item.extraEventPrefix) : false)
      ).length;
      map[item.id] = count;
    });
    return map;
  }, [progress.awardedEventIds]);

  const activeMeta = SIM_CATALOG.find((s) => s.id === activeSim);

  const openLab = (simId: SimulationId) => {
    soundService.playClick();
    setActiveSim(simId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-4">
      {/* Header: Ultra-compact single row when inside a lab, crisp summary on gallery */}
      {activeMeta ? (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setActiveSim(null);
              }}
              className="text-sm font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              Danh sách 10 Góc
            </button>
            <span aria-hidden="true" className="text-slate-300 hidden sm:inline">|</span>
            <h1 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 truncate">
              {activeMeta.number}. {activeMeta.titleVi}
            </h1>
            <span className="text-xs font-bold text-slate-500 whitespace-nowrap">
              {activeMeta.unitLabelVi}
            </span>
          </div>

          <div className="text-xs font-bold text-slate-600 tabular-nums whitespace-nowrap">
            Đã khám phá <strong className="text-[#7C3AED]">{exploredCount}/10</strong> góc
            <span aria-hidden="true" className="mx-1.5">·</span>
            Đúng <strong className="text-emerald-600">{simAttemptsSummary.ok}</strong>/{simAttemptsSummary.total} lượt
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate({ page: 'hub' });
              }}
              className="text-sm font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Quay lại Trang chủ
            </button>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
              10 Góc Thực Hành Tương Tác
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 font-semibold">
              Tự tay kéo thả, ghép câu, soi lỗi ngữ pháp và luyện nghe – nói trực tiếp theo SGK Global Success 4.
            </p>
          </div>

          <div className="rounded-2xl bg-white border-2 border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 tabular-nums flex items-center gap-3">
            <div>
              Đã khám phá <strong className="text-sm text-[#7C3AED]">{exploredCount}/10</strong> góc
            </div>
            <span aria-hidden="true" className="text-slate-300">|</span>
            <div>
              Đúng <strong className="text-sm text-emerald-600">{simAttemptsSummary.ok}</strong>/{simAttemptsSummary.total} lượt
            </div>
          </div>
        </div>
      )}

      {/* Active Simulation Quick Switcher: Clean 2x5 Grid — Zero Horizontal Scrollbar! */}
      {activeSim && (
        <div className="bg-white p-2 rounded-2xl border-2 border-slate-200 grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {displaySims.map((item) => {
            const allowed = isSimAllowed(item);
            const selected = activeSim === item.id;
            const doneCount = labProgressMap[item.id] || 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (!allowed) {
                    soundService.playClick();
                    setLockedLabPromptTitle(`Góc Thực Hành: ${item.titleVi} (${item.unitLabelVi})`);
                    return;
                  }
                  openLab(item.id);
                }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap flex items-center justify-between gap-1.5 transition-colors ${
                  selected
                    ? 'bg-[#0284C7] text-white shadow-sm'
                    : !allowed
                      ? 'bg-slate-50 text-slate-400 hover:bg-sky-50'
                      : 'bg-slate-50 text-slate-700 hover:bg-sky-50'
                }`}
              >
                <span className="truncate">
                  {item.number}. {item.shortLabelVi}
                </span>
                {!allowed ? (
                  <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                ) : (
                  doneCount > 0 && (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        selected ? 'text-sky-100' : 'text-emerald-600'
                      }`}
                    />
                  )
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Content: Active Simulation Stage OR Balanced 2x5 Horizontal Gallery */}
      {activeSim ? (
        <section className="quest-card p-4 sm:p-6">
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
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {displaySims.map((item) => {
            const allowed = isSimAllowed(item);
            const doneCount = labProgressMap[item.id] || 0;
            const explored = doneCount > 0;
            const handleSelectItem = () => {
              if (!allowed) {
                soundService.playClick();
                setLockedLabPromptTitle(`Góc Thực Hành: ${item.titleVi} (${item.unitLabelVi})`);
                return;
              }
              openLab(item.id);
            };
            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={handleSelectItem}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectItem();
                  }
                }}
                className={`quest-card p-4 flex items-center justify-between gap-3.5 transition-colors cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  allowed
                    ? 'hover:border-sky-300'
                    : 'bg-slate-50 border-slate-200 hover:border-sky-300 opacity-85 hover:opacity-100'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${item.accent} flex items-center justify-center shadow-sm shrink-0 transition-transform ${
                      allowed ? 'group-hover:scale-105' : 'grayscale-[55%] opacity-75'
                    }`}
                  >
                    {item.icon}
                  </div>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs font-bold">
                      <span className={allowed ? 'text-[#0369A1]' : 'text-slate-500'}>
                        {item.unitLabelVi}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">·</span>
                      {!allowed ? (
                        <span className="text-amber-700 inline-flex items-center gap-1 font-extrabold">
                          <Lock className="w-3 h-3 shrink-0" />
                          Dành cho Thành viên
                        </span>
                      ) : explored ? (
                        <span className="text-emerald-700 inline-flex items-center gap-1 tabular-nums">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Đã thực hành ({doneCount})
                        </span>
                      ) : (
                        <span className="text-slate-600">Chưa mở</span>
                      )}
                    </div>

                    <h2
                      className={`text-base sm:text-lg font-display font-extrabold leading-snug truncate ${
                        allowed ? 'text-slate-900' : 'text-slate-700'
                      }`}
                    >
                      {item.number}. {item.titleVi}
                    </h2>

                    <p className="text-xs font-medium text-slate-600 leading-snug line-clamp-1 sm:line-clamp-2">
                      {item.objectiveVi}
                    </p>
                  </div>
                </div>

                {allowed ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectItem();
                    }}
                    className="btn-3d btn-3d-sky px-3.5 py-2 text-xs whitespace-nowrap shrink-0"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {explored ? 'Làm tiếp' : 'Thực hành'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectItem();
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-900 text-amber-200 text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    Thành viên
                  </button>
                )}
              </div>
            );
          })}
        </section>
      )}

      {lockedLabPromptTitle && (
        <GuestLockedFeatureModal
          featureTitle={lockedLabPromptTitle}
          onClose={() => setLockedLabPromptTitle(null)}
        />
      )}
    </div>
  );
};
