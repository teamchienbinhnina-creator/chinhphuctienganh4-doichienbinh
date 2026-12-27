import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  Gamepad2,
  Globe,
  Lock,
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
import { ALL_20_UNITS } from '../../data/hk2Units';
import { getUnitsForGrade } from '../../data/gradeRegistry';
import { getUnitGrade, type GradeLevel } from '../../types/curriculum';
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
    toggleGuestMiniGameAllowed,
    toggleBossHidden,
    saveSiteConfig,
  } = useAdmin();

  const [subTab, setSubTab] = useState<'games' | 'bosses'>('games');
  const [poolGrade, setPoolGrade] = useState<'all' | GradeLevel>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast((prev) => (prev?.text === text ? null : prev)), 4000);
  };

  const hiddenMiniGameIds = Array.isArray(siteConfig.hiddenMiniGameIds)
    ? siteConfig.hiddenMiniGameIds
    : [];
  const guestAllowedMiniGameIds = Array.isArray(siteConfig.guestAllowedMiniGameIds)
    ? siteConfig.guestAllowedMiniGameIds
    : [];
  const gamesModuleHidden = siteConfig.hiddenFeatures.includes('mini-games');
  const bossModuleHidden = siteConfig.hiddenFeatures.includes('boss-battle');

  const allowedUnitIdsForPool = useMemo<string[] | undefined>(() => {
    if (poolGrade === 'all') return undefined;
    const ids = getUnitsForGrade(poolGrade).map((u) => u.id);
    if (poolGrade === 4) {
      ids.push('review-1', 'review-2', 'review-3', 'review-4', 'exam-hk1', 'exam-hk2', 'general');
    } else {
      ids.push('g5-review-1', 'g5-review-2', 'g5-review-3', 'g5-review-4', 'g5-exam-hk1', 'g5-exam-hk2');
    }
    return ids;
  }, [poolGrade]);

  const livePoolSummary = useMemo(() => {
    void overlayVersion;
    const allShared = getAllSharedApprovedQuestions();
    const totalG4 = allShared.filter((q) => getUnitGrade(q.unitId) === 4).length;
    const totalG5 = allShared.filter((q) => getUnitGrade(q.unitId) === 5).length;
    const totalShared =
      poolGrade === 4 ? totalG4 : poolGrade === 5 ? totalG5 : allShared.length;
    const gameCounts: Record<string, number> = {};
    for (const g of MINI_GAMES_CATALOG) {
      gameCounts[g.id] = countMatchingPool(
        { unitId: 'all', skill: 'all', difficulty: 'all', allowedUnitIds: allowedUnitIdsForPool },
        g.id
      );
    }
    const bossCounts: Record<string, number> = {};
    for (const b of BOSSES_CATALOG) {
      bossCounts[b.id] = buildBossQuestions(b.id, 'all', 'all', {
        recordHistory: false,
        allowedUnitIds: allowedUnitIdsForPool,
      }).length;
    }
    return { totalShared, totalG4, totalG5, gameCounts, bossCounts };
  }, [overlayVersion, poolGrade, allowedUnitIdsForPool]);

  const activeGamesCount = MINI_GAMES_CATALOG.filter(
    (g) => !hiddenMiniGameIds.includes(g.id)
  ).length;

  const guestGamesCount = MINI_GAMES_CATALOG.filter((g) =>
    guestAllowedMiniGameIds.includes(g.id)
  ).length;

  const activeBossesCount = BOSSES_CATALOG.filter(
    (b) => !siteConfig.hiddenBossIds.includes(b.id)
  ).length;

  const handleToggleGame = async (gameId: string, titleVi: string) => {
    setBusyId(`game:${gameId}`);
    try {
      const wasHidden = hiddenMiniGameIds.includes(gameId);
      await toggleMiniGameHidden(gameId);
      showToast(
        'ok',
        wasHidden
          ? `Đã bật lại trò chơi "${titleVi}" cho Thành viên.`
          : `Đã ẩn trò chơi "${titleVi}" khỏi Thành viên.`
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể cập nhật trạng thái trò chơi.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleGuestGame = async (gameId: string, titleVi: string) => {
    setBusyId(`guest-game:${gameId}`);
    try {
      const wasAllowed = guestAllowedMiniGameIds.includes(gameId);
      await toggleGuestMiniGameAllowed(gameId);
      showToast(
        'ok',
        wasAllowed
          ? `Đã khóa trò chơi "${titleVi}" đối với Khách.`
          : `Đã mở trò chơi "${titleVi}" cho Khách học thử.`
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể cập nhật quyền Khách.');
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
      showToast('ok', hideAll ? 'Đã ẩn cả 8 trò chơi với Thành viên.' : 'Đã mở cả 8 trò chơi cho Thành viên.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể cập nhật hàng loạt.');
    } finally {
      setBusyId(null);
    }
  };

  const handleBulkGuestGames = async (allowAll: boolean) => {
    setBusyId('bulk-guest-games');
    try {
      await saveSiteConfig({
        guestAllowedMiniGameIds: allowAll ? MINI_GAMES_CATALOG.map((g) => g.id) : [],
      });
      showToast(
        'ok',
        allowAll ? 'Đã mở cả 8 trò chơi cho Khách.' : 'Đã khóa cả 8 trò chơi đối với Khách.'
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể cập nhật quyền Khách.');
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
          ? `Đã mở lại khu vực "${label}" trên thanh điều hướng.`
          : `Đã ẩn khu vực "${label}" khỏi học sinh.`
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể cập nhật khu vực.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {toast && (
        <div
          className={`px-4 py-3 rounded-xl border text-sm font-semibold flex items-center justify-between gap-3 ${
            toast.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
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

      {/* Main Unified Container with Clean Sub-Tabs */}
      <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
        {/* Top Sub-Tab + Question Bank Link Header */}
        <div className="px-5 py-4 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 gap-1 self-start">
            <button
              type="button"
              onClick={() => setSubTab('games')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap tabular-nums ${
                subTab === 'games'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Gamepad2 className="w-4 h-4 text-[#0284C7] shrink-0" />
              <span>
                8 Trò chơi ({activeGamesCount}/{MINI_GAMES_CATALOG.length} mở)
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('bosses')}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap tabular-nums ${
                subTab === 'bosses'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Swords className="w-4 h-4 text-purple-600 shrink-0" />
              <span>
                6 Đấu trường Boss ({activeBossesCount}/{BOSSES_CATALOG.length} mở)
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm">
            <div
              className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200/80"
              role="group"
              aria-label="Lọc số câu hỏi theo khối lớp"
            >
              {(
                [
                  { id: 'all' as const, label: `Cả 2 (${livePoolSummary.totalG4 + livePoolSummary.totalG5})` },
                  { id: 4 as const, label: `L4 (${livePoolSummary.totalG4})` },
                  { id: 5 as const, label: `L5 (${livePoolSummary.totalG5})` },
                ]
              ).map((opt) => (
                <button
                  key={String(opt.id)}
                  type="button"
                  onClick={() => setPoolGrade(opt.id)}
                  className={`min-h-[30px] px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors whitespace-nowrap tabular-nums ${
                    poolGrade === opt.id
                      ? opt.id === 5
                        ? 'bg-[#D97706] text-white'
                        : 'bg-[#0284C7] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onOpenUnitQuestions('all')}
              className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Database className="w-3.5 h-3.5 text-[#0284C7]" />
              <span>Sửa ngân hàng câu hỏi</span>
            </button>
          </div>
        </div>

        {/* SUB-TAB 1: 8 MINI-GAMES */}
        {subTab === 'games' && (
          <div className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm font-medium text-slate-600 tabular-nums">
                Phân quyền từng trò chơi cho{' '}
                <strong className="text-[#0369A1]">
                  Khách ({guestGamesCount}/{MINI_GAMES_CATALOG.length})
                </strong>{' '}
                và{' '}
                <strong className="text-emerald-700">
                  Thành viên ({activeGamesCount}/{MINI_GAMES_CATALOG.length})
                </strong>
                .
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => void handleToggleWholeModule('mini-games', 'Kho 8 Trò Chơi')}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border transition-colors whitespace-nowrap ${
                    gamesModuleHidden
                      ? 'bg-rose-50 border-rose-200 text-rose-800 hover:bg-rose-100'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  {gamesModuleHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{gamesModuleHidden ? 'Kho game đang ẩn (TV)' : 'Kho game đang mở (TV)'}</span>
                </button>
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => void handleBulkGuestGames(true)}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 hover:bg-sky-100 text-[#0369A1] text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Mở hết Khách
                </button>
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => void handleBulkGuestGames(false)}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Khóa hết Khách
                </button>
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => void handleBulkGames(false)}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Mở hết TV
                </button>
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => void handleBulkGames(true)}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-700 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Ẩn hết TV
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {MINI_GAMES_CATALOG.map((game) => {
                const isHidden = hiddenMiniGameIds.includes(game.id);
                const guestAllowed = guestAllowedMiniGameIds.includes(game.id);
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
                    className={`rounded-xl border overflow-hidden flex flex-col justify-between transition-colors ${
                      isHidden && !guestAllowed
                        ? 'bg-slate-50 border-slate-200 opacity-85'
                        : 'bg-white border-slate-200 hover:border-sky-300'
                    }`}
                  >
                    <div>
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
                        <MiniGameIconArt gameId={game.id} fill />
                      </div>
                      <div className="p-3.5 space-y-1">
                        <h3 className="font-display text-sm sm:text-[15px] font-extrabold text-slate-900 leading-snug truncate">
                          {game.titleVi}
                        </h3>
                        <p className="text-xs font-medium text-slate-500 leading-snug line-clamp-2">
                          {game.taglineVi}
                        </p>
                        <div className="pt-1 text-xs font-semibold text-slate-600 tabular-nums">
                          <span className="text-[#0369A1]">{poolUnitLabel}</span>
                          <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                          <span>
                            {game.engineType === 'memory-cards'
                              ? '6–10 cặp'
                              : `${game.defaultRounds} vòng/trận`}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="px-3 py-2.5 border-t border-slate-100 grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        disabled={busyId === `guest-game:${game.id}`}
                        onClick={() => void handleToggleGuestGame(game.id, game.titleVi)}
                        className={`min-h-[34px] px-2 py-1.5 rounded-lg text-[11px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors disabled:opacity-50 ${
                          guestAllowed
                            ? siteConfig.guestAccessEnabled
                              ? 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
                              : 'bg-sky-100 hover:bg-sky-200 border border-sky-300 text-[#0369A1]'
                            : 'bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-600'
                        }`}
                      >
                        {guestAllowed ? (
                          <Globe className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{guestAllowed ? 'Khách: Mở' : 'Khách: Khóa'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={busyId === `game:${game.id}`}
                        onClick={() => void handleToggleGame(game.id, game.titleVi)}
                        className={`min-h-[34px] px-2 py-1.5 rounded-lg text-[11px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors disabled:opacity-50 ${
                          isHidden
                            ? 'bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        {isHidden ? (
                          <EyeOff className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Eye className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{isHidden ? 'TV: Ẩn' : 'TV: Mở'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SUB-TAB 2: 6 BOSS ARENAS */}
        {subTab === 'bosses' && (
          <div className="p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm font-medium text-slate-600">
                Kiểm soát hiển thị từng Boss theo tiến độ học và mở nhanh ngân hàng câu hỏi theo Unit trọng tâm.
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => void handleToggleWholeModule('boss-battle', 'Đấu Trường 6 Boss')}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border transition-colors whitespace-nowrap ${
                    bossModuleHidden
                      ? 'bg-rose-50 border-rose-200 text-rose-800 hover:bg-rose-100'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  {bossModuleHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{bossModuleHidden ? 'Khu vực đang ẩn với HS' : 'Khu vực đang mở'}</span>
                </button>
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => void handleBulkBosses(false)}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Mở hết 6
                </button>
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => void handleBulkBosses(true)}
                  className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-700 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Ẩn hết 6
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {BOSSES_CATALOG.map((boss, idx) => {
                const isHidden = siteConfig.hiddenBossIds.includes(boss.id);
                const recUnits = ALL_20_UNITS.filter((u) => boss.recommendedUnits.includes(u.id));
                const previewCount = livePoolSummary.bossCounts[boss.id] ?? boss.questionCount;

                return (
                  <div
                    key={boss.id}
                    className={`rounded-xl border p-4 flex flex-col justify-between gap-3.5 transition-colors ${
                      isHidden
                        ? 'bg-slate-50 border-slate-200 opacity-80'
                        : 'bg-white border-slate-200 hover:border-sky-300'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <BossSprite bossId={boss.id} state="idle" size={50} animated={false} />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-500">
                              {boss.id === 'final-boss' ? 'Trùm Cuối (20 Unit)' : `Chặng ${idx + 1}`} ·{' '}
                              {boss.arenaNameVi}
                            </div>
                            <h3 className="font-display text-base font-extrabold text-slate-900 truncate">
                              {boss.nameVi}
                            </h3>
                          </div>
                        </div>
                        <span
                          className={`text-xs font-bold shrink-0 ${
                            isHidden ? 'text-rose-700' : 'text-emerald-700'
                          }`}
                        >
                          {isHidden ? 'Đang ẩn' : 'Đang mở'}
                        </span>
                      </div>

                      <div className="text-xs font-medium text-slate-600 tabular-nums">
                        HP {boss.hp} · {previewCount}/{boss.questionCount} câu/trận · +{boss.rewardXp} XP
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {recUnits.length >= ALL_20_UNITS.length ? (
                          <button
                            type="button"
                            onClick={() => onOpenUnitQuestions('all')}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-50 hover:text-[#0369A1] text-slate-700 text-xs font-bold cursor-pointer"
                          >
                            Câu hỏi Unit 1–20 ({poolGrade === 5 ? 'Lớp 5' : poolGrade === 4 ? 'Lớp 4' : 'L4 & L5'}) →
                          </button>
                        ) : (
                          recUnits.map((u) => {
                            const targetUnitId = poolGrade === 5 ? `g5-${u.id}` : u.id;
                            return (
                              <button
                                key={targetUnitId}
                                type="button"
                                onClick={() => onOpenUnitQuestions(targetUnitId)}
                                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-50 hover:text-[#0369A1] text-slate-700 text-xs font-bold cursor-pointer tabular-nums"
                              >
                                {poolGrade === 5 ? `L5 · Unit ${u.number} →` : `Unit ${u.number} →`}
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-slate-100">
                      <button
                        type="button"
                        disabled={busyId === `boss:${boss.id}`}
                        onClick={() => void handleToggleBoss(boss.id, boss.nameVi)}
                        className={`w-full min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                          isHidden
                            ? 'bg-[#059669] hover:bg-[#047857] text-white'
                            : 'bg-white hover:bg-slate-50 border border-slate-300 text-slate-800'
                        }`}
                      >
                        {isHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-slate-500" />}
                        <span>{isHidden ? 'Bật lại Boss' : 'Ẩn Boss này'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
