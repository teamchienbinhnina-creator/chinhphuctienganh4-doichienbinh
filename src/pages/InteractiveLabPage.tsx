import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AudioWaveform,
  Building2,
  Cake,
  CalendarDays,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Plane,
  Play,
  ShoppingBag,
  Tent,
} from 'lucide-react';
import type { AppRoute, SimulationId } from '../types/curriculum';
import { getExploredSimLabsCount } from '../data/gamificationCatalog';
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
import { CityDirectionsSim } from '../simulations/CityDirectionsSim';
import { ShoppingCentreSim } from '../simulations/ShoppingCentreSim';
import { SummerCampSim } from '../simulations/SummerCampSim';

interface InteractiveLabPageProps {
  initialSimId?: SimulationId;
  onNavigate: (route: AppRoute) => void;
}

interface SimCatalogItem {
  id: SimulationId;
  number: string;
  semester: 'hk1' | 'hk2';
  titleVi: string;
  shortLabelVi: string;
  unitLabelVi: string;
  unitId: string;
  objectiveVi: string;
  eventPrefix: string;
  accent: string;
  icon: React.ReactNode;
}

/**
 * Option A Streamlined Catalog: 8 high-value contextual simulations tied directly
 * to authentic Global Success Grade 4 units (5 HK1 + 3 HK2).
 */
const SIM_CATALOG: SimCatalogItem[] = [
  {
    id: 'time-workshop',
    number: '01',
    semester: 'hk1',
    titleVi: 'Xưởng đồng hồ kim',
    shortLabelVi: 'Đồng hồ (U2)',
    unitLabelVi: 'HK1 · Unit 2 · Thời gian & Sinh hoạt',
    unitId: 'unit-2',
    objectiveVi: 'Kéo xoay kim giờ, kim phút và viết giờ bằng tiếng Anh chuẩn.',
    eventPrefix: 'q:sim-time-workshop:',
    accent: 'from-[#38BDF8] to-[#0284C7]',
    icon: <Clock className="w-5 h-5 text-white" />,
  },
  {
    id: 'birthday-party',
    number: '02',
    semester: 'hk1',
    titleVi: 'Tiệc sinh nhật gọi món',
    shortLabelVi: 'Sinh nhật (U4)',
    unitLabelVi: 'HK1 · Unit 4 · Đồ ăn & Thức uống',
    unitId: 'unit-4',
    objectiveVi: 'Hiểu mẫu câu “I want some...” và bày đúng món ăn, đồ uống lên bàn tiệc.',
    eventPrefix: 'q:sim-birthday-party:',
    accent: 'from-[#EC4899] to-[#BE185D]',
    icon: <Cake className="w-5 h-5 text-white" />,
  },
  {
    id: 'build-your-school',
    number: '03',
    semester: 'hk1',
    titleVi: 'Xây dựng trường học',
    shortLabelVi: 'Trường học (U6)',
    unitLabelVi: 'HK1 · Unit 6 · Cơ sở trường học',
    unitId: 'unit-6',
    objectiveVi: 'Dựng phòng học, sân chơi theo mô tả và chia danh từ số ít, số nhiều.',
    eventPrefix: 'q:sim-build-your-school:',
    accent: 'from-[#22C55E] to-[#15803D]',
    icon: <Building2 className="w-5 h-5 text-white" />,
  },
  {
    id: 'timetable-builder',
    number: '04',
    semester: 'hk1',
    titleVi: 'Sắp xếp thời khóa biểu',
    shortLabelVi: 'Thời khóa biểu (U7)',
    unitLabelVi: 'HK1 · Unit 7 · Các môn học',
    unitId: 'unit-7',
    objectiveVi: 'Đọc và nghe gợi ý tiếng Anh rồi xếp môn học vào bảng Thứ 2–Thứ 6.',
    eventPrefix: 'q:sim-timetable-builder:',
    accent: 'from-[#0EA5E9] to-[#0369A1]',
    icon: <CalendarDays className="w-5 h-5 text-white" />,
  },
  {
    id: 'holiday-adventure',
    number: '05',
    semester: 'hk1',
    titleVi: 'Phiêu lưu kỳ nghỉ hè',
    shortLabelVi: 'Kỳ nghỉ hè (U10)',
    unitLabelVi: 'HK1 · Unit 10 · Quá khứ was / were',
    unitId: 'unit-10',
    objectiveVi: 'Ghim địa điểm trên bản đồ, chia was/were và chọn đúng giới từ on/at/in.',
    eventPrefix: 'q:sim-holiday-adventure:',
    accent: 'from-[#14B8A6] to-[#0F766E]',
    icon: <Plane className="w-5 h-5 text-white" />,
  },
  {
    id: 'city-directions',
    number: '06',
    semester: 'hk2',
    titleVi: 'Bản đồ Thành phố & Biển báo',
    shortLabelVi: 'Chỉ đường (U17)',
    unitLabelVi: 'HK2 · Unit 17 · In the city',
    unitId: 'unit-17',
    objectiveVi: 'Đọc biển báo giao thông và bấm nút chỉ đường đi thẳng, rẽ trái/phải đến đúng cửa hàng.',
    eventPrefix: 'sim-city-directions-',
    accent: 'from-[#6366F1] to-[#4338CA]',
    icon: <MapPin className="w-5 h-5 text-white" />,
  },
  {
    id: 'shopping-centre',
    number: '07',
    semester: 'hk2',
    titleVi: 'Trung tâm Mua sắm & Thu ngân',
    shortLabelVi: 'Mua sắm (U18)',
    unitLabelVi: 'HK2 · Unit 18 · At the shopping centre',
    unitId: 'unit-18',
    objectiveVi: 'Định vị cửa hàng với near/behind/opposite/between và trả tiền Việt Nam Đồng đúng giá.',
    eventPrefix: 'sim-shopping-centre-',
    accent: 'from-[#F59E0B] to-[#D97706]',
    icon: <ShoppingBag className="w-5 h-5 text-white" />,
  },
  {
    id: 'summer-camp',
    number: '08',
    semester: 'hk2',
    titleVi: 'Trại Hè & Hiện tại Tiếp diễn',
    shortLabelVi: 'Trại hè (U20)',
    unitLabelVi: 'HK2 · Unit 20 · At summer camp',
    unitId: 'unit-20',
    objectiveVi: 'Chọn hoạt động tại khu cắm trại và ghép chuẩn câu is/are + V-ing.',
    eventPrefix: 'sim-summer-camp-',
    accent: 'from-[#10B981] to-[#047857]',
    icon: <Tent className="w-5 h-5 text-white" />,
  },
];

export const InteractiveLabPage: React.FC<InteractiveLabPageProps> = ({
  initialSimId,
  onNavigate,
}) => {
  const { progress } = useGame();
  const { isUnitVisible, isGuestMode, siteConfig } = useAdmin();
  const [lockedLabPromptTitle, setLockedLabPromptTitle] = useState<string | null>(null);

  const isSimAllowed = (item: SimCatalogItem): boolean => {
    return isUnitVisible(item.unitId);
  };

  const displaySims = useMemo(() => {
    const hiddenUnitsForMembers = new Set(
      Array.isArray(siteConfig.hiddenUnitIds) ? siteConfig.hiddenUnitIds : []
    );
    return SIM_CATALOG.filter((item) => {
      if (isSimAllowed(item)) return true;
      if (isGuestMode) {
        if (hiddenUnitsForMembers.has(item.unitId)) return false;
        return true;
      }
      return false;
    });
  }, [isUnitVisible, isGuestMode, siteConfig.hiddenUnitIds]);

  const initialAllowedSim = useMemo(() => {
    if (!initialSimId) return null;
    const found = SIM_CATALOG.find((s) => s.id === initialSimId);
    if (!found) return initialSimId; // allow legacy deep-links gracefully
    return isSimAllowed(found) ? initialSimId : null;
  }, [initialSimId, isUnitVisible]);

  const [activeSim, setActiveSim] = useState<SimulationId | null>(initialAllowedSim);

  useEffect(() => {
    setActiveSim(initialAllowedSim);
  }, [initialAllowedSim]);

  const exploredCount = useMemo(() => getExploredSimLabsCount(progress), [progress]);

  const labProgressMap = useMemo(() => {
    const map: Record<string, number> = {};
    SIM_CATALOG.forEach((item) => {
      const count = progress.awardedEventIds.filter((ev) =>
        ev.startsWith(item.eventPrefix)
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
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Header */}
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
              Danh sách 8 Mô phỏng
            </button>
            <span aria-hidden="true" className="text-slate-300 hidden sm:inline">
              |
            </span>
            <h1 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 truncate">
              {activeMeta.number}. {activeMeta.titleVi}
            </h1>
            <span className="text-xs font-bold text-slate-500 whitespace-nowrap">
              {activeMeta.unitLabelVi}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'adventure-map', selectedUnitId: activeMeta.unitId });
            }}
            className="text-xs font-extrabold text-[#0284C7] hover:underline whitespace-nowrap cursor-pointer"
          >
            Về bài học Unit {activeMeta.unitId.replace('unit-', '')} →
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate({ page: 'phonics-studio' });
              }}
              className="text-sm font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Về Phòng Phonics &amp; Ngữ âm
            </button>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
              8 Mô Phỏng Ngữ Cảnh Theo Unit (HK1 &amp; HK2)
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 font-semibold">
              Các góc thực hành tương tác thực tế (đồng hồ, tiệc sinh nhật, bản đồ thành phố, quầy thu ngân, trại hè) gắn trực tiếp với từng Unit SGK Global Success 4.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'phonics-studio' });
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs sm:text-sm font-extrabold text-[#0369A1] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
          >
            <AudioWaveform className="w-4 h-4" />
            <span>Mở Phòng Phonics &amp; Trọng âm</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Active Simulation Quick Switcher: Clean 2x4 Grid */}
      {activeSim && (
        <div className="bg-white p-2 rounded-2xl border-2 border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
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
                    setLockedLabPromptTitle(`Mô phỏng: ${item.titleVi} (${item.unitLabelVi})`);
                    return;
                  }
                  openLab(item.id);
                }}
                className={`px-2.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap flex items-center justify-between gap-1.5 transition-colors ${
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

      {/* Main Content */}
      {activeSim ? (
        <section className="quest-card p-4 sm:p-6">
          {activeSim === 'time-workshop' && <TimeWorkshopSim />}
          {activeSim === 'birthday-party' && <BirthdayPartySim />}
          {activeSim === 'build-your-school' && <BuildYourSchoolSim />}
          {activeSim === 'timetable-builder' && <TimetableBuilderSim />}
          {activeSim === 'holiday-adventure' && <HolidayAdventureSim />}
          {activeSim === 'city-directions' && <CityDirectionsSim />}
          {activeSim === 'shopping-centre' && <ShoppingCentreSim />}
          {activeSim === 'summer-camp' && <SummerCampSim />}
          {/* Legacy deep-link support */}
          {activeSim === 'sentence-train' && <SentenceTrainSim />}
          {activeSim === 'word-builder' && <WordBuilderSim />}
          {activeSim === 'grammar-detective' && <GrammarDetectiveSim />}
          {activeSim === 'vocab-flashcards' && <VocabFlashcardsSim />}
          {activeSim === 'listening-speaking' && <ListeningSpeakingSim />}
        </section>
      ) : (
        <div className="space-y-4">
          <div className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums">
            Đã trải nghiệm <strong className="text-[#0284C7]">{Math.min(8, exploredCount)}/8</strong> góc mô phỏng ngữ cảnh · 5 góc Học kỳ 1 &amp; 3 góc Học kỳ 2
          </div>
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {displaySims.map((item) => {
              const allowed = isSimAllowed(item);
              const doneCount = labProgressMap[item.id] || 0;
              const explored = doneCount > 0;
              const handleSelectItem = () => {
                if (!allowed) {
                  soundService.playClick();
                  setLockedLabPromptTitle(`Mô phỏng: ${item.titleVi} (${item.unitLabelVi})`);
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
                        <span aria-hidden="true" className="text-slate-400">
                          ·
                        </span>
                        {!allowed ? (
                          <span className="text-amber-700 inline-flex items-center gap-1 font-extrabold">
                            <Lock className="w-3 h-3 shrink-0" />
                            Dành cho Thành viên
                          </span>
                        ) : explored ? (
                          <span className="text-emerald-700 inline-flex items-center gap-1 tabular-nums">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Đã hoàn thành {doneCount} nhiệm vụ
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

                      <p className="text-xs font-medium text-slate-600 leading-snug line-clamp-2">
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
        </div>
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
