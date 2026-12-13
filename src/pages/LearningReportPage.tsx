import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  ClipboardList,
  Database,
  Info,
  Play,
  Sparkles,
  Table2,
} from 'lucide-react';
import type { AppRoute } from '../types/curriculum';
import { OFFICIAL_PARTS, SOURCE_ANOMALIES } from '../data/parts';
import {
  getAllQuestionsByPart,
  getApprovedQuestionsByPart,
  getExamplesByPart,
  getLiveApprovedOfficialQuestions,
  getLiveReviewOfficialQuestions,
  getReviewQuestionsByPart,
  OFFICIAL_EXAMPLES,
} from '../data/officialQuestions';
import {
  EXTENDED_BANK_STATUS,
  getExtendedQuestionById,
  getLiveApprovedExtendedQuestions,
} from '../data/extendedQuestions';
import { UNITS_DATA } from '../data/units';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { soundService } from '../services/soundService';

interface LearningReportPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const LearningReportPage: React.FC<LearningReportPageProps> = ({ onNavigate }) => {
  const { progress, storageEngine } = useGame();
  const { overlayVersion } = useAdmin();

  const liveApprovedOfficial = useMemo(() => {
    void overlayVersion;
    return getLiveApprovedOfficialQuestions();
  }, [overlayVersion]);

  const liveReviewOfficial = useMemo(() => {
    void overlayVersion;
    return getLiveReviewOfficialQuestions();
  }, [overlayVersion]);

  const liveApprovedExtended = useMemo(() => {
    void overlayVersion;
    return getLiveApprovedExtendedQuestions();
  }, [overlayVersion]);

  const officialAttempts = useMemo(
    () => progress.attemptsHistory.filter((a) => a.sourceType === 'OFFICIAL_OUTLINE'),
    [progress.attemptsHistory]
  );

  const officialCorrect = useMemo(
    () => officialAttempts.filter((a) => a.isCorrect).length,
    [officialAttempts]
  );

  const officialWrong = officialAttempts.length - officialCorrect;
  const officialAccuracy =
    officialAttempts.length > 0 ? Math.round((officialCorrect / officialAttempts.length) * 100) : 0;

  const extendedAttempts = useMemo(
    () => progress.attemptsHistory.filter((a) => a.sourceType === 'EXTENDED_PRACTICE'),
    [progress.attemptsHistory]
  );

  const extendedCorrect = useMemo(
    () => extendedAttempts.filter((a) => a.isCorrect).length,
    [extendedAttempts]
  );

  const extendedAccuracy =
    extendedAttempts.length > 0 ? Math.round((extendedCorrect / extendedAttempts.length) * 100) : 0;

  const extendedMasteredCount = useMemo(
    () => new Set(extendedAttempts.filter((a) => a.isCorrect).map((a) => a.questionId)).size,
    [extendedAttempts]
  );

  const extendedByDifficulty = useMemo(() => {
    return ([1, 2, 3] as const).map((lvl) => {
      const totalInBank = liveApprovedExtended.filter((q) => q.difficulty === lvl).length;
      const mastered = new Set(
        extendedAttempts
          .filter((a) => a.isCorrect && getExtendedQuestionById(a.questionId)?.difficulty === lvl)
          .map((a) => a.questionId)
      ).size;
      return { lvl, totalInBank, mastered };
    });
  }, [extendedAttempts, liveApprovedExtended]);

  const extendedByUnit = useMemo(() => {
    const correctIds = new Set(
      extendedAttempts.filter((a) => a.isCorrect).map((a) => a.questionId)
    );
    const groups = [
      ...UNITS_DATA.map((u) => ({ id: u.id, label: `U${u.number}` })),
      { id: 'review', label: 'Rev' },
    ];
    return groups.map((g) => {
      const inUnit = liveApprovedExtended.filter((q) => q.unitId === g.id);
      const done = inUnit.filter((q) => correctIds.has(q.id)).length;
      return { ...g, total: inUnit.length, done };
    });
  }, [extendedAttempts, liveApprovedExtended]);

  const extendedListeningCount = useMemo(
    () =>
      liveApprovedExtended.filter(
        (q) => q.questionType === 'ListeningChoice' || q.questionType === 'ListeningDictation'
      ).length,
    [liveApprovedExtended]
  );

  const interactiveLabStats = useMemo(() => {
    const simAttempts = progress.attemptsHistory.filter((a) => a.questionId.startsWith('sim-'));
    const simCorrect = simAttempts.filter((a) => a.isCorrect).length;
    const simAccuracy =
      simAttempts.length > 0 ? Math.round((simCorrect / simAttempts.length) * 100) : null;
    const speakingDone = progress.awardedEventIds.filter((id) => id.startsWith('sim-speak-')).length;
    const flashcardUnits = progress.awardedEventIds.filter((id) =>
      id.startsWith('sim-flashcards-')
    ).length;
    return {
      attempts: simAttempts.length,
      correct: simCorrect,
      accuracy: simAccuracy,
      speakingDone,
      flashcardUnits,
    };
  }, [progress.attemptsHistory, progress.awardedEventIds]);

  const completedPartsCount = useMemo(
    () => Object.values(progress.partProgress).filter((p) => p.status === 'COMPLETED').length,
    [progress.partProgress]
  );

  const unitAnalytics = useMemo(() => {
    return UNITS_DATA.map((u) => {
      const list = officialAttempts.filter((a) => a.unitId === u.id);
      const ok = list.filter((a) => a.isCorrect).length;
      const pct = list.length > 0 ? Math.round((ok / list.length) * 100) : null;
      return {
        unit: u,
        attempts: list.length,
        correct: ok,
        accuracy: pct,
      };
    });
  }, [officialAttempts]);

  const suggestedUnits = useMemo(
    () =>
      unitAnalytics
        .filter((u) => u.attempts >= 2 && (u.accuracy ?? 100) < 75)
        .sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0)),
    [unitAnalytics]
  );

  const partAuditRows = useMemo(() => {
    void overlayVersion;
    return OFFICIAL_PARTS.map((part) => {
      const all = getAllQuestionsByPart(part.partNumber);
      const approved = getApprovedQuestionsByPart(part.partNumber);
      const examples = getExamplesByPart(part.partNumber);
      const review = getReviewQuestionsByPart(part.partNumber);
      const prog = progress.partProgress[part.partNumber];
      return {
        part,
        totalRecords: all.length,
        approvedCount: approved.length,
        exampleCount: examples.length,
        reviewCount: review.length,
        prog,
      };
    });
  }, [progress.partProgress, overlayVersion]);

  return (
    <div className="max-w-7xl mx-auto space-y-8">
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
          Báo Cáo Học Tập & Thống Kê 25 Phần
        </h1>
        <p className="text-sm sm:text-base text-slate-600 font-semibold">
          Tách biệt hoàn toàn số liệu Đề cương chính thức và Ngân hàng Mở rộng SGK. Điểm số học tập độc lập với điểm thưởng XP.
        </p>
      </div>

      {/* SECTION A: OFFICIAL REVIEW STATS */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-display font-extrabold text-slate-900 flex items-center gap-2">
            <BookOpenCheck className="w-6 h-6 text-[#0284C7]" />
            1. Kết quả Đề cương chính thức (25 Phần)
          </h2>
          <span className="text-xs font-bold text-slate-500">
            Lưu cục bộ an toàn bằng {storageEngine} (không thu thập thông tin cá nhân)
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="quest-card p-5">
            <div className="text-xs font-bold text-slate-500">Tổng lượt trả lời</div>
            <div className="text-3xl font-display font-extrabold text-slate-900 mt-1 tabular-nums">
              {officialAttempts.length}
            </div>
            <div className="text-xs font-semibold text-slate-500 mt-1 tabular-nums">
              Đúng {officialCorrect} · Sai {officialWrong}
            </div>
          </div>
          <div className="quest-card p-5">
            <div className="text-xs font-bold text-slate-500">Tỉ lệ chính xác</div>
            <div className="text-3xl font-display font-extrabold text-emerald-600 mt-1 tabular-nums">
              {officialAttempts.length > 0 ? `${officialAccuracy}%` : '—'}
            </div>
            <div className="text-xs font-semibold text-slate-500 mt-1">
              {officialAttempts.length < 5 ? 'Cần luyện thêm mẫu để đánh giá' : 'Tính theo câu APPROVED đã kiểm tra'}
            </div>
          </div>
          <div className="quest-card p-5">
            <div className="text-xs font-bold text-slate-500">Hoàn thành theo Part</div>
            <div className="text-3xl font-display font-extrabold text-[#0284C7] mt-1 tabular-nums">
              {completedPartsCount} / 23
            </div>
            <div className="text-xs font-semibold text-slate-500 mt-1 tabular-nums">
              25/25 Part đã nhập ({liveApprovedOfficial.length} câu APPROVED)
            </div>
          </div>
          <div className="quest-card p-5">
            <div className="text-xs font-bold text-slate-500">Chuỗi đúng tốt nhất</div>
            <div className="text-3xl font-display font-extrabold text-[#7C3AED] mt-1 tabular-nums">
              {progress.bestCombo}
            </div>
            <div className="text-xs font-semibold text-slate-500 mt-1">
              XP hiện tại: {progress.xp} (không dùng để suy đoán điểm thi)
            </div>
          </div>
        </div>
      </section>

      {/* SECTION B: SEPARATE EXTENDED PRACTICE ANALYTICS */}
      <section className="quest-card p-6 space-y-4 bg-gradient-to-br from-purple-50/60 to-white">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-display font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-[#7C3AED]" />
              2. Ngân hàng Mở rộng SGK — Tách biệt Đề cương chính thức
            </h2>
            <p className="text-sm font-semibold text-slate-600 max-w-3xl">
              {EXTENDED_BANK_STATUS.noteVi}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'extended-practice' });
            }}
            className="btn-3d btn-3d-purple px-5 py-2.5 text-sm whitespace-nowrap"
          >
            <Play className="w-4 h-4" />
            Mở Ngân hàng Mở rộng
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-2xl bg-white border-2 border-purple-100">
            <div className="text-xs font-bold text-slate-500">Kho câu hỏi Mở rộng</div>
            <div className="text-2xl font-display font-extrabold text-[#7C3AED] mt-1 tabular-nums">
              {liveApprovedExtended.length} / {Math.max(EXTENDED_BANK_STATUS.targetGoal, liveApprovedExtended.length)}
            </div>
            <div className="text-xs font-semibold text-slate-500 mt-0.5 tabular-nums">
              {EXTENDED_BANK_STATUS.totalPassages} bài đọc · {extendedListeningCount} câu Nghe · 10 Unit + Review
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white border-2 border-purple-100">
            <div className="text-xs font-bold text-slate-500">Lượt luyện mở rộng</div>
            <div className="text-2xl font-display font-extrabold text-slate-900 mt-1 tabular-nums">
              {extendedAttempts.length}
            </div>
            <div className="text-xs font-semibold text-slate-500 mt-0.5 tabular-nums">
              Đúng {extendedCorrect} · Sai {extendedAttempts.length - extendedCorrect}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white border-2 border-purple-100">
            <div className="text-xs font-bold text-slate-500">Tỉ lệ chính xác (Mở rộng)</div>
            <div className="text-2xl font-display font-extrabold text-emerald-600 mt-1 tabular-nums">
              {extendedAttempts.length > 0 ? `${extendedAccuracy}%` : '—'}
            </div>
            <div className="text-xs font-semibold text-slate-500 mt-0.5 tabular-nums">
              Đã chinh phục {extendedMasteredCount}/{liveApprovedExtended.length} câu
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white border-2 border-purple-100 space-y-1">
            <div className="text-xs font-bold text-slate-500">Tiến độ theo độ khó</div>
            <div className="text-xs font-extrabold text-slate-700 space-y-0.5 tabular-nums">
              {extendedByDifficulty.map((d) => (
                <div key={d.lvl} className="flex justify-between">
                  <span>
                    Level {d.lvl} ({d.lvl === 1 ? 'Foundation' : d.lvl === 2 ? 'Practice' : 'Challenge'})
                  </span>
                  <span className="text-[#7C3AED]">
                    {d.mastered}/{d.totalInBank}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Compact per-unit breakdown for Extended Bank */}
        <div className="pt-1 space-y-2">
          <div className="text-xs font-extrabold text-slate-600">
            Phân bổ & tiến độ Ngân hàng Mở rộng theo Unit (30 câu/Unit + 30 câu Review):
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-11 gap-2">
            {extendedByUnit.map((item) => {
              const isDone = item.total > 0 && item.done >= item.total;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    onNavigate({ page: 'extended-practice', unitId: item.id });
                  }}
                  className={`p-2 rounded-xl border-2 text-center cursor-pointer transition-transform hover:scale-105 ${
                    isDone
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                      : item.done > 0
                        ? 'bg-purple-50 border-purple-300 text-purple-800'
                        : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="font-display font-extrabold text-xs">{item.label}</div>
                  <div className="text-xs font-bold tabular-nums">
                    {item.done}/{item.total}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Phase 4 Interactive Learning Summary Strip */}
        <div className="pt-3 border-t border-purple-200/70 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs font-extrabold text-[#7C3AED]">
              MÔ PHỎNG TƯƠNG TÁC (10 INTERACTIVE LABS · PHASE 4)
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-700 tabular-nums">
              Nhiệm vụ mô phỏng: {interactiveLabStats.attempts} lượt (
              {interactiveLabStats.accuracy !== null ? `${interactiveLabStats.accuracy}% đúng` : 'chưa làm'}) ·
              Luyện nói: {interactiveLabStats.speakingDone}/10 Unit · Flashcards đạt chuẩn:{' '}
              {interactiveLabStats.flashcardUnits}/10 Unit
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'interactive-lab' });
            }}
            className="btn-3d btn-3d-sky px-4 py-2 text-xs whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            Mở 10 Mô phỏng tương tác
          </button>
        </div>
      </section>

      {/* SECTION C: 10-UNIT BREAKDOWN + 25-PART OVERVIEW */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 quest-card p-6 space-y-4">
          <h3 className="text-xl font-display font-extrabold text-slate-900">
            Độ thành thạo theo 10 Unit (kèm số mẫu đã luyện)
          </h3>
          <div className="space-y-3">
            {unitAnalytics.map(({ unit, attempts, correct, accuracy }) => (
              <div key={unit.id} className="space-y-1">
                <div className="flex items-center justify-between text-sm font-bold">
                  <span className="text-slate-800">
                    Unit {unit.number}: {unit.title}
                  </span>
                  <span className="text-xs text-slate-600 tabular-nums">
                    {attempts > 0
                      ? `${accuracy}% (${correct}/${attempts} lượt)`
                      : 'Chưa luyện (0 mẫu)'}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${accuracy ?? 0}%`,
                      backgroundColor:
                        accuracy === null
                          ? '#CBD5E1'
                          : accuracy >= 80
                            ? '#22C55E'
                            : accuracy >= 50
                              ? '#F59E0B'
                              : '#EF4444',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {suggestedUnits.length > 0 && (
            <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-sm font-semibold text-sky-950 flex items-start gap-2">
              <Info className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" />
              <span>
                <strong>Gợi ý ôn thêm:</strong> Bạn có thể mở lại Sổ tay Từ vựng & Ngữ pháp cho{' '}
                {suggestedUnits.map((s) => `Unit ${s.unit.number}`).join(', ')} để củng cố thêm nhé!
              </span>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 quest-card p-6 space-y-4">
          <h3 className="text-xl font-display font-extrabold text-slate-900 flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[#0284C7]" />
            Bản đồ nhanh 25 Part
          </h3>
          <div className="grid grid-cols-5 gap-2">
            {OFFICIAL_PARTS.map((p) => {
              const prog = progress.partProgress[p.partNumber];
              const isReviewPart = p.importPhase === 'PHASE_2_NEEDS_REVIEW';
              let boxCls = 'bg-sky-50 border-sky-300 text-[#0284C7]';
              if (isReviewPart) {
                boxCls = 'bg-amber-50 border-amber-400 text-amber-800';
              } else if (prog?.status === 'COMPLETED') {
                boxCls = 'bg-emerald-50 border-emerald-400 text-emerald-800';
              } else if (prog && prog.answeredIds.length > 0) {
                boxCls = 'bg-purple-50 border-purple-400 text-purple-800';
              }

              return (
                <button
                  key={p.partNumber}
                  type="button"
                  onClick={() => onNavigate({ page: 'official-review' })}
                  className={`p-2 rounded-xl border-2 text-center cursor-pointer transition-transform hover:scale-105 ${boxCls}`}
                  title={`Part ${p.partNumber}: ${p.title}`}
                >
                  <div className="font-display font-extrabold text-sm">P{p.partNumber}</div>
                  <div className="text-xs font-bold tabular-nums">
                    {isReviewPart ? 'Review' : `${prog?.bestScorePercent || 0}%`}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-3 text-xs font-bold text-slate-600 pt-1">
            <span>Xanh lá: Hoàn thành</span>
            <span>·</span>
            <span>Tím: Đang làm</span>
            <span>·</span>
            <span>Xanh dương: Sẵn sàng APPROVED</span>
            <span>·</span>
            <span>Vàng: Tự đối chiếu NEEDS_REVIEW</span>
          </div>
        </div>
      </section>

      {/* SECTION D: FULL 25-PART VERIFICATION TABLE */}
      <section className="quest-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-display font-extrabold text-slate-900 flex items-center gap-2">
              <Table2 className="w-6 h-6 text-[#0284C7]" />
              3. Bảng kiểm đối chiếu đầy đủ 25 Part (officialQuestions.json)
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Đối chiếu từng Part với tài liệu gốc De-cuong-Tieng-Anh-4-HK1-Loigiai.pdf (Trang 3–18).
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border-2 border-slate-200">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-100 text-slate-700 font-extrabold">
              <tr>
                <th className="px-3 py-2.5">Part</th>
                <th className="px-3 py-2.5">Trang</th>
                <th className="px-3 py-2.5">Dạng bài (Renderer)</th>
                <th className="px-3 py-2.5 text-center">Bản ghi</th>
                <th className="px-3 py-2.5 text-center">Mẫu</th>
                <th className="px-3 py-2.5 text-center">APPROVED</th>
                <th className="px-3 py-2.5 text-center">NEEDS_REVIEW</th>
                <th className="px-3 py-2.5 text-right">Điểm cao nhất</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white font-semibold">
              {partAuditRows.map(({ part, totalRecords, approvedCount, exampleCount, reviewCount, prog }) => (
                <tr key={part.partNumber} className="hover:bg-sky-50/50">
                  <td className="px-3 py-2 font-display font-extrabold text-slate-900 whitespace-nowrap">
                    Part {part.partNumber}
                  </td>
                  <td className="px-3 py-2 text-slate-600 whitespace-nowrap">{part.sourcePage}</td>
                  <td className="px-3 py-2 text-slate-800">
                    <span className="font-bold">{part.primaryQuestionType}</span>
                    {part.partNumber === 12 && <span className="text-xs text-slate-500"> (5 cặp nối)</span>}
                    {part.partNumber === 22 && <span className="text-xs text-amber-700"> (16 tranh)</span>}
                  </td>
                  <td className="px-3 py-2 text-center tabular-nums">{totalRecords}</td>
                  <td className="px-3 py-2 text-center tabular-nums text-slate-500">{exampleCount}</td>
                  <td className="px-3 py-2 text-center tabular-nums text-emerald-700 font-extrabold">
                    {approvedCount}
                  </td>
                  <td className="px-3 py-2 text-center tabular-nums text-amber-700 font-extrabold">
                    {reviewCount}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-slate-700">
                    {part.importPhase === 'PHASE_2_NEEDS_REVIEW'
                      ? 'Tự đối chiếu'
                      : prog?.attemptsCount
                        ? `${prog.bestScorePercent}%`
                        : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-sky-50 font-extrabold text-slate-900 border-t-2 border-slate-200">
              <tr>
                <td colSpan={3} className="px-3 py-2.5">
                  TỔNG CỘNG 25 PART (170 mục PDF gốc tính đủ 5 cặp P12 & 16 tranh P22)
                </td>
                <td className="px-3 py-2.5 text-center tabular-nums">
                  {liveApprovedOfficial.length + liveReviewOfficial.length + OFFICIAL_EXAMPLES.length}
                </td>
                <td className="px-3 py-2.5 text-center tabular-nums">{OFFICIAL_EXAMPLES.length}</td>
                <td className="px-3 py-2.5 text-center tabular-nums text-emerald-700">
                  {liveApprovedOfficial.length}
                </td>
                <td className="px-3 py-2.5 text-center tabular-nums text-amber-700">
                  {liveReviewOfficial.length}
                </td>
                <td className="px-3 py-2.5 text-right text-[#0284C7]">100% đối chiếu</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* SECTION E: SOURCE AUDIT REPORT */}
      <section className="quest-card p-6 space-y-4">
        <div>
          <h2 className="text-2xl font-display font-extrabold text-slate-900 flex items-center gap-2">
            <Database className="w-6 h-6 text-amber-500" />
            4. Báo cáo kiểm duyệt học liệu & Lỗi nguồn (Source Audit)
          </h2>
          <p className="text-sm font-semibold text-slate-600">
            Hệ thống không tự ý sửa lỗi âm thầm trong đề cương chính thức. Mọi bất thường đều được ghi nhận minh bạch tại đây.
          </p>
        </div>

        <div className="space-y-3">
          {SOURCE_ANOMALIES.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-display font-extrabold text-base text-slate-900 flex items-center gap-2">
                  {item.severity === 'RESOLVED_MULTI_ACCEPT' || item.severity === 'SOURCE_LOADED_VERIFIED' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                  )}
                  <span>
                    {item.partNumber > 0 ? `Part ${item.partNumber} – ${item.questionNumber}` : item.questionNumber}:{' '}
                    {item.titleVi}
                  </span>
                </div>
                <span className="text-xs font-extrabold text-slate-500">
                  {item.severity === 'RESOLVED_MULTI_ACCEPT'
                    ? 'ĐÃ XỬ LÝ (CHẤP NHẬN NHIỀU ĐÁP ÁN)'
                    : item.severity === 'SOURCE_LOADED_VERIFIED'
                      ? 'ĐÃ NẠP & KIỂM DUYỆT PHASE 3'
                      : item.severity === 'PENDING_SOURCE_FILE'
                        ? 'CHƯA TẢI ĐƯỢC TỆP NGUỒN'
                        : 'NEEDS_REVIEW — CHỜ GIÁO VIÊN DUYỆT'}
                </span>
              </div>
              <div className="text-xs font-mono text-slate-600 bg-white px-3 py-2 rounded-lg border border-slate-200">
                rawSource: {item.rawSource}
              </div>
              <p className="text-sm font-semibold text-slate-700">{item.proposedActionVi}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
