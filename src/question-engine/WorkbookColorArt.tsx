import React from 'react';

interface WorkbookArtProps {
  assetId: string;
  className?: string;
}

/**
 * Rich, child-friendly full-color SVG illustration library for the
 * Global Success Grade 4 Workbook (Bùi Văn Vinh) question bank.
 * Zero English answer text is rendered inside vocabulary/spelling test images.
 */

// Reusable colorful icon/scene wrapper
const ArtFrame: React.FC<{
  bg?: string;
  border?: string;
  className?: string;
  badge?: 'yes' | 'no';
  viewBox?: string;
  children: React.ReactNode;
}> = ({
  bg = 'from-sky-50 via-white to-indigo-50',
  border = 'border-sky-200',
  className = 'w-44 h-32',
  badge,
  viewBox = '0 0 180 130',
  children,
}) => (
  <div
    className={`relative inline-flex items-center justify-center rounded-2xl bg-gradient-to-br ${bg} border-2 ${border} shadow-sm overflow-hidden select-none ${className}`}
  >
    <svg viewBox={viewBox} className="w-full h-full" role="img" aria-label="Minh họa bài tập">
      {children}
    </svg>
    {badge === 'yes' && (
      <span
        className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-emerald-500 text-white font-black text-base flex items-center justify-center shadow-md ring-2 ring-white"
        aria-label="Có thể (Yes)"
      >
        ✓
      </span>
    )}
    {badge === 'no' && (
      <span
        className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-rose-500 text-white font-black text-base flex items-center justify-center shadow-md ring-2 ring-white"
        aria-label="Không thể (No)"
      >
        ✗
      </span>
    )}
  </div>
);

// Small colorful kid helper for SVG scenes
const KidHead: React.FC<{
  cx: number;
  cy: number;
  r?: number;
  hair?: string;
  skin?: string;
  girl?: boolean;
}> = ({ cx, cy, r = 13, hair = '#4A2C1D', skin = '#FCD5B5', girl = false }) => (
  <g>
    {girl && (
      <>
        <circle cx={cx - r - 2} cy={cy - 2} r={r * 0.45} fill={hair} />
        <circle cx={cx + r + 2} cy={cy - 2} r={r * 0.45} fill={hair} />
        <circle cx={cx - r} cy={cy - 4} r={2.5} fill="#F43F5E" />
        <circle cx={cx + r} cy={cy - 4} r={2.5} fill="#F43F5E" />
      </>
    )}
    <circle cx={cx} cy={cy} r={r} fill={skin} stroke="#D99B72" strokeWidth="1.2" />
    <path
      d={`M${cx - r} ${cy - 2} Q${cx} ${cy - r - 8} ${cx + r} ${cy - 2} Q${cx + r * 0.5} ${cy - r * 0.6} ${cx} ${cy - r * 0.5} Q${cx - r * 0.5} ${cy - r * 0.6} ${cx - r} ${cy - 2}Z`}
      fill={hair}
    />
    <circle cx={cx - 4.2} cy={cy + 1} r="1.7" fill="#1E293B" />
    <circle cx={cx + 4.2} cy={cy + 1} r="1.7" fill="#1E293B" />
    <circle cx={cx - 7.5} cy={cy + 3.5} r="2.2" fill="#FDA4AF" opacity="0.7" />
    <circle cx={cx + 7.5} cy={cy + 3.5} r="2.2" fill="#FDA4AF" opacity="0.7" />
    <path
      d={`M${cx - 3.5} ${cy + 5.5} Q${cx} ${cy + 9} ${cx + 3.5} ${cy + 5.5}`}
      fill="none"
      stroke="#BE123C"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </g>
);

// Colorful emoji-enhanced + geometric scene card for clean, vivid, unmistakable items
interface VividCardConfig {
  bg: string;
  border: string;
  accent: string;
  emoji: string;
  subEmoji?: string;
  badge?: 'yes' | 'no';
  caption?: string;
}

const VIVID_CARDS: Record<string, VividCardConfig> = {
  // Starter & Unit 1-5
  'wb-morning': { bg: 'from-amber-100 via-yellow-50 to-sky-100', border: 'border-amber-300', accent: '#F59E0B', emoji: '🌅', subEmoji: '☀️' },
  'wb-students': { bg: 'from-sky-100 via-blue-50 to-indigo-100', border: 'border-sky-300', accent: '#0284C7', emoji: '🧑‍🎓', subEmoji: '🎒' },
  'wb-meet': { bg: 'from-emerald-100 via-teal-50 to-sky-100', border: 'border-emerald-300', accent: '#10B981', emoji: '🤝', subEmoji: '😊' },
  'wb-night': { bg: 'from-indigo-900 via-slate-800 to-blue-900', border: 'border-indigo-400', accent: '#818CF8', emoji: '🌙', subEmoji: '⭐' },
  'wb-goodbye': { bg: 'from-orange-100 via-amber-50 to-rose-100', border: 'border-orange-300', accent: '#F97316', emoji: '👋', subEmoji: '🎒' },
  'wb-late': { bg: 'from-rose-100 via-orange-50 to-amber-100', border: 'border-rose-300', accent: '#F43F5E', emoji: '🏃', subEmoji: '⏰' },
  'wb-hometown': { bg: 'from-lime-100 via-emerald-50 to-sky-100', border: 'border-emerald-300', accent: '#22C55E', emoji: '🏡', subEmoji: '🌳' },
  'wb-afternoon': { bg: 'from-orange-100 via-amber-100 to-yellow-50', border: 'border-amber-300', accent: '#F59E0B', emoji: '🌤️', subEmoji: '🕒' },
  'wb-tea': { bg: 'from-emerald-50 via-lime-50 to-amber-50', border: 'border-emerald-300', accent: '#16A34A', emoji: '🍵', subEmoji: '🌿' },
  'wb-letter': { bg: 'from-pink-50 via-rose-50 to-amber-50', border: 'border-rose-300', accent: '#E11D48', emoji: '✉️', subEmoji: '💌' },
  'wb-drum': { bg: 'from-red-50 via-amber-50 to-yellow-100', border: 'border-red-300', accent: '#DC2626', emoji: '🥁', subEmoji: '🎶' },
  'wb-ten': { bg: 'from-violet-100 via-fuchsia-50 to-pink-100', border: 'border-violet-300', accent: '#7C3AED', emoji: '🔟', subEmoji: '✨' },
  'wb-photo': { bg: 'from-sky-100 via-cyan-50 to-amber-50', border: 'border-sky-300', accent: '#0EA5E9', emoji: '🖼️', subEmoji: '👨‍👩‍👧‍👦' },
  'wb-bottle': { bg: 'from-cyan-100 via-sky-50 to-blue-100', border: 'border-cyan-300', accent: '#06B6D4', emoji: '🧴', subEmoji: '💧' },
  'wb-garden': { bg: 'from-green-100 via-emerald-50 to-lime-100', border: 'border-green-300', accent: '#16A34A', emoji: '🌻', subEmoji: '🌷' },
  'wb-september': { bg: 'from-orange-100 via-amber-50 to-yellow-100', border: 'border-orange-300', accent: '#EA580C', emoji: '🍂', subEmoji: '📅', caption: 'Tháng 9' },
  'wb-door': { bg: 'from-amber-100 via-orange-50 to-yellow-50', border: 'border-amber-400', accent: '#B45309', emoji: '🚪', subEmoji: '🔑' },
  'wb-dad': { bg: 'from-blue-100 via-sky-50 to-indigo-100', border: 'border-blue-300', accent: '#2563EB', emoji: '👨‍👧', subEmoji: '💙' },
  'wb-time': { bg: 'from-sky-100 via-indigo-50 to-blue-100', border: 'border-sky-300', accent: '#2563EB', emoji: '⏰', subEmoji: '🕒' },
  'wb-getup': { bg: 'from-yellow-100 via-amber-50 to-orange-100', border: 'border-amber-300', accent: '#F59E0B', emoji: '🛏️', subEmoji: '☀️' },
  'wb-dinner': { bg: 'from-orange-100 via-rose-50 to-amber-100', border: 'border-orange-300', accent: '#EA580C', emoji: '🍽️', subEmoji: '🍲' },
  'wb-gotoschool': { bg: 'from-sky-100 via-blue-50 to-yellow-50', border: 'border-sky-300', accent: '#0284C7', emoji: '🎒', subEmoji: '🏫' },
  'wb-washface': { bg: 'from-cyan-100 via-sky-50 to-blue-100', border: 'border-cyan-300', accent: '#0891B2', emoji: '🫧', subEmoji: '🚰' },
  'wb-takebath': { bg: 'from-sky-100 via-cyan-50 to-teal-100', border: 'border-cyan-300', accent: '#06B6D4', emoji: '🛁', subEmoji: '🧼' },
  'wb-football': { bg: 'from-emerald-100 via-green-50 to-lime-100', border: 'border-emerald-300', accent: '#16A34A', emoji: '⚽', subEmoji: '🥅' },
  'wb-school': { bg: 'from-amber-100 via-yellow-50 to-sky-100', border: 'border-amber-300', accent: '#D97706', emoji: '🏫', subEmoji: '🔔' },
  'wb-study': { bg: 'from-indigo-100 via-sky-50 to-blue-100', border: 'border-indigo-300', accent: '#4F46E5', emoji: '📖', subEmoji: '✏️' },
  'wb-home': { bg: 'from-orange-100 via-amber-50 to-emerald-50', border: 'border-orange-300', accent: '#EA580C', emoji: '🏠', subEmoji: '🌳' },
  'wb-today': { bg: 'from-rose-100 via-pink-50 to-amber-50', border: 'border-rose-300', accent: '#E11D48', emoji: '📅', subEmoji: '⭐' },
  'wb-week': { bg: 'from-blue-100 via-sky-50 to-indigo-100', border: 'border-blue-300', accent: '#2563EB', emoji: '🗓️', subEmoji: '7️⃣' },
  'wb-birthday': { bg: 'from-pink-100 via-rose-50 to-amber-100', border: 'border-pink-300', accent: '#EC4899', emoji: '🎂', subEmoji: '🎈' },
  'wb-milk': { bg: 'from-sky-100 via-blue-50 to-white', border: 'border-sky-300', accent: '#0284C7', emoji: '🥛', subEmoji: '🐄' },
  'wb-party': { bg: 'from-fuchsia-100 via-pink-50 to-yellow-100', border: 'border-fuchsia-300', accent: '#D946EF', emoji: '🎉', subEmoji: '🎊' },
  'wb-lemonade': { bg: 'from-yellow-100 via-lime-50 to-amber-100', border: 'border-yellow-400', accent: '#CA8A04', emoji: '🍋', subEmoji: '🥤' },
  'wb-june': { bg: 'from-amber-100 via-yellow-50 to-sky-100', border: 'border-amber-300', accent: '#F59E0B', emoji: '📆', subEmoji: '☀️', caption: 'Tháng 6' },
  'wb-chips': { bg: 'from-red-100 via-amber-50 to-yellow-100', border: 'border-red-300', accent: '#EF4444', emoji: '🍟', subEmoji: '😋' },
  'wb-volleyball': { bg: 'from-sky-100 via-amber-50 to-yellow-100', border: 'border-sky-300', accent: '#0284C7', emoji: '🏐', subEmoji: '🏖️' },
  'wb-tennis': { bg: 'from-lime-100 via-green-50 to-emerald-100', border: 'border-lime-400', accent: '#65A30D', emoji: '🎾', subEmoji: '🏃' },
  'wb-chess': { bg: 'from-slate-100 via-amber-50 to-stone-100', border: 'border-slate-300', accent: '#475569', emoji: '♟️', subEmoji: '👑' },
  'wb-piano': { bg: 'from-indigo-100 via-purple-50 to-pink-50', border: 'border-indigo-300', accent: '#6366F1', emoji: '🎹', subEmoji: '🎵' },
  'wb-guitar': { bg: 'from-amber-100 via-orange-50 to-yellow-50', border: 'border-amber-300', accent: '#D97706', emoji: '🎸', subEmoji: '🎶' },
  'wb-swim': { bg: 'from-cyan-100 via-sky-100 to-blue-100', border: 'border-cyan-400', accent: '#0891B2', emoji: '🏊', subEmoji: '🌊' },
  'wb-cake': { bg: 'from-pink-100 via-rose-50 to-amber-50', border: 'border-pink-300', accent: '#EC4899', emoji: '🎂', subEmoji: '🕯️' },
  'wb-rollerskate': { bg: 'from-fuchsia-100 via-pink-50 to-sky-100', border: 'border-fuchsia-300', accent: '#C026D3', emoji: '🛼', subEmoji: '⚡' },
  'wb-ridebike': { bg: 'from-emerald-100 via-sky-50 to-lime-100', border: 'border-emerald-300', accent: '#10B981', emoji: '🚴', subEmoji: '🌳' },

  // Unit 5 Grammar Ex 4 (✓/✗ ability cards)
  'wb-can-bike-yes': { bg: 'from-emerald-50 via-sky-50 to-lime-50', border: 'border-emerald-300', accent: '#10B981', emoji: '🚴', subEmoji: '🛣️', badge: 'yes' },
  'wb-can-swim-no': { bg: 'from-rose-50 via-sky-50 to-cyan-50', border: 'border-rose-300', accent: '#F43F5E', emoji: '🏊', subEmoji: '🌊', badge: 'no' },
  'wb-can-draw-yes': { bg: 'from-emerald-50 via-amber-50 to-yellow-50', border: 'border-emerald-300', accent: '#10B981', emoji: '🎨', subEmoji: '🖌️', badge: 'yes' },
  'wb-can-sing-no': { bg: 'from-rose-50 via-pink-50 to-purple-50', border: 'border-rose-300', accent: '#F43F5E', emoji: '🎤', subEmoji: '🎶', badge: 'no' },
  'wb-can-piano-yes': { bg: 'from-emerald-50 via-indigo-50 to-violet-50', border: 'border-emerald-300', accent: '#10B981', emoji: '🎹', subEmoji: '🎵', badge: 'yes' },
  'wb-can-badminton-yes': { bg: 'from-emerald-50 via-lime-50 to-sky-50', border: 'border-emerald-300', accent: '#10B981', emoji: '🏸', subEmoji: '🏃', badge: 'yes' },
  'wb-can-chess-yes': { bg: 'from-emerald-50 via-amber-50 to-stone-50', border: 'border-emerald-300', accent: '#10B981', emoji: '♟️', subEmoji: '👧👦', badge: 'yes' },
  'wb-can-cheetah-yes': { bg: 'from-emerald-50 via-orange-50 to-amber-50', border: 'border-emerald-300', accent: '#10B981', emoji: '🐆', subEmoji: '💨', badge: 'yes' },
  'wb-can-soccer-no': { bg: 'from-rose-50 via-green-50 to-emerald-50', border: 'border-rose-300', accent: '#F43F5E', emoji: '⚽', subEmoji: '👧', badge: 'no' },
  'wb-can-cook-yes': { bg: 'from-emerald-50 via-orange-50 to-amber-50', border: 'border-emerald-300', accent: '#10B981', emoji: '👩‍🍳', subEmoji: '🍳', badge: 'yes' },

  // Review 1 Ex 2 & Ex 3
  'wb-cinema': { bg: 'from-purple-100 via-indigo-50 to-rose-100', border: 'border-purple-300', accent: '#7C3AED', emoji: '🎬', subEmoji: '🍿' },
  'wb-present': { bg: 'from-rose-100 via-pink-50 to-amber-100', border: 'border-rose-300', accent: '#E11D48', emoji: '🎁', subEmoji: '🎀' },
  'wb-exam': { bg: 'from-sky-100 via-blue-50 to-indigo-100', border: 'border-sky-300', accent: '#0284C7', emoji: '📝', subEmoji: '✏️' },
  'wb-mouse': { bg: 'from-slate-100 via-amber-50 to-pink-50', border: 'border-slate-300', accent: '#64748B', emoji: '🐭', subEmoji: '🧀' },
  'wb-clock-1215': { bg: 'from-sky-100 via-cyan-50 to-blue-100', border: 'border-sky-300', accent: '#0284C7', emoji: '🕛', subEmoji: '12:15' },
  'wb-waterpark': { bg: 'from-cyan-100 via-sky-100 to-blue-100', border: 'border-cyan-400', accent: '#06B6D4', emoji: '🏊', subEmoji: '🎢' },
  'wb-hanoi': { bg: 'from-red-100 via-amber-50 to-emerald-100', border: 'border-red-300', accent: '#DC2626', emoji: '🏯', subEmoji: '🇻🇳' },
  'wb-birthday-girl': { bg: 'from-pink-100 via-rose-50 to-amber-100', border: 'border-pink-300', accent: '#EC4899', emoji: '🎂', subEmoji: '👧' },
  'wb-calendar': { bg: 'from-blue-100 via-sky-50 to-rose-50', border: 'border-blue-300', accent: '#2563EB', emoji: '📅', subEmoji: '🗓️' },
  'wb-halloween': { bg: 'from-orange-200 via-amber-100 to-purple-100', border: 'border-orange-400', accent: '#EA580C', emoji: '🎃', subEmoji: '🍬' },
  'wb-climbing': { bg: 'from-amber-100 via-orange-50 to-stone-100', border: 'border-amber-400', accent: '#B45309', emoji: '🧗', subEmoji: '⛰️' },
  'wb-stamps': { bg: 'from-sky-100 via-teal-50 to-amber-50', border: 'border-teal-300', accent: '#0D9488', emoji: '📮', subEmoji: '🔍' },
  'wb-shopping': { bg: 'from-pink-100 via-rose-50 to-amber-100', border: 'border-pink-300', accent: '#EC4899', emoji: '🛒', subEmoji: '🛍️' },
  'wb-origami': { bg: 'from-indigo-100 via-sky-50 to-pink-100', border: 'border-indigo-300', accent: '#4F46E5', emoji: '🦢', subEmoji: '📄' },
  'wb-skiing': { bg: 'from-cyan-100 via-sky-50 to-white', border: 'border-cyan-300', accent: '#0284C7', emoji: '⛷️', subEmoji: '❄️' },
  'wb-coins': { bg: 'from-yellow-100 via-amber-100 to-orange-50', border: 'border-amber-400', accent: '#D97706', emoji: '🪙', subEmoji: '💰' },
  'wb-kite': { bg: 'from-sky-100 via-cyan-50 to-emerald-100', border: 'border-sky-300', accent: '#0EA5E9', emoji: '🪁', subEmoji: '☁️' },
  'wb-camera': { bg: 'from-slate-100 via-sky-50 to-indigo-100', border: 'border-slate-300', accent: '#334155', emoji: '📷', subEmoji: '✨' },
  'wb-music-headphones': { bg: 'from-violet-100 via-fuchsia-50 to-pink-100', border: 'border-violet-300', accent: '#7C3AED', emoji: '🎧', subEmoji: '🎵' },

  // Units 6-10 & Review 2
  'wb-street': { bg: 'from-slate-100 via-sky-50 to-amber-50', border: 'border-slate-300', accent: '#475569', emoji: '🏙️', subEmoji: '🚗' },
  'wb-building': { bg: 'from-blue-100 via-sky-50 to-indigo-100', border: 'border-blue-300', accent: '#2563EB', emoji: '🏢', subEmoji: '🏫' },
  'wb-village': { bg: 'from-emerald-100 via-lime-50 to-amber-50', border: 'border-emerald-300', accent: '#16A34A', emoji: '🏡', subEmoji: '🌾' },
  'wb-mountain': { bg: 'from-sky-100 via-emerald-50 to-teal-100', border: 'border-teal-300', accent: '#0D9488', emoji: '⛰️', subEmoji: '🌲' },
  'wb-stream': { bg: 'from-cyan-100 via-sky-50 to-emerald-100', border: 'border-cyan-300', accent: '#0891B2', emoji: '🏞️', subEmoji: '💧' },
  'wb-road': { bg: 'from-amber-50 via-stone-100 to-emerald-50', border: 'border-stone-300', accent: '#57534E', emoji: '🛣️', subEmoji: '🌳' },
  'wb-timetable': { bg: 'from-sky-100 via-indigo-50 to-amber-50', border: 'border-sky-300', accent: '#0284C7', emoji: '📅', subEmoji: '📚' },
  'wb-maths': { bg: 'from-blue-100 via-indigo-50 to-cyan-100', border: 'border-blue-300', accent: '#2563EB', emoji: '🧮', subEmoji: '📐' },
  'wb-english': { bg: 'from-rose-100 via-sky-50 to-indigo-100', border: 'border-indigo-300', accent: '#4F46E5', emoji: '🔤', subEmoji: '📘' },
  'wb-art': { bg: 'from-pink-100 via-yellow-50 to-cyan-100', border: 'border-pink-300', accent: '#EC4899', emoji: '🎨', subEmoji: '🖌️' },
  'wb-music': { bg: 'from-violet-100 via-pink-50 to-amber-50', border: 'border-violet-300', accent: '#7C3AED', emoji: '🎵', subEmoji: '🎼' },
  'wb-biology': { bg: 'from-emerald-100 via-lime-50 to-teal-100', border: 'border-emerald-300', accent: '#059669', emoji: '🔬', subEmoji: '🧬' },
  'wb-geography': { bg: 'from-sky-100 via-emerald-50 to-blue-100', border: 'border-sky-300', accent: '#0284C7', emoji: '🌍', subEmoji: '🗺️' },
  'wb-history': { bg: 'from-amber-100 via-orange-50 to-yellow-100', border: 'border-amber-400', accent: '#B45309', emoji: '🏛️', subEmoji: '📜' },
  'wb-pe': { bg: 'from-green-100 via-lime-50 to-sky-100', border: 'border-green-300', accent: '#16A34A', emoji: '🏃', subEmoji: '⚽' },
  'wb-run': { bg: 'from-orange-100 via-amber-50 to-lime-100', border: 'border-orange-300', accent: '#EA580C', emoji: '🏃‍♂️', subEmoji: '💨' },
  'wb-teacher': { bg: 'from-indigo-100 via-sky-50 to-amber-50', border: 'border-indigo-300', accent: '#4F46E5', emoji: '👩‍🏫', subEmoji: '📋' },
  'wb-sports': { bg: 'from-emerald-100 via-sky-50 to-amber-100', border: 'border-emerald-300', accent: '#10B981', emoji: '🏅', subEmoji: '⚽' },
  'wb-plane': { bg: 'from-sky-100 via-blue-50 to-cyan-100', border: 'border-sky-300', accent: '#0284C7', emoji: '✈️', subEmoji: '☁️' },
  'wb-gym': { bg: 'from-orange-100 via-amber-50 to-sky-100', border: 'border-orange-300', accent: '#EA580C', emoji: '🤸', subEmoji: '🏀' },
  'wb-picture': { bg: 'from-pink-100 via-amber-50 to-sky-100', border: 'border-pink-300', accent: '#EC4899', emoji: '🖼️', subEmoji: '🌈' },
  'wb-basketball': { bg: 'from-orange-100 via-amber-100 to-yellow-50', border: 'border-orange-400', accent: '#EA580C', emoji: '🏀', subEmoji: '⛹️' },
  'wb-countryside': { bg: 'from-lime-100 via-emerald-50 to-sky-100', border: 'border-lime-400', accent: '#65A30D', emoji: '🌾', subEmoji: '🏡' },
  'wb-zoo': { bg: 'from-emerald-100 via-amber-50 to-lime-100', border: 'border-emerald-300', accent: '#16A34A', emoji: '🦒', subEmoji: '🦁' },
  'wb-campsite': { bg: 'from-emerald-100 via-teal-50 to-orange-100', border: 'border-emerald-400', accent: '#059669', emoji: '🏕️', subEmoji: '🔥' },
  'wb-beach': { bg: 'from-cyan-100 via-sky-50 to-amber-100', border: 'border-cyan-300', accent: '#0284C7', emoji: '🏖️', subEmoji: '🌊' },
  'wb-supermarket': { bg: 'from-rose-100 via-amber-50 to-emerald-100', border: 'border-rose-300', accent: '#E11D48', emoji: '🏪', subEmoji: '🛒' },
  'wb-library': { bg: 'from-amber-100 via-yellow-50 to-indigo-50', border: 'border-amber-300', accent: '#B45309', emoji: '📚', subEmoji: '🪑' },
  'wb-waterflowers': { bg: 'from-emerald-100 via-green-50 to-pink-100', border: 'border-emerald-300', accent: '#16A34A', emoji: '🌷', subEmoji: '🚿' },
  'wb-washhands': { bg: 'from-cyan-100 via-sky-50 to-blue-100', border: 'border-cyan-300', accent: '#0891B2', emoji: '🧼', subEmoji: '👐' },
  'wb-classroom': { bg: 'from-emerald-100 via-amber-50 to-sky-50', border: 'border-emerald-300', accent: '#15803D', emoji: '🏫', subEmoji: '🧑‍🏫' },
  'wb-lastnight': { bg: 'from-indigo-900 via-slate-800 to-violet-900', border: 'border-indigo-400', accent: '#818CF8', emoji: '🌙', subEmoji: '✨' },
  'wb-paint': { bg: 'from-pink-100 via-amber-50 to-sky-100', border: 'border-pink-300', accent: '#EC4899', emoji: '🎨', subEmoji: '🖼️' },
  'wb-puppet': { bg: 'from-fuchsia-100 via-amber-50 to-rose-100', border: 'border-fuchsia-300', accent: '#D946EF', emoji: '🧸', subEmoji: '✂️' },
  'wb-readbook': { bg: 'from-sky-100 via-indigo-50 to-amber-50', border: 'border-sky-300', accent: '#2563EB', emoji: '📖', subEmoji: '👧' },
  'wb-paperplane': { bg: 'from-sky-100 via-cyan-50 to-white', border: 'border-sky-300', accent: '#0284C7', emoji: '✈️', subEmoji: '📄' },
  'wb-video': { bg: 'from-indigo-100 via-sky-50 to-violet-100', border: 'border-indigo-300', accent: '#4F46E5', emoji: '📱', subEmoji: '▶️' },
  'wb-makekite': { bg: 'from-amber-100 via-sky-50 to-rose-100', border: 'border-amber-300', accent: '#F59E0B', emoji: '🪁', subEmoji: '✂️' },
  'wb-dictation': { bg: 'from-blue-100 via-sky-50 to-yellow-50', border: 'border-blue-300', accent: '#2563EB', emoji: '✍️', subEmoji: '📓' },
  'wb-paperhouse': { bg: 'from-orange-100 via-amber-50 to-yellow-100', border: 'border-orange-300', accent: '#EA580C', emoji: '🏠', subEmoji: '✂️' },
  'wb-paperboat': { bg: 'from-cyan-100 via-sky-50 to-blue-100', border: 'border-cyan-300', accent: '#0891B2', emoji: '⛵', subEmoji: '📄' },
  'wb-badminton': { bg: 'from-lime-100 via-emerald-50 to-sky-100', border: 'border-lime-400', accent: '#16A34A', emoji: '🏸', subEmoji: '✨' },
  'wb-computerroom': { bg: 'from-sky-100 via-indigo-50 to-blue-100', border: 'border-sky-300', accent: '#2563EB', emoji: '💻', subEmoji: '🖥️' },

  // Units 11-15 & Review 3
  'wb-hotel': { bg: 'from-amber-100 via-yellow-50 to-sky-100', border: 'border-amber-300', accent: '#D97706', emoji: '🏨', subEmoji: '⭐' },
  'wb-nurse': { bg: 'from-rose-100 via-pink-50 to-white', border: 'border-rose-300', accent: '#E11D48', emoji: '👩‍⚕️', subEmoji: '🩺' },
  'wb-farmer': { bg: 'from-lime-100 via-amber-50 to-emerald-100', border: 'border-lime-400', accent: '#65A30D', emoji: '👨‍🌾', subEmoji: '🌾' },
  'wb-gardener': { bg: 'from-emerald-100 via-green-50 to-pink-50', border: 'border-emerald-300', accent: '#16A34A', emoji: '🧑‍🌾', subEmoji: '🌺' },
  'wb-worker': { bg: 'from-amber-100 via-orange-50 to-sky-100', border: 'border-amber-400', accent: '#D97706', emoji: '👷', subEmoji: '🏭' },
  'wb-family': { bg: 'from-pink-100 via-amber-50 to-sky-100', border: 'border-pink-300', accent: '#EC4899', emoji: '👨‍👩‍👧‍👦', subEmoji: '❤️' },
  'wb-eyes': { bg: 'from-sky-100 via-blue-50 to-indigo-100', border: 'border-sky-300', accent: '#0284C7', emoji: '👀', subEmoji: '✨' },
  'wb-hair': { bg: 'from-amber-100 via-orange-50 to-pink-100', border: 'border-amber-300', accent: '#B45309', emoji: '💇‍♀️', subEmoji: '🎀' },
  'wb-face': { bg: 'from-rose-100 via-amber-50 to-yellow-50', border: 'border-rose-300', accent: '#F43F5E', emoji: '😊', subEmoji: '✨' },
  'wb-nose': { bg: 'from-orange-100 via-amber-50 to-rose-50', border: 'border-orange-300', accent: '#EA580C', emoji: '👃', subEmoji: '🌸' },
  'wb-hands': { bg: 'from-amber-100 via-yellow-50 to-orange-50', border: 'border-amber-300', accent: '#D97706', emoji: '🙌', subEmoji: '✋' },
  'wb-tall': { bg: 'from-sky-100 via-emerald-50 to-indigo-100', border: 'border-sky-300', accent: '#0284C7', emoji: '📏', subEmoji: '🧍' },
  'wb-dishes': { bg: 'from-cyan-100 via-sky-50 to-teal-100', border: 'border-cyan-300', accent: '#0891B2', emoji: '🍽️', subEmoji: '🫧' },
  'wb-clothes': { bg: 'from-pink-100 via-sky-50 to-amber-100', border: 'border-pink-300', accent: '#EC4899', emoji: '👕', subEmoji: '🧺' },
  'wb-books': { bg: 'from-indigo-100 via-amber-50 to-emerald-50', border: 'border-indigo-300', accent: '#4F46E5', emoji: '📚', subEmoji: '🔖' },
  'wb-housework': { bg: 'from-teal-100 via-cyan-50 to-sky-100', border: 'border-teal-300', accent: '#0D9488', emoji: '🧹', subEmoji: '🧽' },
  'wb-floor': { bg: 'from-amber-100 via-sky-50 to-cyan-100', border: 'border-amber-300', accent: '#D97706', emoji: '🪣', subEmoji: '🧹' },
  'wb-tv': { bg: 'from-indigo-100 via-sky-50 to-purple-100', border: 'border-indigo-300', accent: '#4F46E5', emoji: '📺', subEmoji: '🛋️' },
  'wb-swimmingpool': { bg: 'from-cyan-100 via-sky-100 to-blue-100', border: 'border-cyan-400', accent: '#0284C7', emoji: '🏊‍♀️', subEmoji: '💦' },
  'wb-bakery': { bg: 'from-amber-100 via-orange-50 to-yellow-100', border: 'border-amber-400', accent: '#D97706', emoji: '🥐', subEmoji: '🧁' },
  'wb-bookstore': { bg: 'from-indigo-100 via-amber-50 to-sky-100', border: 'border-indigo-300', accent: '#4F46E5', emoji: '📚', subEmoji: '🏪' },
  'wb-yoga': { bg: 'from-violet-100 via-pink-50 to-teal-100', border: 'border-violet-300', accent: '#7C3AED', emoji: '🧘‍♀️', subEmoji: '🌿' },
  'wb-carpenter': { bg: 'from-amber-100 via-orange-50 to-stone-100', border: 'border-amber-400', accent: '#B45309', emoji: '🪚', subEmoji: '🪵' },
  'wb-dentist': { bg: 'from-cyan-100 via-sky-50 to-white', border: 'border-cyan-300', accent: '#0891B2', emoji: '🦷', subEmoji: '👩‍⚕️' },
  'wb-engineer': { bg: 'from-yellow-100 via-sky-50 to-blue-100', border: 'border-yellow-400', accent: '#CA8A04', emoji: '👷‍♂️', subEmoji: '📐' },
  'wb-fireman': { bg: 'from-red-100 via-orange-50 to-amber-100', border: 'border-red-400', accent: '#DC2626', emoji: '👨‍🚒', subEmoji: '🚒' },
  'wb-postman': { bg: 'from-blue-100 via-sky-50 to-amber-50', border: 'border-blue-300', accent: '#2563EB', emoji: '📮', subEmoji: '✉️' },
  'wb-driver': { bg: 'from-sky-100 via-amber-50 to-emerald-100', border: 'border-sky-300', accent: '#0284C7', emoji: '🚐', subEmoji: '👨‍✈️' },
  'wb-hospital': { bg: 'from-rose-100 via-white to-sky-100', border: 'border-rose-300', accent: '#E11D48', emoji: '🏥', subEmoji: '➕' },
  'wb-airport': { bg: 'from-sky-100 via-blue-50 to-indigo-100', border: 'border-sky-400', accent: '#0284C7', emoji: '🛫', subEmoji: '🗼' },
  'wb-sweetshop': { bg: 'from-pink-100 via-rose-50 to-yellow-100', border: 'border-pink-300', accent: '#EC4899', emoji: '🍭', subEmoji: '🍬' },
  'wb-bank': { bg: 'from-emerald-100 via-amber-50 to-slate-100', border: 'border-emerald-400', accent: '#059669', emoji: '🏦', subEmoji: '💵' },
  'wb-greengrocers': { bg: 'from-green-100 via-lime-50 to-orange-100', border: 'border-green-400', accent: '#16A34A', emoji: '🥦', subEmoji: '🍅' },
  'wb-church': { bg: 'from-sky-100 via-amber-50 to-stone-100', border: 'border-amber-300', accent: '#B45309', emoji: '⛪', subEmoji: '🔔' },
  'wb-pharmacy': { bg: 'from-emerald-100 via-teal-50 to-white', border: 'border-emerald-300', accent: '#10B981', emoji: '💊', subEmoji: '⚕️' },
  'wb-homework': { bg: 'from-indigo-100 via-sky-50 to-amber-50', border: 'border-indigo-300', accent: '#4F46E5', emoji: '✍️', subEmoji: '📚' },
  'wb-cook': { bg: 'from-orange-100 via-amber-50 to-rose-100', border: 'border-orange-300', accent: '#EA580C', emoji: '👩‍🍳', subEmoji: '🍲' },
  'wb-gotobed': { bg: 'from-indigo-900 via-blue-900 to-slate-800', border: 'border-indigo-400', accent: '#818CF8', emoji: '🛌', subEmoji: '🌙' },
  'wb-brushteeth': { bg: 'from-cyan-100 via-sky-50 to-white', border: 'border-cyan-300', accent: '#0891B2', emoji: '🪥', subEmoji: '😁' },
  'wb-talkfriends': { bg: 'from-amber-100 via-pink-50 to-sky-100', border: 'border-amber-300', accent: '#F59E0B', emoji: '🗣️', subEmoji: '👯' },

  // Units 16-20 & Review 4
  'wb-chicken': { bg: 'from-amber-100 via-orange-50 to-yellow-100', border: 'border-amber-400', accent: '#D97706', emoji: '🍗', subEmoji: '🍽️' },
  'wb-bread': { bg: 'from-amber-100 via-yellow-50 to-orange-100', border: 'border-amber-400', accent: '#B45309', emoji: '🍞', subEmoji: '🥖' },
  'wb-sunny': { bg: 'from-yellow-100 via-amber-100 to-sky-100', border: 'border-amber-400', accent: '#F59E0B', emoji: '☀️', subEmoji: '🌻' },
  'wb-windy': { bg: 'from-cyan-100 via-sky-50 to-teal-100', border: 'border-cyan-300', accent: '#0891B2', emoji: '🌬️', subEmoji: '🍃' },
  'wb-rainy': { bg: 'from-slate-200 via-sky-100 to-blue-100', border: 'border-sky-400', accent: '#0284C7', emoji: '🌧️', subEmoji: '☂️' },
  'wb-cloudy': { bg: 'from-sky-100 via-slate-100 to-blue-50', border: 'border-sky-300', accent: '#64748B', emoji: '☁️', subEmoji: '⛅' },
  'wb-city': { bg: 'from-sky-100 via-indigo-50 to-amber-50', border: 'border-sky-300', accent: '#2563EB', emoji: '🏙️', subEmoji: '🚌' },
  'wb-shop': { bg: 'from-rose-100 via-amber-50 to-sky-100', border: 'border-rose-300', accent: '#E11D48', emoji: '🏪', subEmoji: '🛍️' },
  'wb-gift': { bg: 'from-pink-100 via-rose-50 to-amber-100', border: 'border-pink-300', accent: '#EC4899', emoji: '🎁', subEmoji: '✨' },
  'wb-pet': { bg: 'from-amber-100 via-orange-50 to-pink-50', border: 'border-amber-300', accent: '#D97706', emoji: '🐶', subEmoji: '🐱' },
  'wb-ball': { bg: 'from-emerald-100 via-sky-50 to-amber-100', border: 'border-emerald-300', accent: '#10B981', emoji: '⚽', subEmoji: '🏀' },
  'wb-doll': { bg: 'from-pink-100 via-fuchsia-50 to-rose-100', border: 'border-pink-300', accent: '#EC4899', emoji: '🪆', subEmoji: '🎀' },
  'wb-icecream': { bg: 'from-pink-100 via-amber-50 to-sky-100', border: 'border-pink-300', accent: '#F43F5E', emoji: '🍦', subEmoji: '🍓' },
  'wb-bag': { bg: 'from-blue-100 via-indigo-50 to-amber-100', border: 'border-blue-300', accent: '#2563EB', emoji: '🎒', subEmoji: '👜' },
  'wb-lion': { bg: 'from-amber-100 via-orange-100 to-yellow-50', border: 'border-amber-400', accent: '#D97706', emoji: '🦁', subEmoji: '🌿' },
  'wb-hippo': { bg: 'from-purple-100 via-sky-50 to-cyan-100', border: 'border-purple-300', accent: '#7C3AED', emoji: '🦛', subEmoji: '💧' },
  'wb-giraffe': { bg: 'from-yellow-100 via-amber-50 to-lime-100', border: 'border-amber-400', accent: '#CA8A04', emoji: '🦒', subEmoji: '🌳' },
  'wb-bird': { bg: 'from-sky-100 via-cyan-50 to-emerald-50', border: 'border-sky-300', accent: '#0EA5E9', emoji: '🐦', subEmoji: '🎶' },
  'wb-peacock': { bg: 'from-teal-100 via-emerald-50 to-blue-100', border: 'border-teal-400', accent: '#0D9488', emoji: '🦚', subEmoji: '✨' },
  'wb-summer': { bg: 'from-yellow-100 via-amber-100 to-cyan-100', border: 'border-amber-400', accent: '#F59E0B', emoji: '🌞', subEmoji: '🏖️' },
  'wb-tent': { bg: 'from-emerald-100 via-orange-50 to-amber-100', border: 'border-emerald-400', accent: '#059669', emoji: '⛺', subEmoji: '🌲' },
  'wb-sing': { bg: 'from-pink-100 via-violet-50 to-sky-100', border: 'border-pink-300', accent: '#EC4899', emoji: '🎤', subEmoji: '🎶' },
  'wb-email': { bg: 'from-sky-100 via-blue-50 to-indigo-100', border: 'border-sky-300', accent: '#2563EB', emoji: '📧', subEmoji: '💻' },
  'wb-polarbear': { bg: 'from-cyan-100 via-sky-50 to-white', border: 'border-cyan-300', accent: '#0284C7', emoji: '🐻‍❄️', subEmoji: '🧊' },
  'wb-penguin': { bg: 'from-sky-100 via-blue-50 to-cyan-100', border: 'border-sky-300', accent: '#0284C7', emoji: '🐧', subEmoji: '❄️' },
  'wb-tiger': { bg: 'from-orange-100 via-amber-100 to-lime-100', border: 'border-orange-400', accent: '#EA580C', emoji: '🐯', subEmoji: '🌿' },
  'wb-monkey': { bg: 'from-lime-100 via-amber-50 to-emerald-100', border: 'border-lime-400', accent: '#65A30D', emoji: '🐒', subEmoji: '🍌' },
  'wb-snake': { bg: 'from-green-100 via-emerald-50 to-lime-100', border: 'border-green-400', accent: '#16A34A', emoji: '🐍', subEmoji: '🌿' },
  'wb-bat': { bg: 'from-indigo-900 via-purple-900 to-slate-800', border: 'border-purple-400', accent: '#A855F7', emoji: '🦇', subEmoji: '🌙' },
  'wb-ostrich': { bg: 'from-amber-100 via-yellow-50 to-orange-100', border: 'border-amber-400', accent: '#D97706', emoji: '🦩', subEmoji: '🌾' },

  // Review 4 Ex 2 Clothes
  'wb-dress': { bg: 'from-pink-100 via-rose-50 to-fuchsia-100', border: 'border-pink-300', accent: '#EC4899', emoji: '👗', subEmoji: '✨' },
  'wb-coat': { bg: 'from-amber-100 via-orange-50 to-stone-100', border: 'border-amber-400', accent: '#B45309', emoji: '🧥', subEmoji: '❄️' },
  'wb-shoes': { bg: 'from-sky-100 via-blue-50 to-indigo-100', border: 'border-sky-300', accent: '#2563EB', emoji: '👟', subEmoji: '⚡' },
  'wb-tshirt': { bg: 'from-emerald-100 via-teal-50 to-sky-100', border: 'border-emerald-300', accent: '#10B981', emoji: '👕', subEmoji: '⭐' },
  'wb-skirt': { bg: 'from-rose-100 via-pink-50 to-purple-100', border: 'border-rose-300', accent: '#E11D48', emoji: '🩰', subEmoji: '🎀' },
  'wb-shorts': { bg: 'from-sky-100 via-amber-50 to-cyan-100', border: 'border-sky-300', accent: '#0284C7', emoji: '🩳', subEmoji: '☀️' },
  'wb-socks': { bg: 'from-orange-100 via-yellow-50 to-pink-100', border: 'border-orange-300', accent: '#F97316', emoji: '🧦', subEmoji: '🌈' },
  'wb-trousers': { bg: 'from-indigo-100 via-blue-50 to-slate-100', border: 'border-indigo-300', accent: '#3730A3', emoji: '👖', subEmoji: '✨' },
  'wb-scarf': { bg: 'from-red-100 via-rose-50 to-amber-100', border: 'border-red-300', accent: '#DC2626', emoji: '🧣', subEmoji: '❄️' },
  'wb-glasses': { bg: 'from-sky-100 via-indigo-50 to-violet-100', border: 'border-indigo-300', accent: '#4F46E5', emoji: '👓', subEmoji: '✨' },

  // Review 4 Ex 3 Animals
  'wb-camel': { bg: 'from-amber-100 via-yellow-100 to-orange-100', border: 'border-amber-400', accent: '#D97706', emoji: '🐪', subEmoji: '🏜️' },
  'wb-crocodile': { bg: 'from-emerald-100 via-green-100 to-cyan-100', border: 'border-emerald-400', accent: '#15803D', emoji: '🐊', subEmoji: '💧' },
  'wb-dolphin': { bg: 'from-cyan-100 via-sky-100 to-blue-100', border: 'border-cyan-400', accent: '#0284C7', emoji: '🐬', subEmoji: '🌊' },
  'wb-elephant': { bg: 'from-sky-100 via-indigo-50 to-emerald-100', border: 'border-sky-300', accent: '#475569', emoji: '🐘', subEmoji: '🌿' },
  'wb-horse': { bg: 'from-amber-100 via-orange-50 to-lime-100', border: 'border-amber-400', accent: '#B45309', emoji: '🐴', subEmoji: '🌾' },
  'wb-kangaroo': { bg: 'from-orange-100 via-amber-100 to-yellow-50', border: 'border-orange-400', accent: '#EA580C', emoji: '🦘', subEmoji: '🇦🇺' },
  'wb-octopus': { bg: 'from-purple-100 via-fuchsia-50 to-cyan-100', border: 'border-purple-300', accent: '#9333EA', emoji: '🐙', subEmoji: '🌊' },
  'wb-panda': { bg: 'from-emerald-100 via-lime-50 to-white', border: 'border-emerald-400', accent: '#16A34A', emoji: '🐼', subEmoji: '🎋' },

  // Review 4 Ex 6 Actions
  'wb-act-listen': { bg: 'from-violet-100 via-pink-50 to-sky-100', border: 'border-violet-300', accent: '#7C3AED', emoji: '🎧', subEmoji: '🎵' },
  'wb-act-piano': { bg: 'from-indigo-100 via-purple-50 to-pink-100', border: 'border-indigo-300', accent: '#4F46E5', emoji: '🎹', subEmoji: '👧' },
  'wb-act-bike': { bg: 'from-emerald-100 via-sky-50 to-lime-100', border: 'border-emerald-300', accent: '#10B981', emoji: '🚴‍♂️', subEmoji: '🌳' },
  'wb-act-draw': { bg: 'from-pink-100 via-amber-50 to-yellow-100', border: 'border-pink-300', accent: '#EC4899', emoji: '🎨', subEmoji: '👧' },
  'wb-act-read': { bg: 'from-sky-100 via-blue-50 to-amber-50', border: 'border-sky-300', accent: '#2563EB', emoji: '📖', subEmoji: '👦' },
  'wb-act-cleanfloor': { bg: 'from-cyan-100 via-teal-50 to-emerald-100', border: 'border-teal-300', accent: '#0D9488', emoji: '🧹', subEmoji: '🪣' },
  'wb-act-homework': { bg: 'from-indigo-100 via-amber-50 to-sky-50', border: 'border-indigo-300', accent: '#4F46E5', emoji: '✍️', subEmoji: '💡' },
  'wb-act-watchtv': { bg: 'from-purple-100 via-indigo-50 to-sky-100', border: 'border-purple-300', accent: '#7C3AED', emoji: '📺', subEmoji: '👨‍👩‍👦' },
  'wb-act-dance': { bg: 'from-fuchsia-100 via-pink-50 to-amber-100', border: 'border-fuchsia-300', accent: '#D946EF', emoji: '💃', subEmoji: '🎶' },
  'wb-act-cook': { bg: 'from-orange-100 via-amber-50 to-rose-100', border: 'border-orange-300', accent: '#EA580C', emoji: '👩‍🍳', subEmoji: '🍳' },
};

// Custom crisp vector illustrations (Flags, Landmarks, Prepositions, Clothes, Complex Scenes)
const CUSTOM_VECTOR_IDS = new Set([
  // Flags
  'wb-flag-vietnam',
  'wb-flag-england',
  'wb-flag-america',
  'wb-flag-japan',
  'wb-flag-thailand',
  'wb-flag-malaysia',
  'wb-flag-australia',
  'wb-flag-canada',
  'wb-flag-china',
  'wb-flag-france',
  'wb-flag-singapore',
  // World Landmarks (Review 1 Ex 1)
  'wb-lm-liberty',
  'wb-lm-petronas',
  'wb-lm-greatwall',
  'wb-lm-opera',
  'wb-lm-eiffel',
  'wb-lm-bigben',
  'wb-lm-pagoda',
  'wb-lm-fuji',
  // Review 4 Ex 5 Prepositions of Place (10 exact colorful scenes)
  'wb-prep-bird-in-cage',
  'wb-prep-dog-under-desk',
  'wb-prep-wolf-behind-tree',
  'wb-prep-dog-next-house',
  'wb-prep-cat-in-box',
  'wb-prep-cat-on-desk',
  'wb-prep-eggs-in-basket',
  'wb-prep-ball-in-box',
  'wb-prep-cat-on-armchair',
  'wb-prep-kite-under-sofa',
  // Rich Reading/Visual Scenes
  'wb-scene-u8-timetable',
  'wb-scene-u18-catalogue',
  'wb-scene-u20-park',
  'wb-scene-r1-t1',
  'wb-scene-r1-t2',
  'wb-scene-r2-t1',
]);

export function hasWorkbookArt(assetId: string): boolean {
  return CUSTOM_VECTOR_IDS.has(assetId) || Boolean(VIVID_CARDS[assetId]);
}

export const WorkbookColorArt: React.FC<WorkbookArtProps> = ({ assetId, className }) => {
  // 1. FLAGS
  if (assetId === 'wb-flag-vietnam') {
    return (
      <ArtFrame bg="from-sky-50 to-amber-50" border="border-red-200" className={className}>
        <rect x="20" y="18" width="140" height="94" rx="8" fill="#DA251D" stroke="#991B1B" strokeWidth="2" />
        <polygon
          points="90,36 96.5,56 117.5,56 100.5,68 107,88 90,76 73,88 79.5,68 62.5,56 83.5,56"
          fill="#FFDE00"
        />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-flag-england') {
    return (
      <ArtFrame bg="from-blue-50 to-red-50" border="border-blue-200" className={className}>
        <rect x="20" y="18" width="140" height="94" rx="8" fill="#012169" stroke="#1E3A8A" strokeWidth="2" />
        <line x1="20" y1="18" x2="160" y2="112" stroke="#FFFFFF" strokeWidth="16" />
        <line x1="160" y1="18" x2="20" y2="112" stroke="#FFFFFF" strokeWidth="16" />
        <line x1="20" y1="18" x2="160" y2="112" stroke="#C8102E" strokeWidth="7" />
        <line x1="160" y1="18" x2="20" y2="112" stroke="#C8102E" strokeWidth="7" />
        <rect x="78" y="18" width="24" height="94" fill="#FFFFFF" />
        <rect x="20" y="53" width="140" height="24" fill="#FFFFFF" />
        <rect x="83" y="18" width="14" height="94" fill="#C8102E" />
        <rect x="20" y="58" width="140" height="14" fill="#C8102E" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-flag-america') {
    return (
      <ArtFrame bg="from-blue-50 to-rose-50" border="border-blue-200" className={className}>
        <rect x="20" y="18" width="140" height="94" rx="8" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2" />
        {[0, 2, 4, 6, 8, 10, 12].map((i) => (
          <rect key={i} x="20" y={18 + i * (94 / 13)} width="140" height={94 / 13} fill="#B22234" />
        ))}
        <rect x="20" y="18" width="60" height="51" fill="#3C3B6E" />
        {[28, 40, 52, 64, 72].map((x, ix) =>
          [26, 36, 46, 56].map((y, iy) => (
            <circle key={`${ix}-${iy}`} cx={x} cy={y} r="1.8" fill="#FFFFFF" />
          ))
        )}
      </ArtFrame>
    );
  }
  if (assetId === 'wb-flag-japan') {
    return (
      <ArtFrame bg="from-rose-50 to-slate-50" border="border-rose-200" className={className}>
        <rect x="20" y="18" width="140" height="94" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
        <circle cx="90" cy="65" r="26" fill="#BC002D" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-flag-thailand') {
    return (
      <ArtFrame bg="from-blue-50 to-rose-50" border="border-blue-200" className={className}>
        <rect x="20" y="18" width="140" height="94" rx="8" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
        <rect x="20" y="18" width="140" height="16" fill="#A51931" />
        <rect x="20" y="49" width="140" height="32" fill="#2D2A4A" />
        <rect x="20" y="96" width="140" height="16" fill="#A51931" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-flag-malaysia') {
    return (
      <ArtFrame bg="from-amber-50 to-blue-50" border="border-blue-200" className={className}>
        <rect x="20" y="18" width="140" height="94" rx="8" fill="#FFFFFF" stroke="#1E3A8A" strokeWidth="2" />
        {[0, 2, 4, 6, 8, 10, 12].map((i) => (
          <rect key={i} x="20" y={18 + i * (94 / 14)} width="140" height={94 / 14} fill="#CC0001" />
        ))}
        <rect x="20" y="18" width="70" height="53" fill="#010066" />
        <circle cx="48" cy="44" r="14" fill="#FFCC00" />
        <circle cx="53" cy="44" r="11.5" fill="#010066" />
        <polygon points="68,35 70,41 76,41 71,45 73,51 68,47 63,51 65,45 60,41 66,41" fill="#FFCC00" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-flag-australia') {
    return (
      <ArtFrame bg="from-blue-50 to-sky-50" border="border-blue-200" className={className}>
        <rect x="20" y="18" width="140" height="94" rx="8" fill="#00008B" stroke="#1E3A8A" strokeWidth="2" />
        <rect x="20" y="18" width="62" height="44" fill="#012169" />
        <line x1="20" y1="18" x2="82" y2="62" stroke="#FFF" strokeWidth="6" />
        <line x1="82" y1="18" x2="20" y2="62" stroke="#FFF" strokeWidth="6" />
        <rect x="46" y="18" width="10" height="44" fill="#FFF" />
        <rect x="20" y="35" width="62" height="10" fill="#FFF" />
        <rect x="48" y="18" width="6" height="44" fill="#C8102E" />
        <rect x="20" y="37" width="62" height="6" fill="#C8102E" />
        <polygon points="52,78 55,85 62,85 56,89 58,96 52,92 46,96 48,89 42,85 49,85" fill="#FFFFFF" />
        {[
          [125, 34],
          [142, 54],
          [116, 62],
          [130, 88],
          [138, 68],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r={idx === 4 ? 2.5 : 4.2} fill="#FFFFFF" />
        ))}
      </ArtFrame>
    );
  }
  if (assetId === 'wb-flag-canada') {
    return (
      <ArtFrame bg="from-red-50 to-white" border="border-red-200" className={className}>
        <rect x="20" y="18" width="140" height="94" rx="8" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2" />
        <rect x="20" y="18" width="35" height="94" fill="#FF0000" />
        <rect x="125" y="18" width="35" height="94" fill="#FF0000" />
        <path
          d="M90 36 L94 48 L104 45 L99 56 L108 60 L100 68 L103 74 L92 73 L92 86 L88 86 L88 73 L77 74 L80 68 L72 60 L81 56 L76 45 L86 48 Z"
          fill="#FF0000"
        />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-flag-china') {
    return (
      <ArtFrame bg="from-red-50 to-amber-50" border="border-red-200" className={className}>
        <rect x="20" y="18" width="140" height="94" rx="8" fill="#DE2910" stroke="#991B1B" strokeWidth="2" />
        <polygon points="46,32 49,42 59,42 51,48 54,58 46,52 38,58 41,48 33,42 43,42" fill="#FFDE00" />
        {[
          [66, 28],
          [73, 37],
          [73, 49],
          [66, 58],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.5" fill="#FFDE00" />
        ))}
      </ArtFrame>
    );
  }
  if (assetId === 'wb-flag-france') {
    return (
      <ArtFrame bg="from-blue-50 to-rose-50" border="border-blue-200" className={className}>
        <rect x="20" y="18" width="47" height="94" rx="4" fill="#0055A4" />
        <rect x="67" y="18" width="46" height="94" fill="#FFFFFF" />
        <rect x="113" y="18" width="47" height="94" rx="4" fill="#EF4135" />
        <rect x="20" y="18" width="140" height="94" rx="8" fill="none" stroke="#94A3B8" strokeWidth="2" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-flag-singapore') {
    return (
      <ArtFrame bg="from-rose-50 to-white" border="border-rose-200" className={className}>
        <rect x="20" y="18" width="140" height="47" fill="#EF3340" />
        <rect x="20" y="65" width="140" height="47" fill="#FFFFFF" />
        <rect x="20" y="18" width="140" height="94" rx="8" fill="none" stroke="#CBD5E1" strokeWidth="2" />
        <circle cx="48" cy="41" r="14" fill="#FFFFFF" />
        <circle cx="53" cy="41" r="12" fill="#EF3340" />
        {[
          [68, 32],
          [76, 39],
          [73, 49],
          [63, 49],
          [60, 39],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.6" fill="#FFFFFF" />
        ))}
      </ArtFrame>
    );
  }

  // 2. WORLD LANDMARKS (Review 1 Ex 1 — vivid colorful landmarks)
  if (assetId === 'wb-lm-liberty') {
    return (
      <ArtFrame bg="from-sky-200 via-cyan-50 to-amber-50" border="border-teal-300" className={className}>
        <rect x="0" y="102" width="180" height="28" fill="#38BDF8" />
        <rect x="68" y="88" width="44" height="18" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
        <path d="M76 88 L82 46 L98 46 L104 88 Z" fill="#2DD4BF" stroke="#0F766E" strokeWidth="1.8" />
        <circle cx="90" cy="39" r="8" fill="#5EEAD4" stroke="#0F766E" strokeWidth="1.6" />
        {/* Crown spikes */}
        {[-12, -6, 0, 6, 12].map((dx, i) => (
          <line key={i} x1={90 + dx * 0.5} y1="33" x2={90 + dx} y2="24" stroke="#0F766E" strokeWidth="2" />
        ))}
        {/* Raised torch */}
        <line x1="98" y1="52" x2="115" y2="24" stroke="#0F766E" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="117" cy="18" rx="5" ry="7" fill="#F59E0B" />
        <ellipse cx="117" cy="19" rx="2.5" ry="4" fill="#FEF08A" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-lm-petronas') {
    return (
      <ArtFrame bg="from-sky-200 via-blue-50 to-emerald-50" border="border-sky-300" className={className}>
        <rect x="0" y="108" width="180" height="22" fill="#4ADE80" />
        {/* Two sleek silver-blue twin towers */}
        {[58, 102].map((x, idx) => (
          <g key={idx}>
            <rect x={x} y="40" width="20" height="68" rx="3" fill="#94A3B8" stroke="#334155" strokeWidth="1.5" />
            <rect x={x + 3} y="24" width="14" height="20" rx="2" fill="#CBD5E1" stroke="#334155" strokeWidth="1.4" />
            <line x1={x + 10} y1="10" x2={x + 10} y2="24" stroke="#334155" strokeWidth="2.5" />
            {[48, 58, 68, 78, 88, 98].map((y) => (
              <line key={y} x1={x + 2} y1={y} x2={x + 18} y2={y} stroke="#E2E8F0" strokeWidth="2" />
            ))}
          </g>
        ))}
        {/* Skybridge */}
        <rect x="78" y="62" width="24" height="7" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-lm-greatwall') {
    return (
      <ArtFrame bg="from-sky-200 via-emerald-50 to-amber-50" border="border-emerald-300" className={className}>
        <path d="M0 115 Q50 55 110 75 Q150 90 180 55 L180 130 L0 130 Z" fill="#4ADE80" />
        <path d="M12 112 Q65 68 125 82 Q155 88 175 64" fill="none" stroke="#D6D3D1" strokeWidth="16" strokeLinecap="round" />
        <path d="M12 112 Q65 68 125 82 Q155 88 175 64" fill="none" stroke="#78716C" strokeWidth="2" strokeDasharray="6 4" />
        {/* Watchtower */}
        <rect x="72" y="42" width="28" height="28" fill="#E7E5E4" stroke="#57534E" strokeWidth="1.8" />
        <polygon points="68,42 86,28 104,42" fill="#B45309" />
        <rect x="82" y="54" width="8" height="10" rx="3" fill="#44403C" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-lm-opera') {
    return (
      <ArtFrame bg="from-sky-200 via-cyan-50 to-blue-100" border="border-cyan-300" className={className}>
        <rect x="0" y="96" width="180" height="34" fill="#0284C7" />
        <rect x="20" y="88" width="140" height="10" rx="2" fill="#E2E8F0" />
        {/* Iconic white sails */}
        <path d="M30 88 Q42 36 74 88 Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.6" />
        <path d="M58 88 Q82 20 112 88 Z" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.6" />
        <path d="M98 88 Q122 36 146 88 Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.6" />
        <circle cx="150" cy="24" r="10" fill="#FDE047" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-lm-eiffel') {
    return (
      <ArtFrame bg="from-sky-200 via-pink-50 to-amber-50" border="border-amber-300" className={className}>
        <rect x="0" y="108" width="180" height="22" fill="#86EFAC" />
        <path d="M90 14 L84 52 L66 108 L78 108 Q90 88 102 108 L114 108 L96 52 Z" fill="#B45309" stroke="#78350F" strokeWidth="1.8" />
        <rect x="74" y="76" width="32" height="5" fill="#F59E0B" />
        <rect x="81" y="50" width="18" height="4" fill="#F59E0B" />
        <line x1="90" y1="8" x2="90" y2="18" stroke="#78350F" strokeWidth="2.5" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-lm-bigben') {
    return (
      <ArtFrame bg="from-sky-100 via-amber-50 to-blue-50" border="border-amber-300" className={className}>
        <rect x="0" y="108" width="180" height="22" fill="#94A3B8" />
        <rect x="72" y="42" width="36" height="66" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
        <polygon points="70,42 90,12 110,42" fill="#475569" stroke="#1E293B" strokeWidth="1.6" />
        <circle cx="90" cy="60" r="12" fill="#FFFFFF" stroke="#B45309" strokeWidth="2" />
        <line x1="90" y1="60" x2="90" y2="52" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
        <line x1="90" y1="60" x2="96" y2="60" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-lm-pagoda') {
    return (
      <ArtFrame bg="from-sky-100 via-emerald-50 to-cyan-100" border="border-rose-300" className={className}>
        <ellipse cx="90" cy="112" rx="68" ry="12" fill="#38BDF8" />
        {/* Single pillar */}
        <rect x="83" y="74" width="14" height="36" fill="#D6D3D1" stroke="#57534E" strokeWidth="1.8" />
        {/* Pagoda room */}
        <rect x="64" y="50" width="52" height="24" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.8" />
        <path d="M50 52 Q90 22 130 52 Z" fill="#DC2626" stroke="#991B1B" strokeWidth="1.8" />
        <path d="M56 42 Q90 18 124 42" fill="none" stroke="#F59E0B" strokeWidth="3" />
        {/* Lotus petals */}
        <circle cx="52" cy="110" r="5" fill="#F472B6" />
        <circle cx="128" cy="110" r="5" fill="#F472B6" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-lm-fuji') {
    return (
      <ArtFrame bg="from-rose-100 via-pink-50 to-sky-100" border="border-rose-300" className={className}>
        <circle cx="142" cy="30" r="14" fill="#EF4444" />
        <path d="M18 112 L74 36 L106 36 L162 112 Z" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.8" />
        <path d="M74 36 L106 36 L120 56 Q106 50 96 58 Q88 48 76 58 L60 56 Z" fill="#FFFFFF" />
        {/* Sakura branches */}
        <circle cx="32" cy="34" r="6" fill="#F9A8D4" />
        <circle cx="44" cy="28" r="5" fill="#F472B6" />
        <circle cx="26" cy="46" r="5" fill="#FBCFE8" />
      </ArtFrame>
    );
  }

  // 3. REVIEW 4 EX 5 — 10 EXACT FULL-COLOR PREPOSITIONS OF PLACE SCENES
  if (assetId === 'wb-prep-bird-in-cage') {
    return (
      <ArtFrame bg="from-sky-50 via-amber-50 to-emerald-50" border="border-amber-300" className={className}>
        <path d="M54 108 L54 44 Q90 12 126 44 L126 108 Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
        <circle cx="90" cy="18" r="5" fill="none" stroke="#D97706" strokeWidth="2.5" />
        {/* Colorful blue bird INSIDE the cage */}
        <ellipse cx="90" cy="78" rx="16" ry="12" fill="#0EA5E9" />
        <circle cx="101" cy="68" r="8" fill="#38BDF8" />
        <polygon points="108,68 115,70 108,73" fill="#F59E0B" />
        <circle cx="103" cy="66" r="1.8" fill="#0F172A" />
        {/* Cage bars in front */}
        {[68, 82, 98, 112].map((x) => (
          <line key={x} x1={x} y1="30" x2={x} y2="108" stroke="#B45309" strokeWidth="2" opacity="0.8" />
        ))}
        <rect x="48" y="106" width="84" height="8" rx="3" fill="#B45309" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-prep-dog-under-desk') {
    return (
      <ArtFrame bg="from-amber-50 via-orange-50 to-sky-50" border="border-amber-300" className={className}>
        {/* Desk */}
        <rect x="28" y="34" width="124" height="14" rx="4" fill="#B45309" stroke="#78350F" strokeWidth="2" />
        <rect x="36" y="48" width="10" height="68" fill="#92400E" />
        <rect x="134" y="48" width="10" height="68" fill="#92400E" />
        {/* Cute brown sleeping dog UNDER the desk */}
        <ellipse cx="90" cy="100" rx="28" ry="14" fill="#D97706" stroke="#78350F" strokeWidth="1.5" />
        <circle cx="66" cy="96" r="12" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
        <ellipse cx="58" cy="100" rx="5" ry="8" fill="#78350F" />
        <path d="M63 95 Q66 98 69 95" fill="none" stroke="#1E293B" strokeWidth="1.8" />
        <text x="82" y="78" fontSize="13" fontWeight="bold" fill="#6366F1">Zzz</text>
      </ArtFrame>
    );
  }
  if (assetId === 'wb-prep-wolf-behind-tree') {
    return (
      <ArtFrame bg="from-emerald-100 via-lime-50 to-sky-100" border="border-emerald-300" className={className}>
        {/* Wolf peeking BEHIND tree trunk */}
        <circle cx="112" cy="84" r="13" fill="#64748B" stroke="#334155" strokeWidth="1.6" />
        <polygon points="106,74 111,62 117,74" fill="#475569" />
        <polygon points="116,74 123,64 125,77" fill="#475569" />
        <circle cx="116" cy="82" r="2.2" fill="#FEF08A" />
        <ellipse cx="122" cy="88" rx="6" ry="4" fill="#CBD5E1" />
        <circle cx="126" cy="87" r="2" fill="#0F172A" />
        {/* Tree in FRONT */}
        <rect x="74" y="54" width="28" height="64" rx="4" fill="#92400E" stroke="#78350F" strokeWidth="2" />
        <circle cx="88" cy="40" r="28" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
        <circle cx="64" cy="48" r="20" fill="#16A34A" />
        <circle cx="112" cy="48" r="20" fill="#16A34A" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-prep-dog-next-house') {
    return (
      <ArtFrame bg="from-sky-100 via-emerald-50 to-amber-50" border="border-emerald-300" className={className}>
        <rect x="0" y="106" width="180" height="24" fill="#86EFAC" />
        {/* Doghouse on right */}
        <rect x="92" y="56" width="64" height="52" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
        <polygon points="84,56 124,26 164,56" fill="#EF4444" stroke="#B91C1C" strokeWidth="2" />
        <path d="M112 108 L112 78 Q124 68 136 78 L136 108 Z" fill="#451A03" />
        {/* Happy puppy NEXT TO doghouse */}
        <ellipse cx="52" cy="96" rx="16" ry="12" fill="#F8FAFC" stroke="#475569" strokeWidth="1.6" />
        <circle cx="48" cy="76" r="13" fill="#FFFFFF" stroke="#475569" strokeWidth="1.6" />
        <ellipse cx="36" cy="78" rx="5" ry="9" fill="#475569" />
        <ellipse cx="60" cy="78" rx="5" ry="9" fill="#475569" />
        <circle cx="44" cy="74" r="2" fill="#0F172A" />
        <circle cx="52" cy="74" r="2" fill="#0F172A" />
        <circle cx="48" cy="79" r="2.2" fill="#0F172A" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-prep-cat-in-box') {
    return (
      <ArtFrame bg="from-amber-50 via-yellow-50 to-orange-50" border="border-amber-300" className={className}>
        {/* Back of box */}
        <rect x="46" y="64" width="88" height="48" fill="#D97706" stroke="#92400E" strokeWidth="2" />
        {/* Black cat sitting IN the box */}
        <circle cx="90" cy="54" r="18" fill="#1E293B" />
        <polygon points="74,44 76,26 88,38" fill="#1E293B" />
        <polygon points="106,44 104,26 92,38" fill="#1E293B" />
        <circle cx="83" cy="52" r="3.5" fill="#FDE047" />
        <circle cx="97" cy="52" r="3.5" fill="#FDE047" />
        <circle cx="83" cy="52" r="1.5" fill="#0F172A" />
        <circle cx="97" cy="52" r="1.5" fill="#0F172A" />
        <polygon points="88,58 92,58 90,61" fill="#FDA4AF" />
        {/* Front of box */}
        <rect x="46" y="68" width="88" height="46" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
        <polygon points="46,68 30,58 118,58 134,68" fill="#FBBF24" stroke="#92400E" strokeWidth="1.6" opacity="0.5" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-prep-cat-on-desk') {
    return (
      <ArtFrame bg="from-sky-50 via-amber-50 to-orange-50" border="border-amber-300" className={className}>
        {/* Orange tabby cat ON the desk */}
        <ellipse cx="78" cy="56" rx="22" ry="13" fill="#FB923C" stroke="#C2410C" strokeWidth="1.6" />
        <circle cx="98" cy="48" r="11" fill="#FDBA74" stroke="#C2410C" strokeWidth="1.6" />
        <polygon points="90,40 93,30 99,38" fill="#FB923C" />
        <polygon points="101,38 106,30 108,41" fill="#FB923C" />
        <circle cx="95" cy="47" r="1.8" fill="#0F172A" />
        <circle cx="102" cy="47" r="1.8" fill="#0F172A" />
        {/* Desk below */}
        <rect x="28" y="68" width="124" height="12" rx="3" fill="#B45309" stroke="#78350F" strokeWidth="2" />
        <rect x="38" y="80" width="10" height="40" fill="#92400E" />
        <rect x="132" y="80" width="10" height="40" fill="#92400E" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-prep-eggs-in-basket') {
    return (
      <ArtFrame bg="from-amber-50 via-lime-50 to-yellow-50" border="border-amber-300" className={className}>
        <path d="M46 72 Q90 8 134 72" fill="none" stroke="#92400E" strokeWidth="5" />
        {/* Colorful eggs IN basket */}
        <ellipse cx="70" cy="64" rx="11" ry="15" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
        <ellipse cx="90" cy="60" rx="11" ry="15" fill="#FDE68A" stroke="#D97706" strokeWidth="1.6" />
        <ellipse cx="110" cy="64" rx="11" ry="15" fill="#FED7AA" stroke="#D97706" strokeWidth="1.6" />
        {/* Woven basket front */}
        <path d="M42 70 L138 70 L124 112 L56 112 Z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
        <line x1="48" y1="84" x2="132" y2="84" stroke="#92400E" strokeWidth="2" />
        <line x1="52" y1="98" x2="128" y2="98" stroke="#92400E" strokeWidth="2" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-prep-ball-in-box') {
    return (
      <ArtFrame bg="from-sky-50 via-amber-50 to-rose-50" border="border-sky-300" className={className}>
        <rect x="46" y="64" width="88" height="48" fill="#D97706" stroke="#92400E" strokeWidth="2" />
        {/* Striped beach ball IN the box */}
        <circle cx="90" cy="56" r="22" fill="#EF4444" stroke="#991B1B" strokeWidth="1.8" />
        <path d="M90 34 A22 22 0 0 1 112 56 L90 56 Z" fill="#FACC15" />
        <path d="M68 56 A22 22 0 0 1 90 34 L90 56 Z" fill="#3B82F6" />
        {/* Front wall of box */}
        <rect x="46" y="68" width="88" height="46" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-prep-cat-on-armchair') {
    return (
      <ArtFrame bg="from-rose-50 via-purple-50 to-amber-50" border="border-purple-300" className={className}>
        {/* Cozy purple armchair */}
        <rect x="46" y="24" width="88" height="54" rx="14" fill="#9333EA" stroke="#6B21A8" strokeWidth="2" />
        <rect x="34" y="60" width="20" height="46" rx="8" fill="#7E22CE" stroke="#581C87" strokeWidth="2" />
        <rect x="126" y="60" width="20" height="46" rx="8" fill="#7E22CE" stroke="#581C87" strokeWidth="2" />
        <rect x="48" y="76" width="84" height="30" rx="6" fill="#A855F7" stroke="#6B21A8" strokeWidth="2" />
        {/* Cute cat curled ON the armchair */}
        <ellipse cx="90" cy="70" rx="22" ry="12" fill="#FDBA74" stroke="#C2410C" strokeWidth="1.6" />
        <circle cx="104" cy="64" r="10" fill="#FED7AA" stroke="#C2410C" strokeWidth="1.6" />
        <polygon points="98,56 100,48 105,54" fill="#FB923C" />
        <polygon points="107,54 111,48 113,56" fill="#FB923C" />
        <circle cx="102" cy="63" r="1.5" fill="#0F172A" />
        <circle cx="108" cy="63" r="1.5" fill="#0F172A" />
      </ArtFrame>
    );
  }
  if (assetId === 'wb-prep-kite-under-sofa') {
    return (
      <ArtFrame bg="from-emerald-50 via-sky-50 to-amber-50" border="border-emerald-300" className={className}>
        {/* Green sofa */}
        <rect x="30" y="34" width="120" height="36" rx="10" fill="#10B981" stroke="#047857" strokeWidth="2" />
        <rect x="24" y="54" width="132" height="24" rx="6" fill="#34D399" stroke="#047857" strokeWidth="2" />
        <rect x="34" y="78" width="10" height="32" fill="#78350F" />
        <rect x="136" y="78" width="10" height="32" fill="#78350F" />
        {/* Colorful kite UNDER the sofa */}
        <polygon points="92,86 114,98 92,114 70,98" fill="#F43F5E" stroke="#9F1239" strokeWidth="1.6" />
        <polygon points="92,86 114,98 92,98" fill="#FACC15" />
        <path d="M70 98 Q54 106 46 98" fill="none" stroke="#0284C7" strokeWidth="2" />
      </ArtFrame>
    );
  }

  // 4. RICH READING / CHART FULL-COLOR VISUAL SCENES
  if (assetId === 'wb-scene-u8-timetable') {
    const rows = [
      {
        name: 'Anna',
        color: 'bg-pink-50 text-pink-800',
        days: ['English', 'Maths', 'English', 'Music', 'Maths'],
      },
      {
        name: 'Tom',
        color: 'bg-sky-50 text-sky-800',
        days: ['IT', 'PE', 'Art', 'IT', 'English'],
      },
      {
        name: 'Jenny',
        color: 'bg-emerald-50 text-emerald-800',
        days: ['Maths', 'Music', 'IT', 'Art', 'Science'],
      },
    ];
    const badgeColor: Record<string, string> = {
      English: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      Maths: 'bg-blue-100 text-blue-800 border-blue-200',
      Music: 'bg-pink-100 text-pink-800 border-pink-200',
      IT: 'bg-cyan-100 text-cyan-800 border-cyan-200',
      PE: 'bg-orange-100 text-orange-800 border-orange-200',
      Art: 'bg-rose-100 text-rose-800 border-rose-200',
      Science: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    };
    return (
      <div className="w-full rounded-2xl border-2 border-sky-200 bg-white overflow-hidden shadow-sm">
        <div className="bg-gradient-to-r from-sky-500 to-indigo-500 text-white px-4 py-2 font-black text-sm tracking-wide flex items-center justify-between">
          <span>📅 WEEKLY TIMETABLE — ANNA · TOM · JENNY</span>
          <span className="text-xs font-bold opacity-90">Unit 8</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-sky-50 text-slate-700 font-extrabold">
                <th className="p-2 border border-sky-100 text-left">Student</th>
                <th className="p-2 border border-sky-100">Mon</th>
                <th className="p-2 border border-sky-100">Tue</th>
                <th className="p-2 border border-sky-100">Wed</th>
                <th className="p-2 border border-sky-100">Thu</th>
                <th className="p-2 border border-sky-100">Fri</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name}>
                  <td className={`p-2 border border-sky-100 font-black ${r.color}`}>{r.name}</td>
                  {r.days.map((subj, idx) => (
                    <td key={idx} className="p-1.5 border border-sky-100 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-lg border font-bold text-xs ${badgeColor[subj] || 'bg-slate-100 text-slate-700'}`}
                      >
                        {subj}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (assetId === 'wb-scene-u18-catalogue') {
    return (
      <div className="w-full rounded-2xl border-2 border-sky-300 bg-white overflow-hidden shadow-sm">
        <div className="bg-gradient-to-r from-sky-500 via-cyan-500 to-indigo-500 text-white text-center py-2.5 px-3 font-black tracking-wide text-base">
          🛍️ COOL CLOTHES FOR KIDS
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-sky-200">
          {/* Item 1: Blue Jeans $20 */}
          <div className="p-3 flex flex-col items-center text-center bg-gradient-to-b from-blue-50/70 to-white">
            <span className="self-start px-2.5 py-0.5 rounded-lg bg-amber-400 text-slate-900 font-black text-sm shadow-sm">
              $20
            </span>
            <svg viewBox="0 0 100 100" className="w-24 h-24 my-1">
              <path d="M28 14 L72 14 L76 92 L56 92 L50 48 L44 92 L24 92 Z" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2.5" />
              <line x1="28" y1="24" x2="72" y2="24" stroke="#93C5FD" strokeWidth="2" />
              <circle cx="50" cy="19" r="2.2" fill="#FDE047" />
            </svg>
            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              These tight jeans look great with one of our colorful T-shirts. We have got them in{' '}
              <strong className="text-blue-700">blue</strong>. They are so cool.
            </p>
          </div>
          {/* Item 2: T-shirt $10 */}
          <div className="p-3 flex flex-col items-center text-center bg-gradient-to-b from-pink-50/70 to-white">
            <span className="self-start px-2.5 py-0.5 rounded-lg bg-amber-400 text-slate-900 font-black text-sm shadow-sm">
              $10
            </span>
            <svg viewBox="0 0 100 100" className="w-24 h-24 my-1">
              <path d="M30 16 L40 16 Q50 26 60 16 L70 16 L88 34 L76 46 L68 38 L68 88 L32 88 L32 38 L24 46 L12 34 Z" fill="#EC4899" stroke="#9D174D" strokeWidth="2.5" />
              <polygon points="50,38 53,46 62,46 55,51 57,59 50,54 43,59 45,51 38,46 47,46" fill="#FEF08A" />
            </svg>
            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              This T-shirt looks great with jeans. We have got lots of different colors:{' '}
              <strong className="text-pink-700">pink, blue, orange and green</strong>.
            </p>
          </div>
          {/* Item 3: Cap/Hat $10 */}
          <div className="p-3 flex flex-col items-center text-center bg-gradient-to-b from-emerald-50/70 to-white">
            <span className="self-start px-2.5 py-0.5 rounded-lg bg-amber-400 text-slate-900 font-black text-sm shadow-sm">
              $10
            </span>
            <svg viewBox="0 0 100 100" className="w-24 h-24 my-1">
              <path d="M24 62 Q26 24 58 26 Q84 28 84 62 Z" fill="#10B981" stroke="#065F46" strokeWidth="2.5" />
              <path d="M24 62 Q40 28 58 26 L58 62 Z" fill="#FFFFFF" stroke="#065F46" strokeWidth="1.5" />
              <path d="M12 64 Q42 54 86 64 Q48 76 12 64 Z" fill="#047857" stroke="#064E3B" strokeWidth="2" />
            </svg>
            <p className="text-xs text-slate-700 leading-relaxed font-medium">
              This hat is so nice. You can wear it all day. We have got lots of different colors:{' '}
              <strong className="text-emerald-700">white, blue, and green</strong>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (assetId === 'wb-scene-u20-park') {
    const kids = [
      { name: 'Mai', activity: '🏸', x: 75, y: 72, shirt: '#F43F5E', girl: true },
      { name: 'Nhi', activity: '🏸', x: 145, y: 72, shirt: '#EC4899', girl: true },
      { name: 'Hoa', activity: '📖', x: 225, y: 78, shirt: '#8B5CF6', girl: true },
      { name: 'Lan', activity: '🪁', x: 315, y: 72, shirt: '#0EA5E9', girl: true },
      { name: 'Tom', activity: '⚽', x: 55, y: 156, shirt: '#2563EB', girl: false },
      { name: 'Nam', activity: '⚽', x: 112, y: 156, shirt: '#10B981', girl: false },
      { name: 'Bao', activity: '🎨', x: 185, y: 158, shirt: '#F59E0B', girl: false },
      { name: 'Jack', activity: '🚲', x: 260, y: 158, shirt: '#EA580C', girl: false },
      { name: 'An', activity: '〰️', x: 332, y: 156, shirt: '#14B8A6', girl: false },
    ];
    return (
      <div className="w-full rounded-2xl border-2 border-emerald-300 bg-white overflow-hidden shadow-sm">
        <div className="bg-gradient-to-r from-emerald-500 to-sky-500 text-white px-3 py-1.5 font-black text-xs sm:text-sm flex items-center justify-between">
          <span>🌳 SUMMER PARK SCENE — LOOK AT WHAT EACH CHILD IS DOING</span>
          <span className="opacity-90">Unit 20</span>
        </div>
        <svg viewBox="0 0 380 215" className="w-full h-auto block">
          {/* Sky & sun */}
          <rect x="0" y="0" width="380" height="82" fill="#BAE6FD" />
          <circle cx="348" cy="24" r="14" fill="#FDE047" />
          {/* Park grass */}
          <rect x="0" y="75" width="380" height="140" fill="#86EFAC" />
          <path d="M0 132 Q190 116 380 136 L380 162 Q190 144 0 160 Z" fill="#FDE68A" opacity="0.7" />
          {/* Trees */}
          {[22, 188, 362].map((tx, idx) => (
            <g key={idx}>
              <rect x={tx - 5} y="42" width="10" height="40" fill="#92400E" />
              <circle cx={tx} cy="38" r="20" fill="#22C55E" />
            </g>
          ))}
          {/* Kite in sky for Lan */}
          <line x1="315" y1="68" x2="344" y2="32" stroke="#475569" strokeWidth="1.2" strokeDasharray="3 2" />
          <polygon points="344,20 354,30 344,40 334,30" fill="#EF4444" stroke="#FACC15" strokeWidth="1.5" />
          {/* Badminton shuttlecock between Mai & Nhi */}
          <path d="M85 68 Q110 46 135 68" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeDasharray="3 3" />
          {/* Soccer ball between Tom & Nam */}
          <circle cx="84" cy="176" r="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
          {/* Easel for Bao */}
          <rect x="155" y="146" width="16" height="16" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.8" />
          <line x1="158" y1="162" x2="155" y2="176" stroke="#92400E" strokeWidth="2" />
          <line x1="168" y1="162" x2="171" y2="176" stroke="#92400E" strokeWidth="2" />
          {/* Skipping rope for An */}
          <path d="M318 168 Q332 192 346 168" fill="none" stroke="#E11D48" strokeWidth="2" />

          {/* All 9 clearly labeled kids */}
          {kids.map((k) => (
            <g key={k.name}>
              {/* Body */}
              <rect x={k.x - 8} y={k.y + 8} width="16" height="18" rx="5" fill={k.shirt} />
              <KidHead cx={k.x} cy={k.y} r={9} girl={k.girl} />
              {/* Activity icon */}
              <text x={k.x + 12} y={k.y + 18} fontSize="14">
                {k.activity}
              </text>
              {/* Crisp name tag */}
              <rect x={k.x - 18} y={k.y - 25} width="36" height="13" rx="6" fill="#0F172A" opacity="0.86" />
              <text
                x={k.x}
                y={k.y - 16}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="8.5"
                fontWeight="800"
              >
                {k.name}
              </text>
            </g>
          ))}
        </svg>
        <div className="bg-emerald-50/80 px-3 py-2 text-[11px] text-slate-700 font-semibold grid grid-cols-2 sm:grid-cols-3 gap-1 border-t border-emerald-200">
          <span>🏸 Mai &amp; Nhi: badminton</span>
          <span>📖 Hoa: reading a book</span>
          <span>🪁 Lan: flying a kite</span>
          <span>⚽ Tom &amp; Nam: soccer</span>
          <span>🎨 Bao: drawing a picture</span>
          <span>🚲 Jack: bike · 〰️ An: skipping rope</span>
        </div>
      </div>
    );
  }

  if (assetId === 'wb-scene-r1-t1') {
    return (
      <div className="w-full rounded-2xl border-2 border-sky-200 bg-sky-50/70 p-3">
        <p className="text-xs font-extrabold text-sky-800 uppercase tracking-wide mb-2">
          🖼️ Gợi ý hình ảnh theo số thứ tự (1) → (4):
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { num: '(1)', id: 'wb-flag-america' },
            { num: '(2)', id: 'wb-cake' },
            { num: '(3)', id: 'wb-chips' },
            { num: '(4)', id: 'wb-milk' },
          ].map((item) => (
            <div key={item.num} className="flex flex-col items-center bg-white rounded-xl p-1.5 border border-sky-200">
              <span className="text-xs font-black text-sky-700 mb-1">{item.num}</span>
              <WorkbookColorArt assetId={item.id} className="w-24 h-16" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (assetId === 'wb-scene-r1-t2') {
    return (
      <div className="w-full rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-3">
        <p className="text-xs font-extrabold text-indigo-800 uppercase tracking-wide mb-2">
          🖼️ Gợi ý hình ảnh theo số thứ tự (1) → (4):
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { num: '(1)', id: 'wb-rollerskate' },
            { num: '(2)', id: 'wb-guitar' },
            { num: '(3)', id: 'wb-piano' },
            { num: '(4)', id: 'wb-ridebike' },
          ].map((item) => (
            <div key={item.num} className="flex flex-col items-center bg-white rounded-xl p-1.5 border border-indigo-200">
              <span className="text-xs font-black text-indigo-700 mb-1">{item.num}</span>
              <WorkbookColorArt assetId={item.id} className="w-24 h-16" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (assetId === 'wb-scene-r2-t1') {
    return (
      <div className="w-full rounded-2xl border-2 border-emerald-200 bg-emerald-50/70 p-3">
        <p className="text-xs font-extrabold text-emerald-800 uppercase tracking-wide mb-2">
          🖼️ Gợi ý hình ảnh theo số thứ tự (1) → (4):
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { num: '(1)', id: 'wb-flag-japan' },
            { num: '(2)', id: 'wb-garden' },
            { num: '(3)', id: 'wb-art' },
            { num: '(4)', id: 'wb-computerroom' },
          ].map((item) => (
            <div key={item.num} className="flex flex-col items-center bg-white rounded-xl p-1.5 border border-emerald-200">
              <span className="text-xs font-black text-emerald-700 mb-1">{item.num}</span>
              <WorkbookColorArt assetId={item.id} className="w-24 h-16" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 5. VIVID FULL-COLOR ILLUSTRATION CARDS
  const card = VIVID_CARDS[assetId];
  if (card) {
    return (
      <ArtFrame bg={card.bg} border={card.border} badge={card.badge} className={className}>
        {/* Soft decorative color blobs */}
        <circle cx="34" cy="28" r="24" fill={card.accent} opacity="0.14" />
        <circle cx="152" cy="102" r="28" fill={card.accent} opacity="0.12" />
        {/* Crisp centered colorful primary illustration */}
        <circle cx="90" cy="66" r="40" fill="#FFFFFF" opacity="0.72" />
        <text
          x="90"
          y="83"
          textAnchor="middle"
          fontSize="54"
          style={{ fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif' }}
        >
          {card.emoji}
        </text>
        {card.subEmoji && (
          <text
            x="144"
            y="38"
            textAnchor="middle"
            fontSize="24"
            style={{ fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif' }}
          >
            {card.subEmoji}
          </text>
        )}
        {card.caption && (
          <>
            <rect x="48" y="102" width="84" height="20" rx="10" fill={card.accent} opacity="0.92" />
            <text x="90" y="116" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="800">
              {card.caption}
            </text>
          </>
        )}
      </ArtFrame>
    );
  }

  return null;
};
