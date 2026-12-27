import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { MiniGameMeta, ArcadeRound, ArcadeChoiceOption } from './gamePool';
import { getAnyPassageById } from '../data/questionLookup';
import { useGame } from '../game-engine/GameContext';
import { soundService } from '../services/soundService';
import { MiniGameIconArt } from './GameArt';
import { PetBadge } from '../components/AvatarPetArt';
import { renderFormattedText, stripFormattingTags } from '../question-engine/QuestionRenderer';

interface ArcadeMiniGameEngineProps {
  meta: MiniGameMeta;
  rounds: ArcadeRound[];
  onPlayAgain: () => void;
  onChangeSetup: () => void;
  onExit: () => void;
}

const BALLOON_STYLES = [
  { fill: '#F43F5E', stroke: '#BE123C', light: '#FDA4AF', text: '#FFFFFF' },
  { fill: '#0EA5E9', stroke: '#0369A1', light: '#7DD3FC', text: '#FFFFFF' },
  { fill: '#F59E0B', stroke: '#B45309', light: '#FDE68A', text: '#451A03' },
  { fill: '#8B5CF6', stroke: '#5B21B6', light: '#C4B5FD', text: '#FFFFFF' },
];

export const ArcadeMiniGameEngine: React.FC<ArcadeMiniGameEngineProps> = ({
  meta,
  rounds,
  onPlayAgain,
  onChangeSetup,
  onExit,
}) => {
  const { progress, recordQuestionResult, awardBonusOnce } = useGame();
  const [sessionId] = useState(() => `mg-${meta.id}-${Date.now()}`);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [rivalStep, setRivalStep] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [isCorrectCurrent, setIsCorrectCurrent] = useState<boolean | null>(null);
  const [eliminatedIds, setEliminatedIds] = useState<string[]>([]);
  const [lifelinesLeft, setLifelinesLeft] = useState(meta.id === 'golden-bell' ? 2 : 1);
  const [finished, setFinished] = useState(false);
  const [bonusAwarded, setBonusAwarded] = useState(false);

  const currentRound = rounds[index];
  const totalRounds = rounds.length;
  const passage = useMemo(
    () => (currentRound?.passageId ? getAnyPassageById(currentRound.passageId) : undefined),
    [currentRound?.passageId]
  );

  const handleSelectOption = useCallback(
    (option: ArcadeChoiceOption) => {
      if (!currentRound || selectedOptionId !== null || eliminatedIds.includes(option.id)) return;

      setSelectedOptionId(option.id);
      setIsCorrectCurrent(option.isCorrect);

      if (option.isCorrect) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setBestCombo((b) => Math.max(b, nextCombo));
        setCorrectCount((c) => c + 1);
        const pts = nextCombo >= 3 ? 150 : 100;
        setScore((s) => s + pts);

        if (meta.id === 'balloon-pop') soundService.playPop();
        else if (meta.id === 'golden-bell') soundService.playBell();
        else if (meta.id === 'english-racing' || meta.id === 'space-adventure')
          soundService.playBoost();
        else soundService.playCorrect();
      } else {
        setCombo(0);
        if (meta.id === 'english-racing') {
          setRivalStep((r) => Math.min(totalRounds, r + 1));
        }
        soundService.playWrong();
      }

      // Sync every real question directly into Question Engine, XP, Achievements & Mistake Notebook
      recordQuestionResult({
        question: currentRound.sourceQuestion,
        isCorrect: option.isCorrect,
        studentDisplay: option.text,
        correctDisplay: currentRound.correctAnswerDisplay,
        sessionKey: sessionId,
      });
    },
    [combo, currentRound, eliminatedIds, meta.id, recordQuestionResult, selectedOptionId, sessionId, totalRounds]
  );

  const handleNext = useCallback(() => {
    soundService.playClick();
    if (index + 1 >= totalRounds) {
      setFinished(true);
      const passed = correctCount >= Math.ceil(totalRounds * 0.6);
      if (passed) {
        soundService.playComplete();
        const awarded = awardBonusOnce(
          `minigame-win:${meta.id}`,
          45,
          30,
          `Hoàn thành ${meta.titleEn}!`,
          2
        );
        setBonusAwarded(awarded);
      }
      return;
    }
    setIndex((i) => i + 1);
    setSelectedOptionId(null);
    setIsCorrectCurrent(null);
    setEliminatedIds([]);
  }, [awardBonusOnce, correctCount, index, meta.id, meta.titleEn, totalRounds]);

  const handleUseLifeline = useCallback(() => {
    if (!currentRound || lifelinesLeft <= 0 || selectedOptionId !== null) return;
    const wrongOpts = currentRound.options.filter(
      (o) => !o.isCorrect && !eliminatedIds.includes(o.id)
    );
    if (wrongOpts.length <= 1) return;
    soundService.playClick();
    const toRemove = wrongOpts.slice(0, Math.min(2, wrongOpts.length - 1)).map((o) => o.id);
    setEliminatedIds(toRemove);
    setLifelinesLeft((l) => l - 1);
  }, [currentRound, eliminatedIds, lifelinesLeft, selectedOptionId]);

  // Keyboard shortcuts: 1-4 or A-D to pick answer, H for 50/50, R to replay audio, Enter/Space for next
  useEffect(() => {
    if (finished || !currentRound) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }

      const upper = e.key.toUpperCase();
      if (upper === 'R') {
        e.preventDefault();
        soundService.speakEnglish(currentRound.audioScript || currentRound.prompt);
        return;
      }

      if (selectedOptionId === null) {
        if (upper === 'H' && lifelinesLeft > 0 && currentRound.options.length > 2) {
          e.preventDefault();
          handleUseLifeline();
          return;
        }
        const keyMap: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          A: 0,
          B: 1,
          C: 2,
          D: 3,
        };
        const idx = keyMap[upper];
        if (idx !== undefined && currentRound.options[idx] && !eliminatedIds.includes(currentRound.options[idx].id)) {
          e.preventDefault();
          handleSelectOption(currentRound.options[idx]);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentRound, eliminatedIds, finished, handleNext, handleSelectOption, handleUseLifeline, lifelinesLeft, selectedOptionId]);

  if (!currentRound && !finished) {
    return (
      <div className="quest-card p-8 text-center space-y-4">
        <p className="font-display text-xl font-bold text-slate-800">
          Không tìm thấy câu hỏi phù hợp bộ lọc này.
        </p>
        <button type="button" onClick={onChangeSetup} className="btn-3d btn-3d-sky px-6 py-2.5">
          Chọn lại bộ lọc
        </button>
      </div>
    );
  }

  // ---------- END-OF-GAME SUMMARY SCREEN ----------
  if (finished) {
    const accuracy = Math.round((correctCount / Math.max(1, totalRounds)) * 100);
    const stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : accuracy >= 50 ? 1 : 0;
    const won = accuracy >= 60;

    return (
      <div className="quest-card p-6 sm:p-8 text-center space-y-6 animate-scene-enter max-w-2xl mx-auto">
        <div className="flex items-center justify-center gap-4">
          <MiniGameIconArt gameId={meta.id} size={76} />
          <PetBadge
            petId={progress.petId}
            petAccessoryId={progress.petAccessoryId}
            mood={won ? 'celebrate' : 'encourage'}
            size={84}
          />
        </div>

        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-sky-600">
            Tổng kết · {meta.titleEn}
          </p>
          <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-1">
            {won ? 'Tuyệt vời! Hoàn thành xuất sắc!' : 'Cố lên Chiến Binh! Em đã rất nỗ lực!'}
          </h2>
          <p className="text-sm font-semibold text-slate-600 mt-1">
            {won
              ? 'Toàn bộ điểm XP, thành tích và câu cần ôn đã được lưu tự động.'
              : 'Các câu làm sai đã được lưu vào Sổ tay câu sai để em ôn lại thật dễ dàng.'}
          </p>
        </div>

        {/* Stars */}
        <div className="flex items-center justify-center gap-2 text-3xl">
          {[1, 2, 3].map((s) => (
            <span
              key={s}
              className={s <= stars ? 'text-amber-400 drop-shadow-sm' : 'text-slate-200'}
            >
              ★
            </span>
          ))}
        </div>

        {/* Stat Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-3">
            <p className="text-xs font-extrabold text-sky-700">Điểm số</p>
            <p className="font-display text-2xl font-extrabold text-sky-900">{score}</p>
          </div>
          <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 p-3">
            <p className="text-xs font-extrabold text-emerald-700">Chính xác</p>
            <p className="font-display text-2xl font-extrabold text-emerald-900">
              {correctCount}/{totalRounds} ({accuracy}%)
            </p>
          </div>
          <div className="rounded-2xl bg-orange-50 border-2 border-orange-200 p-3">
            <p className="text-xs font-extrabold text-orange-700">Combo cao nhất</p>
            <p className="font-display text-2xl font-extrabold text-orange-900">x{bestCombo}</p>
          </div>
        </div>

        {bonusAwarded && (
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 px-4 py-3 text-sm font-extrabold text-amber-900 flex items-center justify-center gap-2">
            <Trophy className="w-5 h-5 text-amber-600" />
            Thưởng chiến thắng lần đầu: +45 XP · +30 Vàng · +2 Ngọc!
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button type="button" onClick={onPlayAgain} className="btn-3d btn-3d-green px-6 py-3">
            <RotateCcw className="w-4 h-4" />
            Chơi ván mới
          </button>
          <button type="button" onClick={onChangeSetup} className="btn-3d btn-3d-sky px-5 py-3">
            Đổi Unit / Độ khó
          </button>
          <button type="button" onClick={onExit} className="btn-3d btn-3d-surface px-5 py-3">
            Về Khu Mini Games
          </button>
        </div>
      </div>
    );
  }

  // ---------- BESPOKE ANIMATED GAME ARENA VISUAL ----------
  const playerPercent = Math.min(100, Math.round((correctCount / Math.max(1, totalRounds)) * 100));
  const rivalPercent = Math.min(96, Math.round((rivalStep / Math.max(1, totalRounds)) * 100));

  const renderArenaStage = () => {
    switch (meta.id) {
      case 'rabbit-harvest':
        return (
          <div className="rounded-3xl border-2 border-orange-200 bg-gradient-to-b from-sky-100 via-emerald-50 to-emerald-100 p-4 relative overflow-hidden">
            <div className="flex items-center justify-between text-xs font-extrabold text-emerald-900 mb-2">
              <span>Vườn Cà Rốt · Đã thu hoạch: {correctCount}/{totalRounds}</span>
              <span className="text-orange-700">
                {combo >= 3 ? '★ Đang kích hoạt Cà Rốt Vàng!' : 'Mục tiêu: ≥ 7 củ cà rốt'}
              </span>
            </div>
            <div className="grid grid-cols-10 gap-1.5 items-end pt-3 pb-1">
              {Array.from({ length: totalRounds }).map((_, i) => {
                const harvested = i < correctCount;
                const isGolden = harvested && i >= 2 && (i + 1) % 3 === 0;
                return (
                  <div key={i} className="flex flex-col items-center">
                    <div
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-sm font-black transition-transform duration-300 ${
                        harvested
                          ? isGolden
                            ? 'bg-amber-300 border-2 border-amber-600 scale-105 shadow-sm'
                            : 'bg-orange-400 border-2 border-orange-600 scale-100'
                          : 'bg-emerald-200/80 border-2 border-dashed border-emerald-400 opacity-75'
                      }`}
                    >
                      {harvested ? (isGolden ? '★' : '🥕') : '🌱'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'english-racing':
        return (
          <div className="rounded-3xl border-2 border-sky-200 bg-gradient-to-b from-sky-100 to-slate-100 p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-extrabold text-slate-700">
              <span>Đường Đua Siêu Tốc · Chặng {index + 1}/{totalRounds}</span>
              <span className="text-sky-700">
                {combo >= 2 ? '⚡ TURBO BOOST ĐANG BẬT!' : 'Cán đích trước Robot xanh!'}
              </span>
            </div>
            {/* Player Lane */}
            <div className="relative h-10 rounded-2xl bg-slate-800 border-2 border-slate-700 overflow-hidden px-3 flex items-center">
              <div className="w-full border-t-2 border-dashed border-slate-500/70" />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 text-sm">🏁</div>
              <div
                className="absolute top-1/2 -translate-y-1/2 transition-transform duration-500 flex items-center gap-1"
                style={{ left: `calc(${Math.max(4, Math.min(86, playerPercent))}% - 14px)` }}
              >
                {combo >= 2 && <span className="text-amber-400 text-xs font-black">🔥</span>}
                <span className="px-2 py-0.5 rounded-lg bg-sky-500 text-white text-xs font-black shadow">
                  🏎️ Em
                </span>
              </div>
            </div>
            {/* Rival Lane */}
            <div className="relative h-9 rounded-2xl bg-slate-700 border-2 border-slate-600 overflow-hidden px-3 flex items-center">
              <div className="w-full border-t-2 border-dashed border-slate-500/50" />
              <div
                className="absolute top-1/2 -translate-y-1/2 transition-transform duration-500"
                style={{ left: `calc(${Math.max(4, Math.min(86, rivalPercent))}% - 14px)` }}
              >
                <span className="px-2 py-0.5 rounded-lg bg-emerald-500 text-white text-xs font-black shadow">
                  🤖 Robot
                </span>
              </div>
            </div>
          </div>
        );

      case 'treasure-hunt':
        return (
          <div className="rounded-3xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 p-4">
            <div className="flex items-center justify-between text-xs font-extrabold text-amber-900 mb-2">
              <span>Bản Đồ Kho Báu · Rương đã mở: {correctCount}/{totalRounds}</span>
              <span>Mục tiêu: ≥ 7 rương</span>
            </div>
            <div className="grid grid-cols-10 gap-1.5">
              {Array.from({ length: totalRounds }).map((_, i) => {
                const opened = i < correctCount;
                const isCurrent = i === index;
                return (
                  <div
                    key={i}
                    className={`h-9 rounded-xl border-2 flex items-center justify-center text-xs font-black transition-transform ${
                      opened
                        ? 'bg-amber-400 border-amber-600 text-amber-950 shadow-sm'
                        : isCurrent
                          ? 'bg-white border-sky-500 text-sky-700 scale-105'
                          : 'bg-amber-100/70 border-amber-200 text-amber-700/60'
                    }`}
                  >
                    {opened ? '💎' : i + 1}
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'space-adventure':
        return (
          <div className="rounded-3xl border-2 border-violet-300 bg-gradient-to-r from-slate-900 via-indigo-950 to-violet-950 p-4 text-white">
            <div className="flex items-center justify-between text-xs font-extrabold text-violet-200 mb-2">
              <span>Hành Trình Ngân Hà · Hành tinh {Math.min(totalRounds, correctCount + 1)}/{totalRounds}</span>
              <span className="text-amber-300">Năng lượng: {playerPercent}%</span>
            </div>
            <div className="relative flex items-center justify-between gap-1 py-2">
              <div className="absolute left-2 right-2 top-1/2 h-1 bg-violet-700/70 -translate-y-1/2 rounded-full" />
              {Array.from({ length: totalRounds }).map((_, i) => {
                const reached = i < correctCount;
                const active = i === Math.min(totalRounds - 1, correctCount);
                return (
                  <div
                    key={i}
                    className={`relative z-10 w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-black ${
                      active
                        ? 'bg-amber-400 border-white text-slate-950 scale-110 animate-rocket-boost'
                        : reached
                          ? 'bg-sky-400 border-sky-200 text-slate-950'
                          : 'bg-indigo-900 border-violet-600 text-violet-300'
                    }`}
                  >
                    {active ? '🚀' : reached ? '★' : i + 1}
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'golden-bell':
        return (
          <div className="rounded-3xl border-2 border-yellow-300 bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-100 p-4">
            <div className="flex items-center justify-between text-xs font-extrabold text-amber-900 mb-2">
              <span>Sàn Đấu Rung Chuông Vàng · Bậc sáng: {correctCount}/{totalRounds}</span>
              <span>🔔 Rung chuông ở ≥ 7/10</span>
            </div>
            <div className="grid grid-cols-10 gap-1.5">
              {Array.from({ length: totalRounds }).map((_, i) => {
                const lit = i < correctCount;
                return (
                  <div
                    key={i}
                    className={`h-9 rounded-xl border-2 flex items-center justify-center text-xs font-black ${
                      lit
                        ? 'bg-yellow-400 border-amber-600 text-amber-950 shadow-sm'
                        : i === index
                          ? 'bg-white border-amber-500 text-amber-800'
                          : 'bg-white/85 border-amber-200 text-slate-600'
                    }`}
                  >
                    {lit ? '🔔' : i + 1}
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'balloon-pop':
      default:
        return (
          <div className="rounded-3xl border-2 border-cyan-200 bg-gradient-to-b from-sky-200 via-cyan-100 to-sky-50 p-3.5 flex items-center justify-between">
            <div className="text-xs sm:text-sm font-extrabold text-sky-900">
              🎈 Bầu Trời Bóng Bay · Đã bắn trúng: {correctCount}/{totalRounds}
            </div>
            <div className="text-xs font-extrabold text-cyan-800 bg-white/80 px-3 py-1 rounded-xl border border-cyan-200">
              Chạm quả bóng đáp án đúng (phím 1–4 hoặc A–D)
            </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-4 animate-scene-enter max-w-4xl mx-auto">
      {/* Compact Game Top HUD */}
      <div className="quest-card p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <MiniGameIconArt gameId={meta.id} size={46} />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              {meta.titleEn} · Câu {index + 1}/{totalRounds}
            </p>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 leading-tight">
              {meta.titleVi}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-amber-50 border-2 border-amber-200 text-xs sm:text-sm font-extrabold text-amber-900">
            Điểm: {score}
          </div>
          {combo >= 2 && (
            <div className="px-3 py-1.5 rounded-xl bg-orange-100 border-2 border-orange-300 text-xs sm:text-sm font-extrabold text-orange-800 flex items-center gap-1">
              <Flame className="w-4 h-4 text-orange-500" />
              x{combo}
            </div>
          )}
          {lifelinesLeft > 0 && selectedOptionId === null && currentRound.options.length > 2 && (
            <button
              type="button"
              onClick={handleUseLifeline}
              className="px-3 py-1.5 rounded-xl bg-violet-100 hover:bg-violet-200 border-2 border-violet-300 text-xs font-extrabold text-violet-900 flex items-center gap-1 cursor-pointer"
              title="Loại bỏ 2 phương án sai"
            >
              <Lightbulb className="w-4 h-4 text-violet-600" />
              50/50 ({lifelinesLeft})
            </button>
          )}
          <button
            type="button"
            onClick={onExit}
            className="btn-3d btn-3d-surface px-3 py-1.5 text-xs min-h-[36px]"
          >
            Thoát
          </button>
        </div>
      </div>

      {/* Animated Game Stage */}
      {renderArenaStage()}

      {/* Question Card */}
      <div className="quest-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <p className="text-sm sm:text-base font-extrabold text-[#0369A1]">
            {currentRound.instruction}
          </p>
          <span className="text-xs font-semibold text-slate-500 tabular-nums shrink-0">
            {currentRound.unitId.toUpperCase()} · Mức {currentRound.difficulty}
          </span>
        </div>

        {passage && (
          <div className="rounded-2xl bg-amber-50/70 border-2 border-amber-200 p-4 text-sm text-slate-800 leading-relaxed max-h-40 overflow-y-auto">
            <p className="font-display font-extrabold text-amber-900 mb-1">{passage.title}</p>
            <p className="whitespace-pre-line font-medium">{passage.content}</p>
          </div>
        )}

        {(currentRound.prompt !== currentRound.instruction || currentRound.audioScript) && (
          <div className="flex items-start gap-2.5">
            <button
              type="button"
              onClick={() =>
                soundService.speakEnglish(
                  stripFormattingTags(currentRound.audioScript || currentRound.prompt).replace(
                    /_+/g,
                    'blank'
                  )
                )
              }
              className="shrink-0 w-9 h-9 rounded-xl bg-sky-100 text-[#0284C7] hover:bg-sky-200 flex items-center justify-center transition-colors cursor-pointer mt-0.5"
              aria-label="Nghe câu hỏi bằng tiếng Anh"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            {currentRound.prompt !== currentRound.instruction && (
              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                {renderFormattedText(currentRound.prompt)}
              </h3>
            )}
          </div>
        )}

        {/* Options: Balloon Pop renders floating colorful SVG balloons; other games render tactile 3D choice cards */}
        {meta.id === 'balloon-pop' ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {currentRound.options.map((opt, idx) => {
              const style = BALLOON_STYLES[idx % BALLOON_STYLES.length];
              const isEliminated = eliminatedIds.includes(opt.id);
              const isSelected = selectedOptionId === opt.id;
              const revealed = selectedOptionId !== null;
              const isRight = opt.isCorrect;

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={revealed || isEliminated}
                  onClick={() => handleSelectOption(opt)}
                  className={`group relative flex flex-col items-center p-3 rounded-3xl border-2 transition-all cursor-pointer ${
                    isEliminated
                      ? 'opacity-20 scale-90 pointer-events-none border-slate-200'
                      : revealed && isRight
                        ? 'bg-emerald-50 border-emerald-500 scale-105 shadow-md'
                        : revealed && isSelected && !isRight
                          ? 'bg-rose-50 border-rose-400 opacity-75'
                          : 'bg-sky-50/60 border-sky-200 hover:border-sky-400 hover:-translate-y-1'
                  }`}
                >
                  <div
                    className={`w-full flex flex-col items-center ${
                      !revealed ? 'animate-balloon-bob' : ''
                    }`}
                    style={{ animationDelay: `${idx * 220}ms` }}
                  >
                    <div
                      className="w-24 h-28 sm:w-28 sm:h-32 rounded-[50%_50%_46%_46%] border-4 flex flex-col items-center justify-center p-2 text-center shadow-md relative"
                      style={{
                        backgroundColor:
                          revealed && isRight
                            ? '#22C55E'
                            : revealed && isSelected && !isRight
                              ? '#FB7185'
                              : style.fill,
                        borderColor:
                          revealed && isRight
                            ? '#15803D'
                            : revealed && isSelected && !isRight
                              ? '#BE123C'
                              : style.stroke,
                        color: revealed && isRight ? '#FFFFFF' : style.text,
                      }}
                    >
                      <span className="text-xs font-black opacity-90 mb-0.5">
                        {opt.label}
                      </span>
                      <span className="font-display font-extrabold text-sm sm:text-base leading-tight break-words">
                        {renderFormattedText(opt.text)}
                      </span>
                    </div>
                    <div className="w-0.5 h-6 bg-slate-400/70" />
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {currentRound.options.map((opt) => {
              const isEliminated = eliminatedIds.includes(opt.id);
              const isSelected = selectedOptionId === opt.id;
              const revealed = selectedOptionId !== null;
              const isRight = opt.isCorrect;

              let cardClasses =
                'bg-white border-slate-200 hover:border-sky-400 hover:bg-sky-50/50 text-slate-900';
              if (isEliminated) {
                cardClasses = 'bg-slate-100 border-slate-200 text-slate-500 opacity-55 line-through';
              } else if (revealed && isRight) {
                cardClasses = 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-sm';
              } else if (revealed && isSelected && !isRight) {
                cardClasses = 'bg-rose-50 border-rose-400 text-rose-950';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={revealed || isEliminated}
                  onClick={() => handleSelectOption(opt)}
                  className={`flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all cursor-pointer min-h-[58px] ${cardClasses}`}
                >
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-display font-extrabold text-sm shrink-0 border-2 ${
                      revealed && isRight
                        ? 'bg-emerald-500 border-emerald-600 text-white'
                        : revealed && isSelected && !isRight
                          ? 'bg-rose-500 border-rose-600 text-white'
                          : 'bg-slate-100 border-slate-300 text-slate-700'
                    }`}
                  >
                    {opt.label}
                  </span>
                  <span className="font-bold text-base leading-snug flex-1">
                    {renderFormattedText(opt.text)}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Immediate Right/Wrong Feedback & Always-Allow-Next */}
        {selectedOptionId !== null && (
          <div
            className={`rounded-2xl border-2 p-4 space-y-3 animate-badge-pop ${
              isCorrectCurrent
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                {isCorrectCurrent ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-display font-extrabold text-base">
                    {isCorrectCurrent ? (
                      'Chính xác tuyệt vời!'
                    ) : (
                      <>Chưa đúng rồi — Đáp án đúng là: {renderFormattedText(currentRound.correctAnswerDisplay)}</>
                    )}
                  </p>
                  <p className="text-sm font-semibold opacity-90 mt-0.5">
                    {currentRound.explanationVi}
                  </p>
                  {!isCorrectCurrent && (
                    <p className="text-xs font-bold text-amber-800 mt-1 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      Đã lưu vào Sổ tay câu sai để em ôn lại sau — tiếp tục sang câu kế tiếp nhé!
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="btn-3d btn-3d-sky px-5 py-2.5 text-sm shrink-0"
              >
                {index + 1 >= totalRounds ? 'Xem tổng kết' : 'Câu tiếp theo'}
                <span className="hidden sm:inline text-xs opacity-80 font-bold">[Enter]</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
