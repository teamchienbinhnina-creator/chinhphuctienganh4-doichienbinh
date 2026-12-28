import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Backpack,
  BookOpen,
  Calendar,
  CheckCircle2,
  Coins,
  Compass,
  Crown,
  Flame,
  Footprints,
  Gem,
  Shield,
  Sparkles,
  Star,
  Trophy,
  Wrench,
  Zap,
} from 'lucide-react';
import type { AppRoute } from '../types/curriculum';
import {
  ACHIEVEMENT_CATALOG,
  type AchievementDef,
  DAILY_QUEST_CATALOG,
  INVENTORY_CATALOG,
  getCompletedOfficialPartsCount,
  getExploredSimLabsCount,
  getResolvedMistakesCount,
  getTotalGradeStars,
  getUnitCompletionStats,
} from '../data/gamificationCatalog';
import { OFFICIAL_PARTS } from '../data/parts';
import { getLevelInfo, useGame } from '../game-engine/GameContext';
import { useGrade } from '../game-engine/GradeContext';
import { AvatarBadge, PetBadge } from '../components/AvatarPetArt';
import { soundService } from '../services/soundService';

interface HallOfFamePageProps {
  onNavigate: (route: AppRoute) => void;
}

function renderAchievementIcon(iconKey: AchievementDef['iconKey']) {
  const cls = 'w-6 h-6 text-white';
  switch (iconKey) {
    case 'footprints':
      return <Footprints className={cls} />;
    case 'flame':
      return <Flame className={cls} />;
    case 'zap':
      return <Zap className={cls} />;
    case 'wrench':
      return <Wrench className={cls} />;
    case 'shield':
      return <Shield className={cls} />;
    case 'book':
      return <BookOpen className={cls} />;
    case 'trophy':
      return <Trophy className={cls} />;
    case 'crown':
      return <Crown className={cls} />;
    case 'star':
      return <Star className={cls} />;
    case 'sparkles':
      return <Sparkles className={cls} />;
    case 'compass':
      return <Compass className={cls} />;
    case 'calendar':
      return <Calendar className={cls} />;
    case 'bag':
      return <Backpack className={cls} />;
    default:
      return <Award className={cls} />;
  }
}

export const HallOfFamePage: React.FC<HallOfFamePageProps> = ({ onNavigate }) => {
  const { progress, claimAchievement, claimDailyQuest } = useGame();
  const { activeGrade } = useGrade();
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'ready' | 'claimed' | 'locked'>('all');

  const lvl = getLevelInfo(progress.xp);
  const totalStars = useMemo(
    () => getTotalGradeStars(progress, activeGrade),
    [progress, activeGrade]
  );
  const completedParts = useMemo(() => getCompletedOfficialPartsCount(progress), [progress]);
  const resolvedMistakes = useMemo(() => getResolvedMistakesCount(progress), [progress]);
  const exploredLabs = useMemo(() => getExploredSimLabsCount(progress), [progress]);
  const unitStats = useMemo(
    () => getUnitCompletionStats(progress, activeGrade),
    [progress, activeGrade]
  );
  const completedUnitsInGrade = useMemo(
    () => unitStats.filter((u) => u.isCompleted).length,
    [unitStats]
  );

  const enrichedAchievements = useMemo(
    () =>
      ACHIEVEMENT_CATALOG.map((ach) => {
        const current = ach.getProgress(progress);
        const unlocked = current >= ach.target || progress.unlockedAchievementIds.includes(ach.id);
        const claimed = progress.claimedAchievementIds.includes(ach.id);
        const readyToClaim = unlocked && !claimed;
        return { ach, current, unlocked, claimed, readyToClaim };
      }),
    [progress]
  );

  const unlockedCount = enrichedAchievements.filter((a) => a.unlocked).length;
  const readyCount = enrichedAchievements.filter((a) => a.readyToClaim).length;

  const filteredAchievements = useMemo(() => {
    if (badgeFilter === 'ready') return enrichedAchievements.filter((a) => a.readyToClaim);
    if (badgeFilter === 'claimed') return enrichedAchievements.filter((a) => a.claimed);
    if (badgeFilter === 'locked') return enrichedAchievements.filter((a) => !a.unlocked);
    return enrichedAchievements;
  }, [badgeFilter, enrichedAchievements]);

  const totalCorrectAnswers = useMemo(
    () => progress.attemptsHistory.filter((a) => a.isCorrect).length,
    [progress.attemptsHistory]
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hub' });
            }}
            className="text-sm font-bold text-[#0284C7] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại Thế giới
          </button>
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900">
            Đại Sảnh Vinh Danh Cá Nhân (Hall of Fame)
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-semibold max-w-3xl">
            Lưu giữ trọn vẹn huy hiệu, kỷ lục học tập và danh hiệu Đội Chiến Binh ngay trên thiết bị của bạn — hoàn toàn riêng tư, không tạo bảng xếp hạng công khai và không thu thập thông tin cá nhân.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onNavigate({ page: 'avatar-pet' });
          }}
          className="btn-3d btn-3d-purple px-5 py-2.5 text-sm whitespace-nowrap"
        >
          <Sparkles className="w-4 h-4" />
          Tùy chỉnh Nhân vật & Túi đồ
        </button>
      </div>

      {/* Personal Warrior Honor Plaque */}
      <section className="quest-card p-6 sm:p-7 bg-gradient-to-br from-amber-50/70 via-white to-sky-50/80 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-5">
            <AvatarBadge
              avatarId={progress.avatarId}
              color={progress.avatarColor}
              loadout={progress.avatarLoadout}
              size={104}
              animated
            />
            <PetBadge
              petId={progress.petId}
              petAccessoryId={progress.petAccessoryId}
              size={84}
              mood={readyCount > 0 ? 'celebrate' : 'happy'}
            />
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold text-amber-700">
                HỒ SƠ VINH DANH CÁ NHÂN · LƯU CỤC BỘ TRÊN THIẾT BỊ
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
                Level {lvl.level} — {lvl.titleVi}
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-extrabold text-slate-600 tabular-nums">
                <span className="text-[#0284C7]">{progress.xp} XP tổng</span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-1 text-amber-600">
                  <Coins className="w-4 h-4 text-amber-500" />
                  {progress.gold} Vàng
                </span>
                <span aria-hidden="true">·</span>
                <span className="flex items-center gap-1 text-purple-600">
                  <Gem className="w-4 h-4 text-purple-500" />
                  {progress.gems} Ngọc
                </span>
              </div>
              <div className="w-full max-w-xs h-3 rounded-full bg-slate-200 overflow-hidden mt-1">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] via-[#7C3AED] to-[#FBBF24] transition-all duration-300"
                  style={{ width: `${lvl.progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full lg:w-auto">
            <div className="p-3.5 rounded-2xl bg-white border border-amber-200 text-center min-w-[110px]">
              <div className="text-2xl font-display font-extrabold text-amber-600 tabular-nums">
                {totalStars}
              </div>
              <div className="text-xs font-bold text-slate-600">
                {activeGrade === 5 ? 'Sao Unit Lớp 5' : 'Sao Đề cương'}
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white border border-orange-200 text-center min-w-[110px]">
              <div className="text-2xl font-display font-extrabold text-orange-600 tabular-nums">
                x{progress.bestCombo}
              </div>
              <div className="text-xs font-bold text-slate-600">Kỷ lục Combo</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white border border-purple-200 text-center min-w-[110px]">
              <div className="text-2xl font-display font-extrabold text-[#7C3AED] tabular-nums">
                {unlockedCount}/{ACHIEVEMENT_CATALOG.length}
              </div>
              <div className="text-xs font-bold text-slate-600">Huy hiệu</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white border border-emerald-200 text-center min-w-[110px]">
              <div className="text-2xl font-display font-extrabold text-emerald-600 tabular-nums">
                {progress.dailyStreakDays} ngày
              </div>
              <div className="text-xs font-bold text-slate-600">Chuỗi học tập</div>
            </div>
          </div>
        </div>

        {/* Personal Learning Records Strip */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 pt-4 border-t border-slate-200/70 text-xs font-bold text-slate-700 tabular-nums">
          <div>
            Câu trả lời đúng: <span className="text-emerald-700 font-extrabold">{totalCorrectAnswers}</span>
          </div>
          <div>
            {activeGrade === 5 ? (
              <>
                Unit Lớp 5 đã xong: <span className="text-teal-700 font-extrabold">{completedUnitsInGrade}/20 Unit</span>
              </>
            ) : (
              <>
                Đề cương hoàn thành: <span className="text-[#0284C7] font-extrabold">{completedParts}/{OFFICIAL_PARTS.length} Part</span>
              </>
            )}
          </div>
          <div>
            Câu sai đã sửa: <span className="text-rose-600 font-extrabold">{resolvedMistakes}</span>
          </div>
          <div>
            Mô phỏng đã luyện: <span className="text-[#7C3AED] font-extrabold">{exploredLabs}/10 Labs</span>
          </div>
          <div>
            Vật phẩm Túi đồ: <span className="text-amber-700 font-extrabold">{progress.ownedItemIds.length}/{INVENTORY_CATALOG.length}</span>
          </div>
        </div>
      </section>

      {/* Daily Quests Command Center */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-display font-extrabold text-slate-900">
              Nhiệm vụ mỗi ngày (Daily Quests · {progress.dailyQuest.dateKey})
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Hoàn thành các mục tiêu học tập thực tế hôm nay để nhận XP, Vàng và Ngọc (mỗi nhiệm vụ chỉ nhận 1 lần/ngày).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DAILY_QUEST_CATALOG.map((q) => {
            const current = q.getCurrent(progress);
            const claimed = progress.dailyQuest.claimedIds.includes(q.id);
            const ready = current >= q.target && !claimed;
            const pct = Math.min(100, Math.round((current / q.target) * 100));

            return (
              <div
                key={q.id}
                className={`quest-card p-5 space-y-3 ${
                  ready ? 'border-emerald-400 bg-emerald-50/40' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-display font-extrabold text-base text-slate-900">
                      {q.titleVi}
                    </div>
                    <div className="text-xs font-semibold text-slate-500 mt-0.5">{q.subtitleVi}</div>
                  </div>
                  <span className="text-sm font-extrabold text-[#0284C7] tabular-nums shrink-0">
                    {current}/{q.target}
                  </span>
                </div>

                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#22C55E] to-[#38BDF8] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="text-xs font-extrabold text-slate-600 flex items-center gap-3 tabular-nums">
                    <span className="text-[#0284C7]">+{q.xp} XP</span>
                    <span className="text-amber-600">+{q.gold} Vàng</span>
                    <span className="text-purple-600">+{q.gems} Ngọc</span>
                  </div>

                  {claimed ? (
                    <span className="text-xs font-extrabold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      Đã nhận thưởng hôm nay
                    </span>
                  ) : ready ? (
                    <button
                      type="button"
                      onClick={() => claimDailyQuest(q.id, q.xp, q.gold, q.gems)}
                      className="btn-3d btn-3d-green px-4 py-1.5 text-xs whitespace-nowrap"
                    >
                      Nhận thưởng ngay
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-slate-600">Đang thực hiện</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievements & Badges Trophy Wall */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-display font-extrabold text-slate-900">
              Bộ sưu tập Huy hiệu Thành tích ({unlockedCount}/{ACHIEVEMENT_CATALOG.length})
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              {activeGrade === 5
                ? 'Mở khóa tự động khi bạn học 20 Unit SGK Lớp 5, Mở rộng SGK, Mô phỏng và Sổ tay câu sai.'
                : 'Mở khóa tự động khi bạn học Đề cương, Mở rộng SGK, 10 Mô phỏng và Sổ tay câu sai.'}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
            {(
              [
                { id: 'all', label: `Tất cả (${ACHIEVEMENT_CATALOG.length})` },
                { id: 'ready', label: `Chờ nhận (${readyCount})` },
                { id: 'claimed', label: `Đã nhận (${progress.claimedAchievementIds.length})` },
                { id: 'locked', label: 'Chưa mở' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setBadgeFilter(tab.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                  badgeFilter === tab.id ? 'bg-[#0284C7] text-white' : 'text-slate-700 hover:bg-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredAchievements.length === 0 ? (
          <div className="quest-card p-8 text-center text-sm font-semibold text-slate-500">
            Không có huy hiệu nào trong mục lọc này. Hãy tiếp tục luyện tập để mở khóa thêm huy hiệu mới!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredAchievements.map(({ ach, current, unlocked, claimed, readyToClaim }) => {
              const pct = Math.min(100, Math.round((current / ach.target) * 100));
              return (
                <div
                  key={ach.id}
                  className={`p-5 rounded-3xl border-2 flex flex-col justify-between gap-4 transition-colors ${
                    readyToClaim
                      ? 'bg-emerald-50 border-emerald-400 shadow-[0_5px_0_#A7F3D0]'
                      : claimed
                        ? 'bg-amber-50/50 border-amber-300'
                        : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm shrink-0 ${
                          unlocked ? '' : 'opacity-40 grayscale'
                        }`}
                        style={{ backgroundColor: ach.color }}
                      >
                        {renderAchievementIcon(ach.iconKey)}
                      </div>
                      <span className="text-xs font-extrabold text-slate-500 tabular-nums">
                        {current}/{ach.target}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display font-extrabold text-base text-slate-900 leading-snug">
                        {ach.titleVi}
                      </h3>
                      <p className="text-xs font-semibold text-slate-600 mt-1 leading-relaxed">
                        {ach.descriptionVi}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: unlocked ? '#22C55E' : ach.color,
                        }}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs font-extrabold tabular-nums">
                      <span className="text-[#0369A1]">
                        +{ach.xp} XP · +{ach.gold} V · +{ach.gems} N
                      </span>
                      {claimed ? (
                        <span className="text-emerald-700 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Đã nhận
                        </span>
                      ) : readyToClaim ? (
                        <button
                          type="button"
                          onClick={() => claimAchievement(ach.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                        >
                          Nhận quà
                        </button>
                      ) : (
                        <span className="text-slate-600">Chưa mở</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 20 Units Mastery Medal Board */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-display font-extrabold text-slate-900">
            Huy chương Chinh phục 20 Hòn Đảo · Lớp {activeGrade} (Unit 1–20)
          </h2>
          <p className="text-sm font-semibold text-slate-600">
            Hoàn thành từ {activeGrade === 5 ? 6 : 8} câu đúng trở lên ở mỗi Unit Lớp {activeGrade} (Học kỳ I &amp; II) để nhận thưởng +100 XP, +50 Vàng và +3 Ngọc (chỉ cộng 1 lần mỗi Unit).
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {unitStats.map(({ unit, uniqueCorrect, isCompleted, stars }) => (
            <button
              key={unit.id}
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate({ page: 'adventure-map', selectedUnitId: unit.id });
              }}
              className={`p-4 rounded-2xl border-2 text-left space-y-2 transition-all cursor-pointer ${
                isCompleted
                  ? 'bg-emerald-50 border-emerald-400 hover:border-emerald-500'
                  : 'bg-white border-slate-200 hover:border-sky-300'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-extrabold text-[#0284C7]">Unit {unit.number}</span>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= stars
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-200 fill-slate-100'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="font-display font-extrabold text-sm text-slate-900 truncate">
                {unit.title}
              </div>
              <div className="text-xs font-bold text-slate-600 tabular-nums">
                {uniqueCorrect} câu đúng · {isCompleted ? 'Đã chinh phục' : 'Chưa xong'}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
