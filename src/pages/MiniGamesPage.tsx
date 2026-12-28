import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock, LogIn, Play, Sparkles, Swords, Trophy } from 'lucide-react';
import type { AppRoute, MiniGameId } from '../types/curriculum';
import {
  buildArcadeRounds,
  buildMemoryCardPairs,
  buildWordPuzzleRounds,
  countMatchingPool,
  MINI_GAMES_CATALOG,
  type ArcadeRound,
  type GameFilterConfig,
  type MemoryCardPair,
  type WordPuzzleRound,
} from '../games/gamePool';
import { MiniGameIconArt } from '../games/GameArt';
import { GameSetupPanel } from '../games/GameSetupPanel';
import { ArcadeMiniGameEngine } from '../games/ArcadeMiniGameEngine';
import { WordPuzzleGame } from '../games/WordPuzzleGame';
import { MemoryCardsGame } from '../games/MemoryCardsGame';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { useGrade } from '../game-engine/GradeContext';
import { getUnitsForGrade } from '../data/gradeRegistry';
import { GuestLockedFeatureModal } from '../components/GuestLockedFeatureModal';
import { soundService } from '../services/soundService';

interface MiniGamesPageProps {
  initialGameId?: MiniGameId;
  initialUnitId?: string;
  onNavigate: (route: AppRoute) => void;
}

type StageMode = 'gallery' | 'setup' | 'playing';

export const MiniGamesPage: React.FC<MiniGamesPageProps> = ({
  initialGameId,
  initialUnitId,
  onNavigate,
}) => {
  const { progress } = useGame();
  const { activeGrade } = useGrade();
  const {
    overlayVersion,
    isMiniGameVisible,
    isFeatureVisible,
    isUnitVisible,
    isAdmin,
    isGuestMode,
    user,
    siteConfig,
    signInWithGoogle,
    exitGuestMode,
  } = useAdmin();

  const allowedUnitIds = useMemo(() => {
    const ids = getUnitsForGrade(activeGrade).filter((u) => isUnitVisible(u.id)).map((u) => u.id);
    const extras =
      activeGrade === 5
        ? ['g5-starter', 'g5-review-1', 'g5-review-2', 'g5-review-3', 'g5-review-4']
        : ['starter', 'review', 'review-1', 'review-2', 'review-3', 'review-4'];
    for (const extraId of extras) {
      if (isUnitVisible(extraId)) ids.push(extraId);
    }
    return ids;
  }, [activeGrade, isUnitVisible]);

  const visibleGames = useMemo(
    () => MINI_GAMES_CATALOG.filter((g) => isMiniGameVisible(g.id)),
    [isMiniGameVisible]
  );
  const lockedGuestGames = useMemo(() => {
    if (!isGuestMode) return [];
    const hiddenForMembers = Array.isArray(siteConfig.hiddenMiniGameIds)
      ? siteConfig.hiddenMiniGameIds
      : [];
    return MINI_GAMES_CATALOG.filter(
      (g) => !isMiniGameVisible(g.id) && !hiddenForMembers.includes(g.id)
    );
  }, [isGuestMode, isMiniGameVisible, siteConfig.hiddenMiniGameIds]);

  const initialAllowed = initialGameId && isMiniGameVisible(initialGameId) ? initialGameId : null;
  const [selectedGameId, setSelectedGameId] = useState<MiniGameId | null>(initialAllowed);
  const [mode, setMode] = useState<StageMode>(initialAllowed ? 'setup' : 'gallery');
  const [filter, setFilter] = useState<GameFilterConfig>({
    unitId: initialUnitId && isUnitVisible(initialUnitId) ? initialUnitId : 'all',
    skill: 'all',
    difficulty: 'all',
  });
  const [runKey, setRunKey] = useState(0);
  const [arcadeRounds, setArcadeRounds] = useState<ArcadeRound[]>([]);
  const [wordRounds, setWordRounds] = useState<WordPuzzleRound[]>([]);
  const [memoryPairs, setMemoryPairs] = useState<MemoryCardPair[]>([]);
  const [lockedGamePromptTitle, setLockedGamePromptTitle] = useState<string | null>(null);

  const selectedMeta = useMemo(
    () => visibleGames.find((g) => g.id === selectedGameId) || null,
    [selectedGameId, visibleGames]
  );

  const wonGameIds = useMemo(() => {
    return new Set(
      progress.awardedEventIds
        .filter((e) => e.startsWith('minigame-win:'))
        .map((e) => e.split(':')[1])
    );
  }, [progress.awardedEventIds]);

  useEffect(() => {
    setFilter((prev) => (prev.unitId === 'all' ? prev : { ...prev, unitId: 'all' }));
  }, [activeGrade]);

  const effectiveFilter = useMemo<GameFilterConfig>(
    () => ({
      ...filter,
      unitId:
        filter.unitId !== 'all' &&
        (!isUnitVisible(filter.unitId) || !allowedUnitIds.includes(filter.unitId))
          ? 'all'
          : filter.unitId,
      allowedUnitIds,
    }),
    [filter, isUnitVisible, allowedUnitIds]
  );

  const availablePoolCount = useMemo(() => {
    void overlayVersion;
    if (!selectedMeta) return 0;
    return countMatchingPool(effectiveFilter, selectedMeta.id);
  }, [effectiveFilter, selectedMeta, overlayVersion]);

  const launchGameSession = (gameId: MiniGameId, cfg: GameFilterConfig) => {
    const meta = MINI_GAMES_CATALOG.find((g) => g.id === gameId);
    if (!meta || !isMiniGameVisible(meta.id)) return;
    const scopedCfg: GameFilterConfig = {
      ...cfg,
      unitId: cfg.unitId !== 'all' && !isUnitVisible(cfg.unitId) ? 'all' : cfg.unitId,
      allowedUnitIds,
    };
    soundService.playBoost();

    if (meta.engineType === 'word-puzzle') {
      setWordRounds(buildWordPuzzleRounds(scopedCfg, meta.defaultRounds));
    } else if (meta.engineType === 'memory-cards') {
      setMemoryPairs(
        buildMemoryCardPairs(scopedCfg.unitId, scopedCfg.difficulty, { allowedUnitIds })
      );
    } else {
      setArcadeRounds(buildArcadeRounds(scopedCfg, meta.defaultRounds, { gameId: meta.id }));
    }
    setRunKey((k) => k + 1);
    setMode('playing');
  };

  // ---------- PLAYING STAGE ----------
  if (mode === 'playing' && selectedMeta) {
    if (selectedMeta.engineType === 'word-puzzle') {
      return (
        <WordPuzzleGame
          key={runKey}
          meta={selectedMeta}
          rounds={wordRounds}
          onPlayAgain={() => launchGameSession(selectedMeta.id, filter)}
          onChangeSetup={() => setMode('setup')}
          onExit={() => {
            setMode('gallery');
            setSelectedGameId(null);
          }}
        />
      );
    }

    if (selectedMeta.engineType === 'memory-cards') {
      return (
        <MemoryCardsGame
          key={runKey}
          meta={selectedMeta}
          pairs={memoryPairs}
          onPlayAgain={() => launchGameSession(selectedMeta.id, filter)}
          onChangeSetup={() => setMode('setup')}
          onExit={() => {
            setMode('gallery');
            setSelectedGameId(null);
          }}
        />
      );
    }

    return (
      <ArcadeMiniGameEngine
        key={runKey}
        meta={selectedMeta}
        rounds={arcadeRounds}
        onPlayAgain={() => launchGameSession(selectedMeta.id, filter)}
        onChangeSetup={() => setMode('setup')}
        onExit={() => {
          setMode('gallery');
          setSelectedGameId(null);
        }}
      />
    );
  }

  // ---------- PRE-GAME SETUP SCREEN ----------
  if (mode === 'setup' && selectedMeta) {
    const poolLabel =
      selectedMeta.engineType === 'memory-cards'
        ? `${availablePoolCount} từ vựng SGK`
        : selectedMeta.engineType === 'word-puzzle'
          ? `${availablePoolCount} từ ghép chữ`
          : `${availablePoolCount} câu hỏi sẵn sàng`;

    return (
      <GameSetupPanel
        titleVi={selectedMeta.titleVi}
        titleEn={`Trò chơi học tập Tiếng Anh ${activeGrade}`}
        taglineVi={selectedMeta.taglineVi}
        accentColor={selectedMeta.accentColor}
        rulesVi={selectedMeta.rulesVi}
        instructionsVi={selectedMeta.instructionsVi}
        objectiveVi={selectedMeta.objectiveVi}
        controlsVi={selectedMeta.controlsVi}
        filter={filter}
        onChangeFilter={setFilter}
        showSkillFilter={selectedMeta.supportsSkillFilter}
        availableCountLabel={poolLabel}
        artSlot={
          <div className="w-24 h-16 sm:w-28 sm:h-20 rounded-2xl overflow-hidden border-2 border-white shadow-md shrink-0 bg-sky-900">
            <MiniGameIconArt gameId={selectedMeta.id} fill />
          </div>
        }
        onStart={() => launchGameSession(selectedMeta.id, filter)}
        onBack={() => {
          soundService.playClick();
          setMode('gallery');
          setSelectedGameId(null);
        }}
      />
    );
  }

  // ---------- 8 MINI GAMES GALLERY ----------
  const returnToMap = Boolean(initialUnitId);

  return (
    <div className="max-w-7xl mx-auto space-y-4 animate-scene-enter">
      {/* Compact Header with Progress & Đấu Trường Boss shortcut */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate(returnToMap ? { page: 'adventure-map' } : { page: 'hub' });
            }}
            className="text-sm font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {returnToMap ? 'Quay lại Học theo Unit' : 'Quay lại Trang chủ'}
          </button>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
            Kho 8 Trò Chơi Học Tập
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-slate-600">
            Vừa chơi vừa ôn từ vựng, mẫu câu Global Success {activeGrade} · Tự cộng XP, Vàng và lưu câu sai.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="px-3.5 py-2 rounded-2xl bg-white border-2 border-amber-200 text-xs sm:text-sm font-extrabold text-amber-800 flex items-center gap-1.5 tabular-nums">
            <Trophy className="w-4 h-4 text-amber-500" />
            Đã chinh phục: {visibleGames.filter((g) => wonGameIds.has(g.id)).length}/{visibleGames.length}
          </div>
          {isFeatureVisible('boss-battle') && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate({ page: 'boss-battle' });
              }}
              className="btn-3d btn-3d-orange px-4 py-2 text-xs sm:text-sm whitespace-nowrap"
            >
              <Swords className="w-4 h-4" />
              Đấu Trường Boss →
            </button>
          )}
        </div>
      </div>

      {/* Balanced 4x2 Compact 3D Showcase Grid (Fits ~1 Desktop Screen) */}
      {visibleGames.length === 0 && lockedGuestGames.length === 0 ? (
        <div className="quest-card p-8 text-center space-y-3">
          <p className="text-lg font-display font-extrabold text-slate-900">
            {isGuestMode
              ? 'Kho trò chơi dành riêng cho Thành viên đã đăng ký'
              : 'Kho trò chơi đang tạm đóng theo lịch học của Admin Đội Chiến binh'}
          </p>
          <p className="text-sm font-semibold text-slate-600">
            {isGuestMode
              ? 'Hãy đăng nhập tài khoản học sinh để mở khóa toàn bộ trò chơi ôn tập!'
              : activeGrade === 5
                ? 'Em hãy ôn tập ở Ôn thi & Đề kiểm tra hoặc Luyện đề Mở rộng nhé!'
                : 'Em hãy ôn tập ở Đề cương HK1 hoặc Luyện đề Mở rộng nhé!'}
          </p>
          {isGuestMode && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  if (user) {
                    exitGuestMode();
                  } else {
                    void signInWithGoogle();
                  }
                }}
                className="btn-3d btn-3d-blue px-5 py-2.5 text-sm inline-flex items-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>{user ? 'Xem trạng thái tài khoản' : 'Đăng nhập Thành viên'}</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {visibleGames.map((game) => {
            const isWon = wonGameIds.has(game.id);
            const hiddenForStudents = isAdmin && siteConfig.hiddenMiniGameIds.includes(game.id);
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setSelectedGameId(game.id);
                  setMode('setup');
                }}
                className={`group rounded-2xl overflow-hidden bg-white border-2 shadow-[0_6px_18px_rgba(15,23,42,0.07)] hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(14,116,144,0.18)] transition-all duration-200 text-left flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
                  hiddenForStudents ? 'opacity-75' : ''
                }`}
                style={{ borderColor: hiddenForStudents ? '#FDA4AF' : isWon ? '#34D399' : '#CBD5E1' }}
              >
                {/* Compact 16:10 3D Game Cover */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-sky-900">
                  <MiniGameIconArt
                    gameId={game.id}
                    fill
                    className="transition-transform duration-300 group-hover:scale-105"
                  />

                  {hiddenForStudents && (
                    <div className="absolute top-2 left-2">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-rose-700 text-white text-xs font-extrabold shadow-sm">
                        Đang ẩn HS
                      </span>
                    </div>
                  )}

                  {/* Status / XP Corner Tag */}
                  <div className="absolute top-2 right-2">
                    {isWon ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-700 text-white text-xs font-extrabold shadow-sm">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Đã thắng
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-950/80 text-amber-200 text-xs font-extrabold shadow-sm tabular-nums">
                        <Sparkles className="w-3.5 h-3.5" />
                        +45 XP
                      </span>
                    )}
                  </div>
                </div>

                {/* Compact Vietnamese Card Body */}
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3 bg-white">
                  <div className="space-y-1">
                    <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                      {game.titleVi}
                    </h2>
                    <p className="text-xs font-semibold text-slate-600 leading-snug line-clamp-2">
                      {game.taglineVi}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs sm:text-sm font-extrabold">
                    <span className="text-slate-500 text-xs tabular-nums">
                      {game.engineType === 'memory-cards'
                        ? '6–10 cặp thẻ'
                        : `${game.defaultRounds} thử thách`}
                    </span>
                    <span
                      className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform whitespace-nowrap"
                      style={{ color: game.accentColor }}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Chọn &amp; Chơi
                    </span>
                  </div>
                </div>
              </button>
            );
          })}

          {lockedGuestGames.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() => {
                soundService.playClick();
                setLockedGamePromptTitle(`Trò chơi: ${game.titleVi}`);
              }}
              className="group rounded-2xl overflow-hidden bg-slate-50 border-2 border-slate-200 hover:border-sky-300 shadow-xs transition-all duration-200 text-left flex flex-col justify-between cursor-pointer opacity-85 hover:opacity-100"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-800">
                <MiniGameIconArt gameId={game.id} fill className="grayscale-[55%] opacity-70" />
                <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-950/85 text-amber-200 text-xs font-extrabold shadow-sm border border-white/15">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    Dành cho Thành viên
                  </span>
                </div>
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between gap-3 bg-slate-50">
                <div className="space-y-1">
                  <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-700 leading-snug">
                    {game.titleVi}
                  </h2>
                  <p className="text-xs font-semibold text-slate-500 leading-snug line-clamp-2">
                    {game.taglineVi}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-200/80 flex items-center justify-between text-xs font-extrabold text-[#0369A1]">
                  <span className="text-slate-500">Khóa với Khách</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    Mở cho Thành viên
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {lockedGamePromptTitle && (
        <GuestLockedFeatureModal
          featureTitle={lockedGamePromptTitle}
          onClose={() => setLockedGamePromptTitle(null)}
        />
      )}
    </div>
  );
};
