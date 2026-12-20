import React, { useState } from 'react';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Flame,
  Music,
  Tent,
  Users,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useGame } from '../game-engine/GameContext';
import { soundService } from '../services/soundService';

interface CampMission {
  id: string;
  subjectEn: string;
  subjectType: 'singular' | 'plural';
  correctBe: 'is' | 'are';
  correctActivityId: string;
  sentenceEn: string;
  meaningVi: string;
  questionEn: string;
  tipVi: string;
}

const CAMP_ACTIVITIES = [
  {
    id: 'putting-up-a-tent',
    verbIng: 'putting up a tent',
    labelVi: 'Dựng lều trại',
    icon: Tent,
    zoneLabel: 'Bãi cỏ dựng lều',
  },
  {
    id: 'building-a-campfire',
    verbIng: 'building a campfire',
    labelVi: 'Nhóm lửa trại',
    icon: Flame,
    zoneLabel: 'Khu lửa trại',
  },
  {
    id: 'taking-a-photo',
    verbIng: 'taking a photo',
    labelVi: 'Chụp ảnh kỷ niệm',
    icon: Camera,
    zoneLabel: 'Góc chụp ảnh',
  },
  {
    id: 'dancing-around-the-campfire',
    verbIng: 'dancing around the campfire',
    labelVi: 'Nhảy múa quanh lửa trại',
    icon: Music,
    zoneLabel: 'Vòng tròn lửa trại',
  },
  {
    id: 'playing-tug-of-war',
    verbIng: 'playing tug of war',
    labelVi: 'Chơi kéo co',
    icon: Users,
    zoneLabel: 'Sân trò chơi',
  },
];

const CAMP_MISSIONS: CampMission[] = [
  {
    id: 'camp-1',
    subjectEn: 'Nam',
    subjectType: 'singular',
    correctBe: 'is',
    correctActivityId: 'putting-up-a-tent',
    questionEn: 'What is Nam doing at the campsite?',
    sentenceEn: 'Nam is putting up a tent.',
    meaningVi: 'Nam đang dựng một chiếc lều trại.',
    tipVi: 'Chủ ngữ số ít (Nam / He) đi với "is" + V-ing ("putting" gấp đôi chữ t).',
  },
  {
    id: 'camp-2',
    subjectEn: 'Hoa',
    subjectType: 'singular',
    correctBe: 'is',
    correctActivityId: 'taking-a-photo',
    questionEn: 'What is Hoa doing?',
    sentenceEn: 'Hoa is taking a photo.',
    meaningVi: 'Hoa đang chụp một bức ảnh.',
    tipVi: 'Động từ "take" bỏ chữ "e" trước khi thêm "-ing" → "taking".',
  },
  {
    id: 'camp-3',
    subjectEn: 'They',
    subjectType: 'plural',
    correctBe: 'are',
    correctActivityId: 'building-a-campfire',
    questionEn: 'What are they doing?',
    sentenceEn: 'They are building a campfire.',
    meaningVi: 'Họ đang nhóm lửa trại.',
    tipVi: 'Chủ ngữ số nhiều (They) luôn đi với "are" + V-ing.',
  },
  {
    id: 'camp-4',
    subjectEn: 'The girls',
    subjectType: 'plural',
    correctBe: 'are',
    correctActivityId: 'dancing-around-the-campfire',
    questionEn: 'What are the girls doing?',
    sentenceEn: 'The girls are dancing around the campfire.',
    meaningVi: 'Các bạn nữ đang nhảy múa quanh đống lửa trại.',
    tipVi: '"The girls" (số nhiều) + "are" + "dancing" (dance bỏ e thêm ing).',
  },
  {
    id: 'camp-5',
    subjectEn: 'The boys',
    subjectType: 'plural',
    correctBe: 'are',
    correctActivityId: 'playing-tug-of-war',
    questionEn: 'What are the boys doing?',
    sentenceEn: 'The boys are playing tug of war.',
    meaningVi: 'Các bạn nam đang chơi kéo co.',
    tipVi: '"The boys" (số nhiều) + "are" + "playing tug of war".',
  },
];

export const SummerCampSim: React.FC = () => {
  const { awardBonusOnce } = useGame();
  const [missionIdx, setMissionIdx] = useState(0);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [pickedBe, setPickedBe] = useState<'is' | 'are' | null>(null);
  const [pickedActivityId, setPickedActivityId] = useState<string | null>(null);
  const [checkedState, setCheckedState] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const mission = CAMP_MISSIONS[missionIdx];

  const selectMission = (idx: number) => {
    setMissionIdx(idx);
    setPickedBe(null);
    setPickedActivityId(null);
    setCheckedState('idle');
    soundService.playClick();
  };

  const handleCheck = () => {
    if (!pickedBe || !pickedActivityId) return;
    if (pickedBe === mission.correctBe && pickedActivityId === mission.correctActivityId) {
      setCheckedState('correct');
      soundService.playCorrect();
      setSolvedIds((prev) => (prev.includes(mission.id) ? prev : [...prev, mission.id]));
      awardBonusOnce(
        `sim-summer-camp-${mission.id}`,
        15,
        8,
        `Hoàn thành Unit 20: ${mission.sentenceEn}`
      );
    } else {
      setCheckedState('wrong');
      soundService.playWrong();
    }
  };

  const chosenAct = CAMP_ACTIVITIES.find((a) => a.id === pickedActivityId);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-extrabold text-[#0284C7]">
            MÔ PHỎNG UNIT 20 · AT SUMMER CAMP (SGK TR. 64–69)
          </div>
          <h2 className="font-display font-black text-xl sm:text-2xl text-slate-900">
            Trại Hè Tương tác &amp; Ghép câu Thì Hiện tại Tiếp diễn
          </h2>
        </div>
        <div className="text-sm font-extrabold text-emerald-700 tabular-nums">
          Hoàn thành: {solvedIds.length}/{CAMP_MISSIONS.length} trạm trại hè
        </div>
      </div>

      {/* Mission Selector */}
      <div className="flex flex-wrap gap-2">
        {CAMP_MISSIONS.map((m, idx) => {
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
              <span>Trạm {idx + 1}: {m.subjectEn}</span>
            </button>
          );
        })}
      </div>

      {/* Two-Zone Campsite Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Interactive Campsite Map */}
        <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-emerald-700">KHU CẮM TRẠI MÙA HÈ</div>
              <div className="font-display font-extrabold text-base text-slate-900">
                Nghe gợi ý rồi chọn đúng hoạt động đang diễn ra
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  soundService.speakEnglish(`${mission.questionEn} ${mission.sentenceEn}`, 0.94)
                }
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs font-extrabold text-[#0369A1] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                Nghe câu mẫu
              </button>
              <button
                type="button"
                onClick={() => soundService.speakEnglish(mission.sentenceEn, 0.74)}
                className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer whitespace-nowrap"
              >
                0.7x
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-b from-emerald-50 to-sky-50 border border-emerald-200/80 p-4 space-y-3">
            <div className="rounded-xl bg-white/95 border border-emerald-200 p-3.5 text-center space-y-1">
              <div className="text-xs font-extrabold text-emerald-700">NHIỆM VỤ TIẾNG VIỆT</div>
              <div className="font-display font-black text-lg text-slate-900">
                &ldquo;{mission.meaningVi}&rdquo;
              </div>
              <div className="text-xs font-semibold text-slate-500">
                Hỏi: {mission.questionEn}
              </div>
            </div>

            {/* Interactive Activity Zones */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CAMP_ACTIVITIES.map((act) => {
                const Icon = act.icon;
                const selected = pickedActivityId === act.id;
                const isSolvedAct = solvedIds.some(
                  (sid) =>
                    CAMP_MISSIONS.find((cm) => cm.id === sid)?.correctActivityId === act.id
                );
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setPickedActivityId(act.id);
                      setCheckedState('idle');
                    }}
                    className={`p-3.5 rounded-2xl border-2 text-left flex items-center gap-3 transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#0284C7] text-white border-[#0369A1] shadow-sm'
                        : isSolvedAct
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                        : 'bg-white border-slate-200 text-slate-800 hover:border-sky-300'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-white/20 text-white'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-extrabold text-sm leading-tight">
                        {act.verbIng}
                      </div>
                      <div
                        className={`text-xs font-semibold ${
                          selected ? 'text-sky-100' : 'text-slate-500'
                        }`}
                      >
                        {act.labelVi}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Sentence Builder Panel */}
        <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-extrabold text-slate-700">
                Bước 1: Chọn động từ to-be đúng với chủ ngữ &ldquo;{mission.subjectEn}&rdquo;:
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {(['is', 'are'] as const).map((be) => (
                  <button
                    key={be}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setPickedBe(be);
                      setCheckedState('idle');
                    }}
                    className={`min-h-[48px] rounded-xl border-2 font-display font-black text-lg cursor-pointer transition-all ${
                      pickedBe === be
                        ? 'bg-sky-50 border-[#0284C7] text-[#0369A1]'
                        : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-sky-300'
                    }`}
                  >
                    {be}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Sentence Preview */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
              <div className="text-xs font-extrabold text-slate-500">CÂU EM ĐANG GHÉP:</div>
              <div className="font-display font-black text-lg sm:text-xl text-slate-900 leading-snug">
                <span>{mission.subjectEn}</span>{' '}
                <span className={pickedBe ? 'text-[#0284C7]' : 'text-slate-400'}>
                  {pickedBe || '___'}
                </span>{' '}
                <span className={chosenAct ? 'text-emerald-700' : 'text-slate-400'}>
                  {chosenAct ? chosenAct.verbIng : '______________'}
                </span>
                .
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheck}
              disabled={!pickedBe || !pickedActivityId}
              className="w-full min-h-[46px] rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white font-extrabold text-sm cursor-pointer transition-colors"
            >
              Kiểm tra câu
            </button>

            {checkedState !== 'idle' && (
              <div
                className={`rounded-2xl p-4 border text-xs sm:text-sm font-semibold space-y-1 ${
                  checkedState === 'correct'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                <div className="font-extrabold inline-flex items-center gap-1.5">
                  {checkedState === 'correct' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-500" />
                  )}
                  <span>
                    {checkedState === 'correct'
                      ? `Chính xác! "${mission.sentenceEn}"`
                      : 'Chưa khớp rồi! Hãy kiểm tra lại is/are và hoạt động đúng nghĩa nhé.'}
                  </span>
                </div>
                <p>{mission.tipVi}</p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => selectMission((missionIdx + 1) % CAMP_MISSIONS.length)}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            Trạm tiếp theo
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
