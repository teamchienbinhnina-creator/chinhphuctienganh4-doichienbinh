import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Backpack,
  Check,
  Coins,
  Gem,
  Lock,
  Palette,
  RotateCcw,
  Sparkles,
  Trophy,
  UserCheck,
  X,
} from 'lucide-react';
import type { AppRoute, PetMood } from '../types/curriculum';
import { AVATAR_CATALOG, PET_CATALOG, STUDIO_BACKDROPS } from '../data/assets';
import {
  INVENTORY_CATALOG,
  isNoneInventoryItem,
  type InventoryCategory,
  type InventoryItemDef,
} from '../data/gamificationCatalog';
import { getLevelInfo, useGame } from '../game-engine/GameContext';
import { AvatarBadge, CosmeticItemArtwork, PetBadge } from '../components/AvatarPetArt';
import { SmartLazyImage } from '../components/SmartLazyImage';
import { soundService } from '../services/soundService';

interface AvatarPetPageProps {
  onNavigate: (route: AppRoute) => void;
}

const FRAME_COLORS = [
  { name: 'Xanh Bầu Trời', hex: '#38BDF8' },
  { name: 'Tím Phép Thuật', hex: '#8B5CF6' },
  { name: 'Vàng Ánh Sao', hex: '#FBBF24' },
  { name: 'Xanh Ngọc Đảo Bay', hex: '#22C55E' },
  { name: 'Cam Mặt Trời', hex: '#FB923C' },
  { name: 'Hồng Học Giả', hex: '#EC4899' },
];

const PET_MOODS: Array<{ id: PetMood; labelVi: string }> = [
  { id: 'idle', labelVi: 'Thư giãn' },
  { id: 'happy', labelVi: 'Vui vẻ' },
  { id: 'celebrate', labelVi: 'Ăn mừng' },
  { id: 'encourage', labelVi: 'Cổ vũ' },
];

const CATEGORY_LABELS: Record<InventoryCategory, string> = {
  outfit: 'Trang phục',
  hat: 'Mũ & Vương miện',
  glasses: 'Kính thời trang',
  accessory: 'Phụ kiện chiến binh',
  petAccessory: 'Phụ kiện thú cưng',
};

export const AvatarPetPage: React.FC<AvatarPetPageProps> = ({ onNavigate }) => {
  const {
    progress,
    updateAvatarAndPet,
    unlockInventoryItem,
    equipInventoryItem,
    unequipInventoryCategory,
    unequipAllEquipment,
  } = useGame();

  const [studioTab, setStudioTab] = useState<'avatars' | 'pets' | 'customize' | 'inventory'>('avatars');
  const [itemCategory, setItemCategory] = useState<Exclude<InventoryCategory, 'petAccessory'>>('hat');
  const [inventoryFilter, setInventoryFilter] = useState<'all' | InventoryCategory>('all');
  const [petMoodPreview, setPetMoodPreview] = useState<PetMood>('happy');
  const [stageBgError, setStageBgError] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null);

  const lvl = getLevelInfo(progress.xp);
  const ownedSet = useMemo(() => new Set(progress.ownedItemIds), [progress.ownedItemIds]);

  const activeAvatar = useMemo(
    () => AVATAR_CATALOG.find((a) => a.id === progress.avatarId) || AVATAR_CATALOG[0],
    [progress.avatarId]
  );

  const activePet = useMemo(
    () => PET_CATALOG.find((p) => p.id === progress.petId) || PET_CATALOG[0],
    [progress.petId]
  );

  const equippedSummary = useMemo(() => {
    const findName = (id: string) =>
      INVENTORY_CATALOG.find((item) => item.id === id)?.nameVi || 'Không mặc';
    return [
      {
        category: 'outfit' as InventoryCategory,
        label: 'Trang phục',
        itemId: progress.avatarLoadout.outfitId,
        value: findName(progress.avatarLoadout.outfitId),
      },
      {
        category: 'hat' as InventoryCategory,
        label: 'Mũ đội',
        itemId: progress.avatarLoadout.hatId,
        value: findName(progress.avatarLoadout.hatId),
      },
      {
        category: 'glasses' as InventoryCategory,
        label: 'Kính',
        itemId: progress.avatarLoadout.glassesId,
        value: findName(progress.avatarLoadout.glassesId),
      },
      {
        category: 'accessory' as InventoryCategory,
        label: 'Phụ kiện',
        itemId: progress.avatarLoadout.accessoryId,
        value: findName(progress.avatarLoadout.accessoryId),
      },
      {
        category: 'petAccessory' as InventoryCategory,
        label: 'Phụ kiện Pet',
        itemId: progress.petAccessoryId,
        value: findName(progress.petAccessoryId),
      },
    ];
  }, [progress.avatarLoadout, progress.petAccessoryId]);

  const hasAnyEquippedGear = useMemo(
    () => equippedSummary.some((slot) => !isNoneInventoryItem(slot.itemId)),
    [equippedSummary]
  );

  const isEquipped = (item: InventoryItemDef): boolean => {
    if (item.category === 'petAccessory') return progress.petAccessoryId === item.id;
    if (item.category === 'outfit') return progress.avatarLoadout.outfitId === item.id;
    if (item.category === 'hat') return progress.avatarLoadout.hatId === item.id;
    if (item.category === 'glasses') return progress.avatarLoadout.glassesId === item.id;
    return progress.avatarLoadout.accessoryId === item.id;
  };

  const handleUnequipSlot = (category: InventoryCategory, labelVi?: string) => {
    soundService.playClick();
    unequipInventoryCategory(category);
    setPetMoodPreview('idle');
    setFeedbackMsg({
      type: 'ok',
      text: labelVi
        ? `Đã tháo ${labelVi.toLowerCase()} — giữ nguyên vẻ tự nhiên của nhân vật!`
        : 'Đã tháo trang bị thành công!',
    });
  };

  const handleUnequipAll = () => {
    soundService.playClick();
    unequipAllEquipment();
    setPetMoodPreview('idle');
    setFeedbackMsg({
      type: 'ok',
      text: 'Đã tháo toàn bộ trang bị — Chiến binh và Thú cưng trở về diện mạo nguyên bản!',
    });
  };

  const handleItemAction = (item: InventoryItemDef) => {
    const equipped = isEquipped(item);
    const isNone = isNoneInventoryItem(item.id);

    if (ownedSet.has(item.id)) {
      soundService.playClick();
      if (equipped && !isNone) {
        unequipInventoryCategory(item.category);
        setPetMoodPreview('idle');
        setFeedbackMsg({
          type: 'ok',
          text: `Đã tháo "${item.nameVi}" khỏi đội hình của em!`,
        });
        return;
      }
      equipInventoryItem(item.id);
      setPetMoodPreview(isNone ? 'idle' : 'happy');
      setFeedbackMsg({
        type: 'ok',
        text: isNone
          ? `Đã chọn "${item.nameVi}" cho mục ${CATEGORY_LABELS[item.category].toLowerCase()}.`
          : `Đã trang bị "${item.nameVi}" cho đội hình của em!`,
      });
      return;
    }

    const res = unlockInventoryItem(item.id);
    if (res.ok) {
      setPetMoodPreview('celebrate');
      setFeedbackMsg({
        type: 'ok',
        text: `Mở khóa và trang bị thành công "${item.nameVi}" bằng Vàng học tập!`,
      });
    } else {
      soundService.playWrong();
      setPetMoodPreview('encourage');
      setFeedbackMsg({
        type: 'warn',
        text: res.reasonVi || 'Chưa đủ Vàng. Hãy luyện thêm bài để nhận thêm Vàng nhé!',
      });
    }
  };

  const filteredAvatarItems = useMemo(
    () => INVENTORY_CATALOG.filter((item) => item.category === itemCategory),
    [itemCategory]
  );

  const petAccessoryItems = useMemo(
    () => INVENTORY_CATALOG.filter((item) => item.category === 'petAccessory'),
    []
  );

  const ownedItemsList = useMemo(
    () => INVENTORY_CATALOG.filter((item) => ownedSet.has(item.id)),
    [ownedSet]
  );

  const visibleInventoryItems = useMemo(
    () =>
      inventoryFilter === 'all'
        ? ownedItemsList
        : ownedItemsList.filter((item) => item.category === inventoryFilter),
    [inventoryFilter, ownedItemsList]
  );

  return (
    <div className="max-w-7xl mx-auto space-y-7 animate-scene-enter">
      {/* Page Top Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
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
            Quay lại Thế giới
          </button>
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900">
            Xưởng Nhân Vật, Thú Cưng & Túi Đồ
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-semibold max-w-2xl">
            Chọn Chiến binh 3D, đồng hành cùng Thú cưng đáng yêu và mở khóa trang bị bằng Vàng kiếm được từ việc học.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center gap-4 text-sm font-extrabold tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-amber-600">
              <Coins className="w-4 h-4 text-amber-500" />
              {progress.gold} Vàng
            </span>
            <span className="text-slate-300" aria-hidden="true">|</span>
            <span className="inline-flex items-center gap-1.5 text-violet-700">
              <Gem className="w-4 h-4 text-violet-500" />
              {progress.gems} Ngọc
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hall-of-fame' });
            }}
            className="btn-3d btn-3d-gold px-4 py-2.5 text-xs sm:text-sm whitespace-nowrap shrink-0"
          >
            <Trophy className="w-4 h-4" />
            Đại sảnh vinh danh
          </button>
        </div>
      </div>

      {/* GRAND 3D FLOATING-ISLAND SHOWCASE STAGE (Unified Deep-Navy Command Stage) */}
      <section className="rounded-3xl overflow-hidden bg-[#0F1E3F] border border-[#1E3A6E] shadow-[0_18px_40px_rgba(15,23,42,0.18)] grid grid-cols-1 lg:grid-cols-12">
        {/* Left 7 Cols: Live 3D Avatar + Companion Pet over Sunlit Floating Island */}
        <div className="lg:col-span-7 relative p-6 sm:p-8 flex flex-col justify-between gap-6 min-h-[320px]">
          {!stageBgError && (
            <SmartLazyImage
              src={STUDIO_BACKDROPS.floatingIsland}
              alt="Đảo bay ánh nắng của Xưởng Nhân Vật"
              priority="high"
              placeholderTone="dark"
              wrapperClassName="absolute inset-0 w-full h-full"
              onError={() => setStageBgError(true)}
              className="w-full h-full object-cover opacity-55"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1733]/92 via-[#0E1E40]/76 to-[#0F1E3F]/95" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1733]/90 via-transparent to-[#0B1733]/35" />

          <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-end gap-6 pt-3">
            {/* Live 3D Avatar + Companion Pet Pair */}
            <div className="flex items-end justify-center gap-4 shrink-0">
              <div className="flex flex-col items-center gap-2">
                <AvatarBadge
                  avatarId={progress.avatarId}
                  color={progress.avatarColor}
                  loadout={progress.avatarLoadout}
                  size={146}
                  animated
                />
                <span className="text-xs font-bold text-sky-200">
                  {activeAvatar.roleVi}
                </span>
              </div>
              <div className="mb-1">
                <PetBadge
                  petId={progress.petId}
                  petAccessoryId={progress.petAccessoryId}
                  size={112}
                  mood={petMoodPreview}
                  showSpeech
                  darkSurface
                />
              </div>
            </div>

            {/* Active Hero & Companion Text Summary */}
            <div className="space-y-2 text-center sm:text-left pb-1 min-w-0">
              <div className="text-xs font-extrabold tracking-wide text-[#FBBF24]">
                Cấp độ {lvl.level} · {lvl.titleVi}
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white leading-tight">
                {activeAvatar.nameVi}
              </h2>
              <div className="text-sm font-bold text-sky-200">
                Thú cưng đồng hành: <span className="text-white">{activePet.nameVi}</span>
              </div>
              <p className="text-xs font-semibold text-slate-300 tabular-nums">
                Đã sở hữu {progress.ownedItemIds.length}/{INVENTORY_CATALOG.length} trang bị · 100% miễn phí từ Vàng học tập
              </p>
            </div>
          </div>

          {/* Equipped Build Strip with per-slot & 1-click Unequip All */}
          <div className="relative z-10 pt-4 border-t border-white/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-sky-200">
                Trang bị đang mặc
              </span>
              {hasAnyEquippedGear && (
                <button
                  type="button"
                  onClick={handleUnequipAll}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/10 hover:bg-rose-500/25 border border-white/20 hover:border-rose-300/60 text-xs font-bold text-sky-100 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Tháo hết trang bị
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {equippedSummary.map((slot) => {
                const worn = !isNoneInventoryItem(slot.itemId);
                return (
                  <div key={slot.label} className="min-w-0 flex items-start justify-between gap-1.5">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-sky-200">{slot.label}</div>
                      <div
                        className={`text-sm font-extrabold truncate ${
                          worn ? 'text-white' : 'text-slate-300'
                        }`}
                      >
                        {slot.value}
                      </div>
                    </div>
                    {worn && (
                      <button
                        type="button"
                        onClick={() => handleUnequipSlot(slot.category, slot.label)}
                        className="mt-0.5 w-6 h-6 rounded-md bg-white/10 hover:bg-rose-500/35 text-sky-200 hover:text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                        title={`Tháo ${slot.label.toLowerCase()}`}
                        aria-label={`Tháo ${slot.label.toLowerCase()}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Interactive Aura & Companion Mood Control Deck */}
        <div className="lg:col-span-5 bg-[#0C1936]/95 border-t lg:border-t-0 lg:border-l border-white/10 p-6 sm:p-7 flex flex-col justify-center gap-6">
          {/* Aura Frame Picker */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-sky-200">Màu khung hào quang</span>
              <span className="text-xs font-bold text-slate-300">
                {FRAME_COLORS.find((c) => c.hex === progress.avatarColor)?.name || 'Tùy chọn'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {FRAME_COLORS.map((c) => {
                const selected = progress.avatarColor === c.hex;
                return (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      updateAvatarAndPet({ avatarColor: c.hex });
                    }}
                    style={{ backgroundColor: c.hex }}
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center border-2 transition-transform cursor-pointer ${
                      selected
                        ? 'border-white scale-110 shadow-[0_0_16px_rgba(255,255,255,0.45)]'
                        : 'border-white/25 hover:scale-105'
                    }`}
                    aria-label={`Chọn màu khung ${c.name}`}
                    title={c.name}
                  >
                    {selected && <Check className="w-5 h-5 text-slate-950 stroke-[3]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-white/10" />

          {/* Companion Pet Mood Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-sky-200">
                Thử biểu cảm Thú cưng đồng hành
              </span>
              <span className="text-xs font-bold text-amber-300">{activePet.nameVi}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
              {PET_MOODS.map((m) => {
                const active = petMoodPreview === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setPetMoodPreview(m.id);
                    }}
                    className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors border ${
                      active
                        ? 'bg-[#FBBF24] text-slate-950 border-[#FDE047] shadow-sm'
                        : 'bg-white/5 text-slate-200 border-white/15 hover:bg-white/10 hover:border-sky-400/50'
                    }`}
                  >
                    {m.labelVi}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Inline Feedback Notice */}
      {feedbackMsg && (
        <div
          className={`px-4 py-3 rounded-2xl border text-sm font-bold flex items-center justify-between gap-3 ${
            feedbackMsg.type === 'ok'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <span>{feedbackMsg.text}</span>
          <button
            type="button"
            onClick={() => setFeedbackMsg(null)}
            className="text-xs font-extrabold underline cursor-pointer shrink-0 whitespace-nowrap"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Segmented Studio Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white rounded-2xl border border-slate-200 shadow-sm w-fit">
        {(
          [
            { id: 'avatars', label: '6 Chiến binh', icon: <UserCheck className="w-4 h-4" /> },
            { id: 'pets', label: 'Thú cưng đồng hành', icon: <Sparkles className="w-4 h-4" /> },
            { id: 'customize', label: 'Cửa hàng Trang bị', icon: <Palette className="w-4 h-4" /> },
            {
              id: 'inventory',
              label: `Túi đồ (${ownedItemsList.length})`,
              icon: <Backpack className="w-4 h-4" />,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              soundService.playClick();
              setStudioTab(tab.id);
            }}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
              studioTab === tab.id
                ? 'bg-[#0F1E3F] text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: 6 PIXAR-3D WARRIOR AVATARS */}
      {studioTab === 'avatars' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-2xl font-display font-extrabold text-slate-900">
                Chọn Chiến binh đồng hành
              </h2>
              <p className="text-sm font-semibold text-slate-600">
                Cả 6 nhân vật đều mở sẵn miễn phí — nhấn vào nhân vật để đổi diện mạo ngay.
              </p>
            </div>
            <span className="text-xs font-bold text-slate-500">
              6 chiến binh · Đổi bất cứ lúc nào
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {AVATAR_CATALOG.map((av) => {
              const active = progress.avatarId === av.id;
              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    updateAvatarAndPet({ avatarId: av.id });
                    setPetMoodPreview('happy');
                    setFeedbackMsg({ type: 'ok', text: `Đã đổi sang nhân vật ${av.nameVi}!` });
                  }}
                  className={`portal-card text-left flex flex-col cursor-pointer group ${
                    active ? 'ring-2 ring-[#2563EB] border-[#2563EB]' : ''
                  }`}
                >
                  {/* Full-Bleed 3D Portrait Banner */}
                  <div className="relative h-60 w-full bg-[#0F1E3F] overflow-hidden flex items-center justify-center">
                    {av.image ? (
                      <SmartLazyImage
                        src={av.image}
                        alt={av.nameVi}
                        priority="low"
                        rootMargin="220px 0px"
                        placeholderTone="dark"
                        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#13264F] to-[#1E3A8A]">
                        <AvatarBadge
                          avatarId={av.id}
                          color={av.badgeColor}
                          loadout={progress.avatarLoadout}
                          size={156}
                        />
                      </div>
                    )}

                    {/* Measured bottom contrast scrim */}
                    <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#091228]/95 via-[#091228]/55 to-transparent" />

                    {/* Top-right selection mark */}
                    {active && (
                      <div className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-[#FBBF24] text-slate-950 flex items-center justify-center shadow-md">
                        <Check className="w-5 h-5 stroke-[3]" />
                      </div>
                    )}

                    {/* Bottom overlay title */}
                    <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
                      <div>
                        <div className="text-xs font-extrabold text-[#7DD3FC]">{av.roleVi}</div>
                        <div className="text-xl font-display font-extrabold text-white leading-tight">
                          {av.nameVi}
                        </div>
                      </div>
                      <span className="text-xs font-bold text-slate-200 whitespace-nowrap">
                        {av.name}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                    <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                      {av.descriptionVi}
                    </p>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs font-extrabold">
                      <span className="text-slate-500">Mở sẵn · Miễn phí</span>
                      <span
                        className={`inline-flex items-center gap-1 whitespace-nowrap ${
                          active ? 'text-emerald-700' : 'text-[#0284C7]'
                        }`}
                      >
                        {active ? (
                          <>
                            <Check className="w-4 h-4" />
                            Đang chọn
                          </>
                        ) : (
                          <>
                            Chọn nhân vật
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: 4 PIXAR-3D COMPANION PETS & PET ACCESSORIES */}
      {studioTab === 'pets' && (
        <section className="space-y-8">
          {/* 4 Companion Pets */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-2xl font-display font-extrabold text-slate-900">
                  Thú cưng đồng hành
                </h2>
                <p className="text-sm font-semibold text-slate-600">
                  Người bạn nhỏ xuất hiện tại Đại bản doanh, bài luyện tập và Đấu trường Boss để cổ vũ em mỗi ngày.
                </p>
              </div>
              <span className="text-xs font-bold text-slate-500">4 thú cưng 3D · Miễn phí</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {PET_CATALOG.map((pet) => {
                const active = progress.petId === pet.id;
                return (
                  <button
                    key={pet.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      updateAvatarAndPet({ petId: pet.id });
                      setPetMoodPreview('celebrate');
                      setFeedbackMsg({
                        type: 'ok',
                        text: `${pet.nameVi} đã sẵn sàng đồng hành cùng em!`,
                      });
                    }}
                    className={`portal-card text-left flex flex-col cursor-pointer group ${
                      active ? 'ring-2 ring-emerald-500 border-emerald-500' : ''
                    }`}
                  >
                    {/* Full-bleed 3D Pet Portrait */}
                    <div className="relative h-56 w-full bg-[#0F1E3F] overflow-hidden">
                      {pet.image ? (
                        <SmartLazyImage
                          src={pet.image}
                          alt={pet.nameVi}
                          priority="low"
                          rootMargin="220px 0px"
                          placeholderTone="dark"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <PetBadge
                            petId={pet.id}
                            petAccessoryId={progress.petAccessoryId}
                            size={128}
                            mood={active ? petMoodPreview : 'idle'}
                          />
                        </div>
                      )}

                      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#091228]/95 via-[#091228]/55 to-transparent" />

                      {active && (
                        <div className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-emerald-400 text-slate-950 flex items-center justify-center shadow-md">
                          <Check className="w-5 h-5 stroke-[3]" />
                        </div>
                      )}

                      <div className="absolute inset-x-4 bottom-3">
                        <div className="text-xs font-extrabold text-[#FEF08A]">{pet.name}</div>
                        <div className="text-lg font-display font-extrabold text-white leading-tight">
                          {pet.nameVi}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="text-xs font-extrabold text-[#0284C7]">{pet.traitVi}</div>
                        <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                          {pet.descriptionVi}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold">
                        <span className="text-slate-500">Đồng hành miễn phí</span>
                        <span className={active ? 'text-emerald-700' : 'text-[#0284C7]'}>
                          {active ? 'Đang đồng hành' : 'Chọn bạn này'}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pet Accessories */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-2xl font-display font-extrabold text-slate-900">
                  Phụ kiện 3D cho {activePet.nameVi}
                </h2>
                <p className="text-base font-semibold text-slate-600">
                  Chọn đeo phụ kiện 3D cho thú cưng hoặc bấm lại để tháo ra bất cứ lúc nào.
                </p>
              </div>
              <span className="text-sm font-bold text-slate-500 tabular-nums">
                {petAccessoryItems.filter((i) => ownedSet.has(i.id)).length}/{petAccessoryItems.length} đã sở hữu
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {petAccessoryItems.map((item) => {
                const owned = ownedSet.has(item.id);
                const equipped = isEquipped(item);
                const isNone = isNoneInventoryItem(item.id);
                const canAfford = progress.gold >= item.costGold;
                return (
                  <div
                    key={item.id}
                    className={`portal-card flex flex-col justify-between group ${
                      equipped ? 'ring-2 ring-emerald-500 border-emerald-500' : ''
                    }`}
                  >
                    {/* Full-Bleed 3D Pedestal Item Banner + Live Pet Try-on Inset */}
                    <div className="relative h-52 w-full bg-[#08122B] overflow-hidden">
                      <CosmeticItemArtwork itemId={item.id} fill label={item.nameVi} />
                      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#060D24]/85 via-transparent to-transparent pointer-events-none" />

                      {/* Live Pet Preview Badge in bottom-left corner */}
                      <div className="absolute bottom-3 left-3 p-1 rounded-2xl bg-[#0F1E3F]/90 border border-sky-300/35 shadow-lg">
                        <PetBadge
                          petId={progress.petId}
                          petAccessoryId={item.id}
                          size={54}
                          mood={equipped ? 'happy' : 'idle'}
                        />
                      </div>

                      {equipped && (
                        <div className="absolute top-3 right-3 w-8 h-8 rounded-xl bg-emerald-400 text-slate-950 flex items-center justify-center shadow-md">
                          <Check className="w-5 h-5 stroke-[3]" />
                        </div>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="text-xs font-bold text-slate-500">{item.nameEn}</div>
                        <div className="font-display font-extrabold text-lg text-slate-900 leading-snug">
                          {item.nameVi}
                        </div>
                        <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                          {item.descriptionVi}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleItemAction(item)}
                        className={`btn-3d w-full py-2.5 text-sm whitespace-nowrap ${
                          equipped
                            ? isNone
                              ? 'btn-3d-surface'
                              : 'btn-3d-green'
                            : owned
                              ? isNone
                                ? 'btn-3d-surface'
                                : 'btn-3d-sky'
                              : canAfford
                                ? 'btn-3d-gold'
                                : 'btn-3d-surface'
                        }`}
                      >
                        {equipped ? (
                          isNone ? (
                            <>
                              <Check className="w-4 h-4" />
                              Đang để tự nhiên
                            </>
                          ) : (
                            <>
                              <X className="w-4 h-4" />
                              Đang đeo · Bấm để tháo
                            </>
                          )
                        ) : owned ? (
                          isNone ? (
                            'Chọn không đeo'
                          ) : (
                            'Đeo cho Thú cưng'
                          )
                        ) : (
                          <>
                            {canAfford ? (
                              <Coins className="w-4 h-4" />
                            ) : (
                              <Lock className="w-4 h-4" />
                            )}
                            Mở khóa · {item.costGold} Vàng
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: 3D WARRIOR EQUIPMENT WORKSHOP */}
      {studioTab === 'customize' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-2xl font-display font-extrabold text-slate-900">
                Cửa hàng Trang bị Chiến binh
              </h2>
              <p className="text-base font-semibold text-slate-600">
                Toàn bộ trang bị 3D đồng bộ phong cách Chiến binh. Em có thể mặc thử, mở khóa bằng Vàng hoặc chọn không mặc bất cứ lúc nào.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap gap-1.5 p-1.5 bg-white rounded-xl border border-slate-200">
                {(['hat', 'glasses', 'outfit', 'accessory'] as const).map((cat) => {
                  const catItems = INVENTORY_CATALOG.filter((i) => i.category === cat);
                  const ownedInCat = catItems.filter((i) => ownedSet.has(i.id)).length;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setItemCategory(cat);
                      }}
                      className={`min-h-[40px] px-3.5 py-2 rounded-lg text-sm font-extrabold cursor-pointer whitespace-nowrap transition-colors tabular-nums ${
                        itemCategory === cat
                          ? 'bg-[#2563EB] text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {CATEGORY_LABELS[cat]} ({ownedInCat}/{catItems.length})
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredAvatarItems.map((item) => {
              const owned = ownedSet.has(item.id);
              const equipped = isEquipped(item);
              const isNone = isNoneInventoryItem(item.id);
              const previewLoadout = {
                ...progress.avatarLoadout,
                ...(item.category === 'outfit' ? { outfitId: item.id } : {}),
                ...(item.category === 'hat' ? { hatId: item.id } : {}),
                ...(item.category === 'glasses' ? { glassesId: item.id } : {}),
                ...(item.category === 'accessory' ? { accessoryId: item.id } : {}),
              };
              const canAfford = progress.gold >= item.costGold;

              return (
                <div
                  key={item.id}
                  className={`portal-card flex flex-col justify-between group ${
                    equipped ? 'ring-2 ring-emerald-500 border-emerald-500' : ''
                  }`}
                >
                  {/* Full-Bleed 3D Pedestal Equipment Render + Live Warrior Try-on Inset */}
                  <div className="relative h-52 w-full bg-[#08122B] overflow-hidden">
                    <CosmeticItemArtwork itemId={item.id} fill label={item.nameVi} />
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#060D24]/85 via-transparent to-transparent pointer-events-none" />

                    {/* Live Warrior Try-on Preview in bottom-left */}
                    <div className="absolute bottom-3 left-3 p-1 rounded-2xl bg-[#0F1E3F]/92 border border-sky-300/35 shadow-lg">
                      <AvatarBadge
                        avatarId={progress.avatarId}
                        color={progress.avatarColor}
                        loadout={previewLoadout}
                        size={56}
                      />
                    </div>

                    {/* Top-right status check */}
                    {equipped && (
                      <div className="absolute top-3 right-3 w-8 h-8 rounded-xl bg-emerald-400 text-slate-950 flex items-center justify-center shadow-md">
                        <Check className="w-5 h-5 stroke-[3]" />
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-slate-500">{item.nameEn}</div>
                      <div className="font-display font-extrabold text-lg text-slate-900 leading-snug">
                        {item.nameVi}
                      </div>
                      <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                        {item.descriptionVi}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleItemAction(item)}
                      className={`btn-3d w-full py-2.5 text-sm whitespace-nowrap ${
                        equipped
                          ? isNone
                            ? 'btn-3d-surface'
                            : 'btn-3d-green'
                          : owned
                            ? isNone
                              ? 'btn-3d-surface'
                              : 'btn-3d-sky'
                            : canAfford
                              ? 'btn-3d-gold'
                              : 'btn-3d-surface'
                      }`}
                    >
                      {equipped ? (
                        isNone ? (
                          <>
                            <Check className="w-4 h-4" />
                            Đang để trống
                          </>
                        ) : (
                          <>
                            <X className="w-4 h-4" />
                            Đang mặc · Bấm để tháo
                          </>
                        )
                      ) : owned ? (
                        isNone ? (
                          'Chọn không mặc'
                        ) : (
                          'Trang bị ngay'
                        )
                      ) : (
                        <>
                          {canAfford ? (
                            <Coins className="w-4 h-4" />
                          ) : (
                            <Lock className="w-4 h-4" />
                          )}
                          Mở khóa · {item.costGold} Vàng
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 4: OWNED 3D INVENTORY */}
      {studioTab === 'inventory' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-2xl font-display font-extrabold text-slate-900">
                Túi đồ của em
              </h2>
              <p className="text-base font-semibold text-slate-600 tabular-nums">
                Đang sở hữu {ownedItemsList.length}/{INVENTORY_CATALOG.length} món trang bị 3D. Nhấn để mặc ngay hoặc nhấn lần nữa để tháo ra.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {hasAnyEquippedGear && (
                <button
                  type="button"
                  onClick={handleUnequipAll}
                  className="btn-3d btn-3d-surface px-4 py-2 text-sm whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  Tháo hết trang bị
                </button>
              )}

              <div className="flex flex-wrap gap-1.5 p-1.5 bg-white rounded-xl border border-slate-200">
                {(
                  [
                    { id: 'all', label: 'Tất cả' },
                    { id: 'outfit', label: 'Trang phục' },
                    { id: 'hat', label: 'Mũ' },
                    { id: 'glasses', label: 'Kính' },
                    { id: 'accessory', label: 'Phụ kiện' },
                    { id: 'petAccessory', label: 'Thú cưng' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setInventoryFilter(f.id);
                    }}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-sm font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                      inventoryFilter === f.id
                        ? 'bg-[#0F1E3F] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {visibleInventoryItems.length === 0 ? (
            <div className="quest-card p-8 text-center space-y-2">
              <div className="font-display font-extrabold text-xl text-slate-900">
                Chưa có trang bị nào ở mục này
              </div>
              <p className="text-base font-semibold text-slate-600">
                Em có thể ghé Cửa hàng Trang bị hoặc mục Thú cưng đồng hành để mở khóa thêm bằng Vàng học tập.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {visibleInventoryItems.map((item) => {
                const equipped = isEquipped(item);
                const isNone = isNoneInventoryItem(item.id);
                return (
                  <div
                    key={item.id}
                    className={`portal-card flex flex-col justify-between group ${
                      equipped ? 'ring-2 ring-[#2563EB] border-[#2563EB]' : ''
                    }`}
                  >
                    {/* Full-bleed 3D Pedestal Render */}
                    <div className="relative h-44 w-full bg-[#08122B] overflow-hidden">
                      <CosmeticItemArtwork itemId={item.id} fill label={item.nameVi} />
                      <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#060D24]/85 via-transparent to-transparent pointer-events-none" />
                      {equipped && (
                        <div className="absolute top-3 right-3 w-8 h-8 rounded-xl bg-emerald-400 text-slate-950 flex items-center justify-center shadow-md">
                          <Check className="w-5 h-5 stroke-[3]" />
                        </div>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1">
                        <div className="text-xs font-extrabold text-[#0284C7]">
                          {CATEGORY_LABELS[item.category]}
                        </div>
                        <div className="font-display font-extrabold text-lg text-slate-900 leading-snug">
                          {item.nameVi}
                        </div>
                        <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                          {item.descriptionVi}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleItemAction(item)}
                        className={`btn-3d w-full py-2.5 text-sm whitespace-nowrap ${
                          equipped
                            ? isNone
                              ? 'btn-3d-surface'
                              : 'btn-3d-green'
                            : isNone
                              ? 'btn-3d-surface'
                              : 'btn-3d-sky'
                        }`}
                      >
                        {equipped ? (
                          isNone ? (
                            <>
                              <Check className="w-4 h-4" />
                              Đang để trống
                            </>
                          ) : (
                            <>
                              <X className="w-4 h-4" />
                              Đang mặc · Bấm để tháo
                            </>
                          )
                        ) : isNone ? (
                          'Chọn không mặc'
                        ) : (
                          'Trang bị ngay'
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
