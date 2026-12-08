import React, { useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, RotateCcw, Volume2, XCircle } from 'lucide-react';
import {
  type DayKey,
  TIMETABLE_MISSIONS,
  TIMETABLE_SUBJECTS,
} from '../data/simulationQuestions';
import { useGame } from '../game-engine/GameContext';
import { soundService } from '../services/soundService';

const DAYS: Array<{ key: DayKey; labelEn: string; labelVi: string }> = [
  { key: 'Mon', labelEn: 'Monday', labelVi: 'Thứ 2' },
  { key: 'Tue', labelEn: 'Tuesday', labelVi: 'Thứ 3' },
  { key: 'Wed', labelEn: 'Wednesday', labelVi: 'Thứ 4' },
  { key: 'Thu', labelEn: 'Thursday', labelVi: 'Thứ 5' },
  { key: 'Fri', labelEn: 'Friday', labelVi: 'Thứ 6' },
];

export const TimetableBuilderSim: React.FC = () => {
  const { recordQuestionResult } = useGame();
  const [missionIdx, setMissionIdx] = useState(0);
  const mission = TIMETABLE_MISSIONS[missionIdx];

  const [slots, setSlots] = useState<Partial<Record<DayKey, string>>>({});
  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(null);
  const [slotCheck, setSlotCheck] = useState<Partial<Record<DayKey, boolean>> | null>(null);
  const [isAllCorrect, setIsAllCorrect] = useState(false);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  const availableSubjects = mission.availableSubjectIds
    .map((id) => TIMETABLE_SUBJECTS.find((s) => s.id === id)!)
    .filter(Boolean);

  const switchMission = (nextIdx: number) => {
    const wrapped = (nextIdx + TIMETABLE_MISSIONS.length) % TIMETABLE_MISSIONS.length;
    setMissionIdx(wrapped);
    setSlots({});
    setActiveSubjectId(null);
    setSlotCheck(null);
    setIsAllCorrect(false);
    soundService.playClick();
  };

  const placeSubject = (day: DayKey, subjectId: string) => {
    soundService.playClick();
    setSlots((prev) => ({ ...prev, [day]: subjectId }));
    // Clear check only on edited day so student sees progress immediately without resetting
    if (slotCheck) {
      setSlotCheck((prev) => (prev ? { ...prev, [day]: undefined } : null));
      setIsAllCorrect(false);
    }
  };

  const clearDay = (day: DayKey) => {
    soundService.playClick();
    setSlots((prev) => {
      const next = { ...prev };
      delete next[day];
      return next;
    });
    if (slotCheck) {
      setSlotCheck((prev) => (prev ? { ...prev, [day]: undefined } : null));
      setIsAllCorrect(false);
    }
  };

  // Keyboard shortcuts: 1-6 picks subject tile
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (/^[1-6]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (availableSubjects[idx]) {
          e.preventDefault();
          soundService.playClick();
          setActiveSubjectId(availableSubjects[idx].id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [availableSubjects]);

  const filledCount = DAYS.filter((d) => Boolean(slots[d.key])).length;

  const handleCheck = () => {
    const results: Partial<Record<DayKey, boolean>> = {};
    let correctCount = 0;
    const studentPairs: string[] = [];
    const targetPairs: string[] = [];

    DAYS.forEach((d) => {
      const chosen = slots[d.key];
      const expected = mission.targetSlots[d.key];
      const ok = chosen === expected;
      results[d.key] = ok;
      if (ok) correctCount += 1;
      const chosenName = TIMETABLE_SUBJECTS.find((s) => s.id === chosen)?.labelEn || '—';
      const expectedName = TIMETABLE_SUBJECTS.find((s) => s.id === expected)?.labelEn || expected;
      studentPairs.push(`${d.key}: ${chosenName}`);
      targetPairs.push(`${d.key}: ${expectedName}`);
    });

    const allOk = correctCount === DAYS.length;
    setSlotCheck(results);
    setIsAllCorrect(allOk);

    recordQuestionResult({
      question: mission.questionRecord,
      isCorrect: allOk,
      studentDisplay: studentPairs.join(' · '),
      correctDisplay: targetPairs.join(' · '),
      sessionKey: 'sim-timetable-builder',
    });

    if (allOk) {
      soundService.playCorrect();
      setSolvedIds((prev) => (prev.includes(mission.id) ? prev : [...prev, mission.id]));
    } else {
      soundService.playWrong();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="space-y-0.5">
          <div className="text-xs font-extrabold text-[#0284C7]">
            UNIT 7 · TIMETABLE BUILDER · MỤC TIÊU HỌC TẬP
          </div>
          <p className="text-sm font-semibold text-slate-700">
            Đọc và nghe câu gợi ý thời khóa biểu Tiếng Anh rồi kéo thả (hoặc chạm/phím 1–6) sắp xếp đúng môn học vào từng thứ từ Thứ 2 đến Thứ 6.
          </p>
        </div>
        <div className="text-xs font-extrabold text-slate-600 tabular-nums">
          Hoàn thành {solvedIds.length} / {TIMETABLE_MISSIONS.length} thời khóa biểu
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Clues & Subject Palette */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-sky-50/80 border-2 border-sky-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="font-display font-extrabold text-base text-slate-900">
                {mission.titleVi}
              </div>
              <button
                type="button"
                onClick={() => soundService.speakEnglish(mission.cluesEn.join(' '))}
                className="text-xs font-extrabold text-[#0284C7] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                Nghe tất cả
              </button>
            </div>
            <ul className="space-y-2">
              {mission.cluesEn.map((clue, idx) => (
                <li
                  key={idx}
                  className="p-2.5 rounded-xl bg-white border border-sky-200 flex items-center justify-between gap-2 text-sm font-bold text-slate-800"
                >
                  <span>{clue}</span>
                  <button
                    type="button"
                    onClick={() => soundService.speakEnglish(clue)}
                    aria-label={`Nghe gợi ý ${idx + 1}`}
                    className="w-8 h-8 rounded-lg bg-sky-50 hover:bg-sky-100 text-[#0284C7] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Subject Palette */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-500">
              Chọn môn học (kéo thả vào bảng hoặc nhấn phím 1–{availableSubjects.length} rồi nhấn vào ngày):
            </div>
            <div className="grid grid-cols-2 gap-2">
              {availableSubjects.map((sub, idx) => {
                const isSelected = activeSubjectId === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', sub.id);
                      setActiveSubjectId(sub.id);
                    }}
                    onClick={() => {
                      soundService.playClick();
                      setActiveSubjectId(isSelected ? null : sub.id);
                    }}
                    className={`min-h-[48px] px-3 py-2 rounded-2xl border-2 text-left flex items-center gap-2.5 transition-all cursor-grab active:cursor-grabbing ${
                      isSelected
                        ? 'bg-sky-50 border-[#0284C7] ring-2 ring-sky-300 -translate-y-0.5'
                        : 'bg-white border-slate-200 hover:border-sky-300'
                    }`}
                  >
                    <span
                      className="w-8 h-8 rounded-xl text-white font-display font-extrabold text-xs flex items-center justify-center shrink-0"
                      style={{ backgroundColor: sub.color }}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-slate-900 truncate">{sub.labelEn}</div>
                      <div className="text-[11px] font-semibold text-slate-500 truncate">{sub.labelVi}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: 5-Day Interactive Timetable Board */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-5 rounded-3xl bg-gradient-to-b from-amber-50 to-white border-2 border-amber-200 space-y-4">
            <div className="flex items-center justify-between">
              <div className="font-display font-extrabold text-lg text-slate-900 flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-amber-600" />
                Bảng Thời Khóa Biểu – {mission.studentName}
              </div>
              <span className="text-xs font-extrabold text-slate-500 tabular-nums">
                Đã xếp {filledCount}/5 ngày
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {DAYS.map((day) => {
                const subId = slots[day.key];
                const sub = TIMETABLE_SUBJECTS.find((s) => s.id === subId);
                const status = slotCheck?.[day.key];

                return (
                  <div
                    key={day.key}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const droppedId = e.dataTransfer.getData('text/plain');
                      if (droppedId) placeSubject(day.key, droppedId);
                    }}
                    className={`rounded-2xl border-2 p-3 flex flex-col justify-between gap-2 min-h-[132px] transition-colors ${
                      status === true
                        ? 'bg-emerald-50 border-emerald-400'
                        : status === false
                          ? 'bg-rose-50 border-rose-400'
                          : activeSubjectId
                            ? 'bg-white border-sky-300 hover:bg-sky-50/50'
                            : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-display font-extrabold text-sm text-slate-900">{day.key}</div>
                        <div className="text-[11px] font-bold text-slate-500">{day.labelVi}</div>
                      </div>
                      {status === true && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                      {status === false && <XCircle className="w-4 h-4 text-rose-600" />}
                    </div>

                    {sub ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (activeSubjectId && activeSubjectId !== sub.id) {
                            placeSubject(day.key, activeSubjectId);
                          } else {
                            clearDay(day.key);
                          }
                        }}
                        className="w-full p-2.5 rounded-xl text-white font-display font-extrabold text-xs text-center shadow-sm cursor-pointer transition-transform hover:scale-[1.02]"
                        style={{ backgroundColor: sub.color }}
                        title="Nhấn để thay đổi hoặc gỡ môn học này"
                      >
                        <div>{sub.labelEn}</div>
                        <div className="text-[10px] font-semibold opacity-90">{sub.labelVi}</div>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (activeSubjectId) {
                            placeSubject(day.key, activeSubjectId);
                          }
                        }}
                        className="w-full py-4 px-2 rounded-xl border-2 border-dashed border-slate-300 text-[11px] font-bold text-slate-400 hover:border-sky-400 hover:text-sky-600 cursor-pointer"
                      >
                        {activeSubjectId ? 'Đặt vào đây' : 'Thả môn học'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={filledCount < 5}
                onClick={handleCheck}
                className="btn-3d btn-3d-green px-6 py-2.5 text-sm whitespace-nowrap"
              >
                Kiểm tra thời khóa biểu
              </button>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setSlots({});
                  setSlotCheck(null);
                  setIsAllCorrect(false);
                }}
                className="btn-3d btn-3d-surface px-4 py-2 text-xs whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                Xếp lại bảng
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => switchMission(missionIdx - 1)}
                className="btn-3d btn-3d-surface px-3.5 py-2 text-xs whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                Nhiệm vụ trước
              </button>
              <button
                type="button"
                onClick={() => switchMission(missionIdx + 1)}
                className="btn-3d btn-3d-sky px-4 py-2 text-xs whitespace-nowrap"
              >
                Nhiệm vụ tiếp
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {slotCheck && (
            <div
              className={`p-4 rounded-2xl border-2 space-y-1.5 ${
                isAllCorrect
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <div className="font-display font-extrabold text-base flex items-center gap-2">
                {isAllCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>Xuất sắc! Thời khóa biểu của {mission.studentName} chính xác 5/5 ngày!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-600" />
                    <span>Vài ngày đánh dấu đỏ chưa đúng — bạn chỉ cần đổi lại những ô đỏ rồi kiểm tra tiếp!</span>
                  </>
                )}
              </div>
              <p className="text-xs font-semibold">{mission.explanationVi}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
