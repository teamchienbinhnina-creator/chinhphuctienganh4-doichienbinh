import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Gamepad2, Play, Sparkles, Trophy } from 'lucide-react';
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
  const [selectedGameId, setSelectedGameId] = useState<MiniGameId | null>(initialGameId || null);
  const [mode, setMode] = useState<StageMode>(initialGameId ? 'setup' : 'gallery');
  const [filter, setFilter] = useState<GameFilterConfig>({
    unitId: initialUnitId || 'all',
    skill: 'all',
    difficulty: 'all',
  });
  const [runKey, setRunKey] = useState(0);
  const [arcadeRounds, setArcadeRounds] = useState<ArcadeRound[]>([]);
  const [wordRounds, setWordRounds] = useState<WordPuzzleRound[]>([]);
  const [memoryPairs, setMemoryPairs] = useState<MemoryCardPair[]>([]);

  const selectedMeta = useMemo(
    () => MINI_GAMES_CATALOG.find((g) => g.id === selectedGameId) || null,
    [selectedGameId]
  );

  const wonGameIds = useMemo(() => {
    return new Set(
      progress.awardedEventIds
        .filter((e) => e.startsWith('minigame-win:'))
        .map((e) => e.split(':')[1])
    );
  }, [progress.awardedEventIds]);

  const availablePoolCount = useMemo(() => {
    if (!selectedMeta) return 0;
    return countMatchingPool(filter, selectedMeta.id);
  }, [filter, selectedMeta]);

  const launchGameSession = (gameId: MiniGameId, cfg: GameFilterConfig) => {
    const meta = MINI_GAMES_CATALOG.find((g) => g.id === gameId);
    if (!meta) return;
    soundService.playBoost();

    if (meta.engineType === 'word-puzzle') {
      setWordRounds(buildWordPuzzleRounds(cfg, meta.defaultRounds));
    } else if (meta.engineType === 'memory-cards') {
      setMemoryPairs(buildMemoryCardPairs(cfg.unitId, cfg.difficulty));
    } else {
      setArcadeRounds(buildArcadeRounds(cfg, meta.defaultRounds));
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
        ? `${availablePoolCount} từ vựng SGK khả dụng`
        : selectedMeta.engineType === 'word-puzzle'
          ? `${availablePoolCount} từ ghép chữ khả dụng`
          : `${availablePoolCount} câu hỏi từ kho chung`;

    return (
      <GameSetupPanel
        titleVi={selectedMeta.titleVi}
        titleEn={selectedMeta.titleEn}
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
        artSlot={<MiniGameIconArt gameId={selectedMeta.id} size={76} />}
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
  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-scene-enter">
      {/* Header Banner */}
      <div className="quest-card p-5 sm:p-7 bg-gradient-to-br from-orange-50 via-white to-sky-50 border-orange-200">
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onNavigate({ page: 'hub' });
          }}
          className="text-sm font-bold text-[#0284C7] hover:underline flex items-center gap-1 mb-3 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại Thế giới
        </button>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-orange-600">
              <Gamepad2 className="w-4 h-4" />
              Vương quốc Trò chơi · 8 Mini Games Học Tập
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900">
              Chơi vui siêu cuốn — Vững Tiếng Anh 4!
            </h1>
            <p className="text-sm sm:text-base font-semibold text-slate-600 max-w-2xl">
              Toàn bộ 8 mini game lấy câu hỏi trực tiếp từ kho dữ liệu chuẩn Global Success HK1,
              tự động cộng XP, Vàng, Huy hiệu và lưu câu sai vào Sổ tay.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="px-4 py-2.5 rounded-2xl bg-amber-50 border-2 border-amber-200 text-sm font-extrabold text-amber-900 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-600" />
              Đã chinh phục: {wonGameIds.size}/{MINI_GAMES_CATALOG.length}
            </div>
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate({ page: 'boss-battle' });
              }}
              className="btn-3d btn-3d-purple px-4 py-2.5 text-sm"
            >
              Đấu Trường Boss →
            </button>
          </div>
        </div>
      </div>

      {/* 8 Mini Game Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {MINI_GAMES_CATALOG.map((game) => {
          const isWon = wonGameIds.has(game.id);
          return (
            <button
              key={game.id}
              type="button"
              onClick={() => {
                soundService.playClick();
                setSelectedGameId(game.id);
                setMode('setup');
              }}
              className="quest-card-interactive p-5 text-left flex flex-col justify-between gap-4 cursor-pointer"
              style={{ borderColor: isWon ? '#86EFAC' : game.borderColor }}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <MiniGameIconArt gameId={game.id} size={64} />
                  {isWon ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-extrabold border border-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Đã thắng
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 text-xs font-extrabold border border-amber-200">
                      <Sparkles className="w-3.5 h-3.5" />
                      +45 XP
                    </span>
                  )}
                </div>

                <div>
                  <p
                    className="text-xs font-extrabold uppercase tracking-wider"
                    style={{ color: game.accentColor }}
                  >
                    {game.titleEn}
                  </p>
                  <h2 className="font-display text-lg font-extrabold text-slate-900 leading-snug">
                    {game.titleVi}
                  </h2>
                  <p className="text-xs font-semibold text-slate-600 mt-1 line-clamp-2">
                    {game.taglineVi}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold">
                <span className="text-slate-500">
                  {game.engineType === 'memory-cards'
                    ? '6–10 cặp thẻ'
                    : `${game.defaultRounds} thử thách`}
                </span>
                <span
                  className="inline-flex items-center gap-1"
                  style={{ color: game.accentColor }}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Chọn & Chơi
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
