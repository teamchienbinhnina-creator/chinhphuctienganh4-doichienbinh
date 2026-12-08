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
  Sparkles,
  Trophy,
  UserCheck,
} from 'lucide-react';
import type { AppRoute, PetMood } from '../types/curriculum';
import { AVATAR_CATALOG, PET_CATALOG, STUDIO_BACKDROPS } from '../data/assets';
import {
  INVENTORY_CATALOG,
  type InventoryCategory,
  type InventoryItemDef,
} from '../data/gamificationCatalog';
import { getLevelInfo, useGame } from '../game-engine/GameContext';
import { AvatarBadge, CosmeticItemArtwork, PetBadge } from '../components/AvatarPetArt';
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
      INVENTORY_CATALOG.find((item) => item.id === id)?.nameVi || 'Mặc định';
    return [
      { label: 'Trang phục', value: findName(progress.avatarLoadout.outfitId) },
      { label: 'Mũ đội', value: findName(progress.avatarLoadout.hatId) },
      { label: 'Kính', value: findName(progress.avatarLoadout.glassesId) },
      { label: 'Phụ kiện', value: findName(progress.avatarLoadout.accessoryId) },
      { label: 'Phụ kiện Pet', value: findName(progress.petAccessoryId) },
    ];
  }, [progress.avatarLoadout, progress.petAccessoryId]);

  const isEquipped = (item: InventoryItemDef): boolean => {
    if (item.category === 'petAccessory') return progress.petAccessoryId === item.id;
    if (item.category === 'outfit') return progress.avatarLoadout.outfitId === item.id;
    if (item.category === 'hat') return progress.avatarLoadout.hatId === item.id;
    if (item.category === 'glasses') return progress.avatarLoadout.glassesId === item.id;
    return progress.avatarLoadout.accessoryId === item.id;
  };

  const handleItemAction = (item: InventoryItemDef) => {
    if (ownedSet.has(item.id)) {
      soundService.playClick();
      equipInventoryItem(item.id);
      setPetMoodPreview('happy');
      setFeedbackMsg({ type: 'ok', text: `Đã trang bị "${item.nameVi}" cho đội hình của em!` });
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
            <img
              src={STUDIO_BACKDROPS.floatingIsland}
              alt="Đảo bay ánh nắng của Xưởng Nhân Vật"
              referrerPolicy="no-referrer"
              onError={() => setStageBgError(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-55"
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
                <span className="text-[11px] font-bold text-sky-200">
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

          {/* Equipped Build Strip */}
          <div className="relative z-10 pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-5 gap-3">
            {equippedSummary.map((slot) => (
              <div key={slot.label} className="min-w-0">
                <div className="text-[11px] font-semibold text-sky-300/80">{slot.label}</div>
                <div className="text-xs font-extrabold text-white truncate">{slot.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 5 Cols: Interactive Aura & Companion Mood Control Deck */}
        <div className="lg:col-span-5 bg-[#0C1936]/95 border-t lg:border-t-0 lg:border-l border-white/10 p-6 sm:p-7 flex flex-col justify-center gap-6">
          {/* Aura Frame Picker */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-sky-200">Màu khung hào quang</span>
              <span className="text-xs font-bold text-slate-400">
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
                      <img
                        src={av.image}
                        alt={av.nameVi}
                        referrerPolicy="no-referrer"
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
                        <img
                          src={pet.image}
                          alt={pet.nameVi}
                          referrerPolicy="no-referrer"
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
                        <div className="text-[11px] font-extrabold text-[#FDE047]">{pet.name}</div>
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
                  Phụ kiện cho {activePet.nameVi}
                </h2>
                <p className="text-sm font-semibold text-slate-600">
                  Xem trước phụ kiện trực tiếp trên thú cưng hiện tại và mở khóa bằng Vàng học tập.
                </p>
              </div>
              <span className="text-xs font-bold text-slate-500 tabular-nums">
                {petAccessoryItems.filter((i) => ownedSet.has(i.id)).length}/{petAccessoryItems.length} đã sở hữu
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {petAccessoryItems.map((item) => {
                const owned = ownedSet.has(item.id);
                const equipped = isEquipped(item);
                const canAfford = progress.gold >= item.costGold;
                return (
                  <div
                    key={item.id}
                    className={`portal-card flex flex-col justify-between ${
                      equipped ? 'ring-2 ring-emerald-500 border-emerald-500' : ''
                    }`}
                  >
                    {/* Preview Stage */}
                    <div className="relative p-5 bg-gradient-to-br from-[#0F1E3F] to-[#1A3466] flex items-center justify-center gap-3">
                      <PetBadge
                        petId={progress.petId}
                        petAccessoryId={item.id}
                        size={88}
                        mood={equipped ? 'happy' : 'idle'}
                      />
                      <div className="self-end">
                        <CosmeticItemArtwork itemId={item.id} size={46} />
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-slate-500">{item.nameEn}</div>
                        <div className="font-display font-extrabold text-base text-slate-900">
                          {item.nameVi}
                        </div>
                        <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                          {item.descriptionVi}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleItemAction(item)}
                        className={`btn-3d w-full py-2 text-xs whitespace-nowrap ${
                          equipped
                            ? 'btn-3d-green'
                            : owned
                              ? 'btn-3d-sky'
                              : canAfford
                                ? 'btn-3d-gold'
                                : 'btn-3d-surface'
                        }`}
                      >
                        {equipped ? (
                          <>
                            <Check className="w-4 h-4" />
                            Đang đeo
                          </>
                        ) : owned ? (
                          'Đeo cho Thú cưng'
                        ) : (
                          <>
                            {canAfford ? (
                              <Coins className="w-4 h-4" />
                            ) : (
                              <Lock className="w-3.5 h-3.5" />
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

      {/* TAB 3: EQUIPMENT WORKSHOP (OUTFITS, HATS, GLASSES, ACCESSORIES) */}
      {studioTab === 'customize' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-display font-extrabold text-slate-900">
                Cửa hàng Trang bị Chiến binh
              </h2>
              <p className="text-sm font-semibold text-slate-600">
                Thử trực tiếp mũ, kính, trang phục và phụ kiện lên {activeAvatar.nameVi} trước khi mở khóa.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 p-1 bg-white rounded-xl border border-slate-200">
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
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors tabular-nums ${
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredAvatarItems.map((item) => {
              const owned = ownedSet.has(item.id);
              const equipped = isEquipped(item);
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
                  className={`portal-card flex flex-col justify-between ${
                    equipped ? 'ring-2 ring-emerald-500 border-emerald-500' : ''
                  }`}
                >
                  {/* Dual Preview Stage: Live Avatar + Item Icon */}
                  <div className="relative p-5 bg-gradient-to-br from-[#0F1E3F] to-[#1A3466] flex items-center justify-center gap-3">
                    <AvatarBadge
                      avatarId={progress.avatarId}
                      color={progress.avatarColor}
                      loadout={previewLoadout}
                      size={92}
                    />
                    <div className="self-end">
                      <CosmeticItemArtwork itemId={item.id} size={48} />
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-slate-500">{item.nameEn}</div>
                      <div className="font-display font-extrabold text-base text-slate-900">
                        {item.nameVi}
                      </div>
                      <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                        {item.descriptionVi}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleItemAction(item)}
                      className={`btn-3d w-full py-2 text-xs whitespace-nowrap ${
                        equipped
                          ? 'btn-3d-green'
                          : owned
                            ? 'btn-3d-sky'
                            : canAfford
                              ? 'btn-3d-gold'
                              : 'btn-3d-surface'
                      }`}
                    >
                      {equipped ? (
                        <>
                          <Check className="w-4 h-4" />
                          Đang trang bị
                        </>
                      ) : owned ? (
                        'Trang bị ngay'
                      ) : (
                        <>
                          {canAfford ? (
                            <Coins className="w-4 h-4" />
                          ) : (
                            <Lock className="w-3.5 h-3.5" />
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

      {/* TAB 4: OWNED INVENTORY */}
      {studioTab === 'inventory' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-display font-extrabold text-slate-900">
                Túi đồ của em
              </h2>
              <p className="text-sm font-semibold text-slate-600 tabular-nums">
                Đang có {ownedItemsList.length}/{INVENTORY_CATALOG.length} trang bị. Nhấn vào bất kỳ món đồ nào để trang bị ngay.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 p-1 bg-white rounded-xl border border-slate-200">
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
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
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

          {visibleInventoryItems.length === 0 ? (
            <div className="quest-card p-8 text-center space-y-2">
              <div className="font-display font-extrabold text-lg text-slate-900">
                Chưa có trang bị nào ở mục này
              </div>
              <p className="text-sm font-semibold text-slate-600">
                Em có thể ghé Cửa hàng Trang bị hoặc mục Thú cưng đồng hành để mở khóa thêm bằng Vàng học tập.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {visibleInventoryItems.map((item) => {
                const equipped = isEquipped(item);
                return (
                  <div
                    key={item.id}
                    className={`portal-card p-4 flex flex-col justify-between gap-4 ${
                      equipped ? 'ring-2 ring-[#2563EB] border-[#2563EB] bg-sky-50/40' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <CosmeticItemArtwork itemId={item.id} size={58} />
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-[11px] font-extrabold text-[#0284C7]">
                          {CATEGORY_LABELS[item.category]}
                        </div>
                        <div className="font-display font-extrabold text-base text-slate-900 leading-snug">
                          {item.nameVi}
                        </div>
                        <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                          {item.descriptionVi}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleItemAction(item)}
                      className={`btn-3d w-full py-2 text-xs whitespace-nowrap ${
                        equipped ? 'btn-3d-green' : 'btn-3d-surface'
                      }`}
                    >
                      {equipped ? (
                        <>
                          <Check className="w-4 h-4" />
                          Đang trang bị
                        </>
                      ) : (
                        'Trang bị ngay'
                      )}
                    </button>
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
