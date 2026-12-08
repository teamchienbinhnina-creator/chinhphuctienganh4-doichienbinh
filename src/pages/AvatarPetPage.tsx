import React from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import type { AppRoute } from '../types/curriculum';
import { AVATAR_CATALOG, PET_CATALOG } from '../data/assets';
import { useGame } from '../game-engine/GameContext';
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
];

export const AvatarPetPage: React.FC<AvatarPetPageProps> = ({ onNavigate }) => {
  const { progress, updateAvatarAndPet } = useGame();

  return (
    <div className="max-w-6xl mx-auto space-y-8">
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
          Tùy Chỉnh Nhân Vật & Thú Cưng Đồng Hành
        </h1>
        <p className="text-sm sm:text-base text-slate-600 font-semibold">
          Chọn nhân vật chiến binh, màu khung và thú cưng đồng hành của bạn (tất cả đều miễn phí và tự lưu trên thiết bị).
        </p>
      </div>

      {/* Preview Showcase */}
      <div className="quest-card p-6 flex flex-wrap items-center justify-between gap-6 bg-gradient-to-r from-sky-50 to-purple-50">
        <div className="flex items-center gap-4">
          <AvatarBadge avatarId={progress.avatarId} color={progress.avatarColor} size={88} />
          <PetBadge petId={progress.petId} size={76} mood="happy" />
          <div>
            <div className="text-xs font-extrabold text-[#7C3AED]">ĐỘI HÌNH HIỆN TẠI</div>
            <div className="text-2xl font-display font-extrabold text-slate-900">
              {AVATAR_CATALOG.find((a) => a.id === progress.avatarId)?.nameVi}
            </div>
            <div className="text-sm font-bold text-slate-600">
              Đồng hành: {PET_CATALOG.find((p) => p.id === progress.petId)?.nameVi}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-extrabold text-slate-600">Màu khung nhân vật:</div>
          <div className="flex items-center gap-2.5">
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
      </div>

      {/* Avatar Grid */}
      <section className="space-y-3">
        <h2 className="text-2xl font-display font-extrabold text-slate-900">Chọn nhân vật (6 Avatar)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {AVATAR_CATALOG.map((av) => {
            const active = progress.avatarId === av.id;
            return (
              <button
                key={av.id}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  updateAvatarAndPet({ avatarId: av.id });
                }}
                className={`p-4 rounded-2xl border-2 text-left flex items-center gap-4 transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-50 border-[#0284C7] shadow-[0_5px_0_#38BDF8]'
                    : 'bg-white border-slate-200 hover:border-sky-300'
                }`}
              >
                <AvatarBadge avatarId={av.id} color={av.badgeColor} size={68} />
                <div className="space-y-0.5">
                  <div className="font-display font-extrabold text-lg text-slate-900">{av.nameVi}</div>
                  <div className="text-xs font-bold text-[#0284C7]">{av.name}</div>
                  <p className="text-xs font-medium text-slate-600">{av.descriptionVi}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Pet Grid */}
      <section className="space-y-3">
        <h2 className="text-2xl font-display font-extrabold text-slate-900">Chọn thú cưng đồng hành (4 Pet)</h2>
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
                }}
                className={`p-4 rounded-2xl border-2 text-left flex flex-col items-center text-center gap-3 transition-all cursor-pointer ${
                  active
                    ? 'bg-emerald-50 border-emerald-500 shadow-[0_5px_0_#22C55E]'
                    : 'bg-white border-slate-200 hover:border-emerald-300'
                }`}
              >
                <PetBadge petId={pet.id} size={76} mood={active ? 'happy' : 'idle'} />
                <div>
                  <div className="font-display font-extrabold text-lg text-slate-900">{pet.nameVi}</div>
                  <div className="text-xs font-bold text-emerald-700">{pet.name}</div>
                  <p className="text-xs font-medium text-slate-600 mt-1">{pet.descriptionVi}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
