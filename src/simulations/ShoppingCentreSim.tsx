import React, { useState } from 'react';
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  MapPin,
  RotateCcw,
  ShoppingBag,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useGame } from '../game-engine/GameContext';
import { soundService } from '../services/soundService';

interface MapMission {
  id: string;
  kind: 'map';
  titleVi: string;
  questionEn: string;
  clueEn: string;
  audioScript: string;
  correctSlotId: 'slot-near' | 'slot-behind' | 'slot-between' | 'slot-opposite';
  targetShopLabel: string;
  explanationVi: string;
}

interface CashierMission {
  id: string;
  kind: 'cashier';
  titleVi: string;
  itemNameEn: string;
  itemNameVi: string;
  questionEn: string;
  priceTextEn: string;
  audioScript: string;
  targetVnd: number;
  explanationVi: string;
}

type MallMission = MapMission | CashierMission;

const MALL_MISSIONS: MallMission[] = [
  {
    id: 'mall-1',
    kind: 'map',
    titleVi: 'Xác định vị trí: BEHIND (phía sau)',
    questionEn: 'Where is the bookshop?',
    clueEn: 'The bookshop is behind the bakery.',
    audioScript: 'Where is the bookshop? The bookshop is behind the bakery.',
    correctSlotId: 'slot-behind',
    targetShopLabel: 'Bookshop',
    explanationVi: '"behind" nghĩa là Ở PHÍA SAU → chọn ô ngay phía sau Bakery.',
  },
  {
    id: 'mall-2',
    kind: 'map',
    titleVi: 'Xác định vị trí: BETWEEN ... AND ...',
    questionEn: 'Where is the gift shop?',
    clueEn: 'The gift shop is between the bakery and the shoe shop.',
    audioScript: 'Where is the gift shop? It is between the bakery and the shoe shop.',
    correctSlotId: 'slot-between',
    targetShopLabel: 'Gift shop',
    explanationVi: '"between A and B" nghĩa là Ở GIỮA Bakery và Shoe shop.',
  },
  {
    id: 'mall-3',
    kind: 'map',
    titleVi: 'Xác định vị trí: OPPOSITE (đối diện)',
    questionEn: 'Where is the toy shop?',
    clueEn: 'The toy shop is opposite the bakery (across the walkway).',
    audioScript: 'Where is the toy shop? It is opposite the bakery.',
    correctSlotId: 'slot-opposite',
    targetShopLabel: 'Toy shop',
    explanationVi: '"opposite" nghĩa là ĐỐI DIỆN qua lối đi chính với Bakery.',
  },
  {
    id: 'mall-4',
    kind: 'cashier',
    titleVi: 'Quầy thu ngân #1: Mua mũ (Cap)',
    itemNameEn: 'a cap',
    itemNameVi: 'Chiếc mũ lưỡi trai',
    questionEn: 'How much is the cap?',
    priceTextEn: "It's thirty thousand dong.",
    audioScript: "How much is the cap? It's thirty thousand dong.",
    targetVnd: 30000,
    explanationVi: 'thirty thousand dong = 30,000 đồng (ví dụ: 20,000đ + 10,000đ).',
  },
  {
    id: 'mall-5',
    kind: 'cashier',
    titleVi: 'Quầy thu ngân #2: Mua áo phông (T-shirt)',
    itemNameEn: 'a T-shirt',
    itemNameVi: 'Chiếc áo phông',
    questionEn: 'How much is the T-shirt?',
    priceTextEn: "It's sixty-five thousand dong.",
    audioScript: "How much is the T-shirt? It's sixty-five thousand dong.",
    targetVnd: 65000,
    explanationVi: 'sixty-five thousand dong = 65,000 đồng (50,000đ + 10,000đ + 5,000đ).',
  },
  {
    id: 'mall-6',
    kind: 'cashier',
    titleVi: 'Quầy thu ngân #3: Mua cặp sách (School bag)',
    itemNameEn: 'a school bag',
    itemNameVi: 'Chiếc cặp sách',
    questionEn: 'How much is the school bag?',
    priceTextEn: "It's ninety thousand dong.",
    audioScript: "How much is the school bag? It's ninety thousand dong.",
    targetVnd: 90000,
    explanationVi: 'ninety thousand dong = 90,000 đồng (50,000đ + 20,000đ + 20,000đ).',
  },
];

const VND_NOTES = [
  { value: 5000, label: '5,000đ', color: 'bg-sky-50 border-sky-300 text-sky-900' },
  { value: 10000, label: '10,000đ', color: 'bg-amber-50 border-amber-300 text-amber-900' },
  { value: 20000, label: '20,000đ', color: 'bg-indigo-50 border-indigo-300 text-indigo-900' },
  { value: 50000, label: '50,000đ', color: 'bg-rose-50 border-rose-300 text-rose-900' },
];

export const ShoppingCentreSim: React.FC = () => {
  const { awardBonusOnce } = useGame();
  const [missionIdx, setMissionIdx] = useState(0);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  const mission = MALL_MISSIONS[missionIdx];

  // Map slot selection
  const [pickedSlot, setPickedSlot] = useState<string | null>(null);

  // Cashier state
  const [paidNotes, setPaidNotes] = useState<number[]>([]);
  const [cashierChecked, setCashierChecked] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const totalPaid = paidNotes.reduce((sum, v) => sum + v, 0);

  const selectMission = (idx: number) => {
    setMissionIdx(idx);
    setPickedSlot(null);
    setPaidNotes([]);
    setCashierChecked('idle');
    soundService.playClick();
  };

  const markSolved = (m: MallMission) => {
    setSolvedIds((prev) => (prev.includes(m.id) ? prev : [...prev, m.id]));
    awardBonusOnce(`sim-shopping-centre-${m.id}`, 15, 8, `Hoàn thành Unit 18: ${m.titleVi}!`);
  };

  const handlePickSlot = (slotId: string) => {
    if (mission.kind !== 'map') return;
    setPickedSlot(slotId);
    if (slotId === mission.correctSlotId) {
      soundService.playCorrect();
      markSolved(mission);
    } else {
      soundService.playWrong();
    }
  };

  const handleAddNote = (val: number) => {
    if (cashierChecked === 'correct') return;
    soundService.playClick();
    setCashierChecked('idle');
    setPaidNotes((prev) => [...prev, val]);
  };

  const handleCheckCashier = () => {
    if (mission.kind !== 'cashier') return;
    if (totalPaid === mission.targetVnd) {
      setCashierChecked('correct');
      soundService.playCorrect();
      markSolved(mission);
    } else {
      setCashierChecked('wrong');
      soundService.playWrong();
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-extrabold text-[#0284C7]">
            MÔ PHỎNG UNIT 18 · AT THE SHOPPING CENTRE (SGK TR. 52–57)
          </div>
          <h2 className="font-display font-black text-xl sm:text-2xl text-slate-900">
            Sơ đồ Trung tâm Mua sắm &amp; Quầy Thu ngân Việt Nam Đồng
          </h2>
        </div>
        <div className="text-sm font-extrabold text-emerald-700 tabular-nums">
          Hoàn thành: {solvedIds.length}/{MALL_MISSIONS.length} nhiệm vụ
        </div>
      </div>

      {/* Mission Selector */}
      <div className="flex flex-wrap gap-2">
        {MALL_MISSIONS.map((m, idx) => {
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
              <span>{m.kind === 'map' ? `Vị trí ${idx + 1}` : `Thu ngân ${idx - 2}`}</span>
            </button>
          );
        })}
      </div>

      {/* Two-Zone Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Visual Stage */}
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
                Nghe hội thoại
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

          {mission.kind === 'map' ? (
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
              {/* Row 1: Behind Row */}
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => handlePickSlot('slot-behind')}
                  className={`min-h-[74px] p-2.5 rounded-xl border-2 font-bold text-xs flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                    pickedSlot === 'slot-behind'
                      ? mission.correctSlotId === 'slot-behind'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                        : 'bg-rose-50 border-rose-400 text-rose-900'
                      : 'bg-white border-dashed border-sky-300 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  <MapPin className="w-4 h-4 text-[#0284C7]" />
                  <span>Vị trí A</span>
                  <span className="text-[11px] font-semibold text-slate-500">(Sau Bakery)</span>
                </button>
                <div className="min-h-[74px] rounded-xl bg-slate-200/60 border border-slate-200 flex items-center justify-center text-[11px] font-bold text-slate-500">
                  Sân vườn sau
                </div>
                <button
                  type="button"
                  onClick={() => handlePickSlot('slot-near')}
                  className={`min-h-[74px] p-2.5 rounded-xl border-2 font-bold text-xs flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                    pickedSlot === 'slot-near'
                      ? mission.correctSlotId === 'slot-near'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                        : 'bg-rose-50 border-rose-400 text-rose-900'
                      : 'bg-white border-dashed border-sky-300 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  <MapPin className="w-4 h-4 text-[#0284C7]" />
                  <span>Vị trí B</span>
                  <span className="text-[11px] font-semibold text-slate-500">(Góc phải sau)</span>
                </button>
              </div>

              {/* Row 2: Main Front Row */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="min-h-[74px] rounded-xl bg-amber-100 border-2 border-amber-300 text-amber-950 flex flex-col items-center justify-center p-2">
                  <span className="font-display font-black text-sm">Bakery</span>
                  <span className="text-[11px] font-semibold">Tiệm bánh</span>
                </div>

                <button
                  type="button"
                  onClick={() => handlePickSlot('slot-between')}
                  className={`min-h-[74px] p-2.5 rounded-xl border-2 font-bold text-xs flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                    pickedSlot === 'slot-between'
                      ? mission.correctSlotId === 'slot-between'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                        : 'bg-rose-50 border-rose-400 text-rose-900'
                      : 'bg-white border-dashed border-sky-300 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  <MapPin className="w-4 h-4 text-[#0284C7]" />
                  <span>Vị trí C</span>
                  <span className="text-[11px] font-semibold text-slate-500">(Giữa 2 tiệm)</span>
                </button>

                <div className="min-h-[74px] rounded-xl bg-indigo-100 border-2 border-indigo-300 text-indigo-950 flex flex-col items-center justify-center p-2">
                  <span className="font-display font-black text-sm">Shoe shop</span>
                  <span className="text-[11px] font-semibold">Tiệm giày</span>
                </div>
              </div>

              {/* Central Walkway */}
              <div className="py-2 rounded-lg bg-slate-200/80 text-center text-xs font-extrabold text-slate-600 tracking-wide">
                ← LỐI ĐI CHÍNH TRUNG TÂM MUA SẮM →
              </div>

              {/* Row 3: Opposite Side */}
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => handlePickSlot('slot-opposite')}
                  className={`min-h-[74px] p-2.5 rounded-xl border-2 font-bold text-xs flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                    pickedSlot === 'slot-opposite'
                      ? mission.correctSlotId === 'slot-opposite'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                        : 'bg-rose-50 border-rose-400 text-rose-900'
                      : 'bg-white border-dashed border-sky-300 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  <MapPin className="w-4 h-4 text-[#0284C7]" />
                  <span>Vị trí D</span>
                  <span className="text-[11px] font-semibold text-slate-500">(Bên kia lối đi)</span>
                </button>
                <div className="min-h-[74px] rounded-xl bg-emerald-100 border-2 border-emerald-300 text-emerald-950 flex flex-col items-center justify-center p-2">
                  <span className="font-display font-black text-sm">Food stall</span>
                  <span className="text-[11px] font-semibold">Quầy đồ ăn</span>
                </div>
                <div className="min-h-[74px] rounded-xl bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center text-xs font-bold">
                  Cổng vào
                </div>
              </div>
            </div>
          ) : (
            /* Cashier Counter Stage */
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-5">
              <div className="flex items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-sky-100 text-[#0284C7] flex items-center justify-center shrink-0">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-display font-black text-lg text-slate-900">
                      {mission.itemNameEn}
                    </div>
                    <div className="text-xs font-semibold text-slate-500">{mission.itemNameVi}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-slate-500">Tổng tiền em đã đưa</div>
                  <div className="font-display font-black text-2xl text-[#0284C7] tabular-nums">
                    {totalPaid.toLocaleString('vi-VN')}đ
                  </div>
                </div>
              </div>

              {/* Tray of selected bills */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>Khay tiền thanh toán ({paidNotes.length} tờ)</span>
                  {paidNotes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setPaidNotes([]);
                        setCashierChecked('idle');
                      }}
                      className="text-rose-600 hover:underline inline-flex items-center gap-1 cursor-pointer font-extrabold"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Xóa khay
                    </button>
                  )}
                </div>
                <div className="min-h-[60px] rounded-xl bg-white border border-dashed border-slate-300 p-3 flex flex-wrap gap-2 items-center">
                  {paidNotes.length === 0 ? (
                    <span className="text-xs font-semibold text-slate-400">
                      Bấm vào các tờ tiền mệnh giá ở bên phải để đặt lên khay thanh toán...
                    </span>
                  ) : (
                    paidNotes.map((val, idx) => (
                      <button
                        key={`${val}-${idx}`}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setPaidNotes((prev) => prev.filter((_, i) => i !== idx));
                          setCashierChecked('idle');
                        }}
                        title="Bấm để bỏ tờ tiền này ra"
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-black tabular-nums cursor-pointer hover:bg-rose-50 hover:border-rose-300 hover:text-rose-800 transition-colors"
                      >
                        {val.toLocaleString('vi-VN')}đ ×
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Control Deck */}
        <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-1.5">
              <div className="text-xs font-extrabold text-[#0284C7]">HỘI THOẠI MẪU UNIT 18</div>
              <div className="font-display font-black text-lg text-slate-900">
                Q: {mission.questionEn}
              </div>
              <div className="font-display font-extrabold text-base text-[#0369A1]">
                A: {mission.kind === 'map' ? mission.clueEn : mission.priceTextEn}
              </div>
            </div>

            {mission.kind === 'map' ? (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-slate-700 leading-relaxed">
                  Đọc kỹ giới từ chỉ vị trí trong câu trả lời rồi bấm chọn đúng ô (A, B, C hoặc D) trên sơ đồ trung tâm mua sắm để đặt <strong>{mission.targetShopLabel}</strong>.
                </p>

                {pickedSlot !== null && (
                  <div
                    className={`rounded-2xl p-4 border text-xs sm:text-sm font-semibold space-y-1 ${
                      pickedSlot === mission.correctSlotId
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    <div className="font-extrabold inline-flex items-center gap-1.5">
                      {pickedSlot === mission.correctSlotId ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-500" />
                      )}
                      <span>
                        {pickedSlot === mission.correctSlotId
                          ? 'Chính xác tuyệt đối!'
                          : 'Chưa đúng vị trí rồi, em đọc lại giới từ và bấm thử ô khác nhé!'}
                      </span>
                    </div>
                    <p>{mission.explanationVi}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-xs font-extrabold text-slate-700">
                  Chọn các tờ tiền để trả đúng giá món đồ:
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {VND_NOTES.map((note) => (
                    <button
                      key={note.value}
                      type="button"
                      onClick={() => handleAddNote(note.value)}
                      className={`min-h-[52px] px-3 py-2.5 rounded-xl border-2 font-display font-black text-base inline-flex items-center justify-center gap-1.5 cursor-pointer tabular-nums hover:scale-[1.02] transition-transform ${note.color}`}
                    >
                      <Banknote className="w-4 h-4 shrink-0" />
                      <span>+ {note.label}</span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleCheckCashier}
                  disabled={paidNotes.length === 0}
                  className="w-full min-h-[46px] rounded-xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white font-extrabold text-sm cursor-pointer transition-colors"
                >
                  Thanh toán ({totalPaid.toLocaleString('vi-VN')}đ)
                </button>

                {cashierChecked !== 'idle' && (
                  <div
                    className={`rounded-2xl p-3.5 border text-xs sm:text-sm font-semibold space-y-1 ${
                      cashierChecked === 'correct'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                  >
                    <div className="font-extrabold inline-flex items-center gap-1.5">
                      {cashierChecked === 'correct' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-500" />
                      )}
                      <span>
                        {cashierChecked === 'correct'
                          ? 'Thanh toán chuẩn xác!'
                          : `Số tiền chưa khớp (đang là ${totalPaid.toLocaleString('vi-VN')}đ).`}
                      </span>
                    </div>
                    <p>{mission.explanationVi}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => selectMission((missionIdx + 1) % MALL_MISSIONS.length)}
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
