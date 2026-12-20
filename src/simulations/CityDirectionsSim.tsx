import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  MapPin,
  OctagonAlert,
  RotateCcw,
  Undo2,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useGame } from '../game-engine/GameContext';
import { soundService } from '../services/soundService';

type DirectionAction = 'straight' | 'left' | 'right' | 'round' | 'stop';

interface SignMission {
  id: string;
  kind: 'sign';
  titleVi: string;
  questionEn: string;
  audioScript: string;
  signType: 'stop' | 'turn-left' | 'turn-right' | 'go-straight' | 'turn-round';
  correctAction: DirectionAction;
  correctSentence: string;
  explanationVi: string;
}

interface NavMission {
  id: string;
  kind: 'navigate';
  titleVi: string;
  questionEn: string;
  directionHintEn: string;
  audioScript: string;
  destinationId: 'bookshop' | 'bakery' | 'cinema' | 'supermarket';
  destinationLabel: string;
  /** Starting cell (row 0..3, col 0..3) and facing north ('N') */
  start: { row: number; col: number };
  /** Target cell (row, col) */
  target: { row: number; col: number };
  /** Sequence of steps expected for hint display */
  expectedPathLabel: string;
  explanationVi: string;
}

type CityMission = SignMission | NavMission;

const CITY_MISSIONS: CityMission[] = [
  {
    id: 'city-1',
    kind: 'sign',
    titleVi: 'Đọc biển báo giao thông #1',
    questionEn: 'What does this road sign say?',
    audioScript: 'What does it say? It says stop.',
    signType: 'stop',
    correctAction: 'stop',
    correctSentence: "It says 'stop'.",
    explanationVi: 'Biển hình bát giác màu đỏ có chữ STOP nghĩa là Dừng lại ("It says \'stop\'.").',
  },
  {
    id: 'city-2',
    kind: 'sign',
    titleVi: 'Đọc biển báo giao thông #2',
    questionEn: 'What does this road sign say?',
    audioScript: 'What does it say? It says turn right.',
    signType: 'turn-right',
    correctAction: 'right',
    correctSentence: "It says 'turn right'.",
    explanationVi: 'Biển mũi tên rẽ sang phải báo hiệu "turn right" (rẽ phải).',
  },
  {
    id: 'city-3',
    kind: 'navigate',
    titleVi: 'Chỉ đường đến Hiệu sách (Bookshop)',
    questionEn: 'Excuse me, how can I get to the bookshop?',
    directionHintEn: 'Go straight (2 blocks) and turn left.',
    audioScript: 'How can I get to the bookshop? Go straight, go straight, and turn left.',
    destinationId: 'bookshop',
    destinationLabel: 'Bookshop',
    start: { row: 3, col: 1 },
    target: { row: 1, col: 0 },
    expectedPathLabel: 'Đi thẳng 2 ô lên ngã tư rồi rẽ trái vào Bookshop',
    explanationVi: 'Từ điểm xuất phát (hàng dưới), đi thẳng 2 bước lên trên rồi rẽ trái 1 bước là đến Hiệu sách (Bookshop).',
  },
  {
    id: 'city-4',
    kind: 'navigate',
    titleVi: 'Chỉ đường đến Tiệm bánh (Bakery)',
    questionEn: 'Excuse me, how can I get to the bakery?',
    directionHintEn: 'Go straight (1 block) and turn right (2 blocks).',
    audioScript: 'How can I get to the bakery? Go straight and turn right.',
    destinationId: 'bakery',
    destinationLabel: 'Bakery',
    start: { row: 3, col: 1 },
    target: { row: 2, col: 3 },
    expectedPathLabel: 'Đi thẳng 1 ô rồi rẽ phải 2 ô sang Bakery',
    explanationVi: 'Đi thẳng 1 bước lên trên, rẽ phải rồi đi 2 bước sang phải là tới Tiệm bánh (Bakery).',
  },
  {
    id: 'city-5',
    kind: 'navigate',
    titleVi: 'Chỉ đường đến Rạp chiếu phim (Cinema)',
    questionEn: 'Excuse me, how can I get to the cinema?',
    directionHintEn: 'Go straight all the way to the top street and turn right.',
    audioScript: 'How can I get to the cinema? Go straight and turn right at the top street.',
    destinationId: 'cinema',
    destinationLabel: 'Cinema',
    start: { row: 3, col: 1 },
    target: { row: 0, col: 3 },
    expectedPathLabel: 'Đi thẳng lên phố trên cùng rồi rẽ phải đến Cinema',
    explanationVi: 'Đi thẳng 3 bước lên phố trên cùng, rồi rẽ phải 2 bước là đến Rạp chiếu phim (Cinema).',
  },
  {
    id: 'city-6',
    kind: 'sign',
    titleVi: 'Đọc biển báo giao thông #3',
    questionEn: 'What does this road sign say?',
    audioScript: 'What does it say? It says turn round.',
    signType: 'turn-round',
    correctAction: 'round',
    correctSentence: "It says 'turn round'.",
    explanationVi: 'Mũi tên vòng ngược chữ U nghĩa là "turn round" (quay đầu lại).',
  },
];

// 4x4 city street grid landmarks
const LANDMARKS: Record<string, { id: string; label: string; color: string; short: string }> = {
  '0-0': { id: 'library', label: 'Library', color: 'bg-indigo-100 text-indigo-800 border-indigo-300', short: 'Thư viện' },
  '0-3': { id: 'cinema', label: 'Cinema', color: 'bg-rose-100 text-rose-800 border-rose-300', short: 'Rạp phim' },
  '1-0': { id: 'bookshop', label: 'Bookshop', color: 'bg-sky-100 text-sky-900 border-sky-300', short: 'Hiệu sách' },
  '2-3': { id: 'bakery', label: 'Bakery', color: 'bg-amber-100 text-amber-900 border-amber-300', short: 'Tiệm bánh' },
  '3-3': { id: 'supermarket', label: 'Supermarket', color: 'bg-emerald-100 text-emerald-900 border-emerald-300', short: 'Siêu thị' },
};

const SIGN_OPTIONS: Array<{ action: DirectionAction; labelEn: string; labelVi: string }> = [
  { action: 'stop', labelEn: "It says 'stop'.", labelVi: 'Dừng lại' },
  { action: 'straight', labelEn: "It says 'go straight'.", labelVi: 'Đi thẳng' },
  { action: 'left', labelEn: "It says 'turn left'.", labelVi: 'Rẽ trái' },
  { action: 'right', labelEn: "It says 'turn right'.", labelVi: 'Rẽ phải' },
  { action: 'round', labelEn: "It says 'turn round'.", labelVi: 'Quay đầu lại' },
];

export const CityDirectionsSim: React.FC = () => {
  const { awardBonusOnce } = useGame();
  const [missionIdx, setMissionIdx] = useState(0);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  const mission = CITY_MISSIONS[missionIdx];

  // Sign mode state
  const [pickedSign, setPickedSign] = useState<DirectionAction | null>(null);

  // Navigate mode state
  const [pos, setPos] = useState<{ row: number; col: number }>({ row: 3, col: 1 });
  const [stepLog, setStepLog] = useState<string[]>([]);
  const [navStatus, setNavStatus] = useState<'playing' | 'won' | 'wrong-spot'>('playing');

  const selectMission = (idx: number) => {
    const next = CITY_MISSIONS[idx];
    setMissionIdx(idx);
    setPickedSign(null);
    if (next.kind === 'navigate') {
      setPos(next.start);
      setStepLog([]);
      setNavStatus('playing');
    }
    soundService.playClick();
  };

  const markMissionSolved = (m: CityMission) => {
    setSolvedIds((prev) => (prev.includes(m.id) ? prev : [...prev, m.id]));
    awardBonusOnce(`sim-city-directions-${m.id}`, 15, 8, `Hoàn thành Unit 17: ${m.titleVi}!`);
  };

  const handleSignPick = (action: DirectionAction) => {
    if (mission.kind !== 'sign') return;
    setPickedSign(action);
    if (action === mission.correctAction) {
      soundService.playCorrect();
      markMissionSolved(mission);
    } else {
      soundService.playWrong();
    }
  };

  const handleMove = (dRow: number, dCol: number, labelEn: string) => {
    if (mission.kind !== 'navigate' || navStatus === 'won') return;
    const nextRow = Math.max(0, Math.min(3, pos.row + dRow));
    const nextCol = Math.max(0, Math.min(3, pos.col + dCol));
    if (nextRow === pos.row && nextCol === pos.col) {
      soundService.playWrong();
      return;
    }
    soundService.playClick();
    setPos({ row: nextRow, col: nextCol });
    setStepLog((prev) => [...prev, labelEn]);

    if (nextRow === mission.target.row && nextCol === mission.target.col) {
      setNavStatus('won');
      soundService.playCorrect();
      markMissionSolved(mission);
    } else if (LANDMARKS[`${nextRow}-${nextCol}`]) {
      setNavStatus('wrong-spot');
    } else {
      setNavStatus('playing');
    }
  };

  const resetNav = () => {
    if (mission.kind !== 'navigate') return;
    soundService.playClick();
    setPos(mission.start);
    setStepLog([]);
    setNavStatus('playing');
  };

  const progressText = useMemo(
    () => `${solvedIds.length}/${CITY_MISSIONS.length} nhiệm vụ`,
    [solvedIds.length]
  );

  return (
    <div className="space-y-5">
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-extrabold text-[#0284C7]">
            MÔ PHỎNG UNIT 17 · IN THE CITY (SGK TR. 46–51)
          </div>
          <h2 className="font-display font-black text-xl sm:text-2xl text-slate-900">
            Bản đồ Thành phố &amp; Đọc biển báo Giao thông
          </h2>
        </div>
        <div className="text-sm font-extrabold text-emerald-700 tabular-nums">
          Hoàn thành: {progressText}
        </div>
      </div>

      {/* Mission Selector */}
      <div className="flex flex-wrap gap-2">
        {CITY_MISSIONS.map((m, idx) => {
          const done = solvedIds.includes(m.id);
          const active = idx === missionIdx;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => selectMission(idx)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-all ${
                active
                  ? 'bg-[#0284C7] text-white border-[#0284C7]'
                  : done
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'
              }`}
            >
              {done && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
              <span>NV {idx + 1}</span>
            </button>
          );
        })}
      </div>

      {/* Two-Zone Simulation Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Visual Interactive Canvas */}
        <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-display font-extrabold text-base text-slate-900">
              {mission.titleVi}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => soundService.speakEnglish(mission.audioScript, 0.95)}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs font-extrabold text-[#0369A1] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                Nghe câu hỏi
              </button>
              <button
                type="button"
                onClick={() => soundService.speakEnglish(mission.audioScript, 0.74)}
                className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer whitespace-nowrap"
              >
                0.7x
              </button>
            </div>
          </div>

          {mission.kind === 'sign' ? (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-8 flex flex-col items-center justify-center gap-4 min-h-[280px]">
              {mission.signType === 'stop' && (
                <div className="w-36 h-36 rounded-3xl bg-rose-600 border-4 border-white shadow-lg flex flex-col items-center justify-center text-white">
                  <OctagonAlert className="w-10 h-10 mb-1" />
                  <span className="font-display font-black text-3xl tracking-wider">STOP</span>
                </div>
              )}
              {mission.signType === 'turn-right' && (
                <div className="w-36 h-36 rounded-full bg-[#0284C7] border-4 border-white shadow-lg flex items-center justify-center text-white">
                  <ArrowRight className="w-20 h-20 stroke-[3]" />
                </div>
              )}
              {mission.signType === 'turn-round' && (
                <div className="w-36 h-36 rounded-full bg-[#0284C7] border-4 border-white shadow-lg flex items-center justify-center text-white">
                  <Undo2 className="w-20 h-20 stroke-[2.75]" />
                </div>
              )}
              <p className="text-sm font-bold text-slate-600 text-center">
                Quan sát biển báo và chọn câu trả lời đúng bằng tiếng Anh ở bảng điều khiển bên cạnh.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {/* 4x4 Interactive City Map Grid */}
              <div className="grid grid-cols-4 gap-2 bg-slate-100 p-3 rounded-2xl border border-slate-200">
                {Array.from({ length: 16 }, (_, idx) => {
                  const row = Math.floor(idx / 4);
                  const col = idx % 4;
                  const key = `${row}-${col}`;
                  const lm = LANDMARKS[key];
                  const isPlayer = pos.row === row && pos.col === col;
                  const isTarget = mission.target.row === row && mission.target.col === col;
                  const isStart = mission.start.row === row && mission.start.col === col;

                  return (
                    <div
                      key={key}
                      className={`min-h-[72px] sm:min-h-[82px] rounded-xl border-2 p-2 flex flex-col items-center justify-center text-center relative transition-all ${
                        isPlayer
                          ? 'bg-[#0284C7] text-white border-[#0369A1] shadow-md scale-[1.02]'
                          : lm
                          ? `${lm.color} ${isTarget ? 'ring-2 ring-amber-400 ring-offset-1' : ''}`
                          : 'bg-white border-dashed border-slate-300 text-slate-400'
                      }`}
                    >
                      {isPlayer ? (
                        <>
                          <MapPin className="w-5 h-5 shrink-0" />
                          <span className="text-[11px] font-black leading-tight mt-0.5">
                            Bạn ở đây
                          </span>
                          {lm && (
                            <span className="text-[10px] font-bold opacity-90 truncate max-w-full">
                              ({lm.label})
                            </span>
                          )}
                        </>
                      ) : lm ? (
                        <>
                          <span className="font-display font-black text-xs sm:text-sm leading-tight">
                            {lm.label}
                          </span>
                          <span className="text-[10px] font-bold opacity-80">{lm.short}</span>
                          {isTarget && (
                            <span className="mt-0.5 text-[10px] font-black text-amber-800 bg-amber-100 px-1.5 rounded">
                              Đích đến
                            </span>
                          )}
                        </>
                      ) : isStart ? (
                        <span className="text-[10px] font-extrabold text-slate-500">Xuất phát</span>
                      ) : (
                        <span className="text-[10px] font-semibold">Đường phố</span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
                <span>
                  Lộ trình đã đi:{' '}
                  <strong className="text-slate-900">
                    {stepLog.length > 0 ? stepLog.join(' → ') : 'Chưa di chuyển'}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={resetNav}
                  className="inline-flex items-center gap-1 text-[#0284C7] hover:underline font-extrabold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Đi lại từ đầu
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Interactive Controls & Feedback Deck */}
        <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-1">
              <div className="text-xs font-extrabold text-[#0284C7]">CÂU HỎI TÌNH HUỐNG</div>
              <div className="font-display font-black text-lg text-slate-900">
                &ldquo;{mission.questionEn}&rdquo;
              </div>
              {mission.kind === 'navigate' && (
                <div className="text-xs sm:text-sm font-bold text-slate-700 pt-1">
                  Chỉ dẫn: <span className="text-[#0369A1]">{mission.directionHintEn}</span>
                </div>
              )}
            </div>

            {mission.kind === 'sign' ? (
              <div className="space-y-2">
                {SIGN_OPTIONS.map((opt) => {
                  const isPicked = pickedSign === opt.action;
                  const isRight = opt.action === mission.correctAction;
                  let style =
                    'bg-slate-50 border-slate-200 hover:border-[#0284C7] hover:bg-sky-50 text-slate-900';
                  if (pickedSign !== null) {
                    if (isRight) style = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                    else if (isPicked) style = 'bg-rose-50 border-rose-400 text-rose-900';
                  }
                  return (
                    <button
                      key={opt.action}
                      type="button"
                      onClick={() => handleSignPick(opt.action)}
                      className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl border-2 text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${style}`}
                    >
                      <span className="font-bold text-sm">{opt.labelEn}</span>
                      <span className="text-xs font-semibold opacity-75">{opt.labelVi}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-xs font-extrabold text-slate-700">
                  Bấm nút chỉ đường để đưa nhân vật tới <strong>{mission.destinationLabel}</strong>:
                </div>
                <div className="grid grid-cols-3 gap-2 max-w-[260px] mx-auto">
                  <div />
                  <button
                    type="button"
                    onClick={() => handleMove(-1, 0, 'Go straight')}
                    className="min-h-[54px] rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-extrabold text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer shadow-xs"
                  >
                    <ArrowUp className="w-5 h-5" />
                    <span>Go straight</span>
                  </button>
                  <div />

                  <button
                    type="button"
                    onClick={() => handleMove(0, -1, 'Turn left')}
                    className="min-h-[54px] rounded-2xl bg-sky-100 hover:bg-sky-200 text-[#0369A1] font-extrabold text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer border border-sky-300"
                  >
                    <ArrowLeft className="w-5 h-5" />
                    <span>Turn left</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(1, 0, 'Turn round')}
                    className="min-h-[54px] rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer border border-slate-300"
                  >
                    <ArrowDown className="w-5 h-5" />
                    <span>Turn round</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(0, 1, 'Turn right')}
                    className="min-h-[54px] rounded-2xl bg-sky-100 hover:bg-sky-200 text-[#0369A1] font-extrabold text-xs flex flex-col items-center justify-center gap-0.5 cursor-pointer border border-sky-300"
                  >
                    <ArrowRight className="w-5 h-5" />
                    <span>Turn right</span>
                  </button>
                </div>
                <p className="text-xs font-semibold text-slate-500 text-center">
                  Mẹo: {mission.expectedPathLabel}.
                </p>
              </div>
            )}

            {/* Feedback Banner */}
            {mission.kind === 'sign' && pickedSign !== null && (
              <div
                className={`rounded-2xl p-3.5 border text-xs sm:text-sm font-semibold space-y-1 ${
                  pickedSign === mission.correctAction
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                <div className="font-extrabold inline-flex items-center gap-1.5">
                  {pickedSign === mission.correctAction ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-500" />
                  )}
                  <span>
                    {pickedSign === mission.correctAction
                      ? 'Chính xác!'
                      : `Chưa đúng. Đáp án là: ${mission.correctSentence}`}
                  </span>
                </div>
                <p>{mission.explanationVi}</p>
              </div>
            )}

            {mission.kind === 'navigate' && navStatus === 'won' && (
              <div className="rounded-2xl p-3.5 border bg-emerald-50 border-emerald-200 text-emerald-900 text-xs sm:text-sm font-semibold space-y-1">
                <div className="font-extrabold inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Tuyệt vời! Bạn đã đến đúng {mission.destinationLabel}!</span>
                </div>
                <p>{mission.explanationVi}</p>
              </div>
            )}

            {mission.kind === 'navigate' && navStatus === 'wrong-spot' && (
              <div className="rounded-2xl p-3.5 border bg-amber-50 border-amber-200 text-amber-900 text-xs sm:text-sm font-semibold">
                Ô này chưa phải <strong>{mission.destinationLabel}</strong>. Hãy tiếp tục di chuyển đến ô có nhãn &ldquo;Đích đến&rdquo; nhé!
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => selectMission((missionIdx + 1) % CITY_MISSIONS.length)}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            Nhiệm vụ tiếp theo
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
