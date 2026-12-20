import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  RotateCw,
  Shuffle,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react';
import { ALL_20_UNITS } from '../data/hk2Units';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { GuestLockedFeatureModal } from '../components/GuestLockedFeatureModal';
import { soundService } from '../services/soundService';

export const VocabFlashcardsSim: React.FC = () => {
  const { awardBonusOnce } = useGame();
  const { isVocabUnitVisible, isGuestMode, siteConfig } = useAdmin();

  const visibleUnits = useMemo(
    () => ALL_20_UNITS.filter((u) => isVocabUnitVisible(u.id)),
    [isVocabUnitVisible]
  );

  const displayUnits = useMemo(() => {
    if (!isGuestMode) return visibleUnits;
    const hiddenForMembers = Array.isArray(siteConfig.hiddenVocabUnitIds)
      ? siteConfig.hiddenVocabUnitIds
      : [];
    return ALL_20_UNITS.filter((u) => !hiddenForMembers.includes(u.id));
  }, [isGuestMode, visibleUnits, siteConfig.hiddenVocabUnitIds]);

  const [unitId, setUnitId] = useState<string>(() => visibleUnits[0]?.id || ALL_20_UNITS[0].id);
  const [lockedUnitPromptTitle, setLockedUnitPromptTitle] = useState<string | null>(null);
  const [mode, setMode] = useState<'flashcard' | 'recall'>('flashcard');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownWords, setKnownWords] = useState<string[]>([]);
  const [reviewWords, setReviewWords] = useState<string[]>([]);
  const [shuffledOrder, setShuffledOrder] = useState<number[] | null>(null);

  // Recall quiz state
  const [recallChoice, setRecallChoice] = useState<string | null>(null);

  useEffect(() => {
    if (visibleUnits.length > 0 && !visibleUnits.some((u) => u.id === unitId)) {
      setUnitId(visibleUnits[0].id);
    }
  }, [visibleUnits, unitId]);

  const unit = useMemo(
    () => visibleUnits.find((u) => u.id === unitId) || visibleUnits[0] || null,
    [unitId, visibleUnits]
  );
  const vocabList = unit ? unit.vocabulary : [];

  const orderedList = useMemo(() => {
    if (!shuffledOrder || shuffledOrder.length !== vocabList.length) return vocabList;
    return shuffledOrder.map((i) => vocabList[i]).filter(Boolean);
  }, [vocabList, shuffledOrder]);

  const currentCard = orderedList[index] || orderedList[0];

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
    setShuffledOrder(null);
    setRecallChoice(null);
  }, [unitId]);

  const cardKey = `${unit?.id || ''}:${currentCard?.word || ''}`;

  const goTo = useCallback(
    (nextIdx: number) => {
      if (orderedList.length === 0) return;
      const wrapped = (nextIdx + orderedList.length) % orderedList.length;
      setIndex(wrapped);
      setFlipped(false);
      setRecallChoice(null);
      soundService.playClick();
    },
    [orderedList.length]
  );

  const markKnown = useCallback(() => {
    if (!currentCard || !unit) return;
    soundService.playCorrect();
    const nextKnown = knownWords.includes(cardKey) ? knownWords : [...knownWords, cardKey];
    setKnownWords(nextKnown);
    setReviewWords((prev) => prev.filter((k) => k !== cardKey));

    // Award a one-time Unit mastery bonus if student marks at least 5 words known in this unit
    const unitKnownCount = nextKnown.filter((k) => k.startsWith(`${unit.id}:`)).length;
    if (unitKnownCount >= Math.min(5, vocabList.length)) {
      awardBonusOnce(`sim-flashcards-${unit.id}`, 15, 10, `Thuộc từ vựng Unit ${unit.number}!`);
    }
    goTo(index + 1);
  }, [awardBonusOnce, cardKey, currentCard, goTo, index, knownWords, unit, vocabList.length]);

  const markReview = useCallback(() => {
    if (!currentCard) return;
    soundService.playClick();
    setReviewWords((prev) => (prev.includes(cardKey) ? prev : [...prev, cardKey]));
    setKnownWords((prev) => prev.filter((k) => k !== cardKey));
    goTo(index + 1);
  }, [cardKey, currentCard, goTo, index]);

  // Keyboard shortcuts for Flashcard mode: Space flip, Arrows prev/next, R listen, 1 review, 2 known
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (mode !== 'flashcard' || !currentCard) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === ' ') {
        e.preventDefault();
        soundService.playClick();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goTo(index + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goTo(index - 1);
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        soundService.speakEnglish(currentCard.word, 1);
      } else if (e.key === '1') {
        e.preventDefault();
        markReview();
      } else if (e.key === '2') {
        e.preventDefault();
        markKnown();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, currentCard, index, goTo, markReview, markKnown]);

  // Deterministic 4 options for Recall quiz (prefer visible units first)
  const recallOptions = useMemo(() => {
    if (!currentCard) return [];
    const primaryPool = visibleUnits.flatMap((u) => u.vocabulary);
    const others = (primaryPool.length >= 4 ? primaryPool : ALL_20_UNITS.flatMap((u) => u.vocabulary))
      .filter((v) => v.word !== currentCard.word && v.meaningVi !== currentCard.meaningVi)
      .slice(0, 30);

    const seed = currentCard.word.length + index * 7;
    const picked: string[] = [currentCard.meaningVi];
    for (let i = 0; i < others.length && picked.length < 4; i++) {
      const candidate = others[(seed + i * 5) % others.length].meaningVi;
      if (!picked.includes(candidate)) picked.push(candidate);
    }
    return picked.sort((a, b) => a.localeCompare(b));
  }, [currentCard, index, visibleUnits]);

  if (!unit) {
    return (
      <div className="p-6 text-center space-y-2">
        <div className="text-base font-display font-extrabold text-slate-900">
          Hiện chưa có Unit từ vựng nào đang mở cho chế độ hiện tại
        </div>
        <p className="text-xs font-semibold text-slate-600">
          Hãy đăng nhập Thành viên hoặc liên hệ Admin Đội Chiến binh để mở khóa thêm Unit từ vựng nhé!
        </p>
      </div>
    );
  }

  const unitKnownCount = knownWords.filter((k) => k.startsWith(`${unit.id}:`)).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="space-y-0.5">
          <div className="text-xs font-extrabold text-[#EA580C]">
            VOCABULARY FLASHCARDS · MỤC TIÊU HỌC TẬP
          </div>
          <p className="text-sm font-semibold text-slate-700">
            Ghi nhớ chủ động từ vựng, phiên âm IPA chuẩn SGK và câu ví dụ Unit 1–10. Hỗ trợ phím Space (lật), ←/→ (chuyển thẻ), R (nghe), 1/2 (đánh dấu).
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setMode('flashcard');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap ${
              mode === 'flashcard' ? 'bg-[#EA580C] text-white' : 'text-slate-700 hover:bg-white'
            }`}
          >
            Thẻ lật 3D
          </button>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setMode('recall');
              setRecallChoice(null);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap ${
              mode === 'recall' ? 'bg-[#7C3AED] text-white' : 'text-slate-700 hover:bg-white'
            }`}
          >
            Kiểm tra nghĩa nhanh
          </button>
        </div>
      </div>

      {/* Unit Selector Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {displayUnits.map((u) => {
            const locked = isGuestMode && !isVocabUnitVisible(u.id);
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  if (locked) {
                    setLockedUnitPromptTitle(`Thẻ Từ Vựng · Unit ${u.number}: ${u.title}`);
                    return;
                  }
                  setUnitId(u.id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap inline-flex items-center gap-1 ${
                  unitId === u.id && !locked
                    ? 'bg-[#0284C7] text-white'
                    : locked
                      ? 'bg-slate-100 text-slate-400 hover:bg-sky-50'
                      : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                }`}
              >
                {locked && <Lock className="w-3 h-3 text-amber-600 shrink-0" />}
                Unit {u.number}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            const indices = vocabList.map((_, i) => i);
            for (let i = indices.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [indices[i], indices[j]] = [indices[j], indices[i]];
            }
            setShuffledOrder(indices);
            setIndex(0);
            setFlipped(false);
            setRecallChoice(null);
          }}
          className="px-3 py-1.5 rounded-xl bg-white border-2 border-slate-200 hover:border-sky-300 text-xs font-extrabold text-slate-700 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Shuffle className="w-3.5 h-3.5 text-[#7C3AED]" />
          Trộn bộ thẻ
        </button>
      </div>

      {currentCard && mode === 'flashcard' && (
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 tabular-nums">
            <span>
              Unit {unit.number}: {unit.title} · Thẻ {index + 1} / {orderedList.length}
            </span>
            <span className="text-emerald-700">
              Đã thuộc: {unitKnownCount}/{vocabList.length} · Cần ôn: {reviewWords.filter((k) => k.startsWith(`${unit.id}:`)).length}
            </span>
          </div>

          {/* Interactive Tactile 3D Flashcard */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => {
              soundService.playClick();
              setFlipped((f) => !f);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                soundService.playClick();
                setFlipped((f) => !f);
              }
            }}
            aria-label={flipped ? 'Đang xem mặt sau nghĩa Tiếng Việt. Nhấn để lật lại.' : 'Đang xem mặt trước từ Tiếng Anh. Nhấn để lật xem nghĩa.'}
            className={`min-h-[260px] p-7 sm:p-9 rounded-3xl border-2 flex flex-col items-center justify-center text-center gap-4 cursor-pointer transition-all select-none ${
              flipped
                ? 'bg-gradient-to-br from-emerald-50 via-white to-sky-50 border-emerald-400 shadow-[0_8px_0_#A7F3D0]'
                : 'bg-gradient-to-br from-amber-50 via-white to-sky-50 border-sky-300 shadow-[0_8px_0_#BAE6FD]'
            }`}
          >
            {!flipped ? (
              <>
                <div className="text-xs font-extrabold text-[#0284C7]">
                  MẶT TRƯỚC · {currentCard.category.toUpperCase()}
                </div>
                <div className="text-4xl sm:text-5xl font-display font-extrabold text-slate-900">
                  {currentCard.word}
                </div>
                {currentCard.ipa && (
                  <div className="text-lg font-mono font-bold text-[#7C3AED]">{currentCard.ipa}</div>
                )}
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      soundService.speakEnglish(currentCard.word, 1);
                    }}
                    className="btn-3d btn-3d-sky px-4 py-2 text-xs whitespace-nowrap"
                  >
                    <Volume2 className="w-4 h-4" />
                    Nghe chuẩn (1x)
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      soundService.speakEnglish(currentCard.word, 0.78);
                    }}
                    className="btn-3d btn-3d-purple px-4 py-2 text-xs whitespace-nowrap"
                  >
                    <Volume2 className="w-4 h-4" />
                    Nghe chậm
                  </button>
                </div>
                <div className="text-xs font-bold text-slate-600 flex items-center gap-1 pt-2">
                  <RotateCw className="w-3.5 h-3.5" />
                  Chạm vào thẻ hoặc nhấn phím Space để lật xem nghĩa & ví dụ
                </div>
              </>
            ) : (
              <>
                <div className="text-xs font-extrabold text-emerald-700">MẶT SAU · NGHĨA & CÂU VÍ DỤ</div>
                <div className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900">
                  {currentCard.meaningVi}
                </div>
                <div className="text-base font-bold text-[#0284C7]">
                  {currentCard.word} {currentCard.ipa ? `· ${currentCard.ipa}` : ''}
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-emerald-200 text-sm sm:text-base font-bold text-slate-800 max-w-lg">
                  “{currentCard.example}”
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    soundService.speakEnglish(currentCard.example, 0.95);
                  }}
                  className="btn-3d btn-3d-sky px-4 py-2 text-xs whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4" />
                  Nghe câu ví dụ
                </button>
              </>
            )}
          </div>

          {/* Flashcard Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              className="btn-3d btn-3d-surface px-4 py-2.5 text-xs whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              Thẻ trước
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={markReview}
                className="btn-3d btn-3d-orange px-4 py-2.5 text-xs whitespace-nowrap"
              >
                1 · Cần ôn lại
              </button>
              <button
                type="button"
                onClick={markKnown}
                className="btn-3d btn-3d-green px-5 py-2.5 text-xs whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                2 · Đã thuộc
              </button>
            </div>

            <button
              type="button"
              onClick={() => goTo(index + 1)}
              className="btn-3d btn-3d-sky px-4 py-2.5 text-xs whitespace-nowrap"
            >
              Thẻ tiếp
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {currentCard && mode === 'recall' && (
        <div className="max-w-2xl mx-auto space-y-4">
          <div className="p-6 rounded-3xl bg-gradient-to-br from-purple-50 to-white border-2 border-purple-200 text-center space-y-3">
            <div className="text-xs font-extrabold text-[#7C3AED]">
              KIỂM TRA NHANH NGHĨA TỪ · THẺ {index + 1} / {orderedList.length}
            </div>
            <div className="text-4xl font-display font-extrabold text-slate-900">{currentCard.word}</div>
            {currentCard.ipa && (
              <div className="text-base font-mono font-bold text-[#7C3AED]">{currentCard.ipa}</div>
            )}
            <button
              type="button"
              onClick={() => soundService.speakEnglish(currentCard.word, 1)}
              className="btn-3d btn-3d-sky px-4 py-2 text-xs mx-auto whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" />
              Nghe phát âm
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recallOptions.map((meaning) => {
              const isSelected = recallChoice === meaning;
              const isCorrectOpt = meaning === currentCard.meaningVi;
              let cls = 'bg-white border-slate-200 text-slate-900 hover:border-purple-400';
              if (recallChoice) {
                if (isCorrectOpt) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                else if (isSelected) cls = 'bg-rose-50 border-rose-500 text-rose-950';
              }
              return (
                <button
                  key={meaning}
                  type="button"
                  onClick={() => {
                    setRecallChoice(meaning);
                    if (isCorrectOpt) {
                      soundService.playCorrect();
                      if (!knownWords.includes(cardKey)) {
                        setKnownWords((prev) => [...prev, cardKey]);
                      }
                    } else {
                      soundService.playWrong();
                    }
                  }}
                  className={`p-4 rounded-2xl border-2 text-left font-bold text-sm sm:text-base cursor-pointer transition-colors ${cls}`}
                >
                  {meaning}
                </button>
              );
            })}
          </div>

          {recallChoice && (
            <div
              className={`p-4 rounded-2xl border-2 flex flex-wrap items-center justify-between gap-3 ${
                recallChoice === currentCard.meaningVi
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <div className="flex items-center gap-2 font-display font-extrabold text-sm">
                {recallChoice === currentCard.meaningVi ? (
                  <>
                    <Sparkles className="w-5 h-5 text-emerald-600" />
                    <span>Chính xác! Ví dụ: “{currentCard.example}”</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-600" />
                    <span>Nghĩa đúng là: {currentCard.meaningVi} — bạn có thể chọn lại hoặc sang từ tiếp!</span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => goTo(index + 1)}
                className="btn-3d btn-3d-sky px-4 py-2 text-xs whitespace-nowrap"
              >
                Từ tiếp theo
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {lockedUnitPromptTitle && (
        <GuestLockedFeatureModal
          featureTitle={lockedUnitPromptTitle}
          onClose={() => setLockedUnitPromptTitle(null)}
        />
      )}
    </div>
  );
};
