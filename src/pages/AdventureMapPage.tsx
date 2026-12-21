import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  AudioWaveform,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Gamepad2,
  Link2,
  Lock,
  Maximize2,
  MessageSquareText,
  Minimize2,
  Pencil,
  Play,
  Save,
  Sparkles,
  Square,
  Star,
  Swords,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type { AppRoute, SimulationId, UnitMeta } from '../types/curriculum';
import { sanitizeHeyzineUrl } from '../types/admin';
import { ALL_20_UNITS } from '../data/hk2Units';
import { UNIT_ISLAND_IMAGES } from '../data/assets';
import {
  getApprovedQuestionsByUnit,
  getReviewQuestionsByPart,
} from '../data/officialQuestions';
import { getExtendedQuestionsByUnit } from '../data/extendedQuestions';
import { BOSSES_CATALOG, getBossForUnit, MINI_GAMES_CATALOG } from '../games/gamePool';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { GuestLockedFeatureModal } from '../components/GuestLockedFeatureModal';
import { UnitSceneArt } from '../components/UnitSceneArt';
import { soundService } from '../services/soundService';

interface AdventureMapPageProps {
  initialUnitId?: string;
  onNavigate: (route: AppRoute) => void;
}

type ModalTabId = 'missions' | 'heyzine' | 'vocab';
type SemesterFilter = 'all' | 'hk1' | 'hk2';

const UNIT_SIMULATION_MAP: Partial<
  Record<string, { simId: SimulationId; titleVi: string; descVi: string }>
> = {
  'unit-2': {
    simId: 'time-workshop',
    titleVi: 'Xưởng đồng hồ kim',
    descVi: 'Xoay kim giờ – kim phút và viết giờ sinh hoạt chuẩn tiếng Anh.',
  },
  'unit-4': {
    simId: 'birthday-party',
    titleVi: 'Tiệc sinh nhật gọi món',
    descVi: 'Nghe mẫu câu “I want some...” và bày món ăn, thức uống lên bàn tiệc.',
  },
  'unit-6': {
    simId: 'build-your-school',
    titleVi: 'Xây dựng trường học',
    descVi: 'Dựng phòng học, sân chơi và thực hành danh từ số ít – số nhiều.',
  },
  'unit-7': {
    simId: 'timetable-builder',
    titleVi: 'Sắp xếp thời khóa biểu',
    descVi: 'Nghe gợi ý tiếng Anh và xếp đúng môn học vào bảng Thứ 2–Thứ 6.',
  },
  'unit-10': {
    simId: 'holiday-adventure',
    titleVi: 'Phiêu lưu kỳ nghỉ hè',
    descVi: 'Ghim địa điểm trên bản đồ và luyện quá khứ was/were với on/at/in.',
  },
  'unit-17': {
    simId: 'city-directions',
    titleVi: 'Bản đồ Thành phố & Biển báo',
    descVi: 'Đọc biển báo giao thông và bấm nút chỉ đường đến đúng cửa hàng.',
  },
  'unit-18': {
    simId: 'shopping-centre',
    titleVi: 'Trung tâm Mua sắm & Thu ngân',
    descVi: 'Định vị cửa hàng với near/behind/opposite/between và trả tiền VND.',
  },
  'unit-20': {
    simId: 'summer-camp',
    titleVi: 'Trại Hè & Hiện tại Tiếp diễn',
    descVi: 'Chọn hoạt động cắm trại và ghép chuẩn câu is/are + V-ing.',
  },
};

interface UnitTopicImageProps {
  unit: UnitMeta;
  className?: string;
  eager?: boolean;
}

const UnitTopicImage: React.FC<UnitTopicImageProps> = ({
  unit,
  className = '',
  eager = false,
}) => {
  const [failed, setFailed] = useState(false);
  const src = UNIT_ISLAND_IMAGES[unit.id];

  useEffect(() => {
    setFailed(false);
  }, [unit.id]);

  if (!failed && src) {
    return (
      <img
        src={src}
        alt={`Hình minh họa Unit ${unit.number}: ${unit.title}`}
        referrerPolicy="no-referrer"
        loading={eager ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover object-center select-none ${className}`}
      />
    );
  }

  return <UnitSceneArt unitId={unit.id} className={className} />;
};

interface UnitCardProps {
  unit: UnitMeta;
  stats: { total: number; mastered: number; officialCount: number; extendedCount: number };
  isActive: boolean;
  hasHeyzine?: boolean;
  onSelect: (unitId: string) => void;
}

const UnitCard: React.FC<UnitCardProps> = ({
  unit,
  stats,
  isActive,
  hasHeyzine = false,
  onSelect,
}) => {
  const stars =
    stats.mastered >= 12 ? 3 : stats.mastered >= 6 ? 2 : stats.mastered >= 2 ? 1 : 0;
  const isCompleted = stars >= 2;

  return (
    <button
      type="button"
      onClick={() => {
        soundService.playClick();
        onSelect(unit.id);
      }}
      className={`group relative w-full text-left rounded-3xl overflow-hidden bg-white border-2 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 ${
        isActive
          ? 'border-[#0284C7] shadow-lg -translate-y-1 ring-2 ring-sky-200'
          : isCompleted
            ? 'border-emerald-300 shadow-sm hover:-translate-y-1.5 hover:shadow-md hover:border-emerald-400'
            : 'border-slate-200/90 shadow-sm hover:-translate-y-1.5 hover:shadow-md hover:border-sky-300'
      }`}
      aria-label={`Mở Unit ${unit.number}: ${unit.title}`}
    >
      {/* 4:3 Topic Illustration */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <UnitTopicImage
          unit={unit}
          className="transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-slate-950/35 to-transparent pointer-events-none" />

        {/* Unit Number Badge */}
        <div
          className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-xl text-white text-xs font-display font-extrabold shadow-md border border-white/50 whitespace-nowrap"
          style={{ backgroundColor: unit.accentColor }}
        >
          Unit {unit.number}
        </div>

        {/* 3-Star Mastery Display */}
        <div
          className="absolute top-2.5 right-2.5 px-2 py-1 rounded-xl bg-slate-900/75 backdrop-blur-xs border border-white/25 flex items-center gap-0.5 shadow-sm"
          aria-label={`Đạt ${stars} trên 3 sao`}
        >
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              className={`w-3.5 h-3.5 ${
                n <= stars ? 'text-amber-300 fill-amber-300' : 'text-slate-400/75'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Crisp Textbook Title & Progress Plate */}
      <div className="px-3.5 py-3 bg-white space-y-1">
        <div className="font-display font-extrabold text-[15px] sm:text-base text-slate-900 leading-snug truncate">
          {unit.title}
        </div>
        <div className="text-xs font-semibold text-slate-500 truncate">
          {unit.summaryVi}
        </div>
        <div className="pt-1 flex items-center justify-between gap-2 text-xs font-bold tabular-nums">
          <span className="text-slate-500 truncate">
            {stats.mastered}/{stats.total} câu đạt
            {hasHeyzine && (
              <span className="text-indigo-600 font-extrabold"> · Slide bài học</span>
            )}
          </span>
          <span
            className={`inline-flex items-center gap-1 whitespace-nowrap font-extrabold shrink-0 ${
              isCompleted ? 'text-emerald-600' : 'text-[#0284C7] group-hover:underline'
            }`}
          >
            {isCompleted && <CheckCircle2 className="w-3.5 h-3.5" />}
            {isCompleted ? 'Đã vượt qua' : 'Vào học →'}
          </span>
        </div>
      </div>
    </button>
  );
};

export const AdventureMapPage: React.FC<AdventureMapPageProps> = ({
  initialUnitId,
  onNavigate,
}) => {
  const { progress } = useGame();
  const {
    overlayVersion,
    isAdmin,
    isFeatureVisible,
    isUnitVisible,
    isVocabUnitVisible,
    isMiniGameVisible,
    isBossVisible,
    isGuestMode,
    siteConfig,
    saveSiteConfig,
  } = useAdmin();

  const [semesterFilter, setSemesterFilter] = useState<SemesterFilter>(() => {
    if (!initialUnitId) return 'all';
    const match = initialUnitId.match(/^unit-(\d+)$/);
    if (match && Number(match[1]) >= 11) return 'hk2';
    return 'all';
  });
  const [activeModalUnitId, setActiveModalUnitId] = useState<string | null>(
    initialUnitId && isUnitVisible(initialUnitId) ? initialUnitId : null
  );
  const [modalTab, setModalTab] = useState<ModalTabId>('missions');
  const [lockedUnitPromptTitle, setLockedUnitPromptTitle] = useState<string | null>(null);
  const [heyzineFullscreen, setHeyzineFullscreen] = useState(false);
  const [heyzineIframeLoaded, setHeyzineIframeLoaded] = useState(false);
  const [editingHeyzine, setEditingHeyzine] = useState(false);
  const [heyzineDraft, setHeyzineDraft] = useState('');
  const [heyzineError, setHeyzineError] = useState<string | null>(null);
  const [heyzineSaving, setHeyzineSaving] = useState(false);
  const [heyzineSavedNotice, setHeyzineSavedNotice] = useState<string | null>(null);
  const [activeSpokenKey, setActiveSpokenKey] = useState<string | null>(null);
  const [isPlayingAllVocab, setIsPlayingAllVocab] = useState(false);
  const playAllTimerRef = useRef<number | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  const stopVocabAudio = useCallback(() => {
    if (playAllTimerRef.current !== null) {
      window.clearTimeout(playAllTimerRef.current);
      playAllTimerRef.current = null;
    }
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = null;
    }
    setIsPlayingAllVocab(false);
    setActiveSpokenKey(null);
    soundService.stopSpeaking();
  }, []);

  const speakHighlighted = useCallback(
    (key: string, text: string) => {
      if (playAllTimerRef.current !== null) {
        window.clearTimeout(playAllTimerRef.current);
        playAllTimerRef.current = null;
      }
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
        highlightTimerRef.current = null;
      }
      setIsPlayingAllVocab(false);
      setActiveSpokenKey(key);
      soundService.speakEnglish(text);
      highlightTimerRef.current = window.setTimeout(() => {
        setActiveSpokenKey((prev) => (prev === key ? null : prev));
        highlightTimerRef.current = null;
      }, 1900);
    },
    []
  );

  const handleTogglePlayAllVocab = useCallback(
    (words: string[]) => {
      if (isPlayingAllVocab) {
        stopVocabAudio();
        return;
      }
      if (words.length === 0) return;
      if (playAllTimerRef.current !== null) {
        window.clearTimeout(playAllTimerRef.current);
        playAllTimerRef.current = null;
      }
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
        highlightTimerRef.current = null;
      }
      setIsPlayingAllVocab(true);
      const speakAt = (idx: number) => {
        if (idx >= words.length) {
          setIsPlayingAllVocab(false);
          setActiveSpokenKey(null);
          playAllTimerRef.current = null;
          return;
        }
        const word = words[idx];
        setActiveSpokenKey(`vocab-${word}`);
        soundService.speakEnglish(word);
        playAllTimerRef.current = window.setTimeout(() => {
          speakAt(idx + 1);
        }, 1450);
      };
      speakAt(0);
    },
    [isPlayingAllVocab, stopVocabAudio]
  );

  useEffect(() => {
    stopVocabAudio();
  }, [activeModalUnitId, modalTab, stopVocabAudio]);

  useEffect(() => {
    return () => {
      stopVocabAudio();
    };
  }, [stopVocabAudio]);

  const visibleUnits = useMemo(
    () => ALL_20_UNITS.filter((u) => isUnitVisible(u.id)),
    [isUnitVisible]
  );

  const displayUnits = useMemo(() => {
    if (!isGuestMode) return visibleUnits;
    const hiddenForMembers = Array.isArray(siteConfig.hiddenUnitIds)
      ? siteConfig.hiddenUnitIds
      : [];
    return ALL_20_UNITS.filter((u) => !hiddenForMembers.includes(u.id));
  }, [isGuestMode, visibleUnits, siteConfig.hiddenUnitIds]);

  const hk1DisplayUnits = useMemo(
    () => displayUnits.filter((u) => u.number <= 10),
    [displayUnits]
  );
  const hk2DisplayUnits = useMemo(
    () => displayUnits.filter((u) => u.number >= 11),
    [displayUnits]
  );

  useEffect(() => {
    if (initialUnitId && isUnitVisible(initialUnitId)) {
      setActiveModalUnitId(initialUnitId);
      setModalTab('missions');
    }
  }, [initialUnitId, isUnitVisible]);

  const handleOpenUnit = (unitId: string) => {
    setActiveModalUnitId(unitId);
    setModalTab('missions');
  };

  const activeModalUnit = useMemo(
    () =>
      activeModalUnitId
        ? visibleUnits.find((u) => u.id === activeModalUnitId) || null
        : null,
    [activeModalUnitId, visibleUnits]
  );

  const isHk2ModalUnit = Boolean(activeModalUnit && activeModalUnit.number >= 11);

  const modalUnitIndex = activeModalUnit
    ? visibleUnits.findIndex((u) => u.id === activeModalUnit.id)
    : -1;

  const handleStepModalUnit = useCallback(
    (delta: -1 | 1) => {
      if (modalUnitIndex < 0 || visibleUnits.length === 0) return;
      const nextIdx = (modalUnitIndex + delta + visibleUnits.length) % visibleUnits.length;
      soundService.playClick();
      setActiveModalUnitId(visibleUnits[nextIdx].id);
    },
    [modalUnitIndex, visibleUnits]
  );

  // Keyboard support inside modal: Escape exits fullscreen first then closes modal; ArrowLeft/Right switches Unit
  useEffect(() => {
    if (!activeModalUnitId) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (heyzineFullscreen) {
          setHeyzineFullscreen(false);
        } else {
          setActiveModalUnitId(null);
        }
        return;
      }
      if (heyzineFullscreen) return;
      const targetTag = (event.target as HTMLElement | null)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT') {
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleStepModalUnit(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleStepModalUnit(1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeModalUnitId, handleStepModalUnit, heyzineFullscreen]);

  const unitStatsByUnitId = useMemo(() => {
    void overlayVersion;
    const map: Record<
      string,
      { total: number; mastered: number; officialCount: number; extendedCount: number; stars: number }
    > = {};
    ALL_20_UNITS.forEach((u) => {
      const official = getApprovedQuestionsByUnit(u.id);
      const extended = getExtendedQuestionsByUnit(u.id);
      const masteredSet = new Set(
        progress.attemptsHistory
          .filter((a) => a.unitId === u.id && a.isCorrect)
          .map((a) => a.questionId)
      );
      const mastered = masteredSet.size;
      const stars = mastered >= 12 ? 3 : mastered >= 6 ? 2 : mastered >= 2 ? 1 : 0;
      map[u.id] = {
        total: official.length + extended.length,
        mastered,
        officialCount: official.length,
        extendedCount: extended.length,
        stars,
      };
    });
    return map;
  }, [progress.attemptsHistory, overlayVersion]);

  const totalVisibleUnits = visibleUnits.length;
  const totalMasteredUnits = visibleUnits.filter(
    (u) => (unitStatsByUnitId[u.id]?.mastered || 0) >= 6
  ).length;
  const totalUnitStars = visibleUnits.reduce(
    (acc, u) => acc + (unitStatsByUnitId[u.id]?.stars || 0),
    0
  );
  const totalQuestionsAcrossUnits = visibleUnits.reduce(
    (acc, u) => acc + (unitStatsByUnitId[u.id]?.total || 0),
    0
  );
  const totalMasteredQuestions = visibleUnits.reduce(
    (acc, u) => acc + (unitStatsByUnitId[u.id]?.mastered || 0),
    0
  );
  const overallPercent = Math.round(
    (totalMasteredUnits / Math.max(1, totalVisibleUnits)) * 100
  );

  const modalQuestions = useMemo(() => {
    void overlayVersion;
    return activeModalUnit ? getApprovedQuestionsByUnit(activeModalUnit.id) : [];
  }, [activeModalUnit, overlayVersion]);

  const modalExtendedQuestions = useMemo(() => {
    void overlayVersion;
    return activeModalUnit ? getExtendedQuestionsByUnit(activeModalUnit.id) : [];
  }, [activeModalUnit, overlayVersion]);

  const hk2PhoneticsVocabQuestions = useMemo(
    () =>
      modalExtendedQuestions.filter(
        (q) => q.workbookPart === 'phonetics' || q.workbookPart === 'vocabulary'
      ),
    [modalExtendedQuestions]
  );

  const hk2GrammarReadingWritingQuestions = useMemo(
    () =>
      modalExtendedQuestions.filter(
        (q) =>
          q.workbookPart === 'grammar' ||
          q.workbookPart === 'reading' ||
          q.workbookPart === 'writing'
      ),
    [modalExtendedQuestions]
  );

  const unitPdfReviewQuestions = useMemo(() => {
    if (!activeModalUnit) return [];
    const prefix = `u${activeModalUnit.number}-pdf-`;
    return modalExtendedQuestions.filter((q) => q.id.startsWith(prefix));
  }, [activeModalUnit, modalExtendedQuestions]);

  // Unit 9 official outline lives in Part 22 (16-picture numbering self-review)
  const part22ReviewQuestions = useMemo(() => {
    void overlayVersion;
    return getReviewQuestionsByPart(22);
  }, [overlayVersion]);

  const modalBossId = activeModalUnit ? getBossForUnit(activeModalUnit.id) : 'word-monster';
  const modalBossMeta =
    BOSSES_CATALOG.find((b) => b.id === modalBossId) || BOSSES_CATALOG[0];

  const hiddenFeaturesSet = useMemo(
    () => new Set(Array.isArray(siteConfig.hiddenFeatures) ? siteConfig.hiddenFeatures : []),
    [siteConfig.hiddenFeatures]
  );
  const hiddenVocabUnitsSet = useMemo(
    () =>
      new Set(Array.isArray(siteConfig.hiddenVocabUnitIds) ? siteConfig.hiddenVocabUnitIds : []),
    [siteConfig.hiddenVocabUnitIds]
  );
  const hiddenBossesSet = useMemo(
    () => new Set(Array.isArray(siteConfig.hiddenBossIds) ? siteConfig.hiddenBossIds : []),
    [siteConfig.hiddenBossIds]
  );
  const hiddenMiniGamesSet = useMemo(
    () => new Set(Array.isArray(siteConfig.hiddenMiniGameIds) ? siteConfig.hiddenMiniGameIds : []),
    [siteConfig.hiddenMiniGameIds]
  );

  // Strict permission checks for modal sub-routes (uniformly applied across all 20 units: HK1 & HK2)
  const canModalVocab = activeModalUnit
    ? isFeatureVisible('vocab-grammar') && isVocabUnitVisible(activeModalUnit.id)
    : false;
  const showModalVocabLocked =
    Boolean(activeModalUnit) &&
    isGuestMode &&
    !canModalVocab &&
    !hiddenFeaturesSet.has('vocab-grammar') &&
    !hiddenVocabUnitsSet.has(activeModalUnit!.id);

  const canModalOfficial = isFeatureVisible('official-review');
  const showModalOfficialLocked =
    isGuestMode && !canModalOfficial && !hiddenFeaturesSet.has('official-review');

  const canModalExtended = isFeatureVisible('extended-practice');
  const showModalExtendedLocked =
    isGuestMode && !canModalExtended && !hiddenFeaturesSet.has('extended-practice');

  const canModalBoss = isFeatureVisible('boss-battle') && isBossVisible(modalBossId);
  const showModalBossLocked =
    isGuestMode &&
    !canModalBoss &&
    !hiddenFeaturesSet.has('boss-battle') &&
    !hiddenBossesSet.has(modalBossId);

  const hasAnyVisibleMiniGame = useMemo(
    () => MINI_GAMES_CATALOG.some((g) => isMiniGameVisible(g.id)),
    [isMiniGameVisible]
  );
  const hasAnyMemberMiniGame = useMemo(
    () => MINI_GAMES_CATALOG.some((g) => !hiddenMiniGamesSet.has(g.id)),
    [hiddenMiniGamesSet]
  );
  const canModalMiniGames = isFeatureVisible('mini-games') && hasAnyVisibleMiniGame;
  const showModalMiniGamesLocked =
    isGuestMode &&
    !canModalMiniGames &&
    !hiddenFeaturesSet.has('mini-games') &&
    hasAnyMemberMiniGame;

  const canModalInteractiveLab = isFeatureVisible('interactive-lab');
  const showModalInteractiveLabLocked =
    isGuestMode && !canModalInteractiveLab && !hiddenFeaturesSet.has('interactive-lab');
  const activeModalSimulation = activeModalUnit
    ? UNIT_SIMULATION_MAP[activeModalUnit.id] || null
    : null;

  const activeHeyzineUrl = useMemo(() => {
    if (!activeModalUnit) return '';
    return sanitizeHeyzineUrl(siteConfig.unitHeyzineLinks?.[activeModalUnit.id]);
  }, [activeModalUnit, siteConfig.unitHeyzineLinks]);

  const showHeyzineTab = Boolean(activeHeyzineUrl) || isAdmin;

  useEffect(() => {
    setHeyzineFullscreen(false);
    setHeyzineIframeLoaded(false);
    setEditingHeyzine(false);
    setHeyzineError(null);
    setHeyzineSavedNotice(null);
    setHeyzineDraft(activeHeyzineUrl);
  }, [activeModalUnitId, activeHeyzineUrl]);

  useEffect(() => {
    if (modalTab === 'vocab' && !canModalVocab) {
      setModalTab('missions');
    } else if (modalTab === 'heyzine' && !showHeyzineTab) {
      setModalTab('missions');
    }
  }, [modalTab, canModalVocab, showHeyzineTab]);

  const handleSaveInlineHeyzine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModalUnit || !isAdmin) return;
    setHeyzineError(null);
    setHeyzineSavedNotice(null);

    const raw = heyzineDraft.trim();
    const cleaned = sanitizeHeyzineUrl(raw);
    if (raw && !cleaned) {
      setHeyzineError(
        'Link chưa hợp lệ. Hãy dán đường dẫn Heyzine (https://doichienbinh.aflip.in/... hoặc https://heyzine.com/...) hoặc mã nhúng <iframe>.'
      );
      return;
    }

    setHeyzineSaving(true);
    try {
      const nextLinks: Record<string, string> = { ...(siteConfig.unitHeyzineLinks || {}) };
      if (cleaned) {
        nextLinks[activeModalUnit.id] = cleaned;
      } else {
        delete nextLinks[activeModalUnit.id];
      }
      await saveSiteConfig({ unitHeyzineLinks: nextLinks });
      setHeyzineDraft(cleaned);
      setEditingHeyzine(false);
      setHeyzineIframeLoaded(false);
      setHeyzineSavedNotice(
        cleaned
          ? `Đã lưu Slide bài học cho Unit ${activeModalUnit.number}.`
          : `Đã gỡ link Slide bài học của Unit ${activeModalUnit.number}.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Missing or insufficient permissions')) {
        setHeyzineError(
          'Tài khoản chưa được cấp quyền ghi hoặc quy tắc bảo mật đang cập nhật. Vui lòng tải lại trang và thử lưu lại.'
        );
      } else {
        setHeyzineError('Không thể lưu link Slide bài học lúc này. Vui lòng kiểm tra kết nối mạng và thử lại.');
      }
    } finally {
      setHeyzineSaving(false);
    }
  };

  const handleClearInlineHeyzine = async () => {
    if (!activeModalUnit || !isAdmin) return;
    setHeyzineError(null);
    setHeyzineSavedNotice(null);
    setHeyzineSaving(true);
    try {
      const nextLinks: Record<string, string> = { ...(siteConfig.unitHeyzineLinks || {}) };
      delete nextLinks[activeModalUnit.id];
      await saveSiteConfig({ unitHeyzineLinks: nextLinks });
      setHeyzineDraft('');
      setEditingHeyzine(false);
      setHeyzineFullscreen(false);
      setHeyzineSavedNotice(`Đã gỡ link Slide bài học của Unit ${activeModalUnit.number}.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('Missing or insufficient permissions')) {
        setHeyzineError(
          'Tài khoản chưa được cấp quyền ghi hoặc quy tắc bảo mật đang cập nhật. Vui lòng tải lại trang và thử lại.'
        );
      } else {
        setHeyzineError('Không thể gỡ link Heyzine lúc này. Vui lòng thử lại.');
      }
    } finally {
      setHeyzineSaving(false);
    }
  };

  const handleLaunchOfficialForModalUnit = () => {
    if (!activeModalUnit) return;
    soundService.playClick();
    if (!canModalOfficial) {
      if (isGuestMode) {
        setLockedUnitPromptTitle('Ôn Đề Cương HK1 (25 Phần)');
      }
      return;
    }
    setActiveModalUnitId(null);

    if (modalQuestions.length > 0) {
      onNavigate({
        page: 'practice',
        sessionKey: `unit-${activeModalUnit.number}-official`,
        title: `Unit ${activeModalUnit.number}: ${activeModalUnit.title}`,
        subtitle: `Câu hỏi Đề cương chính thức thuộc Unit ${activeModalUnit.number}`,
        sourceMode: 'UNIT',
        questionIds: modalQuestions.map((q) => q.id),
        forceRestart: false,
        returnTo: 'adventure-map',
      });
      return;
    }

    // Unit 9 -> launch Part 22 directly so no Unit ever has a dead/disabled button
    if (part22ReviewQuestions.length > 0) {
      onNavigate({
        page: 'practice',
        sessionKey: 'part-22-review',
        title: 'Phần 22: Number the pictures (Unit 9)',
        subtitle: 'Đánh số thứ tự 1–16 vào tranh minh họa · Chế độ tự đối chiếu',
        sourceMode: 'PART',
        partNumber: 22,
        questionIds: part22ReviewQuestions.map((q) => q.id),
        forceRestart: false,
        returnTo: 'adventure-map',
      });
    } else {
      onNavigate({ page: 'official-review' });
    }
  };

  const handleLaunchExtendedSubset = (
    subsetKey: string,
    title: string,
    subtitle: string,
    questionsList: typeof modalExtendedQuestions
  ) => {
    if (!activeModalUnit) return;
    soundService.playClick();
    if (!canModalExtended) {
      if (isGuestMode) {
        setLockedUnitPromptTitle('Luyện Đề Mở Rộng (SGK)');
      }
      return;
    }
    const targetList = questionsList.length > 0 ? questionsList : modalExtendedQuestions;
    if (targetList.length === 0) return;
    setActiveModalUnitId(null);
    onNavigate({
      page: 'practice',
      sessionKey: subsetKey,
      title,
      subtitle,
      sourceMode: 'EXTENDED',
      questionIds: targetList.map((q) => q.id),
      forceRestart: false,
      returnTo: 'adventure-map',
    });
  };

  const renderUnitGrid = (units: UnitMeta[]) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {units.map((unit) => {
        const lockedForGuest = isGuestMode && !isUnitVisible(unit.id);
        if (lockedForGuest) {
          return (
            <button
              key={unit.id}
              type="button"
              onClick={() => {
                soundService.playClick();
                setLockedUnitPromptTitle(`Unit ${unit.number}: ${unit.title}`);
              }}
              className="group relative w-full text-left rounded-3xl overflow-hidden bg-slate-50 border-2 border-slate-200 hover:border-sky-300 shadow-xs transition-all duration-200 cursor-pointer opacity-85 hover:opacity-100"
              aria-label={`Unit ${unit.number}: ${unit.title} — Dành cho Thành viên`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200">
                <UnitTopicImage unit={unit} className="grayscale-[55%] opacity-75" />
                <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-950/85 text-amber-200 text-xs font-extrabold shadow-sm border border-white/15">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    Thành viên
                  </span>
                </div>
                <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-xl bg-slate-800/85 text-white text-xs font-display font-extrabold shadow-md border border-white/25 whitespace-nowrap">
                  Unit {unit.number}
                </div>
              </div>

              <div className="px-3.5 py-3 bg-slate-50 space-y-1">
                <div className="font-display font-extrabold text-[15px] sm:text-base text-slate-700 leading-snug truncate">
                  {unit.title}
                </div>
                <div className="text-xs font-semibold text-slate-500 truncate">
                  {unit.summaryVi}
                </div>
                <div className="pt-1 flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="text-slate-400">Khóa với Khách</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap font-extrabold text-[#0369A1]">
                    <Lock className="w-3 h-3" />
                    Mở khóa
                  </span>
                </div>
              </div>
            </button>
          );
        }
        return (
          <UnitCard
            key={unit.id}
            unit={unit}
            stats={unitStatsByUnitId[unit.id]}
            isActive={activeModalUnitId === unit.id}
            hasHeyzine={Boolean(sanitizeHeyzineUrl(siteConfig.unitHeyzineLinks?.[unit.id]))}
            onSelect={handleOpenUnit}
          />
        );
      })}
    </div>
  );

  const showHk1Section =
    (semesterFilter === 'all' || semesterFilter === 'hk1') && hk1DisplayUnits.length > 0;
  const showHk2Section =
    (semesterFilter === 'all' || semesterFilter === 'hk2') && hk2DisplayUnits.length > 0;

  return (
    <div className="max-w-7xl mx-auto space-y-5 animate-scene-enter">
      {/* TOP BAR: Compact Header + Personal 20-Unit Progress */}
      <section className="rounded-3xl bg-white border border-sky-200/90 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate({ page: 'hub' });
              }}
              className="text-sm font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Quay lại Trang chủ
            </button>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 leading-tight">
              Học Theo Unit – Global Success 4
            </h1>
            <p className="text-sm font-semibold text-slate-600">
              Chọn trực tiếp bất kỳ bài học nào từ Unit 1 đến Unit 20 (Học kỳ I &amp; II) để học trọn gói Từ vựng, Ngữ pháp, Bài tập trọng tâm, Trò chơi và Đấu Boss.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 lg:pl-6 lg:border-l border-slate-100 shrink-0">
            <div>
              <div className="text-xs font-bold text-slate-500">Đã chinh phục</div>
              <div className="text-lg font-display font-extrabold text-slate-900 tabular-nums">
                {totalMasteredUnits}/{totalVisibleUnits}{' '}
                <span className="text-xs font-bold text-[#0284C7]">Unit</span>
              </div>
            </div>

            <div className="h-8 w-px bg-slate-200 hidden sm:block" />

            <div>
              <div className="text-xs font-bold text-slate-500">Sao đang mở</div>
              <div className="text-lg font-display font-extrabold text-amber-600 tabular-nums inline-flex items-center gap-1">
                {totalUnitStars}/{totalVisibleUnits * 3}
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              </div>
            </div>

            <div className="h-8 w-px bg-slate-200 hidden sm:block" />

            <div>
              <div className="text-xs font-bold text-slate-500">Tổng câu đạt</div>
              <div className="text-lg font-display font-extrabold text-emerald-600 tabular-nums">
                {totalMasteredQuestions}/{totalQuestionsAcrossUnits}
              </div>
            </div>
          </div>
        </div>

        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0284C7] via-[#16A34A] to-[#F59E0B] transition-all duration-300"
            style={{ width: `${Math.max(overallPercent > 0 ? 4 : 0, overallPercent)}%` }}
          />
        </div>
      </section>

      {/* SEMESTER SWITCHER + 20-UNIT GRID */}
      <section
        aria-label="Danh sách 20 Unit Tiếng Anh lớp 4 Global Success"
        className="rounded-3xl bg-gradient-to-b from-sky-50/90 to-white border border-sky-200/80 shadow-sm p-4 sm:p-5 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Chọn học kỳ">
            {(
              [
                { id: 'all', label: `Tất cả (${displayUnits.length} Unit)` },
                { id: 'hk1', label: `Học kỳ I · Unit 1–10` },
                { id: 'hk2', label: `Học kỳ II · Unit 11–20` },
              ] as Array<{ id: SemesterFilter; label: string }>
            ).map((tab) => {
              const active = semesterFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    soundService.playClick();
                    setSemesterFilter(tab.id);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap border ${
                    active
                      ? 'bg-[#0F1E3F] text-[#FCD34D] border-[#0F1E3F] shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300 hover:bg-sky-50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="text-xs font-bold text-slate-500">
            {isGuestMode
              ? `Đang mở học thử ${totalVisibleUnits}/${displayUnits.length} Unit · Bấm vào 1 Unit để mở cửa sổ nhiệm vụ`
              : 'Tự do chọn bất kỳ Unit nào · Bấm vào 1 Unit để mở cửa sổ nhiệm vụ'}
          </div>
        </div>

        {displayUnits.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-2">
            <div className="font-display font-extrabold text-base text-slate-800">
              Hiện chưa có Unit nào đang mở cho tài khoản này
            </div>
            <p className="text-xs font-semibold text-slate-500">
              Hãy quay lại Trang chủ hoặc liên hệ Admin Đội Chiến binh để mở khóa thêm bài học nhé!
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {showHk1Section && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900">
                    Học kỳ I · Unit 1 – Unit 10
                  </h2>
                  <span className="text-xs font-bold text-[#0284C7]">
                    Sổ từ vựng SGK · Đề cương HK1 · Bài tập Global Success 4
                  </span>
                </div>
                {renderUnitGrid(hk1DisplayUnits)}
              </div>
            )}

            {showHk2Section && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-1">
                  <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900">
                    Học kỳ II · Unit 11 – Unit 20
                  </h2>
                  <span className="text-xs font-bold text-emerald-700">
                    Sổ từ vựng SGK · Bài tập trọng tâm HK2 · Global Success 4
                  </span>
                </div>
                {renderUnitGrid(hk2DisplayUnits)}
              </div>
            )}

            {!showHk1Section && !showHk2Section && (
              <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center text-sm font-semibold text-slate-600">
                Không có Unit nào đang mở trong học kỳ đã chọn. Hãy chuyển sang mục <strong>Tất cả</strong> để xem các Unit còn lại nhé!
              </div>
            )}
          </div>
        )}
      </section>

      {/* UNIT MISSION & HEYZINE SLIDE MODAL (Lộ trình 4 bước | Slide bài học | Từ vựng & Ngữ pháp) */}
      {activeModalUnit && (() => {
        const isSlideViewerActive =
          modalTab === 'heyzine' && Boolean(activeHeyzineUrl) && !editingHeyzine;
        const unitStat = unitStatsByUnitId[activeModalUnit.id];
        const masteredCount = unitStat?.mastered || 0;
        const totalCount = unitStat?.total || 0;
        const progressPct = totalCount > 0 ? Math.min(100, Math.round((masteredCount / totalCount) * 100)) : 0;

        const hasMiniGamesCard = canModalMiniGames || showModalMiniGamesLocked;
        const hasInteractiveCards = canModalInteractiveLab || showModalInteractiveLabLocked;
        const hasSimCard = hasInteractiveCards && Boolean(activeModalSimulation);
        const hasPhonicsCard = hasInteractiveCards;
        const bonusCardCount =
          (hasMiniGamesCard ? 1 : 0) + (hasSimCard ? 1 : 0) + (hasPhonicsCard ? 1 : 0);

        return (
        <div
          className={`fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center ${
            isSlideViewerActive ? 'p-1.5 sm:p-2.5' : 'p-2 sm:p-3.5'
          }`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="unit-modal-title"
          onClick={() => {
            soundService.playClick();
            setHeyzineFullscreen(false);
            setActiveModalUnitId(null);
          }}
        >
          <div
            className={`w-full bg-white border-2 border-sky-200 shadow-2xl animate-scene-enter transition-all duration-200 ${
              isSlideViewerActive
                ? 'max-w-[97vw] 2xl:max-w-[1480px] h-[95vh] flex flex-col overflow-hidden rounded-2xl sm:rounded-3xl'
                : 'max-w-[95vw] xl:max-w-[1260px] 2xl:max-w-[1340px] max-h-[94vh] overflow-y-auto rounded-3xl'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header: Ultra-compact single bar when viewing Slide bài học; streamlined scenic banner with progress bar otherwise */}
            {isSlideViewerActive ? (
              <div className="px-3 sm:px-4 py-2 bg-[#0F1E3F] text-white flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStepModalUnit(-1)}
                    className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-extrabold border border-white/15 inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                    aria-label="Chuyển sang Unit trước"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Unit trước</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepModalUnit(1)}
                    className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-extrabold border border-white/15 inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                    aria-label="Chuyển sang Unit tiếp theo"
                  >
                    <span className="hidden sm:inline">Unit tiếp</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="min-w-0 flex items-center gap-2 text-center">
                  <span className="hidden md:inline text-xs font-extrabold text-[#FDE047] whitespace-nowrap">
                    Slide bài học điện tử
                  </span>
                  <span className="hidden md:inline text-white/35">·</span>
                  <h2
                    id="unit-modal-title"
                    className="text-sm sm:text-base font-display font-extrabold text-white truncate"
                  >
                    Unit {activeModalUnit.number}: {activeModalUnit.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setHeyzineFullscreen(false);
                    setActiveModalUnitId(null);
                  }}
                  className="min-w-[34px] min-h-[34px] px-2.5 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold border border-white/20 inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0"
                  aria-label="Đóng cửa sổ Unit"
                >
                  <X className="w-4 h-4" />
                  <span className="hidden sm:inline">Đóng</span>
                </button>
              </div>
            ) : (
              <div className="relative h-28 sm:h-32 w-full bg-[#0F1E3F] overflow-hidden shrink-0">
                <UnitTopicImage unit={activeModalUnit} eager />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09142B]/95 via-[#09142B]/60 to-[#09142B]/30" />

                {/* Top Controls: Prev / Next Unit + Close */}
                <div className="absolute inset-x-4 top-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleStepModalUnit(-1)}
                      className="min-h-[34px] px-3 py-1 rounded-xl bg-slate-900/80 hover:bg-slate-900 text-white text-xs font-extrabold border border-white/25 inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                      aria-label="Chuyển sang Unit trước"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Unit trước</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepModalUnit(1)}
                      className="min-h-[34px] px-3 py-1 rounded-xl bg-slate-900/80 hover:bg-slate-900 text-white text-xs font-extrabold border border-white/25 inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                      aria-label="Chuyển sang Unit tiếp theo"
                    >
                      <span>Unit tiếp</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setActiveModalUnitId(null);
                    }}
                    className="min-w-[34px] min-h-[34px] px-3 py-1 rounded-xl bg-slate-900/85 hover:bg-slate-900 text-white text-xs font-extrabold border border-white/30 inline-flex items-center gap-1 cursor-pointer transition-colors"
                    aria-label="Đóng cửa sổ Unit"
                  >
                    <X className="w-4 h-4" />
                    <span className="hidden sm:inline">Đóng</span>
                  </button>
                </div>

                {/* Unit Identity + Visual Progress Bar */}
                <div className="absolute inset-x-4 sm:inset-x-5 bottom-2.5 flex items-end justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold text-[#FDE047]">
                      {isHk2ModalUnit ? 'Học kỳ II' : 'Học kỳ I'} · Unit {activeModalUnit.number}
                    </div>
                    <h2
                      id="unit-modal-title"
                      className="text-lg sm:text-2xl font-display font-black text-white leading-tight drop-shadow-sm truncate"
                    >
                      {activeModalUnit.title}
                    </h2>
                    <p className="text-xs sm:text-sm font-semibold text-slate-100/95 truncate">
                      {activeModalUnit.summaryVi}
                    </p>
                  </div>

                  {/* Visual Progress Indicator */}
                  <div className="hidden sm:flex flex-col items-end gap-1 shrink-0 min-w-[160px] bg-slate-950/55 border border-white/20 rounded-xl px-3 py-2 backdrop-blur-xs">
                    <div className="w-full flex items-center justify-between gap-2 text-xs font-extrabold tabular-nums">
                      <span className="text-slate-200">Tiến độ Unit</span>
                      <span className="text-[#FDE047]">
                        {masteredCount}/{totalCount} ({progressPct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white/20 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-[#FDE047] transition-all duration-300"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Color-Coded Modal Tab Switcher (+ Merged Slide Actions when viewing slides) */}
            <div
              className={`flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/90 shrink-0 ${
                isSlideViewerActive ? 'px-3 sm:px-4 py-2 bg-slate-50/90' : 'px-4 sm:px-5 py-3 bg-slate-50/70'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={modalTab === 'missions'}
                  onClick={() => {
                    soundService.playClick();
                    setModalTab('missions');
                  }}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                    modalTab === 'missions'
                      ? 'bg-[#0284C7] border-[#0284C7] text-white shadow-xs'
                      : 'bg-sky-50 border-sky-200 text-[#0369A1] hover:bg-sky-100'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 shrink-0 fill-current" />
                  <span>Lộ trình học (4 bước)</span>
                </button>
                {showHeyzineTab && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={modalTab === 'heyzine'}
                    onClick={() => {
                      soundService.playClick();
                      setModalTab('heyzine');
                    }}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                      modalTab === 'heyzine'
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                        : activeHeyzineUrl
                          ? 'bg-indigo-50 border-indigo-300 text-indigo-800 hover:bg-indigo-100'
                          : 'bg-indigo-50/60 border-indigo-200 text-indigo-700 hover:bg-indigo-100'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>{activeHeyzineUrl ? 'Slide bài học' : 'Gắn Slide bài học'}</span>
                  </button>
                )}
                {(canModalVocab || showModalVocabLocked) && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={modalTab === 'vocab'}
                    onClick={() => {
                      soundService.playClick();
                      if (!canModalVocab) {
                        setLockedUnitPromptTitle(
                          `Từ vựng & Mẫu câu · Unit ${activeModalUnit.number}: ${activeModalUnit.title}`
                        );
                        return;
                      }
                      setModalTab('vocab');
                    }}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                      modalTab === 'vocab'
                        ? 'bg-teal-600 border-teal-600 text-white shadow-xs'
                        : !canModalVocab
                          ? 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200/70'
                          : 'bg-teal-50 border-teal-200 text-teal-800 hover:bg-teal-100'
                    }`}
                  >
                    {!canModalVocab ? (
                      <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    ) : (
                      <BookMarked className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>Từ vựng &amp; Mẫu câu ({activeModalUnit.vocabulary.length} từ)</span>
                  </button>
                )}
              </div>

              {isSlideViewerActive ? (
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setHeyzineFullscreen(true);
                    }}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#0F1E3F] hover:bg-[#1E3A8A] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                  >
                    <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Toàn màn hình</span>
                  </button>

                  <a
                    href={activeHeyzineUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span>Mở trang gốc</span>
                  </a>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setHeyzineDraft(activeHeyzineUrl);
                        setHeyzineError(null);
                        setEditingHeyzine(true);
                      }}
                      className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5 shrink-0" />
                      <span>Đổi link</span>
                    </button>
                  )}
                </div>
              ) : (
                <span className="hidden md:inline text-xs font-semibold text-slate-500">
                  Phím ← / → đổi nhanh Unit
                </span>
              )}
            </div>

            {/* Modal Body */}
            <div
              className={
                isSlideViewerActive
                  ? 'flex-1 min-h-0 flex flex-col p-2 sm:p-2.5 gap-1.5 bg-slate-100/70'
                  : 'p-4 sm:p-5'
              }
            >
              {modalTab === 'heyzine' && showHeyzineTab ? (
                activeHeyzineUrl && !editingHeyzine ? (
                  <>
                    {heyzineSavedNotice && (
                      <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex items-center gap-2 shrink-0">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{heyzineSavedNotice}</span>
                      </div>
                    )}

                    <div className="relative flex-1 min-h-[420px] w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-900 shadow-inner">
                      {!heyzineIframeLoaded && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-200 text-sm font-semibold pointer-events-none">
                          <BookOpen className="w-7 h-7 text-sky-300 animate-pulse" />
                          <span>Đang tải Slide bài học điện tử...</span>
                        </div>
                      )}
                      <iframe
                        key={activeHeyzineUrl}
                        src={activeHeyzineUrl}
                        title={`Slide bài học Unit ${activeModalUnit.number}: ${activeModalUnit.title}`}
                        className="relative z-10 w-full h-full border-0"
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-presentation"
                        onLoad={() => setHeyzineIframeLoaded(true)}
                      />
                    </div>

                    <div className="px-1 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs font-semibold text-slate-500 shrink-0">
                      <span>
                        Chạm mũi tên hai bên hoặc góc slide để lật trang. Dùng kính lúp trên thanh slide hoặc bấm{' '}
                        <strong className="text-slate-700">Toàn màn hình</strong> để đọc lớn nhất.
                      </span>
                      <span className="hidden lg:inline text-indigo-700 font-bold whitespace-nowrap">
                        Slide bài học điện tử
                      </span>
                    </div>
                  </>
                ) : isAdmin ? (
                  <div className="space-y-4">
                    {heyzineSavedNotice && (
                      <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-bold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{heyzineSavedNotice}</span>
                      </div>
                    )}

                    <form
                      onSubmit={handleSaveInlineHeyzine}
                      className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 sm:p-5 space-y-3.5"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-indigo-900 font-display font-extrabold text-base">
                          <Link2 className="w-4 h-4 text-indigo-600 shrink-0" />
                          <span>
                            {activeHeyzineUrl
                              ? `Cập nhật link Slide bài học · Unit ${activeModalUnit.number}`
                              : `Gắn Slide bài học · Unit ${activeModalUnit.number}`}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm font-medium text-slate-600">
                          Dán trực tiếp đường dẫn Slide bài học điện tử (VD:{' '}
                          <code className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-indigo-700">
                            https://doichienbinh.aflip.in/...
                          </code>{' '}
                          hoặc{' '}
                          <code className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-indigo-700">
                            https://heyzine.com/flip-book/...
                          </code>
                          ) hoặc mã nhúng <code className="px-1 py-0.5 rounded bg-white border border-slate-200">&lt;iframe ...&gt;</code> — hệ thống tự tách link chuẩn.
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="inline-heyzine-url"
                          className="block text-xs font-bold text-slate-700"
                        >
                          Đường dẫn Slide bài học cho Unit {activeModalUnit.number}: {activeModalUnit.title}
                        </label>
                        <input
                          id="inline-heyzine-url"
                          type="text"
                          maxLength={800}
                          value={heyzineDraft}
                          onChange={(e) => {
                            setHeyzineDraft(e.target.value);
                            if (heyzineError) setHeyzineError(null);
                          }}
                          placeholder="https://doichienbinh.aflip.in/..."
                          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none"
                        />
                        {heyzineDraft.trim() && sanitizeHeyzineUrl(heyzineDraft) && (
                          <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">
                              Link hợp lệ: {sanitizeHeyzineUrl(heyzineDraft)}
                            </span>
                          </div>
                        )}
                      </div>

                      {heyzineError && (
                        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-rose-800 flex items-start gap-2 overflow-hidden">
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <span className="min-w-0 break-words">{heyzineError}</span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="submit"
                            disabled={heyzineSaving}
                            className="min-h-[40px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60 transition-colors"
                          >
                            <Save className="w-4 h-4 shrink-0" />
                            <span>{heyzineSaving ? 'Đang lưu...' : 'Lưu link bài học'}</span>
                          </button>

                          {activeHeyzineUrl && (
                            <button
                              type="button"
                              disabled={heyzineSaving}
                              onClick={() => {
                                setEditingHeyzine(false);
                                setHeyzineError(null);
                                setHeyzineDraft(activeHeyzineUrl);
                              }}
                              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap transition-colors"
                            >
                              Hủy
                            </button>
                          )}
                        </div>

                        {activeHeyzineUrl && (
                          <button
                            type="button"
                            disabled={heyzineSaving}
                            onClick={() => void handleClearInlineHeyzine()}
                            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                          >
                            <Trash2 className="w-4 h-4 shrink-0" />
                            <span>Gỡ link</span>
                          </button>
                        )}
                      </div>
                    </form>
                  </div>
                ) : null
              ) : modalTab === 'missions' || !canModalVocab ? (
                <div className="space-y-4">
                  {/* ZONE 1: FEATURED LESSON SLIDE BANNER (VIVID INDIGO) */}
                  {activeHeyzineUrl ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setModalTab('heyzine');
                      }}
                      className="w-full px-4 sm:px-5 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-600 to-sky-600 hover:from-indigo-700 hover:to-sky-700 text-white text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all cursor-pointer shadow-sm group"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-white/20 text-white flex items-center justify-center shrink-0">
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-indigo-100">
                            Bài giảng mở đầu · Slide bài học điện tử
                          </div>
                          <div className="font-display font-black text-base sm:text-lg text-white leading-snug">
                            Học bài giảng tương tác Unit {activeModalUnit.number}: {activeModalUnit.title}
                          </div>
                          <div className="text-xs sm:text-sm font-semibold text-white/90">
                            Xem từng trang slide trực quan ngay tại đây trước khi luyện từ vựng và làm bài tập.
                          </div>
                        </div>
                      </div>
                      <span className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FDE047] group-hover:bg-[#FACC15] text-slate-950 text-xs sm:text-sm font-display font-black inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap shadow-xs transition-colors">
                        <span>Mở slide</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </button>
                  ) : isAdmin ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setEditingHeyzine(true);
                        setModalTab('heyzine');
                      }}
                      className="w-full px-4 py-2.5 rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 hover:bg-indigo-50 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Link2 className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span className="text-xs sm:text-sm font-bold text-indigo-900 truncate">
                          Chưa gắn Slide bài học cho Unit {activeModalUnit.number} (chỉ Admin thấy)
                        </span>
                      </div>
                      <span className="text-xs font-extrabold text-indigo-700 whitespace-nowrap shrink-0">
                        Gắn link ngay →
                      </span>
                    </button>
                  ) : null}

                  {/* ZONE 2: 4-STEP MASTERY PATHWAY (HIGH-CONTRAST COLOR-CODED CARDS) */}
                  <div className="space-y-2">
                    <div className="text-xs font-extrabold text-slate-600">
                      Lộ trình 4 bước chinh phục Unit {activeModalUnit.number}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {/* Step 1: Vocab & Grammar (SKY BLUE) */}
                      {(canModalVocab || showModalVocabLocked) && (
                        <button
                          type="button"
                          onClick={() => {
                            soundService.playClick();
                            if (!canModalVocab) {
                              setLockedUnitPromptTitle(
                                `Từ vựng & Ngữ pháp · Unit ${activeModalUnit.number}: ${activeModalUnit.title}`
                              );
                              return;
                            }
                            setActiveModalUnitId(null);
                            onNavigate({ page: 'vocab-grammar', unitId: activeModalUnit.id });
                          }}
                          className={`p-3.5 sm:p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all cursor-pointer group ${
                            canModalVocab
                              ? 'bg-sky-50/85 border-sky-300 hover:border-[#0284C7] hover:bg-sky-100/70'
                              : 'bg-slate-50 border-slate-200 hover:border-sky-300 opacity-90'
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                              canModalVocab ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-slate-200 text-slate-500'
                            }`}
                          >
                            <BookMarked className="w-5 h-5" />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                              <span className={canModalVocab ? 'text-[#0369A1]' : 'text-slate-500'}>
                                Bước 1 · Học kiến thức
                              </span>
                              {canModalVocab ? (
                                <span className="tabular-nums text-[#0369A1]">
                                  {activeModalUnit.vocabulary.length} từ · {activeModalUnit.grammar.length} mẫu
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-600">
                                  <Lock className="w-3 h-3 shrink-0" />
                                  Thành viên
                                </span>
                              )}
                            </div>
                            <div className="font-display font-black text-base text-slate-900 flex items-center justify-between gap-2 leading-snug">
                              <span className={canModalVocab ? 'text-slate-900' : 'text-slate-700'}>
                                Từ vựng, Phát âm &amp; Ngữ pháp
                              </span>
                              {canModalVocab ? (
                                <ArrowRight className="w-4 h-4 text-[#0284C7] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                              ) : (
                                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                              )}
                            </div>
                            <p className="text-xs sm:text-sm font-semibold text-slate-600 leading-snug">
                              Nghe phát âm IPA chuẩn SGK, quy tắc Phonics và công thức câu trọng tâm Unit {activeModalUnit.number}.
                            </p>
                          </div>
                        </button>
                      )}

                      {/* Step 2: Core Practice (EMERALD GREEN) */}
                      {!isHk2ModalUnit
                        ? (canModalOfficial || showModalOfficialLocked) && (
                            <button
                              type="button"
                              onClick={handleLaunchOfficialForModalUnit}
                              className={`p-3.5 sm:p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all cursor-pointer group ${
                                canModalOfficial
                                  ? 'bg-emerald-50/85 border-emerald-300 hover:border-emerald-600 hover:bg-emerald-100/70'
                                  : 'bg-slate-50 border-slate-200 hover:border-sky-300 opacity-90'
                              }`}
                            >
                              <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                                  canModalOfficial ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-200 text-slate-500'
                                }`}
                              >
                                <Play className="w-5 h-5 fill-current" />
                              </div>
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                                  <span className={canModalOfficial ? 'text-emerald-800' : 'text-slate-500'}>
                                    Bước 2 · Ôn trọng tâm thi
                                  </span>
                                  {canModalOfficial ? (
                                    <span className="tabular-nums text-emerald-800">
                                      {modalQuestions.length > 0
                                        ? `${modalQuestions.length} câu`
                                        : 'Phần 22 · 16 tranh'}
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-600">
                                      <Lock className="w-3 h-3 shrink-0" />
                                      Thành viên
                                    </span>
                                  )}
                                </div>
                                <div className="font-display font-black text-base text-slate-900 flex items-center justify-between gap-2 leading-snug">
                                  <span className={canModalOfficial ? 'text-slate-900' : 'text-slate-700'}>
                                    Đề cương chính thức HK1
                                  </span>
                                  {canModalOfficial ? (
                                    <ArrowRight className="w-4 h-4 text-emerald-600 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                                  ) : (
                                    <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                                  )}
                                </div>
                                <p className="text-xs sm:text-sm font-semibold text-slate-600 leading-snug">
                                  {modalQuestions.length > 0
                                    ? `Làm ngay ${modalQuestions.length} câu hỏi chuẩn trong Đề cương của Unit ${activeModalUnit.number}.`
                                    : 'Luyện bảng đánh số 16 tranh thể thao Phần 22 thuộc Đề cương HK1.'}
                                </p>
                              </div>
                            </button>
                          )
                        : (canModalExtended || showModalExtendedLocked) && (
                            <>
                              {unitPdfReviewQuestions.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleLaunchExtendedSubset(
                                      `u${activeModalUnit.number}-pdf-review-v2`,
                                      `Bộ bài tập ôn tập Unit ${activeModalUnit.number}: ${activeModalUnit.title}`,
                                      `Trọn bộ ${unitPdfReviewQuestions.length} câu mới (Phonics & Stress, kéo thả 2 cột, Từ vựng, Ngữ pháp, Đọc & Viết)`,
                                      unitPdfReviewQuestions
                                    )
                                  }
                                  className={`md:col-span-2 p-3.5 sm:p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all cursor-pointer group ${
                                    canModalExtended
                                      ? 'bg-amber-50/90 border-amber-400 hover:border-amber-600 hover:bg-amber-100/75'
                                      : 'bg-slate-50 border-slate-200 hover:border-sky-300 opacity-90'
                                  }`}
                                >
                                  <div
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                                      canModalExtended ? 'bg-amber-500 text-white shadow-xs' : 'bg-slate-200 text-slate-500'
                                    }`}
                                  >
                                    <Sparkles className="w-5 h-5" />
                                  </div>
                                  <div className="min-w-0 flex-1 space-y-1">
                                    <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                                      <span className={canModalExtended ? 'text-amber-800' : 'text-slate-500'}>
                                        Bộ đề mới cập nhật · Unit {activeModalUnit.number}
                                      </span>
                                      {canModalExtended ? (
                                        <span className="tabular-nums text-amber-900">
                                          {unitPdfReviewQuestions.length} câu · 4 phần
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-600">
                                          <Lock className="w-3 h-3 shrink-0" />
                                          Thành viên
                                        </span>
                                      )}
                                    </div>
                                    <div className="font-display font-black text-base text-slate-900 flex items-center justify-between gap-2 leading-snug">
                                      <span className={canModalExtended ? 'text-slate-900' : 'text-slate-700'}>
                                        Bộ bài tập ôn tập Unit {activeModalUnit.number} (Bản mở rộng)
                                      </span>
                                      {canModalExtended ? (
                                        <ArrowRight className="w-4 h-4 text-amber-700 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                                      ) : (
                                        <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                                      )}
                                    </div>
                                    <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-snug">
                                      {activeModalUnit.number === 12
                                        ? 'Đầy đủ 4 phần theo đề ôn tập: Phonics & Stress (kéo thả 2 cột /ɑː/ – /ɜː/), Nối tranh Từ vựng, Ngữ pháp & Đọc hiểu – Viết.'
                                        : 'Đầy đủ 4 phần theo đề ôn tập: Phonics & Stress (có bài kéo thả 2 cột /ɪ/ – /iː/), Từ vựng, Ngữ pháp & Đọc hiểu – Viết.'}
                                    </p>
                                  </div>
                                </button>
                              )}
                            <button
                              type="button"
                              onClick={() =>
                                handleLaunchExtendedSubset(
                                  `hk2-core-${activeModalUnit.id}`,
                                  `Unit ${activeModalUnit.number}: Ngữ âm & Từ vựng`,
                                  `Phần 1 & 2 · Bài tập Global Success 4 – ${activeModalUnit.title}`,
                                  hk2PhoneticsVocabQuestions
                                )
                              }
                              className={`p-3.5 sm:p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all cursor-pointer group ${
                                canModalExtended
                                  ? 'bg-emerald-50/85 border-emerald-300 hover:border-emerald-600 hover:bg-emerald-100/70'
                                  : 'bg-slate-50 border-slate-200 hover:border-sky-300 opacity-90'
                              }`}
                            >
                              <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                                  canModalExtended ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-200 text-slate-500'
                                }`}
                              >
                                <Play className="w-5 h-5 fill-current" />
                              </div>
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                                  <span className={canModalExtended ? 'text-emerald-800' : 'text-slate-500'}>
                                    Bước 2 · Ôn trọng tâm HK2
                                  </span>
                                  {canModalExtended ? (
                                    <span className="tabular-nums text-emerald-800">
                                      {hk2PhoneticsVocabQuestions.length > 0
                                        ? `${hk2PhoneticsVocabQuestions.length} câu`
                                        : `${modalExtendedQuestions.length} câu`}
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-600">
                                      <Lock className="w-3 h-3 shrink-0" />
                                      Thành viên
                                    </span>
                                  )}
                                </div>
                                <div className="font-display font-black text-base text-slate-900 flex items-center justify-between gap-2 leading-snug">
                                  <span className={canModalExtended ? 'text-slate-900' : 'text-slate-700'}>
                                    Ngữ âm &amp; Từ vựng trọng tâm
                                  </span>
                                  {canModalExtended ? (
                                    <ArrowRight className="w-4 h-4 text-emerald-600 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                                  ) : (
                                    <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                                  )}
                                </div>
                                <p className="text-xs sm:text-sm font-semibold text-slate-600 leading-snug">
                                  Làm ngay {hk2PhoneticsVocabQuestions.length > 0 ? hk2PhoneticsVocabQuestions.length : modalExtendedQuestions.length} câu hỏi Phát âm, trọng âm &amp; Từ vựng trọng tâm của Unit {activeModalUnit.number}.
                                </p>
                              </div>
                            </button>
                            </>
                          )}

                      {/* Step 3: Extended Practice (VIOLET PURPLE) */}
                      {(canModalExtended || showModalExtendedLocked) && (
                        <button
                          type="button"
                          onClick={() =>
                            isHk2ModalUnit
                              ? handleLaunchExtendedSubset(
                                  `hk2-practice-${activeModalUnit.id}`,
                                  `Unit ${activeModalUnit.number}: Ngữ pháp, Đọc & Viết`,
                                  `Trọn bộ Ngữ pháp, Sửa lỗi, Đọc hiểu & Viết câu – ${activeModalUnit.title}`,
                                  hk2GrammarReadingWritingQuestions
                                )
                              : handleLaunchExtendedSubset(
                                  `ext-unit-${activeModalUnit.id}`,
                                  `Mở rộng SGK Unit ${activeModalUnit.number}: ${activeModalUnit.title}`,
                                  'Ngân hàng SGK & Bài tập Global Success 4 · Phonics, Bài đọc & Mức 1–3',
                                  modalExtendedQuestions
                                )
                          }
                          className={`p-3.5 sm:p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all cursor-pointer group ${
                            canModalExtended
                              ? 'bg-violet-50/85 border-violet-300 hover:border-violet-600 hover:bg-violet-100/70'
                              : 'bg-slate-50 border-slate-200 hover:border-sky-300 opacity-90'
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                              canModalExtended ? 'bg-violet-600 text-white shadow-xs' : 'bg-slate-200 text-slate-500'
                            }`}
                          >
                            <Sparkles className="w-5 h-5" />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                              <span className={canModalExtended ? 'text-violet-800' : 'text-slate-500'}>
                                Bước 3 · Mở rộng nâng cao
                              </span>
                              {canModalExtended ? (
                                <span className="tabular-nums text-violet-800">
                                  {isHk2ModalUnit && hk2GrammarReadingWritingQuestions.length > 0
                                    ? `${hk2GrammarReadingWritingQuestions.length} câu`
                                    : `${modalExtendedQuestions.length} câu`}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-600">
                                  <Lock className="w-3 h-3 shrink-0" />
                                  Thành viên
                                </span>
                              )}
                            </div>
                            <div className="font-display font-black text-base text-slate-900 flex items-center justify-between gap-2 leading-snug">
                              <span className={canModalExtended ? 'text-slate-900' : 'text-slate-700'}>
                                {isHk2ModalUnit ? 'Ngữ pháp, Đọc hiểu & Viết câu' : 'Luyện thêm câu hỏi SGK'}
                              </span>
                              {canModalExtended ? (
                                <ArrowRight className="w-4 h-4 text-violet-600 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                              ) : (
                                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                              )}
                            </div>
                            <p className="text-xs sm:text-sm font-semibold text-slate-600 leading-snug">
                              {isHk2ModalUnit
                                ? 'Luyện chia động từ, sửa lỗi sai, đọc hiểu đoạn văn và sắp xếp câu hoàn chỉnh.'
                                : 'Nghe hiểu, Phonics, bài đọc hiểu mới, sửa lỗi và dịch câu từ Mức 1–3.'}
                            </p>
                          </div>
                        </button>
                      )}

                      {/* Step 4: Boss Battle (AMBER / ORANGE) */}
                      {(canModalBoss || showModalBossLocked) && (
                        <button
                          type="button"
                          onClick={() => {
                            soundService.playClick();
                            if (!canModalBoss) {
                              setLockedUnitPromptTitle(`Đấu Trường 6 Boss · ${modalBossMeta.nameVi}`);
                              return;
                            }
                            setActiveModalUnitId(null);
                            onNavigate({
                              page: 'boss-battle',
                              bossId: modalBossId,
                              unitId: activeModalUnit.id,
                            });
                          }}
                          className={`p-3.5 sm:p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition-all cursor-pointer group ${
                            canModalBoss
                              ? 'bg-amber-50/90 border-amber-300 hover:border-orange-500 hover:bg-amber-100/75'
                              : 'bg-slate-50 border-slate-200 hover:border-sky-300 opacity-90'
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                              canModalBoss ? 'bg-orange-500 text-white shadow-xs' : 'bg-slate-200 text-slate-500'
                            }`}
                          >
                            <Swords className="w-5 h-5" />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                              <span className={canModalBoss ? 'text-orange-800' : 'text-slate-500'}>
                                Bước 4 · Thử thách tổng hợp
                              </span>
                              {canModalBoss ? (
                                <span className="tabular-nums text-orange-800">+200 XP</span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-600">
                                  <Lock className="w-3 h-3 shrink-0" />
                                  Thành viên
                                </span>
                              )}
                            </div>
                            <div className="font-display font-black text-base text-slate-900 flex items-center justify-between gap-2 leading-snug">
                              <span
                                className={`truncate ${
                                  canModalBoss ? 'text-slate-900' : 'text-slate-700'
                                }`}
                              >
                                Đấu Boss: {modalBossMeta.nameVi}
                              </span>
                              {canModalBoss ? (
                                <ArrowRight className="w-4 h-4 text-orange-600 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                              ) : (
                                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                              )}
                            </div>
                            <p className="text-xs sm:text-sm font-semibold text-slate-600 leading-snug">
                              Trả lời đúng để tung đòn đánh bại Boss ({modalBossMeta.hp} HP) và săn huy hiệu.
                            </p>
                          </div>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* ZONE 3: UNIFIED HORIZONTAL INTERACTIVE & MINI-GAMES ROW */}
                  {bonusCardCount > 0 && (
                    <div className="space-y-2 pt-0.5">
                      <div className="text-xs font-extrabold text-slate-600">
                        Thực hành tương tác &amp; Trò chơi riêng cho Unit {activeModalUnit.number}
                      </div>
                      <div
                        className={`grid grid-cols-1 gap-3 ${
                          bonusCardCount === 3
                            ? 'md:grid-cols-3'
                            : bonusCardCount === 2
                              ? 'sm:grid-cols-2'
                              : ''
                        }`}
                      >
                        {/* Mini Games (VIVID CYAN) */}
                        {hasMiniGamesCard && (
                          <button
                            type="button"
                            onClick={() => {
                              soundService.playClick();
                              if (!canModalMiniGames) {
                                setLockedUnitPromptTitle('Kho 8 Trò Chơi Ôn Tập');
                                return;
                              }
                              setActiveModalUnitId(null);
                              onNavigate({ page: 'mini-games', unitId: activeModalUnit.id });
                            }}
                            className={`px-3.5 py-3 rounded-2xl border-2 flex items-center justify-between gap-2.5 text-left transition-all cursor-pointer group ${
                              canModalMiniGames
                                ? 'bg-cyan-50/90 border-cyan-300 hover:border-cyan-500 hover:bg-cyan-100/70'
                                : 'bg-slate-50 border-slate-200 hover:border-sky-300 opacity-90'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                  canModalMiniGames
                                    ? 'bg-cyan-600 text-white shadow-xs'
                                    : 'bg-slate-200 text-slate-500'
                                }`}
                              >
                                <Gamepad2 className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-extrabold text-cyan-800">
                                  Kho 8 Trò chơi
                                </div>
                                <div className="font-display font-extrabold text-sm text-slate-900 truncate">
                                  Trò Chơi Ôn Tập Unit {activeModalUnit.number}
                                </div>
                                <div className="text-xs font-semibold text-slate-600 truncate">
                                  Đua xe, Bắn bóng, Lật thẻ, Rung Chuông...
                                </div>
                              </div>
                            </div>
                            {canModalMiniGames ? (
                              <ArrowRight className="w-4 h-4 text-cyan-700 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                            ) : (
                              <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                          </button>
                        )}

                        {/* Phonics / Stress Studio (VIVID ROSE) */}
                        {hasPhonicsCard && (
                          <button
                            type="button"
                            onClick={() => {
                              soundService.playClick();
                              if (!canModalInteractiveLab) {
                                setLockedUnitPromptTitle('Phòng Phonics – Ngữ âm & Trọng âm');
                                return;
                              }
                              setActiveModalUnitId(null);
                              onNavigate({
                                page: 'phonics-studio',
                                unitId: activeModalUnit.id,
                                tab: activeModalUnit.number >= 16 ? 'stress' : 'pairs',
                              });
                            }}
                            className={`px-3.5 py-3 rounded-2xl border-2 flex items-center justify-between gap-2.5 text-left transition-all cursor-pointer group ${
                              canModalInteractiveLab
                                ? 'bg-rose-50/90 border-rose-300 hover:border-rose-500 hover:bg-rose-100/70'
                                : 'bg-slate-50 border-slate-200 hover:border-sky-300 opacity-90'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                  canModalInteractiveLab
                                    ? 'bg-rose-600 text-white shadow-xs'
                                    : 'bg-slate-200 text-slate-500'
                                }`}
                              >
                                <AudioWaveform className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-extrabold text-rose-800">
                                  Phòng Phonics
                                </div>
                                <div className="font-display font-extrabold text-sm text-slate-900 truncate">
                                  {activeModalUnit.number >= 16
                                    ? `Trọng âm & Âm tiết Unit ${activeModalUnit.number}`
                                    : `Cặp âm & Tai thính Unit ${activeModalUnit.number}`}
                                </div>
                                <div className="text-xs font-semibold text-slate-600 truncate">
                                  {activeModalUnit.number >= 16
                                    ? 'Đếm nhịp vỗ tay & bấm ô trọng âm'
                                    : 'So sánh cặp âm, khẩu hình & Tai thính'}
                                </div>
                              </div>
                            </div>
                            {canModalInteractiveLab ? (
                              <ArrowRight className="w-4 h-4 text-rose-700 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                            ) : (
                              <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                          </button>
                        )}

                        {/* Contextual Simulation (VIVID TEAL — when unit has simulation) */}
                        {hasSimCard && activeModalSimulation && (
                          <button
                            type="button"
                            onClick={() => {
                              soundService.playClick();
                              if (!canModalInteractiveLab) {
                                setLockedUnitPromptTitle(
                                  `Mô phỏng Unit ${activeModalUnit.number}: ${activeModalSimulation.titleVi}`
                                );
                                return;
                              }
                              setActiveModalUnitId(null);
                              onNavigate({
                                page: 'interactive-lab',
                                simId: activeModalSimulation.simId,
                              });
                            }}
                            className={`px-3.5 py-3 rounded-2xl border-2 flex items-center justify-between gap-2.5 text-left transition-all cursor-pointer group ${
                              canModalInteractiveLab
                                ? 'bg-teal-50/90 border-teal-300 hover:border-teal-500 hover:bg-teal-100/70'
                                : 'bg-slate-50 border-slate-200 hover:border-sky-300 opacity-90'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                  canModalInteractiveLab
                                    ? 'bg-teal-600 text-white shadow-xs'
                                    : 'bg-slate-200 text-slate-500'
                                }`}
                              >
                                <Compass className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-extrabold text-teal-800">
                                  Mô phỏng ngữ cảnh
                                </div>
                                <div className="font-display font-extrabold text-sm text-slate-900 truncate">
                                  {activeModalSimulation.titleVi}
                                </div>
                                <div className="text-xs font-semibold text-slate-600 truncate">
                                  {activeModalSimulation.descVi}
                                </div>
                              </div>
                            </div>
                            {canModalInteractiveLab ? (
                              <ArrowRight className="w-4 h-4 text-teal-700 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                            ) : (
                              <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {!canModalVocab &&
                    !showModalVocabLocked &&
                    !canModalOfficial &&
                    !showModalOfficialLocked &&
                    !canModalExtended &&
                    !showModalExtendedLocked &&
                    !canModalBoss &&
                    !showModalBossLocked &&
                    !canModalMiniGames &&
                    !showModalMiniGamesLocked && (
                      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 text-center text-sm font-semibold text-slate-600">
                        Hiện chưa có hoạt động phụ nào đang mở cho Unit này theo cấu hình của Admin Đội Chiến binh.
                      </div>
                    )}
                </div>
              ) : (
                /* TAB 3: SPACIOUS 3-ZONE VOCABULARY (TEAL) · GRAMMAR (INDIGO) · PHONICS (AMBER) */
                <div className="space-y-4">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                    {/* ZONE 1 (Left 7 cols): Pronounceable Vocab Box (VIVID TEAL) */}
                    <div className="lg:col-span-7 rounded-2xl bg-teal-50/75 border-2 border-teal-200 p-4 flex flex-col gap-3">
                      <div className="flex flex-wrap items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                            <BookMarked className="w-4.5 h-4.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="font-display font-extrabold text-sm sm:text-base text-teal-950 leading-tight">
                              Từ vựng trọng tâm ({activeModalUnit.vocabulary.length} từ)
                            </div>
                            <div className="text-xs font-bold text-teal-700">
                              Bấm trực tiếp từng thẻ để nghe phát âm chuẩn
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleTogglePlayAllVocab(
                              activeModalUnit.vocabulary.map((v) => v.word)
                            )
                          }
                          className={`min-h-[36px] px-3.5 py-1.5 rounded-xl font-display font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs transition-colors ${
                            isPlayingAllVocab
                              ? 'bg-rose-600 hover:bg-rose-700 text-white'
                              : 'bg-teal-600 hover:bg-teal-700 text-white'
                          }`}
                        >
                          {isPlayingAllVocab ? (
                            <>
                              <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                              <span>Dừng đọc</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5 shrink-0" />
                              <span>Nghe tất cả</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                        {activeModalUnit.vocabulary.map((v) => {
                          const vocabKey = `vocab-${v.word}`;
                          const isSpeakingThis = activeSpokenKey === vocabKey;
                          return (
                            <button
                              key={v.word}
                              type="button"
                              onClick={() => speakHighlighted(vocabKey, v.word)}
                              className={`p-3 rounded-xl border-2 text-left flex items-start justify-between gap-2.5 transition-all cursor-pointer group ${
                                isSpeakingThis
                                  ? 'bg-teal-100 border-teal-600 ring-2 ring-teal-300 shadow-sm'
                                  : 'bg-white border-teal-200/90 hover:border-teal-500 hover:bg-teal-50/40 shadow-xs'
                              }`}
                              title={`Nhấn để nghe phát âm: ${v.word}`}
                            >
                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="font-display font-extrabold text-[15px] text-slate-900 leading-snug break-words">
                                  {v.word}
                                </div>
                                {v.ipa && (
                                  <div className="text-xs font-extrabold text-teal-700 leading-snug break-words">
                                    {v.ipa}
                                  </div>
                                )}
                                <div className="text-xs sm:text-[13px] font-semibold text-slate-700 leading-snug">
                                  {v.meaningVi}
                                </div>
                              </div>
                              <div
                                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                                  isSpeakingThis
                                    ? 'bg-amber-400 text-slate-950 scale-105 shadow-xs'
                                    : 'bg-teal-600 text-white group-hover:bg-teal-700 shadow-xs'
                                }`}
                              >
                                <Volume2 className="w-4 h-4" />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Right Column (5 cols): ZONE 2 Grammar (INDIGO) + ZONE 3 Phonics (AMBER) */}
                    <div className="lg:col-span-5 flex flex-col gap-4">
                      {activeModalUnit.grammar.length > 0 && (
                        <div className="rounded-2xl bg-indigo-50/80 border-2 border-indigo-200 p-4 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                                <MessageSquareText className="w-4.5 h-4.5" />
                              </div>
                              <div className="min-w-0">
                                <div className="font-display font-extrabold text-sm sm:text-base text-indigo-950 leading-tight">
                                  Mẫu câu trọng tâm · Unit {activeModalUnit.number}
                                </div>
                                <div className="text-xs font-bold text-indigo-700">
                                  {activeModalUnit.grammar.length} cấu trúc · Bấm loa để nghe ví dụ
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2.5">
                            {activeModalUnit.grammar.map((g, gIdx) => {
                              const grammarKey = `grammar-${gIdx}`;
                              const isSpeakingGrammar = activeSpokenKey === grammarKey;
                              const formulaParts = g.formula
                                .split(/\s*—\s*/)
                                .map((part) => part.trim())
                                .filter(Boolean);
                              const speakableExample = g.exampleEn.replace(/\s*—\s*/g, '. ');

                              return (
                                <div
                                  key={g.title}
                                  className={`rounded-xl bg-white border-2 p-3 space-y-2 transition-all shadow-xs ${
                                    isSpeakingGrammar
                                      ? 'border-indigo-500 ring-2 ring-indigo-200'
                                      : 'border-indigo-200/80'
                                  }`}
                                >
                                  <div className="text-[11px] font-extrabold text-indigo-700">
                                    Mẫu {gIdx + 1} · {g.title}
                                  </div>

                                  <div className="rounded-lg bg-indigo-50/90 border border-indigo-100 px-3 py-2 space-y-1">
                                    {formulaParts.map((part, pIdx) => (
                                      <div
                                        key={`${g.title}-part-${pIdx}`}
                                        className="font-display font-extrabold text-[13px] sm:text-sm text-indigo-950 leading-snug"
                                      >
                                        {formulaParts.length > 1 ? (
                                          <span className="text-indigo-600 mr-1.5">
                                            {pIdx === 0 ? 'Hỏi:' : 'Đáp:'}
                                          </span>
                                        ) : null}
                                        {part}
                                      </div>
                                    ))}
                                  </div>

                                  <div className="flex items-start justify-between gap-2.5 pt-0.5">
                                    <div className="min-w-0 flex-1 space-y-0.5">
                                      <div className="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug">
                                        <span className="text-indigo-700 font-extrabold mr-1">
                                          Ví dụ:
                                        </span>
                                        {g.exampleEn}
                                      </div>
                                      {g.exampleVi && (
                                        <div className="text-xs font-semibold text-slate-600 leading-snug">
                                          {g.exampleVi}
                                        </div>
                                      )}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => speakHighlighted(grammarKey, speakableExample)}
                                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 cursor-pointer transition-all shadow-xs ${
                                        isSpeakingGrammar
                                          ? 'bg-amber-400 text-slate-950 scale-105'
                                          : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                                      }`}
                                      aria-label={`Nghe ví dụ mẫu câu ${gIdx + 1}`}
                                      title="Bấm để nghe câu ví dụ"
                                    >
                                      <Volume2 className="w-4 h-4" />
                                    </button>
                                  </div>

                                  {g.usageVi && (
                                    <div className="text-xs font-semibold text-slate-700 leading-snug pt-1.5 border-t border-indigo-100">
                                      <span className="font-extrabold text-indigo-800">Mẹo: </span>
                                      {g.usageVi}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {activeModalUnit.phonics && activeModalUnit.phonics.length > 0 && (
                        <div className="rounded-2xl bg-amber-50/85 border-2 border-amber-300/90 p-4 space-y-3 flex-1">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                              <AudioWaveform className="w-4.5 h-4.5" />
                            </div>
                            <div className="min-w-0">
                              <div className="font-display font-extrabold text-sm sm:text-base text-amber-950 leading-tight">
                                Ngữ âm &amp; Trọng âm · Unit {activeModalUnit.number}
                              </div>
                              <div className="text-xs font-bold text-amber-800">
                                Bấm vào từng thẻ âm để nghe từ mẫu chuẩn
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2.5">
                            {activeModalUnit.phonics.map((ph, phIdx) => {
                              const phonicsKey = `phonics-${phIdx}-${ph.exampleWord}`;
                              const isSpeakingPhonics = activeSpokenKey === phonicsKey;
                              return (
                                <button
                                  key={`${ph.letters}-${ph.exampleWord}`}
                                  type="button"
                                  onClick={() => speakHighlighted(phonicsKey, ph.exampleWord)}
                                  className={`w-full rounded-xl bg-white border-2 p-3 flex items-center justify-between gap-3 text-left transition-all cursor-pointer group shadow-xs ${
                                    isSpeakingPhonics
                                      ? 'border-amber-500 bg-amber-100/70 ring-2 ring-amber-300'
                                      : 'border-amber-200 hover:border-amber-500 hover:bg-amber-50/40'
                                  }`}
                                  title={`Nghe từ mẫu: ${ph.exampleWord}`}
                                >
                                  <div className="min-w-[74px] px-2.5 py-2 rounded-xl bg-amber-100 border border-amber-300 text-center shrink-0">
                                    <div className="font-display font-extrabold text-base text-amber-950 leading-tight">
                                      {ph.ipa}
                                    </div>
                                    <div className="text-[11px] font-extrabold text-amber-800 leading-tight mt-0.5">
                                      {ph.letters}
                                    </div>
                                  </div>

                                  <div className="min-w-0 flex-1 space-y-0.5">
                                    <div className="flex flex-wrap items-baseline gap-x-1.5">
                                      <span className="font-display font-extrabold text-sm text-slate-900">
                                        {ph.exampleWord}
                                      </span>
                                      {ph.wordIpa && (
                                        <span className="text-xs font-bold text-amber-800">
                                          {ph.wordIpa}
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-xs font-semibold text-slate-700 leading-snug">
                                      {ph.noteVi}
                                    </div>
                                  </div>

                                  <div
                                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all shadow-xs ${
                                      isSpeakingPhonics
                                        ? 'bg-slate-900 text-amber-300 scale-105'
                                        : 'bg-amber-500 group-hover:bg-amber-600 text-white'
                                    }`}
                                  >
                                    <Volume2 className="w-4 h-4" />
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Full-width Balanced Bottom Action Bar */}
                  <div className="rounded-2xl bg-slate-50 border-2 border-slate-200 px-4 py-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    <div className="text-xs sm:text-sm font-bold text-slate-700">
                      Muốn xem bài giảng chi tiết, luyện nghe từng câu và làm bài ngữ âm cho{' '}
                      <span className="font-extrabold text-slate-900">
                        Unit {activeModalUnit.number}
                      </span>
                      ?
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      {hasPhonicsCard && (
                        <button
                          type="button"
                          onClick={() => {
                            soundService.playClick();
                            if (!canModalInteractiveLab) {
                              setLockedUnitPromptTitle('Phòng Phonics – Ngữ âm & Trọng âm');
                              return;
                            }
                            setActiveModalUnitId(null);
                            onNavigate({
                              page: 'phonics-studio',
                              unitId: activeModalUnit.id,
                              tab: activeModalUnit.number >= 16 ? 'stress' : 'pairs',
                            });
                          }}
                          className={`min-h-[42px] px-4 py-2 rounded-xl font-display font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-xs transition-colors ${
                            canModalInteractiveLab
                              ? 'bg-rose-600 hover:bg-rose-700 text-white'
                              : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                          }`}
                        >
                          {canModalInteractiveLab ? (
                            <AudioWaveform className="w-4 h-4 shrink-0" />
                          ) : (
                            <Lock className="w-4 h-4 shrink-0" />
                          )}
                          <span>Luyện ngữ âm tại Phòng Phonics</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          if (!canModalVocab) {
                            setLockedUnitPromptTitle('Sổ Từ vựng & Ngữ pháp đầy đủ');
                            return;
                          }
                          setActiveModalUnitId(null);
                          onNavigate({ page: 'vocab-grammar', unitId: activeModalUnit.id });
                        }}
                        className={`min-h-[42px] px-4 py-2 rounded-xl font-display font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-xs transition-colors ${
                          canModalVocab
                            ? 'bg-teal-600 hover:bg-teal-700 text-white'
                            : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                        }`}
                      >
                        {canModalVocab ? (
                          <BookMarked className="w-4 h-4 shrink-0" />
                        ) : (
                          <Lock className="w-4 h-4 shrink-0" />
                        )}
                        <span>Mở Sổ Từ vựng &amp; Ngữ pháp đầy đủ →</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        );
      })()}

      {heyzineFullscreen && activeModalUnit && activeHeyzineUrl && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950 flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label={`Toàn màn hình Slide bài học Unit ${activeModalUnit.number}`}
        >
          <div className="px-3 sm:px-4 py-1.5 bg-[#0F1E3F] border-b border-white/15 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <BookOpen className="w-4 h-4 text-[#FCD34D] shrink-0" />
              <div className="font-display font-extrabold text-xs sm:text-sm text-white truncate">
                Slide bài học điện tử · Unit {activeModalUnit.number}: {activeModalUnit.title}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={activeHeyzineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Mở trang gốc</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setHeyzineFullscreen(false);
                }}
                className="min-h-[32px] px-3 py-1 rounded-lg bg-[#FCD34D] hover:bg-amber-300 text-[#0F1E3F] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
              >
                <Minimize2 className="w-3.5 h-3.5 shrink-0" />
                <span>Thu nhỏ</span>
              </button>
            </div>
          </div>
          <div className="flex-1 min-h-0 bg-slate-950">
            <iframe
              src={activeHeyzineUrl}
              title={`Toàn màn hình Slide bài học Unit ${activeModalUnit.number}: ${activeModalUnit.title}`}
              className="w-full h-full border-0"
              allowFullScreen
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-presentation"
            />
          </div>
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
