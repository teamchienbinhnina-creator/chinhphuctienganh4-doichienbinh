import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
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
import { AVATAR_CATALOG, PET_CATALOG } from '../data/assets';
import {
  INVENTORY_CATALOG,
  type InventoryCategory,
  type InventoryItemDef,
} from '../data/gamificationCatalog';
import { getLevelInfo, useGame } from '../game-engine/GameContext';
import { AvatarBadge, PetBadge } from '../components/AvatarPetArt';
import { soundService } from '../services/soundService';

interface AvatarPetPageProps {
  onNavigate: (route: AppRoute) => void;
}

const FRAME_COLORS = [
  { name: 'Sky Blue', hex: '#38BDF8' },
  { name: 'Magic Purple', hex: '#7C3AED' },
  { name: 'Treasure Gold', hex: '#FBBF24' },
  { name: 'Success Green', hex: '#22C55E' },
  { name: 'Adventure Orange', hex: '#FB923C' },
  { name: 'Rose Pink', hex: '#EC4899' },
];

const PET_MOODS: Array<{ id: PetMood; labelVi: string }> = [
  { id: 'idle', labelVi: 'Thư giãn (Idle)' },
  { id: 'happy', labelVi: 'Vui vẻ (Happy)' },
  { id: 'celebrate', labelVi: 'Ăn mừng (Celebrate)' },
  { id: 'encourage', labelVi: 'Cổ vũ (Encourage)' },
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

  const [studioTab, setStudioTab] = useState<'avatars' | 'customize' | 'pets' | 'inventory'>('avatars');
  const [itemCategory, setItemCategory] = useState<Exclude<InventoryCategory, 'petAccessory'>>('hat');
  const [petMoodPreview, setPetMoodPreview] = useState<PetMood>('happy');
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null);

  const lvl = getLevelInfo(progress.xp);
  const ownedSet = useMemo(() => new Set(progress.ownedItemIds), [progress.ownedItemIds]);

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
      setFeedbackMsg({ type: 'ok', text: `Đã trang bị "${item.nameVi}" cho đội hình của bạn!` });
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

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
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
            Quay lại Adventure Hub
          </button>
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900">
            Xưởng Nhân Vật, Thú Cưng & Túi Đồ
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-semibold max-w-3xl">
            Tùy chỉnh nhân vật Chibi 3D, trang phục, mũ, kính, phụ kiện và thú cưng đồng hành bằng Vàng kiếm được từ học tập (100% miễn phí, không giao dịch tiền thật, không khóa nội dung học).
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="px-4 py-2.5 rounded-2xl bg-amber-50 border-2 border-amber-200 flex items-center gap-4 text-sm font-extrabold tabular-nums">
            <span className="flex items-center gap-1.5 text-amber-700">
              <Coins className="w-4 h-4 text-amber-500" />
              {progress.gold} Vàng
            </span>
            <span className="flex items-center gap-1.5 text-purple-700">
              <Gem className="w-4 h-4 text-purple-500" />
              {progress.gems} Ngọc
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hall-of-fame' });
            }}
            className="btn-3d btn-3d-gold px-4 py-2.5 text-xs whitespace-nowrap"
          >
            <Trophy className="w-4 h-4" />
            Đại sảnh vinh danh
          </button>
        </div>
      </div>

      {/* Live 3D Chibi & Companion Pet Showcase Stage */}
      <section className="quest-card p-6 bg-gradient-to-br from-sky-50 via-white to-purple-50">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 flex flex-wrap items-center justify-center lg:justify-start gap-5">
            <AvatarBadge
              avatarId={progress.avatarId}
              color={progress.avatarColor}
              loadout={progress.avatarLoadout}
              size={128}
              animated
            />
            <PetBadge
              petId={progress.petId}
              petAccessoryId={progress.petAccessoryId}
              size={104}
              mood={petMoodPreview}
              showSpeech
            />
            <div className="space-y-1 text-center sm:text-left">
              <div className="text-xs font-extrabold text-[#7C3AED]">
                LEVEL {lvl.level} · {lvl.titleVi.toUpperCase()}
              </div>
              <div className="text-2xl font-display font-extrabold text-slate-900">
                {AVATAR_CATALOG.find((a) => a.id === progress.avatarId)?.nameVi}
              </div>
              <div className="text-sm font-bold text-slate-600">
                Đồng hành: {PET_CATALOG.find((p) => p.id === progress.petId)?.nameVi}
              </div>
              <div className="text-xs font-semibold text-slate-500 tabular-nums">
                Đã sở hữu {progress.ownedItemIds.length}/{INVENTORY_CATALOG.length} vật phẩm
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            {/* Frame Color Picker */}
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold text-slate-600">Màu khung hào quang nhân vật:</div>
              <div className="flex flex-wrap items-center gap-2">
                {FRAME_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      updateAvatarAndPet({ avatarColor: c.hex });
                    }}
                    style={{ backgroundColor: c.hex }}
                    className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-transform cursor-pointer ${
                      progress.avatarColor === c.hex
                        ? 'border-slate-900 scale-110'
                        : 'border-white shadow-sm'
                    }`}
                    aria-label={`Chọn màu ${c.name}`}
                  >
                    {progress.avatarColor === c.hex && <Check className="w-5 h-5 text-white" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Pet Mood Tester (All 4 Animations) */}
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold text-slate-600">
                Thử biểu cảm & animation của thú cưng đồng hành:
              </div>
              <div className="flex flex-wrap gap-2">
                {PET_MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setPetMoodPreview(m.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                      petMoodPreview === m.id
                        ? 'bg-[#7C3AED] text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-purple-300'
                    }`}
                  >
                    {m.labelVi}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {feedbackMsg && (
        <div
          className={`p-3.5 rounded-2xl border-2 text-sm font-bold flex items-center justify-between gap-3 ${
            feedbackMsg.type === 'ok'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <span>{feedbackMsg.text}</span>
          <button
            type="button"
            onClick={() => setFeedbackMsg(null)}
            className="text-xs font-extrabold underline cursor-pointer shrink-0"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Studio Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-white rounded-2xl border-2 border-slate-200 w-fit">
        {(
          [
            { id: 'avatars', label: '6 Nhân vật Chibi', icon: <UserCheck className="w-4 h-4" /> },
            { id: 'customize', label: 'Trang phục, Mũ & Kính', icon: <Palette className="w-4 h-4" /> },
            { id: 'pets', label: '4 Thú cưng & Phụ kiện', icon: <Sparkles className="w-4 h-4" /> },
            { id: 'inventory', label: `Túi đồ (${ownedItemsList.length})`, icon: <Backpack className="w-4 h-4" /> },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              soundService.playClick();
              setStudioTab(tab.id);
            }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              studioTab === tab.id
                ? 'bg-[#0284C7] text-white'
                : 'text-slate-700 hover:bg-sky-50'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: 6 AVATARS */}
      {studioTab === 'avatars' && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {AVATAR_CATALOG.map((av) => {
            const active = progress.avatarId === av.id;
            return (
              <button
                key={av.id}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  updateAvatarAndPet({ avatarId: av.id });
                  setFeedbackMsg({ type: 'ok', text: `Đã đổi sang nhân vật ${av.nameVi}!` });
                }}
                className={`p-4 rounded-2xl border-2 text-left flex items-center gap-4 transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-50 border-[#0284C7] shadow-[0_5px_0_#38BDF8]'
                    : 'bg-white border-slate-200 hover:border-sky-300'
                }`}
              >
                <AvatarBadge
                  avatarId={av.id}
                  color={av.badgeColor}
                  loadout={progress.avatarLoadout}
                  size={74}
                />
                <div className="space-y-0.5 min-w-0">
                  <div className="font-display font-extrabold text-lg text-slate-900">{av.nameVi}</div>
                  <div className="text-xs font-bold text-[#0284C7]">
                    {av.name} · {active ? 'Đang chọn' : 'Miễn phí'}
                  </div>
                  <p className="text-xs font-medium text-slate-600">{av.descriptionVi}</p>
                </div>
              </button>
            );
          })}
        </section>
      )}

      {/* TAB 2: OUTFITS, HATS, GLASSES, ACCESSORIES */}
      {studioTab === 'customize' && (
        <section className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['hat', 'glasses', 'outfit', 'accessory'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setItemCategory(cat);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                  itemCategory === cat
                    ? 'bg-[#7C3AED] text-white'
                    : 'bg-white border-2 border-slate-200 text-slate-700 hover:border-purple-300'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
                  className={`p-4 rounded-2xl border-2 flex flex-col justify-between gap-4 ${
                    equipped
                      ? 'bg-emerald-50 border-emerald-500 shadow-[0_4px_0_#22C55E]'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex flex-col items-center text-center gap-2.5">
                    <AvatarBadge
                      avatarId={progress.avatarId}
                      color={progress.avatarColor}
                      loadout={previewLoadout}
                      size={82}
                    />
                    <div>
                      <div className="font-display font-extrabold text-base text-slate-900">
                        {item.nameVi}
                      </div>
                      <div className="text-[11px] font-bold text-slate-500">{item.nameEn}</div>
                      <p className="text-xs font-semibold text-slate-600 mt-1">{item.descriptionVi}</p>
                    </div>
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
                        {canAfford ? <Coins className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
                        Mở khóa · {item.costGold} Vàng
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: 4 PETS & PET ACCESSORIES */}
      {studioTab === 'pets' && (
        <section className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-xl font-display font-extrabold text-slate-900">
              Chọn Thú Cưng Đồng Hành (4 Pet — Miễn phí)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PET_CATALOG.map((pet) => {
                const active = progress.petId === pet.id;
                return (
                  <button
                    key={pet.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      updateAvatarAndPet({ petId: pet.id });
                      setPetMoodPreview('happy');
                      setFeedbackMsg({ type: 'ok', text: `${pet.nameVi} đã sẵn sàng đồng hành cùng bạn!` });
                    }}
                    className={`p-4 rounded-2xl border-2 text-center flex flex-col items-center gap-3 transition-all cursor-pointer ${
                      active
                        ? 'bg-emerald-50 border-emerald-500 shadow-[0_5px_0_#22C55E]'
                        : 'bg-white border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <PetBadge
                      petId={pet.id}
                      petAccessoryId={progress.petAccessoryId}
                      size={82}
                      mood={active ? petMoodPreview : 'idle'}
                    />
                    <div>
                      <div className="font-display font-extrabold text-lg text-slate-900">{pet.nameVi}</div>
                      <div className="text-xs font-bold text-emerald-700">{pet.name}</div>
                      <p className="text-xs font-medium text-slate-600 mt-1">{pet.descriptionVi}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl font-display font-extrabold text-slate-900">
              Phụ kiện cho Thú Cưng (Mở khóa bằng Vàng học tập)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {petAccessoryItems.map((item) => {
                const owned = ownedSet.has(item.id);
                const equipped = isEquipped(item);
                const canAfford = progress.gold >= item.costGold;
                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-2xl border-2 flex flex-col justify-between gap-3 ${
                      equipped
                        ? 'bg-emerald-50 border-emerald-500'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex flex-col items-center text-center gap-2">
                      <PetBadge
                        petId={progress.petId}
                        petAccessoryId={item.id}
                        size={76}
                        mood={equipped ? 'happy' : 'idle'}
                      />
                      <div className="font-display font-extrabold text-base text-slate-900">
                        {item.nameVi}
                      </div>
                      <p className="text-xs font-semibold text-slate-600">{item.descriptionVi}</p>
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
                      {equipped ? 'Đang đeo' : owned ? 'Đeo cho Pet' : `Mở khóa · ${item.costGold} Vàng`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: INVENTORY */}
      {studioTab === 'inventory' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-bold text-slate-700">
              Túi đồ của bạn đang có <span className="text-[#0284C7]">{ownedItemsList.length}</span> /{' '}
              {INVENTORY_CATALOG.length} vật phẩm. Nhấn vào từng vật phẩm để trang bị ngay!
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ownedItemsList.map((item) => {
              const equipped = isEquipped(item);
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border-2 flex flex-col justify-between gap-3 ${
                    equipped ? 'bg-sky-50 border-[#0284C7]' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="text-[11px] font-extrabold text-[#7C3AED]">
                      {CATEGORY_LABELS[item.category]}
                    </div>
                    <div className="font-display font-extrabold text-base text-slate-900">
                      {item.nameVi}
                    </div>
                    <p className="text-xs font-semibold text-slate-600">{item.descriptionVi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleItemAction(item)}
                    className={`btn-3d w-full py-2 text-xs whitespace-nowrap ${
                      equipped ? 'btn-3d-green' : 'btn-3d-surface'
                    }`}
                  >
                    {equipped ? 'Đang trang bị' : 'Trang bị'}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
