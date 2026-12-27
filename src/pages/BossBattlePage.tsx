import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Crown,
  Flame,
  Lock,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { AppRoute, BossId, QuestionItem } from '../types/curriculum';
import {
  BOSSES_CATALOG,
  buildBossQuestions,
  type BossMeta,
  type GameFilterConfig,
} from '../games/gamePool';
import { BossArenaArt, BossSprite, type BossVisualState } from '../games/GameArt';
import { BOSS_ARENA_IMAGES } from '../data/assets';
import { getUnitsForGrade } from '../data/gradeRegistry';
import { GameSetupPanel } from '../games/GameSetupPanel';
import { QuestionRenderer, renderFormattedText } from '../question-engine/QuestionRenderer';
import { getNormalizedQuestionPrompt } from '../question-engine/englishPromptNormalizer';
import { gradeQuestion, hasValidAnswer, type GradeResult } from '../question-engine/grading';
import { getAnyPassageById } from '../data/questionLookup';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { useGrade } from '../game-engine/GradeContext';
import { soundService } from '../services/soundService';
import { AvatarBadge, PetBadge } from '../components/AvatarPetArt';

interface BossBattlePageProps {
  initialBossId?: BossId;
  initialUnitId?: string;
  onNavigate: (route: AppRoute) => void;
}

type BattleStage = 'select' | 'setup' | 'battle' | 'summary';

function formatUnitLabel(unitId: string): string {
  if (unitId === 'review') return 'Review SGK';
  const match = unitId.match(/^(?:g5-)?unit-(\d+)$/);
  return match ? `Unit ${match[1]}` : unitId;
}

export const BossBattlePage: React.FC<BossBattlePageProps> = ({
  initialBossId,
  initialUnitId,
  onNavigate,
}) => {
  const { progress, recordQuestionResult, awardBonusOnce } = useGame();
  const { activeGrade } = useGrade();
  const {
    overlayVersion,
    isBossVisible,
    isUnitVisible,
    isFeatureVisible,
    isGuestMode,
    isAdmin,
    siteConfig,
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

  const visibleBosses = useMemo(
    () => BOSSES_CATALOG.filter((b) => isBossVisible(b.id)),
    [isBossVisible]
  );

  const initialAllowedBoss = initialBossId && isBossVisible(initialBossId) ? initialBossId : null;
  const [selectedBossId, setSelectedBossId] = useState<BossId | null>(initialAllowedBoss);
  const [stage, setStage] = useState<BattleStage>(initialAllowedBoss ? 'setup' : 'select');
  const [filter, setFilter] = useState<GameFilterConfig>({
    unitId: initialUnitId && isUnitVisible(initialUnitId) ? initialUnitId : 'all',
    skill: 'all',
    difficulty: 'all',
  });

  useEffect(() => {
    setFilter((prev) => (prev.unitId === 'all' ? prev : { ...prev, unitId: 'all' }));
  }, [activeGrade]);

  // Active battle state
  const [sessionId, setSessionId] = useState(() => `boss-${Date.now()}`);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [draftAnswer, setDraftAnswer] = useState<unknown>(null);
  const [checkedResult, setCheckedResult] = useState<GradeResult | null>(null);
  const [bossHp, setBossHp] = useState(100);
  const [playerShield, setPlayerShield] = useState(100);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [bossVisual, setBossVisual] = useState<BossVisualState>('idle');
  const [battleLogVi, setBattleLogVi] = useState('');
  const [rewardClaimedNow, setRewardClaimedNow] = useState(false);

  const selectedBoss: BossMeta | null = useMemo(
    () => visibleBosses.find((b) => b.id === selectedBossId) || null,
    [selectedBossId, visibleBosses]
  );

  const defeatedBossIds = useMemo(() => {
    return new Set(
      progress.awardedEventIds
        .filter((e) => e.startsWith('boss-win:'))
        .map((e) => e.split(':')[1])
    );
  }, [progress.awardedEventIds]);

  const effectiveUnitFilter =
    filter.unitId !== 'all' && !isUnitVisible(filter.unitId) ? 'all' : filter.unitId;

  const previewQuestionCount = useMemo(() => {
    void overlayVersion;
    if (!selectedBoss) return 0;
    return buildBossQuestions(selectedBoss.id, effectiveUnitFilter, filter.difficulty, {
      recordHistory: false,
      allowedUnitIds,
    }).length;
  }, [filter.difficulty, effectiveUnitFilter, selectedBoss, overlayVersion, allowedUnitIds]);

  const startBattle = useCallback(
    (boss: BossMeta, cfg: GameFilterConfig) => {
      const safeUnit = cfg.unitId !== 'all' && !isUnitVisible(cfg.unitId) ? 'all' : cfg.unitId;
      const qs = buildBossQuestions(boss.id, safeUnit, cfg.difficulty, { allowedUnitIds });
      if (qs.length === 0) return;
      setQuestions(qs);
      setSessionId(`boss-${boss.id}-${Date.now()}`);
      setCurrentIndex(0);
      setDraftAnswer(null);
      setCheckedResult(null);
      setBossHp(boss.hp);
      setPlayerShield(100);
      setCombo(0);
      setCorrectCount(0);
      setBossVisual('idle');
      setBattleLogVi(boss.battleTauntVi);
      setRewardClaimedNow(false);
      soundService.playBoost();
      setStage('battle');
    },
    [allowedUnitIds, isUnitVisible]
  );

  const currentQuestion = questions[currentIndex];
  const currentPassage = useMemo(
    () => (currentQuestion?.passageId ? getAnyPassageById(currentQuestion.passageId) : undefined),
    [currentQuestion?.passageId]
  );

  const handleCheckAttack = useCallback(() => {
    if (!currentQuestion || !selectedBoss || checkedResult) return;
    if (!hasValidAnswer(currentQuestion, draftAnswer)) return;

    const result = gradeQuestion(currentQuestion, draftAnswer);
    setCheckedResult(result);

    const baseDamage = Math.ceil(selectedBoss.hp / Math.max(1, Math.ceil(questions.length * 0.6)));

    if (result.isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setCorrectCount((c) => c + 1);
      const comboBonus = nextCombo >= 3 ? Math.round(baseDamage * 0.35) : 0;
      const totalDmg = baseDamage + comboBonus;
      const nextHp = Math.max(0, bossHp - totalDmg);
      setBossHp(nextHp);
      setBossVisual(nextHp === 0 ? 'defeated' : 'hit');
      setBattleLogVi(
        nextHp === 0
          ? selectedBoss.victoryLineVi
          : nextCombo >= 3
            ? `Siêu đòn liên hoàn x${nextCombo}! Gây ${totalDmg} sát thương lên ${selectedBoss.nameVi}!`
            : `Tuyệt vời! Em tung đòn chính xác gây ${totalDmg} sát thương lên ${selectedBoss.nameVi}!`
      );
      soundService.playHit();
      setTimeout(() => {
        setBossVisual((curr) => (curr === 'hit' ? 'idle' : curr));
      }, 650);
    } else {
      setCombo(0);
      setPlayerShield((s) => Math.max(20, s - 12));
      setBossVisual('attack');
      setBattleLogVi(
        `${selectedBoss.nameVi} phản đòn nhẹ vào Khiên! Xem lời giải bên dưới rồi phản công ở câu tiếp theo nhé!`
      );
      soundService.playBossAttack();
      setTimeout(() => {
        setBossVisual((curr) => (curr === 'attack' ? 'idle' : curr));
      }, 600);
    }

    // Sync with Question Engine, XP, Achievements & Mistake Notebook
    recordQuestionResult({
      question: currentQuestion,
      isCorrect: result.isCorrect,
      studentDisplay: result.studentDisplay,
      correctDisplay: result.correctDisplay,
      sessionKey: sessionId,
    });
  }, [
    bossHp,
    checkedResult,
    combo,
    currentQuestion,
    draftAnswer,
    questions.length,
    recordQuestionResult,
    selectedBoss,
    sessionId,
  ]);

  const handleNextTurn = useCallback(() => {
    if (!selectedBoss) return;
    soundService.playClick();
    if (currentIndex + 1 >= questions.length) {
      const neededToWin = Math.ceil(questions.length * 0.6);
      const defeated = bossHp <= 0 || correctCount >= neededToWin;
      if (defeated) {
        soundService.playBossDefeat();
        const awarded = awardBonusOnce(
          `boss-win:${selectedBoss.id}`,
          selectedBoss.rewardXp,
          selectedBoss.rewardGold,
          `Chiến thắng ${selectedBoss.nameVi}!`,
          selectedBoss.rewardGems
        );
        setRewardClaimedNow(awarded);
      }
      setStage('summary');
      return;
    }
    setCurrentIndex((i) => i + 1);
    setDraftAnswer(null);
    setCheckedResult(null);
  }, [awardBonusOnce, bossHp, correctCount, currentIndex, questions.length, selectedBoss]);

  // Global keyboard shortcut: Enter to attack or advance after checking
  useEffect(() => {
    if (stage !== 'battle' || !currentQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key !== 'Enter') return;
      const target = e.target as HTMLElement | null;
      const isTypingField = Boolean(
        target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable)
      );
      if (checkedResult) {
        e.preventDefault();
        handleNextTurn();
      } else if (!isTypingField && hasValidAnswer(currentQuestion, draftAnswer)) {
        e.preventDefault();
        handleCheckAttack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, currentQuestion, checkedResult, draftAnswer, handleCheckAttack, handleNextTurn]);

  // ---------- SUMMARY SCREEN ----------
  if (stage === 'summary' && selectedBoss) {
    const total = Math.max(1, questions.length);
    const accuracy = Math.round((correctCount / total) * 100);
    const needed = Math.ceil(total * 0.6);
    const victory = bossHp <= 0 || correctCount >= needed;

    const currentBossIdx = visibleBosses.findIndex((b) => b.id === selectedBoss.id);
    const nextSequentialBoss =
      currentBossIdx >= 0 && currentBossIdx + 1 < visibleBosses.length
        ? visibleBosses[currentBossIdx + 1]
        : null;
    const nextUndefeatedBoss =
      visibleBosses.slice(currentBossIdx + 1).find((b) => !defeatedBossIds.has(b.id)) ||
      visibleBosses.find((b) => b.id !== selectedBoss.id && !defeatedBossIds.has(b.id)) ||
      nextSequentialBoss;

    return (
      <div className="quest-card overflow-hidden text-center animate-scene-enter max-w-2xl mx-auto">
        {/* 3D Conquered Arena Header */}
        <div className="relative h-36 sm:h-40 overflow-hidden bg-slate-900 flex items-center justify-center">
          <BossArenaArt bossId={selectedBoss.id} />
          <div
            className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/50 to-slate-950/35"
            aria-hidden="true"
          />
          <div className="relative z-10 flex items-center justify-center gap-6">
            <AvatarBadge
              avatarId={progress.avatarId}
              color={progress.avatarColor}
              loadout={progress.avatarLoadout}
              size={80}
              animated
            />
            <div className="w-9 h-9 rounded-xl bg-amber-400 border-2 border-amber-600 text-amber-950 font-display font-black text-xs flex items-center justify-center shadow">
              VS
            </div>
            <BossSprite
              bossId={selectedBoss.id}
              state={victory ? 'defeated' : 'idle'}
              size={84}
              animated={false}
              className="ring-3 ring-white/80"
            />
          </div>
          <span className="absolute bottom-2 right-3 z-10 text-xs font-extrabold text-slate-100">
            {selectedBoss.arenaNameVi}
          </span>
        </div>

        <div className="p-6 sm:p-7 space-y-5">
          <div>
            <p
              className="text-xs font-extrabold uppercase tracking-wider"
              style={{ color: selectedBoss.accentColor }}
            >
              {victory ? 'Chiến thắng Đấu trường Boss!' : 'Hoàn thành trận đấu tập!'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              {victory
                ? `Em đã đánh bại ${selectedBoss.nameVi}!`
                : `${selectedBoss.nameVi} chỉ còn một chút HP thôi!`}
            </h2>
            <p className="text-sm font-semibold text-slate-600 mt-1">
              {victory
                ? selectedBoss.victoryLineVi
                : 'Mọi câu trả lời sai đã được lưu vào Sổ tay câu sai để em ôn lại và tái đấu ngay.'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 p-3">
              <p className="text-xs font-extrabold text-emerald-700">Đòn chính xác</p>
              <p className="font-display text-2xl font-extrabold text-emerald-900 tabular-nums">
                {correctCount}/{total}
              </p>
            </div>
            <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-3">
              <p className="text-xs font-extrabold text-sky-700">Độ chính xác</p>
              <p className="font-display text-2xl font-extrabold text-sky-900 tabular-nums">
                {accuracy}%
              </p>
            </div>
            <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-3">
              <p className="text-xs font-extrabold text-amber-700">HP Boss còn</p>
              <p className="font-display text-2xl font-extrabold text-amber-900 tabular-nums">
                {bossHp}
              </p>
            </div>
          </div>

          {rewardClaimedNow && (
            <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 px-4 py-3 text-sm font-extrabold text-amber-900 flex items-center justify-center gap-2 tabular-nums">
              <Trophy className="w-5 h-5 text-amber-600" />
              Phần thưởng hạ Boss: +{selectedBoss.rewardXp} XP · +{selectedBoss.rewardGold} Vàng · +
              {selectedBoss.rewardGems} Ngọc!
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {victory && nextUndefeatedBoss ? (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setSelectedBossId(nextUndefeatedBoss.id);
                  setFilter({ unitId: 'all', skill: 'all', difficulty: 'all' });
                  setStage('setup');
                }}
                className="btn-3d btn-3d-gold px-5 py-2.5 text-sm"
              >
                <Swords className="w-4 h-4" />
                Đấu {nextUndefeatedBoss.nameVi}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => startBattle(selectedBoss, filter)}
              className={`btn-3d px-5 py-2.5 text-sm ${
                victory && nextUndefeatedBoss ? 'btn-3d-green' : 'btn-3d-green'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
              Tái đấu ngay
            </button>
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setStage('select');
                setSelectedBossId(null);
              }}
              className="btn-3d btn-3d-purple px-5 py-2.5 text-sm"
            >
              Chọn Boss khác
            </button>
            {(isFeatureVisible('mistakes') || isGuestMode) && (
              <button
                type="button"
                onClick={() => onNavigate({ page: 'mistakes' })}
                className="btn-3d btn-3d-surface px-4 py-2.5 text-sm inline-flex items-center gap-1.5"
              >
                {!isFeatureVisible('mistakes') && (
                  <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                )}
                Sổ tay câu sai
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---------- ACTIVE BOSS BATTLE ARENA ----------
  if (stage === 'battle' && selectedBoss && currentQuestion) {
    const bossHpPercent = Math.max(0, Math.round((bossHp / selectedBoss.hp) * 100));
    const canCheck = !checkedResult && hasValidAnswer(currentQuestion, draftAnswer);

    return (
      <div className="space-y-4 animate-scene-enter max-w-4xl mx-auto">
        {/* Compact Live 3D Arena Stage with Translucent High-Contrast HUD */}
        <div
          className="quest-card p-3 sm:p-4 relative overflow-hidden"
          style={{
            borderColor: `${selectedBoss.accentColor}99`,
          }}
        >
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <BossArenaArt bossId={selectedBoss.id} />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/68 via-slate-900/45 to-slate-950/78" />
          </div>

          <div className="relative z-10 flex items-center justify-between gap-2 mb-2.5">
            <span
              className="text-xs font-extrabold px-2.5 py-1 rounded-xl text-white shadow-sm tabular-nums truncate"
              style={{ backgroundColor: selectedBoss.accentColor }}
            >
              {selectedBoss.arenaNameVi} · Lượt {currentIndex + 1}/{questions.length}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              {combo >= 2 && (
                <span className="px-2.5 py-1 rounded-xl bg-amber-400/95 text-xs font-extrabold text-amber-950 flex items-center gap-1 tabular-nums shadow-sm">
                  <Flame className="w-3.5 h-3.5 text-orange-700" />
                  x{combo}
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setStage('select');
                  setSelectedBossId(null);
                }}
                className="px-3 py-1 rounded-xl bg-slate-950/70 hover:bg-slate-900 border border-white/25 text-xs font-extrabold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Rút lui
              </button>
            </div>
          </div>

          {/* Sleek Side-by-Side Face-off Row (stays horizontal across screens) */}
          <div className="relative z-10 grid grid-cols-[1fr_auto_1fr] gap-2 sm:gap-3 items-center">
            {/* Player side */}
            <div className="flex items-center gap-2.5 bg-slate-950/65 backdrop-blur-sm rounded-2xl border border-sky-300/35 p-2 sm:p-2.5 min-w-0">
              <div className="flex items-end -space-x-2.5 shrink-0">
                <AvatarBadge
                  avatarId={progress.avatarId}
                  color={progress.avatarColor}
                  loadout={progress.avatarLoadout}
                  size={48}
                  animated={false}
                />
                <div className="hidden sm:block">
                  <PetBadge
                    petId={progress.petId}
                    petAccessoryId={progress.petAccessoryId}
                    mood={
                      checkedResult
                        ? checkedResult.isCorrect
                          ? 'celebrate'
                          : 'encourage'
                        : 'idle'
                    }
                    size={32}
                  />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1 text-xs font-extrabold text-white">
                  <span className="truncate">Đội Chiến Binh</span>
                  <span className="flex items-center gap-0.5 text-emerald-300 tabular-nums shrink-0">
                    <Shield className="w-3.5 h-3.5" />
                    {playerShield}%
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-800/90 overflow-hidden mt-1 border border-white/15">
                  <div
                    className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
                    style={{ width: `${playerShield}%` }}
                  />
                </div>
                <p className="text-xs font-bold text-slate-200 mt-0.5 tabular-nums truncate">
                  Đúng {correctCount}/{questions.length} đòn
                </p>
              </div>
            </div>

            {/* Compact VS Emblem */}
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-400 border-2 border-amber-600 text-amber-950 font-display font-black text-xs flex items-center justify-center shadow-md shrink-0">
              VS
            </div>

            {/* Boss side */}
            <div className="flex items-center gap-2.5 bg-slate-950/65 backdrop-blur-sm rounded-2xl border border-rose-300/35 p-2 sm:p-2.5 min-w-0">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1 text-xs font-extrabold text-white">
                  <span className="truncate">{selectedBoss.nameVi}</span>
                  <span className="text-rose-200 tabular-nums shrink-0">
                    {bossHp}/{selectedBoss.hp}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-800/90 overflow-hidden mt-1 border border-white/15">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${bossHpPercent}%`,
                      background: `linear-gradient(90deg, ${selectedBoss.accentColor}, #EF4444)`,
                    }}
                  />
                </div>
                <p className="text-xs font-bold text-slate-200 mt-0.5 truncate">
                  {selectedBoss.titleVi}
                </p>
              </div>
              <BossSprite
                bossId={selectedBoss.id}
                state={bossVisual}
                size={52}
                animated={false}
              />
            </div>
          </div>

          {/* Slim High-Contrast Boss Dialogue Strip */}
          <div className="relative z-10 mt-2 rounded-xl bg-slate-950/72 backdrop-blur-sm border border-white/15 px-3 py-1.5 text-xs font-bold text-slate-100 flex items-center gap-2">
            <Swords className="w-3.5 h-3.5 shrink-0 text-amber-300" />
            <span className="truncate">{battleLogVi}</span>
          </div>
        </div>

        {/* Authentic Multi-Type Question Card */}
        <div className="quest-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <p className="text-sm sm:text-base font-extrabold text-[#0369A1]">
              {getNormalizedQuestionPrompt(currentQuestion).instructionEn}
            </p>
            <span className="text-xs font-semibold text-slate-500 tabular-nums shrink-0">
              {formatUnitLabel(currentQuestion.unitId)} · Mức {currentQuestion.difficulty}
            </span>
          </div>

          {currentPassage && (
            <div className="rounded-2xl bg-amber-50/75 border-2 border-amber-200 p-4 text-sm text-slate-800 leading-relaxed max-h-48 overflow-y-auto">
              <p className="font-display font-extrabold text-amber-900 mb-1">
                {currentPassage.title}
              </p>
              <p className="whitespace-pre-line font-medium">{currentPassage.content}</p>
            </div>
          )}

          <QuestionRenderer
            question={currentQuestion}
            value={draftAnswer}
            onChange={setDraftAnswer}
            checkedResult={checkedResult || undefined}
            onTriggerCheck={handleCheckAttack}
          />

          {/* Action / Feedback Bar */}
          {!checkedResult ? (
            <div className="flex justify-end pt-2">
              <button
                type="button"
                disabled={!canCheck}
                onClick={handleCheckAttack}
                className={`px-6 py-3 text-base font-display font-extrabold rounded-2xl inline-flex items-center justify-center gap-2 transition-all ${
                  canCheck
                    ? 'btn-3d btn-3d-orange cursor-pointer'
                    : 'bg-slate-100 text-slate-400 border-2 border-slate-200 cursor-not-allowed'
                }`}
              >
                <Swords className="w-5 h-5" />
                Tung đòn tấn công!
              </button>
            </div>
          ) : (
            <div
              className={`rounded-2xl border-2 p-4 space-y-3 animate-badge-pop ${
                checkedResult.isCorrect
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-amber-50 border-amber-300 text-amber-950'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  {checkedResult.isCorrect ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-display font-extrabold text-base">
                      {checkedResult.isCorrect ? (
                        'Đòn đánh chuẩn xác!'
                      ) : (
                        <>Chưa trúng đích — Đáp án đúng: {renderFormattedText(checkedResult.correctDisplay)}</>
                      )}
                    </p>
                    <p className="text-sm font-semibold opacity-90 mt-0.5">
                      {currentQuestion.explanationVi}
                    </p>
                    {!checkedResult.isCorrect && (
                      <p className="text-xs font-bold text-amber-800 mt-1 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        Đã lưu câu này vào Sổ tay câu sai — nhấn Đòn tiếp theo để đánh tiếp nhé!
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNextTurn}
                  className="btn-3d btn-3d-sky px-5 py-2.5 text-sm shrink-0"
                >
                  {currentIndex + 1 >= questions.length ? 'Xem kết quả trận đấu' : 'Đòn tiếp theo'}
                  <span className="hidden sm:inline text-xs opacity-80 font-bold">[Enter]</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---------- PRE-BATTLE SETUP SCREEN ----------
  if (stage === 'setup' && selectedBoss) {
    return (
      <GameSetupPanel
        titleVi={selectedBoss.nameVi}
        titleEn={selectedBoss.titleVi}
        taglineVi={selectedBoss.skillsVi}
        accentColor={selectedBoss.accentColor}
        rulesVi={selectedBoss.rulesVi}
        instructionsVi={selectedBoss.instructionsVi}
        objectiveVi={selectedBoss.objectiveVi}
        controlsVi="Chuột, cảm ứng hoặc bàn phím (nhấn Enter để tung đòn nhanh)"
        filter={filter}
        onChangeFilter={setFilter}
        showSkillFilter={false}
        availableCountLabel={`${previewQuestionCount} câu đấu Boss · ${selectedBoss.hp} HP`}
        artSlot={
          <BossSprite
            bossId={selectedBoss.id}
            state="idle"
            size={72}
            animated={false}
            className="ring-3 ring-white/85"
          />
        }
        bannerImageSrc={BOSS_ARENA_IMAGES[selectedBoss.id]}
        bannerAlt={`Đấu trường 3D ${selectedBoss.arenaNameVi}`}
        arenaLabelVi={selectedBoss.arenaNameVi}
        recommendedUnits={selectedBoss.recommendedUnits}
        startButtonLabel={`Khiêu chiến ${selectedBoss.nameVi}!`}
        onStart={() => startBattle(selectedBoss, filter)}
        onBack={() => {
          soundService.playClick();
          setStage('select');
          setSelectedBossId(null);
        }}
      />
    );
  }

  // ---------- 6 BOSSES SELECTION HALL ----------
  const defeatedVisibleCount = visibleBosses.filter((b) => defeatedBossIds.has(b.id)).length;
  const defeatedPct = Math.round((defeatedVisibleCount / Math.max(1, visibleBosses.length)) * 100);

  return (
    <div className="max-w-7xl mx-auto space-y-4 animate-scene-enter">
      {/* Compact Header with Mini Games Shortcut & Visual Conquest Progress */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate({ page: 'hub' });
              }}
              className="text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              Quay lại Trang chủ
            </button>
            {(isFeatureVisible('mini-games') || isGuestMode) && (
              <>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    onNavigate({ page: 'mini-games' });
                  }}
                  className="text-slate-600 hover:text-[#0284C7] hover:underline cursor-pointer whitespace-nowrap inline-flex items-center gap-1"
                >
                  {!isFeatureVisible('mini-games') && (
                    <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  )}
                  Kho 8 Trò Chơi
                </button>
              </>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
            Đấu Trường 6 Boss
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-slate-600">
            Mỗi Thủ lĩnh thử thách một nhóm kỹ năng Học kỳ I &amp; II bằng đầy đủ dạng bài tương tác. Chọn Đấu trường tự do!
          </p>
        </div>

        <div className="px-4 py-2 rounded-2xl bg-white border-2 border-amber-200 min-w-[190px] shrink-0">
          <div className="flex items-center justify-between gap-3 text-xs sm:text-sm font-extrabold text-amber-900 tabular-nums">
            <span className="inline-flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-amber-500" />
              Boss đã hạ
            </span>
            <span>
              {defeatedVisibleCount}/{visibleBosses.length}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-amber-100 overflow-hidden mt-1.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-all duration-300"
              style={{ width: `${defeatedPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Balanced 3x2 Unobstructed 3D Arena + Boss Showcase Cards (Fits 1 Desktop Screen) */}
      {visibleBosses.length === 0 ? (
        <div className="quest-card p-8 text-center space-y-2">
          <p className="text-lg font-display font-extrabold text-slate-900">
            Đấu Trường Boss đang tạm đóng theo lịch học của Admin Đội Chiến binh
          </p>
          <p className="text-sm font-semibold text-slate-600">
            Em hãy tiếp tục ôn tập ở các phần bài học nhé!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleBosses.map((boss, idx) => {
            const isDefeated = defeatedBossIds.has(boss.id);
            const hiddenForStudents = isAdmin && siteConfig.hiddenBossIds.includes(boss.id);
            const stageLabel =
              boss.id === 'final-boss' ? 'Trùm Cuối U1–20' : `Chặng ${idx + 1}`;

            return (
              <div
                key={boss.id}
                className={`group quest-card-interactive overflow-hidden flex flex-col justify-between ${
                  hiddenForStudents ? 'opacity-75' : ''
                }`}
                style={{
                  borderColor: hiddenForStudents
                    ? '#FDA4AF'
                    : isDefeated
                      ? '#86EFAC'
                      : `${boss.accentColor}66`,
                  background:
                    boss.id === 'final-boss'
                      ? 'linear-gradient(155deg, #FFFBEB 0%, #FFFFFF 60%, #FEF3C7 100%)'
                      : '#FFFFFF',
                }}
              >
                {/* Full Unobstructed 3D Arena & Boss Showcase Banner */}
                <div className="relative h-40 sm:h-44 overflow-hidden bg-slate-900">
                  <BossArenaArt
                    bossId={boss.id}
                    className="transition-transform duration-300 group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/88 via-slate-950/20 to-slate-950/25"
                    aria-hidden="true"
                  />

                  {/* Top Row: Progression Stage (left) + Status/XP (right) */}
                  <div className="absolute top-2.5 left-3 right-3 z-10 flex items-center justify-between gap-2 text-xs font-extrabold tabular-nums">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-lg px-2 py-0.5 backdrop-blur-xs ${
                          boss.id === 'final-boss'
                            ? 'bg-amber-400/90 text-amber-950'
                            : 'bg-slate-950/65 text-white'
                        }`}
                      >
                        {stageLabel}
                      </span>
                      {hiddenForStudents && (
                        <span className="rounded-lg px-2 py-0.5 bg-rose-700 text-white">
                          Đang ẩn HS
                        </span>
                      )}
                    </div>

                    {isDefeated ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-950/75 px-2 py-0.5 text-emerald-300 backdrop-blur-xs">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Đã đánh bại
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-950/65 px-2 py-0.5 text-amber-300 backdrop-blur-xs">
                        <Trophy className="w-3.5 h-3.5" />
                        +{boss.rewardXp} XP
                      </span>
                    )}
                  </div>

                  {/* Bottom Full-Width Arena Caption + HP/Questions */}
                  <div className="absolute bottom-2.5 left-3 right-3 z-10 flex items-end justify-between gap-2 text-white">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-200 leading-tight">
                        Đấu trường
                      </div>
                      <div className="text-sm font-display font-extrabold text-white leading-tight truncate">
                        {boss.arenaNameVi}
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-amber-200 tabular-nums shrink-0 whitespace-nowrap">
                      {boss.hp} HP · {boss.questionCount} câu
                    </span>
                  </div>
                </div>

                {/* Clean Compact Card Body (Zero Nested Boxes, Zero Duplicate Avatar) */}
                <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div>
                      <div
                        className="text-xs font-extrabold truncate"
                        style={{ color: boss.accentColor }}
                      >
                        {boss.titleVi}
                      </div>
                      <h2 className="font-display text-lg font-extrabold text-slate-900 leading-tight truncate">
                        {boss.nameVi}
                      </h2>
                    </div>

                    <p className="text-xs font-semibold text-slate-600 leading-relaxed line-clamp-2">
                      {boss.skillsVi}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setSelectedBossId(boss.id);
                      setFilter({ unitId: 'all', skill: 'all', difficulty: 'all' });
                      setStage('setup');
                    }}
                    className={`btn-3d w-full py-2 text-xs sm:text-sm ${
                      boss.id === 'final-boss' ? 'btn-3d-gold' : 'btn-3d-purple'
                    }`}
                  >
                    <Swords className="w-4 h-4" />
                    {isDefeated ? 'Tái đấu Boss' : 'Khiêu chiến ngay'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
