import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  BookMarked,
  BookOpenCheck,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Gamepad2,
  Headphones,
  Layers,
  Map,
  NotebookPen,
  Settings,
  Shield,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import type { AppRoute } from '../types/curriculum';
import { GENERATED_IMAGES } from '../data/assets';
import { APPROVED_OFFICIAL_QUESTIONS } from '../data/officialQuestions';
import { EXTENDED_BANK_STATUS } from '../data/extendedQuestions';
import { OFFICIAL_PARTS } from '../data/parts';
import { getLevelInfo, useGame } from '../game-engine/GameContext';
import { AvatarBadge, PetBadge } from '../components/AvatarPetArt';
import { soundService } from '../services/soundService';

interface AdventureHubPageProps {
  onNavigate: (route: AppRoute) => void;
}

interface UpcomingFeature {
  id: string;
  title: string;
  subtitle: string;
  phase: string;
  descriptionVi: string;
  icon: React.ReactNode;
}

export const AdventureHubPage: React.FC<AdventureHubPageProps> = ({ onNavigate }) => {
  const { progress, claimDailyQuest } = useGame();
  const [heroImgError, setHeroImgError] = useState(false);
  const [upcomingModal, setUpcomingModal] = useState<UpcomingFeature | null>(null);

  const lvl = getLevelInfo(progress.xp);
  const readyPartsCount = useMemo(
    () =>
      OFFICIAL_PARTS.filter(
        (p) => p.importPhase === 'PHASE_2_COMPLETE' || p.importPhase === 'PHASE_2_NEEDS_REVIEW'
      ).length,
    []
  );
  const unresolvedMistakesCount = useMemo(
    () => Object.values(progress.mistakes).filter((m) => !m.resolved).length,
    [progress.mistakes]
  );

  const dailyQuests = [
    {
      id: 'dq-answer-5',
      title: 'Khởi động đảo bay: Làm 5 câu hỏi hôm nay',
      current: Math.min(5, progress.dailyQuest.answeredToday),
      target: 5,
      xp: 50,
      gold: 20,
      gems: 1,
    },
    {
      id: 'dq-correct-3',
      title: 'Chiến binh chính xác: Trả lời đúng 3 câu hôm nay',
      current: Math.min(3, progress.dailyQuest.correctToday),
      target: 3,
      xp: 50,
      gold: 25,
      gems: 2,
    },
  ];

  const activeHubModules = [
    {
      id: 'official-review',
      title: 'Đề cương chính thức',
      enSubtitle: 'Official Review · Trọn bộ 25 Parts',
      meta: `${readyPartsCount}/25 Part đã nhập · ${APPROVED_OFFICIAL_QUESTIONS.length} câu APPROVED`,
      accent: 'from-[#38BDF8] to-[#0284C7]',
      icon: <BookOpenCheck className="w-7 h-7 text-white" />,
      route: { page: 'official-review' } as AppRoute,
    },
    {
      id: 'extended-practice',
      title: 'Luyện mở rộng SGK',
      enSubtitle: 'Extended Practice · Global Success 4',
      meta: `${EXTENDED_BANK_STATUS.totalApproved} câu SGK (Level 1–3) · ${EXTENDED_BANK_STATUS.totalPassages} bài đọc · Tách biệt đề cương`,
      accent: 'from-[#14B8A6] to-[#0F766E]',
      icon: <Sparkles className="w-7 h-7 text-white" />,
      route: { page: 'extended-practice' } as AppRoute,
    },
    {
      id: 'adventure-map',
      title: 'Bản đồ khám phá 10 Unit',
      enSubtitle: 'Adventure Map · Floating Islands',
      meta: '10 hòn đảo bay · Đề cương + Luyện mở rộng SGK',
      accent: 'from-[#22C55E] to-[#15803D]',
      icon: <Map className="w-7 h-7 text-white" />,
      route: { page: 'adventure-map' } as AppRoute,
    },
    {
      id: 'skill-training',
      title: 'Luyện theo dạng bài',
      enSubtitle: 'Skill Training · 13 nhóm tương tác',
      meta: 'Ghép chữ, Sắp xếp câu, Đồng hồ, Tranh, Đọc hiểu, Sửa lỗi',
      accent: 'from-[#7C3AED] to-[#5B21B6]',
      icon: <Layers className="w-7 h-7 text-white" />,
      route: { page: 'skill-training' } as AppRoute,
    },
    {
      id: 'vocab-grammar',
      title: 'Từ vựng, IPA & Phonics',
      enSubtitle: 'Vocabulary, Phonics & Grammar Book',
      meta: 'Trọn bộ Unit 1–10 · IPA SGK, Phonics Lesson 3 & Flashcard',
      accent: 'from-[#FB923C] to-[#EA580C]',
      icon: <BookMarked className="w-7 h-7 text-white" />,
      route: { page: 'vocab-grammar' } as AppRoute,
    },
    {
      id: 'mistakes',
      title: 'Sổ tay câu sai',
      enSubtitle: 'Mistake Notebook',
      meta:
        unresolvedMistakesCount > 0
          ? `${unresolvedMistakesCount} câu cần ôn lại ngay`
          : 'Tự động lưu & ôn lại câu làm sai',
      accent: 'from-[#F43F5E] to-[#E11D48]',
      icon: <NotebookPen className="w-7 h-7 text-white" />,
      route: { page: 'mistakes' } as AppRoute,
    },
    {
      id: 'reports',
      title: 'Báo cáo học tập',
      enSubtitle: 'Learning Report & Kiểm duyệt nguồn',
      meta: `${progress.attemptsHistory.length} lượt làm bài · Tách đề chính thức & mở rộng`,
      accent: 'from-[#0EA5E9] to-[#0369A1]',
      icon: <BarChart3 className="w-7 h-7 text-white" />,
      route: { page: 'reports' } as AppRoute,
    },
    {
      id: 'avatar-pet',
      title: 'Tùy chỉnh Avatar & Pet',
      enSubtitle: 'Character & Companion',
      meta: '6 nhân vật Chibi & 4 thú cưng đồng hành',
      accent: 'from-[#A855F7] to-[#7C3AED]',
      icon: <UserCheck className="w-7 h-7 text-white" />,
      route: { page: 'avatar-pet' } as AppRoute,
    },
    {
      id: 'settings',
      title: 'Cài đặt & Sao lưu dữ liệu',
      enSubtitle: 'Settings · JSON Backup',
      meta: 'Âm thanh, giảm chuyển động, xuất/nhập tiến độ',
      accent: 'from-[#64748B] to-[#334155]',
      icon: <Settings className="w-7 h-7 text-white" />,
      route: { page: 'settings' } as AppRoute,
    },
  ];

  const upcomingFeatures: UpcomingFeature[] = [
    {
      id: 'mock-test',
      title: 'Thi thử học kỳ',
      subtitle: 'Mock Test · Phase 4',
      phase: 'Phase 4',
      descriptionVi:
        'Bao gồm Quick Test (10 câu), Mini Test (20 câu), Full Test (30–40 câu), đồng hồ đếm giờ, đánh dấu câu xem lại và chấm điểm sau khi nộp bài. Đang được triển khai sau khi nhập đầy đủ 25 Part ở Phase 2.',
      icon: <ClipboardCheck className="w-6 h-6 text-slate-600" />,
    },
    {
      id: 'listening-speaking',
      title: 'Nghe & Nói',
      subtitle: 'Listening & Speaking · Phase 4',
      phase: 'Phase 4',
      descriptionVi:
        'Các bài Listen and tick/number/choose/write, Phonics và Speaking Cards sử dụng giọng đọc chuẩn English UK/US. Không thu âm hay gửi giọng nói lên máy chủ.',
      icon: <Headphones className="w-6 h-6 text-slate-600" />,
    },
    {
      id: 'hall-of-fame',
      title: 'Đại sảnh vinh danh',
      subtitle: 'Hall of Fame · Phase 5',
      phase: 'Phase 5',
      descriptionVi:
        'Bảng thành tích cá nhân ngay trên thiết bị: huy hiệu hoàn thành 10 Unit, kỷ lục combo và danh hiệu Đội Chiến Binh (không thu thập thông tin cá nhân).',
      icon: <Award className="w-6 h-6 text-slate-600" />,
    },
    {
      id: 'mini-games',
      title: 'Mini Games giáo dục',
      subtitle: '8 trò chơi tương tác · Phase 6',
      phase: 'Phase 6',
      descriptionVi:
        'Rabbit Harvest, English Racing, Treasure Hunt, Space Adventure, Word Puzzle, Golden Bell, Memory Cards và Balloon Pop dùng chung Question Engine và ngân hàng câu hỏi.',
      icon: <Gamepad2 className="w-6 h-6 text-slate-600" />,
    },
    {
      id: 'boss-battle',
      title: 'Boss Battle',
      subtitle: '6 Boss thân thiện · Phase 6',
      phase: 'Phase 6',
      descriptionVi:
        'Chinh phục Word Monster, Clock Robot, Sentence Dragon, Grammar Giant, Reading Wizard và Final Boss (10–20 câu/trận, không bắt làm lại từ đầu khi sai).',
      icon: <Shield className="w-6 h-6 text-slate-600" />,
    },
  ];

  const activeSessionEntries = Object.values(progress.activeSessions);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* HERO SECTION: 2-column balanced showcase */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Floating Islands 3D Hero Visual */}
        <div className="lg:col-span-8 relative rounded-3xl overflow-hidden border-2 border-sky-200 shadow-[0_8px_0_#BAE6FD] min-h-[320px] sm:min-h-[370px] flex flex-col justify-end bg-gradient-to-br from-[#38BDF8] via-[#0EA5E9] to-[#7C3AED]">
          {!heroImgError && (
            <img
              src={GENERATED_IMAGES.heroFloatingIslands}
              alt="Quần đảo bay kỳ diệu English Quest 4 Global Success"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          {/* Measured scrim for crisp text legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/45 to-slate-900/15" />

          <div className="relative z-10 p-6 sm:p-8 space-y-4">
            <div className="text-xs sm:text-sm font-extrabold text-amber-300 tracking-wide">
              GLOBAL SUCCESS – SEMESTER 1 · NĂM HỌC 2026–2027 · ĐỘI CHIẾN BINH
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold text-white leading-tight max-w-2xl">
              Hành Trình Chinh Phục Tiếng Anh Lớp 4
            </h1>
            <p className="text-sm sm:text-base text-sky-100 font-semibold max-w-xl leading-relaxed">
              Khám phá 10 hòn đảo bay diệu kỳ, chinh phục trọn bộ 25 Part đề cương chính thức và rèn kỹ năng với bộ công cụ luyện tập tương tác sinh động.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onNavigate({ page: 'official-review' });
                }}
                className="btn-3d btn-3d-gold px-6 py-3 text-base sm:text-lg whitespace-nowrap"
              >
                <Compass className="w-5 h-5" />
                Luyện Đề cương 25 Part
              </button>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onNavigate({ page: 'adventure-map' });
                }}
                className="btn-3d btn-3d-sky px-5 py-3 text-base whitespace-nowrap"
              >
                <Map className="w-5 h-5" />
                Mở Bản đồ 10 Unit
              </button>
            </div>
          </div>
        </div>

        {/* Right: Hero Companion & Daily Quest Card */}
        <div className="lg:col-span-4 quest-card p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <AvatarBadge avatarId={progress.avatarId} color={progress.avatarColor} size={62} />
                <div>
                  <div className="text-xs font-extrabold text-[#0284C7]">CHIẾN BINH CỦA BẠN</div>
                  <div className="text-xl font-display font-extrabold text-slate-900">
                    Level {lvl.level}
                  </div>
                  <div className="text-sm font-bold text-slate-600">{lvl.titleVi}</div>
                </div>
              </div>
              <PetBadge petId={progress.petId} size={56} mood="idle" />
            </div>

            {/* XP Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 tabular-nums">
                <span>Kinh nghiệm (XP)</span>
                <span>
                  {lvl.currentLevelXp} / {lvl.nextLevelXp} XP
                </span>
              </div>
              <div className="h-3.5 rounded-full bg-slate-100 border border-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] via-[#7C3AED] to-[#FB923C] transition-all duration-300"
                  style={{ width: `${lvl.progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Daily Quests */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-display font-extrabold text-slate-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Nhiệm vụ mỗi ngày (Daily Quest)
              </h2>
            </div>
            <div className="space-y-2.5">
              {dailyQuests.map((q) => {
                const claimed = progress.dailyQuest.claimedIds.includes(q.id);
                const ready = q.current >= q.target && !claimed;
                return (
                  <div
                    key={q.id}
                    className="p-3 rounded-2xl bg-sky-50/70 border border-sky-200/80 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800 leading-snug">{q.title}</span>
                      <span className="text-xs font-extrabold text-[#0284C7] tabular-nums shrink-0">
                        {q.current}/{q.target}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex-1 h-2 rounded-full bg-white overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#22C55E] transition-all"
                          style={{ width: `${Math.round((q.current / q.target) * 100)}%` }}
                        />
                      </div>
                      {claimed ? (
                        <span className="text-xs font-extrabold text-emerald-600 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Đã nhận
                        </span>
                      ) : ready ? (
                        <button
                          type="button"
                          onClick={() => claimDailyQuest(q.id, q.xp, q.gold, q.gems)}
                          className="px-3 py-1 rounded-lg bg-[#22C55E] text-white text-xs font-extrabold hover:bg-emerald-600 cursor-pointer"
                        >
                          Nhận +{q.xp} XP
                        </button>
                      ) : (
                        <span className="text-[11px] font-bold text-slate-500">+{q.xp} XP</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* RESUME ACTIVE SESSION BAR (if any in progress) */}
      {activeSessionEntries.length > 0 && (
        <section className="p-4 sm:p-5 rounded-2xl bg-amber-50 border-2 border-amber-300 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <div className="text-xs font-extrabold text-amber-800">BÀI LUYỆN ĐANG LÀM DỞ (TỰ ĐỘNG LƯU)</div>
            <div className="text-lg font-display font-extrabold text-slate-900">
              {activeSessionEntries[0].title} — Câu {activeSessionEntries[0].currentIndex + 1}/
              {activeSessionEntries[0].questionOrder.length}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const s = activeSessionEntries[0];
              soundService.playClick();
              onNavigate({
                page: 'practice',
                sessionKey: s.sessionKey,
                title: s.title,
                subtitle: 'Tiếp tục phiên đã lưu',
                sourceMode: s.sourceMode,
                partNumber: s.partNumber,
                questionIds: s.questionOrder,
                forceRestart: false,
                returnTo: 'hub',
              });
            }}
            className="btn-3d btn-3d-orange px-5 py-2.5 text-sm whitespace-nowrap"
          >
            Tiếp tục làm bài
          </button>
        </section>
      )}

      {/* ACTIVE PHASE 1 MODULES */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
              Trung tâm Phiêu lưu (Adventure Hub)
            </h2>
            <p className="text-sm text-slate-600 font-semibold">
              Chọn khu vực học tập ngay bên dưới — không khóa kiến thức, lưu tiến độ tự động không cần đăng nhập.
            </p>
          </div>
          <div className="text-xs font-bold text-slate-500 tabular-nums">
            Phase 3 · 25/25 Part Đề cương ({APPROVED_OFFICIAL_QUESTIONS.length} câu) + {EXTENDED_BANK_STATUS.totalApproved} câu Mở rộng SGK
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {activeHubModules.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate(mod.route);
              }}
              className="quest-card-interactive p-5 text-left flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-3">
                <div
                  className={`w-13 h-13 rounded-2xl bg-gradient-to-br ${mod.accent} flex items-center justify-center shadow-md`}
                >
                  {mod.icon}
                </div>
                <div>
                  <h3 className="text-xl font-display font-extrabold text-slate-900 leading-snug">
                    {mod.title}
                  </h3>
                  <div className="text-xs font-bold text-[#0284C7] mt-0.5">{mod.enSubtitle}</div>
                </div>
              </div>
              <div className="text-xs font-semibold text-slate-600 pt-3 border-t border-slate-100">
                {mod.meta}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* UPCOMING PHASES ROADMAP (Transparent, honest status — no fake buttons) */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-800">
            Các khu vực mở rộng theo lộ trình (Phase 4 – Phase 6)
          </h2>
          <p className="text-sm text-slate-500 font-semibold">
            Các chế độ nâng cao này thuộc các giai đoạn tiếp theo. Nhấn vào từng thẻ để xem kế hoạch triển khai chi tiết.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {upcomingFeatures.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                soundService.playClick();
                setUpcomingModal(item);
              }}
              className="p-4 rounded-2xl bg-white/70 border-2 border-dashed border-slate-300 hover:border-sky-400 hover:bg-white text-left space-y-2.5 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                  {item.icon}
                </div>
                <span className="text-xs font-extrabold text-slate-500">{item.phase}</span>
              </div>
              <div>
                <div className="font-display font-bold text-base text-slate-800">{item.title}</div>
                <div className="text-xs font-semibold text-slate-500">{item.subtitle}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Upcoming feature info modal */}
      {upcomingModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-md w-full quest-card p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-extrabold text-[#7C3AED]">
                  LỘ TRÌNH TRIỂN KHAI · {upcomingModal.phase.toUpperCase()}
                </div>
                <h3 className="text-2xl font-display font-extrabold text-slate-900">
                  {upcomingModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setUpcomingModal(null)}
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
                aria-label="Đóng hộp thoại"
              >
                <X className="w-5 h-5 text-slate-600" />
              </button>
            </div>
            <p className="text-sm text-slate-700 font-medium leading-relaxed">
              {upcomingModal.descriptionVi}
            </p>
            <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs font-semibold text-sky-900">
              Ở Phase 3 hiện tại, bạn đã có trọn bộ 25 Part Đề cương chính thức, Ngân hàng Mở rộng SGK Global Success 4 ({EXTENDED_BANK_STATUS.totalApproved} câu + {EXTENDED_BANK_STATUS.totalPassages} bài đọc), Bản đồ 10 Unit, Từ vựng kèm IPA & Phonics và Sổ tay câu sai thích ứng!
            </div>
            <button
              type="button"
              onClick={() => setUpcomingModal(null)}
              className="btn-3d btn-3d-sky w-full py-2.5 text-base"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
