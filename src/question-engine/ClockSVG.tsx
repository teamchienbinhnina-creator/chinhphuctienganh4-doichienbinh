import React, { useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface ClockSVGProps {
  hour: number; // 1..12
  minute: number; // 0..59
  interactive?: boolean;
  disabled?: boolean;
  onChange?: (hour: number, minute: number) => void;
  size?: number;
}

export const ClockSVG: React.FC<ClockSVGProps> = ({
  hour,
  minute,
  interactive = false,
  disabled = false,
  onChange,
  size = 240,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingHand, setDraggingHand] = useState<'minute' | 'hour' | null>(null);

  const displayHour = ((hour % 12) + 12) % 12 || 12;
  const displayMinute = ((minute % 60) + 60) % 60;

  // Exact physics formulas from Master Prompt Section 8.3:
  // Hour hand = 30 * hour + 0.5 * minute
  // Minute hand = 6 * minute
  const hourAngle = (displayHour % 12) * 30 + 0.5 * displayMinute;
  const minuteAngle = 6 * displayMinute;

  const updateFromPointer = (clientX: number, clientY: number, hand: 'minute' | 'hour') => {
    if (!svgRef.current || !onChange || disabled) return;
    const rect = svgRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    // Angle in degrees where 12 o'clock is 0 deg, clockwise positive
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;

    if (hand === 'minute') {
      // Snap to nearest 5 minutes for Grade 4 clarity (0, 5, 10, ..., 55)
      const snappedMin = (Math.round(deg / 30) * 5) % 60;
      onChange(displayHour, snappedMin);
    } else {
      const snappedHour = Math.round(deg / 30) % 12 || 12;
      onChange(snappedHour, displayMinute);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interactive || disabled || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
    const radius = rect.width / 2;
    // Inner zone adjusts hour hand, outer zone adjusts minute hand
    const chosenHand: 'minute' | 'hour' = dist < radius * 0.52 ? 'hour' : 'minute';
    setDraggingHand(chosenHand);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromPointer(e.clientX, e.clientY, chosenHand);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingHand || !interactive || disabled) return;
    updateFromPointer(e.clientX, e.clientY, draggingHand);
  };

  const handlePointerUp = () => {
    setDraggingHand(null);
  };

  const stepHour = (delta: number) => {
    if (!onChange || disabled) return;
    const next = ((displayHour - 1 + delta) % 12 + 12) % 12 + 1;
    onChange(next, displayMinute);
  };

  const stepMinute = (delta: number) => {
    if (!onChange || disabled) return;
    let nextMin = displayMinute + delta;
    let nextHour = displayHour;
    if (nextMin >= 60) {
      nextMin -= 60;
      nextHour = (nextHour % 12) + 1;
    } else if (nextMin < 0) {
      nextMin += 60;
      nextHour = ((nextHour - 2 + 12) % 12) + 1;
    }
    onChange(nextHour, nextMin);
  };

  const handleKeyDown = (e: React.KeyboardEvent<SVGSVGElement>) => {
    if (!interactive || disabled) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepMinute(5);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepMinute(-5);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      stepHour(1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      stepHour(-1);
    }
  };

  const numbers = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative max-w-full flex items-center justify-center rounded-full bg-gradient-to-b from-sky-100 to-sky-200 p-3 shadow-md border-4 border-[#38BDF8]">
        <svg
          ref={svgRef}
          width={size}
          height={size}
          viewBox="0 0 220 220"
          role={interactive ? 'slider' : 'img'}
          tabIndex={interactive && !disabled ? 0 : undefined}
          aria-label={
            interactive
              ? `Đồng hồ kim đang chỉ ${displayHour}:${String(displayMinute).padStart(2, '0')}. Dùng mũi tên Lên/Xuống chỉnh giờ, Trái/Phải chỉnh phút.`
              : 'Đồng hồ kim để em xem giờ'
          }
          aria-valuetext={interactive ? `${displayHour}:${String(displayMinute).padStart(2, '0')}` : undefined}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`max-w-full h-auto select-none touch-none rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#7C3AED] ${
            interactive && !disabled ? 'cursor-pointer' : ''
          }`}
        >
          {/* Clock face */}
          <circle cx="110" cy="110" r="102" fill="#FFFFFF" stroke="#0284C7" strokeWidth="5" />
          <circle cx="110" cy="110" r="94" fill="#F8FAFC" stroke="#E0F2FE" strokeWidth="2" />

          {/* 60 minute tick marks */}
          {Array.from({ length: 60 }).map((_, i) => {
            const angle = (i * 6 * Math.PI) / 180;
            const isMajor = i % 5 === 0;
            const r1 = isMajor ? 84 : 88;
            const r2 = 93;
            const x1 = 110 + r1 * Math.sin(angle);
            const y1 = 110 - r1 * Math.cos(angle);
            const x2 = 110 + r2 * Math.sin(angle);
            const y2 = 110 - r2 * Math.cos(angle);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isMajor ? '#0F172A' : '#94A3B8'}
                strokeWidth={isMajor ? 2.6 : 1.2}
                strokeLinecap="round"
              />
            );
          })}

          {/* 12 numbers */}
          {numbers.map((num, idx) => {
            const angle = (idx * 30 * Math.PI) / 180;
            const r = 70;
            const x = 110 + r * Math.sin(angle);
            const y = 110 - r * Math.cos(angle);
            return (
              <text
                key={num}
                x={x}
                y={y + 6}
                textAnchor="middle"
                fill="#0F172A"
                fontSize="17"
                fontWeight="800"
                fontFamily="Baloo 2, Nunito, sans-serif"
              >
                {num}
              </text>
            );
          })}

          {/* Hour hand (short, bold purple/navy) */}
          <g transform={`rotate(${hourAngle} 110 110)`}>
            <line
              x1="110"
              y1="116"
              x2="110"
              y2="62"
              stroke="#7C3AED"
              strokeWidth="8"
              strokeLinecap="round"
            />
            {interactive && !disabled && (
              <circle cx="110" cy="62" r="7" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="2" />
            )}
          </g>

          {/* Minute hand (long, bright sky-blue/orange tip) */}
          <g transform={`rotate(${minuteAngle} 110 110)`}>
            <line
              x1="110"
              y1="118"
              x2="110"
              y2="34"
              stroke="#0284C7"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {interactive && !disabled && (
              <circle cx="110" cy="34" r="7" fill="#FB923C" stroke="#FFFFFF" strokeWidth="2" />
            )}
          </g>

          {/* Center pin */}
          <circle cx="110" cy="110" r="7" fill="#FBBF24" stroke="#0F172A" strokeWidth="2.5" />
        </svg>
      </div>

      {interactive && (
        <div className="flex flex-col items-center gap-3 w-full max-w-md">
          <div className="text-sm font-semibold text-slate-600 text-center">
            Chạm/kéo vùng trong để chỉnh <span className="text-[#7C3AED] font-bold">Kim Giờ (ngắn)</span> · vùng ngoài để chỉnh{' '}
            <span className="text-[#0284C7] font-bold">Kim Phút (dài)</span>, hoặc dùng nút bên dưới:
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              disabled={disabled}
              onClick={() => stepHour(-1)}
              className="btn-3d btn-3d-surface px-3.5 py-2 text-sm whitespace-nowrap"
            >
              -1 giờ
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => stepHour(1)}
              className="btn-3d btn-3d-purple px-3.5 py-2 text-sm whitespace-nowrap"
            >
              +1 giờ
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => stepMinute(-5)}
              className="btn-3d btn-3d-surface px-3.5 py-2 text-sm whitespace-nowrap"
            >
              -5 phút
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => stepMinute(5)}
              className="btn-3d btn-3d-sky px-3.5 py-2 text-sm whitespace-nowrap"
            >
              +5 phút
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange && onChange(12, 0)}
              className="btn-3d btn-3d-surface px-3 py-2 text-sm whitespace-nowrap"
              title="Đặt lại 12:00"
            >
              <RotateCcw className="w-4 h-4" />
              Đặt lại
            </button>
          </div>

          <div className="text-base font-bold text-slate-700 tabular-nums">
            Đồng hồ đang chỉ:{' '}
            <span className="text-xl text-[#0284C7] font-display">
              {displayHour}:{String(displayMinute).padStart(2, '0')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
