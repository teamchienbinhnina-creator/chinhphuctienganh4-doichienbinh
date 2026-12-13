import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  Gamepad2,
  Swords,
  X,
} from 'lucide-react';
import {
  BOSSES_CATALOG,
  buildBossQuestions,
  countMatchingPool,
  getAllSharedApprovedQuestions,
  MINI_GAMES_CATALOG,
} from '../../games/gamePool';
import { BossSprite, MiniGameIconArt } from '../../games/GameArt';
import { UNITS_DATA } from '../../data/units';
import { useAdmin } from '../../game-engine/AdminContext';

interface AdminGamesBossTabProps {
  onOpenUnitQuestions: (unitId: string) => void;
}

export const AdminGamesBossTab: React.FC<AdminGamesBossTabProps> = ({ onOpenUnitQuestions }) => {
  const {
    siteConfig,
    overlayVersion,
    toggleFeatureHidden,
    toggleMiniGameHidden,
    toggleBossHidden,
    saveSiteConfig,
  } = useAdmin();

  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast((prev) => (prev?.text === text ? null : prev)), 4000);
  };

  const gamesModuleHidden = siteConfig.hiddenFeatures.includes('mini-games');
  const bossModuleHidden = siteConfig.hiddenFeatures.includes('boss-battle');

  const livePoolSummary = useMemo(() => {
    void overlayVersion;
    const totalShared = getAllSharedApprovedQuestions().length;
    const gameCounts: Record<string, number> = {};
    for (const g of MINI_GAMES_CATALOG) {
      gameCounts[g.id] = countMatchingPool({ unitId: 'all', skill: 'all', difficulty: 'all' }, g.id);
    }
    const bossCounts: Record<string, number> = {};
    for (const b of BOSSES_CATALOG) {
      bossCounts[b.id] = buildBossQuestions(b.id, 'all', 'all', { recordHistory: false }).length;
    }
    return { totalShared, gameCounts, bossCounts };
  }, [overlayVersion]);

  const activeGamesCount = MINI_GAMES_CATALOG.filter(
    (g) => !siteConfig.hiddenMiniGameIds.includes(g.id)
  ).length;

  const activeBossesCount = BOSSES_CATALOG.filter(
    (b) => !siteConfig.hiddenBossIds.includes(b.id)
  ).length;

  const handleToggleGame = async (gameId: string, titleVi: string) => {
    setBusyId(`game:${gameId}`);
    try {
      const wasHidden = siteConfig.hiddenMiniGameIds.includes(gameId);
      await toggleMiniGameHidden(gameId);
      showToast(
        'ok',
        wasHidden
          ? `Đã bật lại trò chơi "${titleVi}" cho học sinh.`
          : `Đã ẩn trò chơi "${titleVi}" khỏi trang học sinh.`
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể cập nhật trạng thái trò chơi.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleBoss = async (bossId: string, nameVi: string) => {
    setBusyId(`boss:${bossId}`);
    try {
      const wasHidden = siteConfig.hiddenBossIds.includes(bossId);
      await toggleBossHidden(bossId);
      showToast(
        'ok',
        wasHidden
          ? `Đã bật lại Đấu trường "${nameVi}" cho học sinh.`
          : `Đã ẩn Đấu trường "${nameVi}" khỏi trang học sinh.`
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể cập nhật trạng thái Boss.');
    } finally {
      setBusyId(null);
    }
  };

  const handleBulkGames = async (hideAll: boolean) => {
    setBusyId('bulk-games');
    try {
      await saveSiteConfig({
        hiddenMiniGameIds: hideAll ? MINI_GAMES_CATALOG.map((g) => g.id) : [],
      });
      showToast('ok', hideAll ? 'Đã ẩn cả 8 trò chơi.' : 'Đã bật mở cả 8 trò chơi.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể cập nhật hàng loạt.');
    } finally {
      setBusyId(null);
    }
  };

  const handleBulkBosses = async (hideAll: boolean) => {
    setBusyId('bulk-bosses');
    try {
      await saveSiteConfig({
        hiddenBossIds: hideAll ? BOSSES_CATALOG.map((b) => b.id) : [],
      });
      showToast('ok', hideAll ? 'Đã ẩn cả 6 Đấu trường Boss.' : 'Đã bật mở cả 6 Đấu trường Boss.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể cập nhật hàng loạt.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleWholeModule = async (featureId: 'mini-games' | 'boss-battle', label: string) => {
    setBusyId(`mod:${featureId}`);
    try {
      const wasHidden = siteConfig.hiddenFeatures.includes(featureId);
      await toggleFeatureHidden(featureId);
      showToast(
        'ok',
        wasHidden
          ? `Đã mở lại toàn bộ khu vực "${label}" trên thanh điều hướng.`
          : `Đã ẩn toàn bộ khu vực "${label}" khỏi học sinh.`
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể cập nhật khu vực.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`p-3.5 rounded-2xl border-2 text-sm font-bold flex items-center justify-between gap-3 ${
            toast.type === 'ok'
              ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
              : 'bg-rose-50 border-rose-400 text-rose-950'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'ok' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
            aria-label="Đóng thông báo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Auto-sync overview strip */}
      <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="text-sm sm:text-base font-display font-extrabold text-slate-900">
            Đồng bộ tự động từ Ngân hàng câu hỏi ({livePoolSummary.totalShared} câu đang hoạt động)
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
            Cả 8 Trò chơi và 6 Đấu trường Boss đều lấy câu hỏi trực tiếp từ Ngân hàng hệ thống. Khi
            giáo viên thêm, sửa, ẩn hoặc xóa câu hỏi ở bất kỳ Unit nào, nguồn câu hỏi của Game &amp;
            Boss tự động cập nhật ngay lập tức.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenUnitQuestions('all')}
          className="btn-3d btn-3d-sky px-4 py-2 text-xs sm:text-sm shrink-0 whitespace-nowrap"
        >
          <Database className="w-4 h-4" />
          Mở Ngân hàng câu hỏi
        </button>
      </div>

      {/* SECTION 1: 8 MINI-GAMES MANAGEMENT */}
      <section className="quest-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div className="space-y-0.5">
            <h2 className="text-xl font-display font-extrabold text-slate-900 flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-[#0284C7]" />
              1. Quản Trị Kho 8 Trò Chơi Ôn Tập ({activeGamesCount}/{MINI_GAMES_CATALOG.length} đang mở)
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Bật / tắt riêng từng trò chơi hoặc tắt nhanh cả khu vực Kho Trò Chơi trong tuần thi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busyId !== null}
              onClick={() => void handleToggleWholeModule('mini-games', 'Kho 8 Trò Chơi')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer border-2 transition-colors ${
                gamesModuleHidden
                  ? 'bg-rose-100 border-rose-300 text-rose-900 hover:bg-rose-200'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
              }`}
            >
              {gamesModuleHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {gamesModuleHidden ? 'Khu vực Game: Đang ẩn toàn bộ' : 'Khu vực Game: Đang mở'}
            </button>
            <button
              type="button"
              disabled={busyId !== null}
              onClick={() => void handleBulkGames(false)}
              className="px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-extrabold cursor-pointer"
            >
              Bật cả 8
            </button>
            <button
              type="button"
              disabled={busyId !== null}
              onClick={() => void handleBulkGames(true)}
              className="px-3 py-2 rounded-xl bg-white border border-rose-300 hover:bg-rose-50 text-rose-800 text-xs font-extrabold cursor-pointer"
            >
              Ẩn cả 8
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {MINI_GAMES_CATALOG.map((game) => {
            const isHidden = siteConfig.hiddenMiniGameIds.includes(game.id);
            const poolCount = livePoolSummary.gameCounts[game.id] ?? 0;
            const poolUnitLabel =
              game.engineType === 'memory-cards'
                ? `${poolCount} từ vựng`
                : game.engineType === 'word-puzzle'
                  ? `${poolCount} từ ghép chữ`
                  : `${poolCount} câu sẵn sàng`;

            return (
              <div
                key={game.id}
                className={`rounded-2xl border-2 overflow-hidden flex flex-col justify-between transition-colors ${
                  isHidden
                    ? 'bg-slate-100/90 border-rose-200 opacity-85'
                    : 'bg-white border-slate-200 hover:border-sky-300'
                }`}
              >
                <div>
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
                    <MiniGameIconArt gameId={game.id} fill />
                    <div className="absolute top-2 right-2">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-xs font-extrabold shadow-sm ${
                          isHidden
                            ? 'bg-rose-700 text-white'
                            : 'bg-emerald-700 text-white'
                        }`}
                      >
                        {isHidden ? 'Đang ẩn' : 'Đang mở'}
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 space-y-1.5">
                    <h3 className="font-display text-base font-extrabold text-slate-900 leading-snug">
                      {game.titleVi}
                    </h3>
                    <p className="text-xs font-semibold text-slate-600 leading-snug line-clamp-2">
                      {game.taglineVi}
                    </p>
                    <div className="pt-1 flex items-center justify-between text-xs font-bold text-[#0369A1] tabular-nums">
                      <span>{poolUnitLabel}</span>
                      <span className="text-slate-500">
                        {game.engineType === 'memory-cards'
                          ? '6–10 cặp'
                          : `${game.defaultRounds} vòng/trận`}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-3 pt-2 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === `game:${game.id}`}
                    onClick={() => void handleToggleGame(game.id, game.titleVi)}
                    className={`flex-1 px-3 py-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      isHidden
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-amber-100 hover:bg-amber-200 text-amber-950'
                    }`}
                  >
                    {isHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    {isHidden ? 'Bật lại' : 'Ẩn game'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenUnitQuestions('all')}
                    className="px-2.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#0369A1] text-xs font-extrabold cursor-pointer whitespace-nowrap"
                    title="Chỉnh sửa câu hỏi nguồn"
                  >
                    Câu hỏi
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: 6 BOSS ARENAS MANAGEMENT */}
      <section className="quest-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div className="space-y-0.5">
            <h2 className="text-xl font-display font-extrabold text-slate-900 flex items-center gap-2">
              <Swords className="w-5 h-5 text-purple-700" />
              2. Quản Trị 6 Đấu Trường Boss ({activeBossesCount}/{BOSSES_CATALOG.length} đang mở)
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Kiểm soát hiển thị từng Boss theo tiến độ học của lớp và mở nhanh ngân hàng câu hỏi theo
              Unit trọng tâm của mỗi Boss.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busyId !== null}
              onClick={() => void handleToggleWholeModule('boss-battle', 'Đấu Trường 6 Boss')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer border-2 transition-colors ${
                bossModuleHidden
                  ? 'bg-rose-100 border-rose-300 text-rose-900 hover:bg-rose-200'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
              }`}
            >
              {bossModuleHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {bossModuleHidden ? 'Đấu Trường Boss: Đang ẩn toàn bộ' : 'Đấu Trường Boss: Đang mở'}
            </button>
            <button
              type="button"
              disabled={busyId !== null}
              onClick={() => void handleBulkBosses(false)}
              className="px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-extrabold cursor-pointer"
            >
              Bật cả 6
            </button>
            <button
              type="button"
              disabled={busyId !== null}
              onClick={() => void handleBulkBosses(true)}
              className="px-3 py-2 rounded-xl bg-white border border-rose-300 hover:bg-rose-50 text-rose-800 text-xs font-extrabold cursor-pointer"
            >
              Ẩn cả 6
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {BOSSES_CATALOG.map((boss, idx) => {
            const isHidden = siteConfig.hiddenBossIds.includes(boss.id);
            const recUnits = UNITS_DATA.filter((u) => boss.recommendedUnits.includes(u.id));
            const previewCount = livePoolSummary.bossCounts[boss.id] ?? boss.questionCount;

            return (
              <div
                key={boss.id}
                className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3.5 transition-colors ${
                  isHidden
                    ? 'bg-slate-100/90 border-rose-200 opacity-85'
                    : 'bg-white border-slate-200 hover:border-purple-300'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <BossSprite bossId={boss.id} state="idle" size={56} animated={false} />
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-slate-500">
                          {boss.id === 'final-boss' ? 'Trùm Cuối HK1' : `Chặng ${idx + 1}`} ·{' '}
                          {boss.arenaNameVi}
                        </div>
                        <h3 className="font-display text-base sm:text-lg font-extrabold text-slate-900 truncate">
                          {boss.nameVi}
                        </h3>
                        <div
                          className="text-xs font-bold truncate"
                          style={{ color: boss.accentColor }}
                        >
                          {boss.titleVi}
                        </div>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-lg text-xs font-extrabold shrink-0 ${
                        isHidden
                          ? 'bg-rose-100 text-rose-900'
                          : 'bg-emerald-100 text-emerald-900'
                      }`}
                    >
                      {isHidden ? 'Đang ẩn' : 'Đang mở'}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                    {boss.skillsVi}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-slate-700 tabular-nums">
                    <span className="px-2 py-1 rounded-lg bg-slate-100">HP: {boss.hp}</span>
                    <span className="px-2 py-1 rounded-lg bg-purple-50 text-purple-900">
                      {previewCount}/{boss.questionCount} câu/trận
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-amber-50 text-amber-900">
                      +{boss.rewardXp} XP
                    </span>
                  </div>

                  {/* Quick Unit jump buttons for this Boss */}
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-500">
                      Quản lý câu hỏi theo Unit trọng tâm:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {recUnits.length >= UNITS_DATA.length ? (
                        <button
                          type="button"
                          onClick={() => onOpenUnitQuestions('all')}
                          className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-[#0369A1] text-xs font-extrabold cursor-pointer"
                        >
                          Toàn bộ Unit 1–10 →
                        </button>
                      ) : (
                        recUnits.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => onOpenUnitQuestions(u.id)}
                            className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-[#0369A1] text-xs font-extrabold cursor-pointer tabular-nums"
                          >
                            Unit {u.number} →
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === `boss:${boss.id}`}
                    onClick={() => void handleToggleBoss(boss.id, boss.nameVi)}
                    className={`flex-1 px-3 py-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      isHidden
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-amber-100 hover:bg-amber-200 text-amber-950'
                    }`}
                  >
                    {isHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    {isHidden ? 'Bật lại Boss' : 'Ẩn Boss này'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
