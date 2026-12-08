import React, { useCallback, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Crown,
  Flame,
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
import { BossSprite, type BossVisualState } from '../games/GameArt';
import { GameSetupPanel } from '../games/GameSetupPanel';
import { QuestionRenderer } from '../question-engine/QuestionRenderer';
import { gradeQuestion, hasValidAnswer, type GradeResult } from '../question-engine/grading';
import { getAnyPassageById } from '../data/questionLookup';
import { useGame } from '../game-engine/GameContext';
import { soundService } from '../services/soundService';
import { AvatarBadge, PetBadge } from '../components/AvatarPetArt';

interface BossBattlePageProps {
  initialBossId?: BossId;
  initialUnitId?: string;
  onNavigate: (route: AppRoute) => void;
}

type BattleStage = 'select' | 'setup' | 'battle' | 'summary';

export const BossBattlePage: React.FC<BossBattlePageProps> = ({
  initialBossId,
  initialUnitId,
  onNavigate,
}) => {
  const { progress, recordQuestionResult, awardBonusOnce } = useGame();
  const [selectedBossId, setSelectedBossId] = useState<BossId | null>(initialBossId || null);
  const [stage, setStage] = useState<BattleStage>(initialBossId ? 'setup' : 'select');
  const [filter, setFilter] = useState<GameFilterConfig>({
    unitId: initialUnitId || 'all',
    skill: 'all',
    difficulty: 'all',
  });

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
    () => BOSSES_CATALOG.find((b) => b.id === selectedBossId) || null,
    [selectedBossId]
  );

  const defeatedBossIds = useMemo(() => {
    return new Set(
      progress.awardedEventIds
        .filter((e) => e.startsWith('boss-win:'))
        .map((e) => e.split(':')[1])
    );
  }, [progress.awardedEventIds]);

  const previewQuestionCount = useMemo(() => {
    if (!selectedBoss) return 0;
    return buildBossQuestions(selectedBoss.id, filter.unitId, filter.difficulty).length;
  }, [filter.difficulty, filter.unitId, selectedBoss]);

  const startBattle = useCallback(
    (boss: BossMeta, cfg: GameFilterConfig) => {
      const qs = buildBossQuestions(boss.id, cfg.unitId, cfg.difficulty);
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
    []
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
            ? `SIÊU ĐÒN COMBO x${nextCombo}! Gây ${totalDmg} sát thương lên ${selectedBoss.nameEn}!`
            : `Tuyệt vời! Em tung đòn chính xác gây ${totalDmg} sát thương lên ${selectedBoss.nameEn}!`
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
        `${selectedBoss.nameEn} phản đòn nhẹ vào Khiên! Xem lời giải bên dưới rồi phản công ở câu tiếp theo nhé!`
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
          `Chiến thắng ${selectedBoss.nameEn}!`,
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

  // ---------- SUMMARY SCREEN ----------
  if (stage === 'summary' && selectedBoss) {
    const total = Math.max(1, questions.length);
    const accuracy = Math.round((correctCount / total) * 100);
    const needed = Math.ceil(total * 0.6);
    const victory = bossHp <= 0 || correctCount >= needed;

    return (
      <div className="quest-card p-6 sm:p-8 text-center space-y-6 animate-scene-enter max-w-2xl mx-auto">
        <div className="flex items-center justify-center gap-5">
          <AvatarBadge
            avatarId={progress.avatarId}
            color={progress.avatarColor}
            loadout={progress.avatarLoadout}
            size={92}
            animated
          />
          <BossSprite
            bossId={selectedBoss.id}
            state={victory ? 'defeated' : 'idle'}
            size={104}
          />
        </div>

        <div>
          <p
            className="text-xs font-extrabold uppercase tracking-wider"
            style={{ color: selectedBoss.accentColor }}
          >
            {victory ? 'CHIẾN THẮNG ĐẤU TRƯỜNG BOSS!' : 'HOÀN THÀNH TRẬN ĐẤU TẬP!'}
          </p>
          <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-1">
            {victory
              ? `Em đã đánh bại ${selectedBoss.nameEn}!`
              : `${selectedBoss.nameEn} chỉ còn một chút HP thôi!`}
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
            <p className="font-display text-2xl font-extrabold text-emerald-900">
              {correctCount}/{total}
            </p>
          </div>
          <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-3">
            <p className="text-xs font-extrabold text-sky-700">Độ chính xác</p>
            <p className="font-display text-2xl font-extrabold text-sky-900">{accuracy}%</p>
          </div>
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-3">
            <p className="text-xs font-extrabold text-amber-700">HP Boss còn</p>
            <p className="font-display text-2xl font-extrabold text-amber-900">{bossHp}</p>
          </div>
        </div>

        {rewardClaimedNow && (
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 px-4 py-3 text-sm font-extrabold text-amber-900 flex items-center justify-center gap-2">
            <Trophy className="w-5 h-5 text-amber-600" />
            Phần thưởng hạ Boss: +{selectedBoss.rewardXp} XP · +{selectedBoss.rewardGold} Vàng · +
            {selectedBoss.rewardGems} Ngọc!
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => startBattle(selectedBoss, filter)}
            className="btn-3d btn-3d-green px-6 py-3"
          >
            <RotateCcw className="w-4 h-4" />
            Tái đấu ngay
          </button>
          <button
            type="button"
            onClick={() => {
              setStage('select');
              setSelectedBossId(null);
            }}
            className="btn-3d btn-3d-purple px-5 py-3"
          >
            Chọn Boss khác
          </button>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'mistakes' })}
            className="btn-3d btn-3d-surface px-5 py-3"
          >
            Xem Sổ tay câu sai
          </button>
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
        {/* Top Boss Arena Card */}
        <div
          className="quest-card p-4 sm:p-5 relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${selectedBoss.accentColor}16 0%, #FFFFFF 50%, #F0F9FF 100%)`,
            borderColor: `${selectedBoss.accentColor}66`,
          }}
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span
              className="text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-xl text-white"
              style={{ backgroundColor: selectedBoss.accentColor }}
            >
              {selectedBoss.arenaNameVi} · Lượt {currentIndex + 1}/{questions.length}
            </span>
            <div className="flex items-center gap-2">
              {combo >= 2 && (
                <span className="px-2.5 py-1 rounded-xl bg-orange-100 border border-orange-300 text-xs font-extrabold text-orange-800 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-orange-500" />
                  Combo x{combo}
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setStage('select');
                  setSelectedBossId(null);
                }}
                className="btn-3d btn-3d-surface px-3 py-1 text-xs min-h-[34px]"
              >
                Rút lui
              </button>
            </div>
          </div>

          {/* Face-off Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Player side */}
            <div className="md:col-span-5 flex items-center gap-3 bg-white/85 rounded-2xl border-2 border-sky-200 p-3">
              <div className="flex items-end -space-x-3 shrink-0">
                <AvatarBadge
                  avatarId={progress.avatarId}
                  color={progress.avatarColor}
                  loadout={progress.avatarLoadout}
                  size={68}
                  animated
                />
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
                  size={44}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-xs font-extrabold text-sky-900">
                  <span>Đội Chiến Binh</span>
                  <span className="flex items-center gap-1 text-emerald-700">
                    <Shield className="w-3.5 h-3.5" />
                    {playerShield}%
                  </span>
                </div>
                <div className="h-3 rounded-full bg-slate-200 overflow-hidden mt-1.5 border border-slate-300">
                  <div
                    className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
                    style={{ width: `${playerShield}%` }}
                  />
                </div>
                <p className="text-[11px] font-bold text-slate-500 mt-1">
                  Đúng {correctCount}/{questions.length} đòn
                </p>
              </div>
            </div>

            {/* VS badge */}
            <div className="md:col-span-2 flex justify-center">
              <div className="w-11 h-11 rounded-2xl bg-amber-400 border-2 border-amber-600 text-amber-950 font-display font-black text-sm flex items-center justify-center shadow-sm">
                VS
              </div>
            </div>

            {/* Boss side */}
            <div className="md:col-span-5 flex items-center gap-3 bg-white/85 rounded-2xl border-2 border-rose-200 p-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-xs font-extrabold text-slate-900">
                  <span className="truncate">{selectedBoss.nameEn}</span>
                  <span className="text-rose-600">
                    {bossHp}/{selectedBoss.hp} HP
                  </span>
                </div>
                <div className="h-3.5 rounded-full bg-slate-200 overflow-hidden mt-1.5 border border-slate-300">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${bossHpPercent}%`,
                      background: `linear-gradient(90deg, ${selectedBoss.accentColor}, #EF4444)`,
                    }}
                  />
                </div>
                <p className="text-[11px] font-bold text-slate-500 mt-1 truncate">
                  {selectedBoss.nameVi}
                </p>
              </div>
              <BossSprite bossId={selectedBoss.id} state={bossVisual} size={76} />
            </div>
          </div>

          {/* Boss Dialogue Bar */}
          <div className="mt-3 rounded-2xl bg-white/90 border border-slate-200 px-4 py-2 text-xs sm:text-sm font-bold text-slate-700 flex items-center gap-2">
            <Swords className="w-4 h-4 shrink-0" style={{ color: selectedBoss.accentColor }} />
            <span>{battleLogVi}</span>
          </div>
        </div>

        {/* Authentic Multi-Type Question Card */}
        <div className="quest-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 border border-sky-200">
              {currentQuestion.unitId.toUpperCase()} · {currentQuestion.questionType} · Level{' '}
              {currentQuestion.difficulty}
            </span>
            <span className="text-xs font-bold text-slate-500">{currentQuestion.instruction}</span>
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
                className="btn-3d btn-3d-orange px-6 py-3 text-base"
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
                      {checkedResult.isCorrect
                        ? 'Đòn đánh chuẩn xác!'
                        : `Chưa trúng đích — Đáp án đúng: ${checkedResult.correctDisplay}`}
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
        titleVi={`${selectedBoss.nameEn} · ${selectedBoss.nameVi}`}
        titleEn={selectedBoss.titleVi}
        taglineVi={selectedBoss.skillsVi}
        accentColor={selectedBoss.accentColor}
        rulesVi={selectedBoss.rulesVi}
        instructionsVi={selectedBoss.instructionsVi}
        objectiveVi={selectedBoss.objectiveVi}
        controlsVi="Chuột / Cảm ứng / Bàn phím (Hỗ trợ đầy đủ kéo kim đồng hồ, ghép câu, sửa lỗi, đọc hiểu)"
        filter={filter}
        onChangeFilter={setFilter}
        showSkillFilter={false}
        availableCountLabel={`${previewQuestionCount} câu đấu Boss · ${selectedBoss.hp} HP`}
        artSlot={<BossSprite bossId={selectedBoss.id} state="idle" size={92} />}
        startButtonLabel={`Khiêu chiến ${selectedBoss.nameEn}!`}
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
  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-scene-enter">
      <div className="quest-card p-5 sm:p-7 bg-gradient-to-br from-violet-50 via-white to-amber-50 border-violet-200">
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
            <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-violet-700">
              <Swords className="w-4 h-4" />
              Đấu Trường Danh Dự · 6 Thủ Lĩnh Học Kỳ I
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900">
              Chinh Phục 6 Thủ Lĩnh Đảo Bay!
            </h1>
            <p className="text-sm sm:text-base font-semibold text-slate-600 max-w-2xl">
              Mỗi Boss thử thách một nhóm kỹ năng trọng tâm bằng đầy đủ dạng bài tương tác thật
              (kéo kim đồng hồ, ghép câu, sửa lỗi, đọc hiểu). Không khóa Boss — em chọn chiến đấu tự do!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="px-4 py-2.5 rounded-2xl bg-amber-50 border-2 border-amber-200 text-sm font-extrabold text-amber-900 flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-600" />
              Boss đã hạ: {defeatedBossIds.size}/{BOSSES_CATALOG.length}
            </div>
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate({ page: 'mini-games' });
              }}
              className="btn-3d btn-3d-orange px-4 py-2.5 text-sm"
            >
              8 Mini Games →
            </button>
          </div>
        </div>
      </div>

      {/* 6 Boss Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {BOSSES_CATALOG.map((boss) => {
          const isDefeated = defeatedBossIds.has(boss.id);
          return (
            <div
              key={boss.id}
              className="quest-card-interactive p-5 flex flex-col justify-between gap-4"
              style={{
                borderColor: isDefeated ? '#86EFAC' : `${boss.accentColor}66`,
                background:
                  boss.id === 'final-boss'
                    ? 'linear-gradient(150deg, #FFFBEB 0%, #FFFFFF 60%, #FEF3C7 100%)'
                    : '#FFFFFF',
              }}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className="text-xs font-extrabold px-2.5 py-1 rounded-xl text-white"
                    style={{ backgroundColor: boss.accentColor }}
                  >
                    {boss.hp} HP · {boss.questionCount} câu
                  </span>
                  {isDefeated ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-extrabold border border-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Đã đánh bại
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 text-xs font-extrabold border border-amber-200">
                      <Trophy className="w-3.5 h-3.5" />+{boss.rewardXp} XP
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <BossSprite bossId={boss.id} state="idle" size={88} />
                  <div>
                    <p
                      className="text-xs font-extrabold uppercase tracking-wider"
                      style={{ color: boss.accentColor }}
                    >
                      {boss.titleVi}
                    </p>
                    <h2 className="font-display text-xl font-extrabold text-slate-900 leading-tight">
                      {boss.nameEn}
                    </h2>
                    <p className="text-xs font-bold text-slate-500">{boss.nameVi}</p>
                  </div>
                </div>

                <p className="text-xs font-semibold text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-2.5 border border-slate-200">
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
                className={`btn-3d w-full py-2.5 text-sm ${
                  boss.id === 'final-boss' ? 'btn-3d-gold' : 'btn-3d-purple'
                }`}
              >
                <Swords className="w-4 h-4" />
                {isDefeated ? 'Tái đấu Boss' : 'Khiêu chiến ngay'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
