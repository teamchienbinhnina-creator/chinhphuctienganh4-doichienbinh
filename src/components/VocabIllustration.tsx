import React from 'react';

interface VocabIllustrationProps {
  word: string;
  category?: string;
  className?: string;
}

/**
 * Vivid, colorful textbook-style vector illustrations tailored to every single
 * vocabulary item across Units 1–10 (Global Success 4 Tập 1 + Đề cương HK1).
 */
export const VocabIllustration: React.FC<VocabIllustrationProps> = ({
  word,
  category = '',
  className = 'w-16 h-16',
}) => {
  const rawKey = word.trim().toLowerCase().replace(/’/g, "'");
  const ILLUSTRATION_ALIASES: Record<string, string> = {
    guitar: 'play the guitar',
    piano: 'play the piano',
    breakfast: 'have breakfast',
    housework: 'do housework',
    geography: 'history and geography',
    badminton: 'play badminton',
    teacher: 'english teacher',
    'go swimming': 'swim',
    vietnam: 'viet nam',
    grape: 'grapes',
    wash: 'wash my face',
    study: 'study at school',
    jumping: 'jump',
    kicking: 'kick',
    cycling: 'cycle',
    weekdays: 'weekday',
    activities: 'activity',
  };
  const key = ILLUSTRATION_ALIASES[rawKey] || rawKey;

  // Helper: Calendar badge for Days of Week
  const renderDayCalendar = (short: string, accent: string, bg: string, subIcon: React.ReactNode) => (
    <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
      <rect x="6" y="6" width="84" height="84" rx="22" fill={bg} />
      <rect x="16" y="20" width="64" height="60" rx="12" fill="#FFFFFF" stroke={accent} strokeWidth="3.5" />
      <path d="M16 32 C16 25 21 20 28 20 H68 C75 20 80 25 80 32 V39 H16 Z" fill={accent} />
      <rect x="29" y="13" width="7" height="14" rx="3.5" fill="#1E293B" />
      <rect x="60" y="13" width="7" height="14" rx="3.5" fill="#1E293B" />
      <text x="48" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900" fontFamily="sans-serif">
        {short}
      </text>
      {subIcon}
    </svg>
  );

  // Helper: Seasonal Month Card
  const renderMonthCard = (num: string, short: string, accent: string, bg: string, motif: React.ReactNode) => (
    <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
      <rect x="6" y="6" width="84" height="84" rx="22" fill={bg} />
      <rect x="15" y="18" width="66" height="62" rx="13" fill="#FFFFFF" stroke={accent} strokeWidth="3.5" />
      <path d="M15 30 C15 23 20 18 27 18 H69 C76 18 81 23 81 30 V37 H15 Z" fill={accent} />
      <text x="48" y="32" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900" fontFamily="sans-serif">
        {short}
      </text>
      <text x="34" y="65" textAnchor="middle" fill={accent} fontSize="24" fontWeight="900" fontFamily="sans-serif">
        {num}
      </text>
      <g transform="translate(52, 42)">{motif}</g>
    </svg>
  );

  // Helper: Analog Clock Face
  const renderClock = (hourAngle: number, minAngle: number, label: string, bg: string, ring: string) => (
    <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
      <rect x="6" y="6" width="84" height="84" rx="22" fill={bg} />
      <circle cx="48" cy="46" r="30" fill="#FFFFFF" stroke={ring} strokeWidth="5" />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <line
          key={deg}
          x1="48"
          y1="21"
          x2="48"
          y2={deg % 90 === 0 ? '26' : '23.5'}
          stroke={deg % 90 === 0 ? '#0F172A' : '#94A3B8'}
          strokeWidth={deg % 90 === 0 ? '2.8' : '1.6'}
          strokeLinecap="round"
          transform={`rotate(${deg} 48 46)`}
        />
      ))}
      <line
        x1="48"
        y1="46"
        x2="48"
        y2="31"
        stroke="#0F172A"
        strokeWidth="4.2"
        strokeLinecap="round"
        transform={`rotate(${hourAngle} 48 46)`}
      />
      <line
        x1="48"
        y1="46"
        x2="48"
        y2="23"
        stroke="#EF4444"
        strokeWidth="3"
        strokeLinecap="round"
        transform={`rotate(${minAngle} 48 46)`}
      />
      <circle cx="48" cy="46" r="3.6" fill="#0F172A" />
      <rect x="24" y="72" width="48" height="16" rx="8" fill={ring} />
      <text x="48" y="83.5" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="900" fontFamily="sans-serif">
        {label}
      </text>
    </svg>
  );

  // ==================== UNIT 1: COUNTRIES & FRIENDS ====================
  if (key === 'viet nam') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEE2E2" />
        <rect x="14" y="22" width="68" height="48" rx="9" fill="#DA251D" stroke="#991B1B" strokeWidth="2.5" />
        <polygon
          points="48,30 51.8,41.6 64,41.6 54.1,48.8 57.9,60.4 48,53.2 38.1,60.4 41.9,48.8 32,41.6 44.2,41.6"
          fill="#FFCD00"
        />
        <rect x="26" y="74" width="44" height="12" rx="6" fill="#DC2626" />
        <text x="48" y="83" textAnchor="middle" fill="#FEF08A" fontSize="8.5" fontWeight="900">VN</text>
      </svg>
    );
  }
  if (key === 'america') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DBEAFE" />
        <clipPath id="us-clip"><rect x="14" y="22" width="68" height="48" rx="9" /></clipPath>
        <g clipPath="url(#us-clip)">
          <rect x="14" y="22" width="68" height="48" fill="#FFFFFF" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x="14" y={22 + i * 8} width="68" height="4" fill="#DC2626" />
          ))}
          <rect x="14" y="22" width="30" height="26" fill="#1D4ED8" />
          {[20, 28, 36].map((cx) =>
            [28, 35, 42].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.7" fill="#FFFFFF" />)
          )}
        </g>
        <rect x="14" y="22" width="68" height="48" rx="9" fill="none" stroke="#1E3A8A" strokeWidth="2.5" />
        <rect x="26" y="74" width="44" height="12" rx="6" fill="#1D4ED8" />
        <text x="48" y="83" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">USA</text>
      </svg>
    );
  }
  if (key === 'britain') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0E7FF" />
        <clipPath id="uk-clip"><rect x="14" y="22" width="68" height="48" rx="9" /></clipPath>
        <g clipPath="url(#uk-clip)">
          <rect x="14" y="22" width="68" height="48" fill="#1E3A8A" />
          <path d="M14 22 L82 70 M82 22 L14 70" stroke="#FFFFFF" strokeWidth="9" />
          <path d="M14 22 L82 70 M82 22 L14 70" stroke="#DC2626" strokeWidth="4" />
          <path d="M48 22 V70 M14 46 H82" stroke="#FFFFFF" strokeWidth="12" />
          <path d="M48 22 V70 M14 46 H82" stroke="#DC2626" strokeWidth="6.5" />
        </g>
        <rect x="14" y="22" width="68" height="48" rx="9" fill="none" stroke="#1E3A8A" strokeWidth="2.5" />
        <rect x="26" y="74" width="44" height="12" rx="6" fill="#1E3A8A" />
        <text x="48" y="83" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">UK</text>
      </svg>
    );
  }
  if (key === 'australia') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <clipPath id="au-clip"><rect x="14" y="22" width="68" height="48" rx="9" /></clipPath>
        <g clipPath="url(#au-clip)">
          <rect x="14" y="22" width="68" height="48" fill="#1E3A8A" />
          <rect x="14" y="22" width="32" height="23" fill="#1D4ED8" />
          <path d="M14 22 L46 45 M46 22 L14 45" stroke="#FFFFFF" strokeWidth="3.5" />
          <path d="M30 22 V45 M14 33.5 H46" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M30 22 V45 M14 33.5 H46" stroke="#DC2626" strokeWidth="3" />
          <circle cx="30" cy="57" r="4" fill="#FFFFFF" />
          <circle cx="64" cy="34" r="2.6" fill="#FFFFFF" />
          <circle cx="72" cy="44" r="2.6" fill="#FFFFFF" />
          <circle cx="57" cy="46" r="2.6" fill="#FFFFFF" />
          <circle cx="65" cy="58" r="3" fill="#FFFFFF" />
        </g>
        <rect x="14" y="22" width="68" height="48" rx="9" fill="none" stroke="#1E3A8A" strokeWidth="2.5" />
        <rect x="26" y="74" width="44" height="12" rx="6" fill="#0284C7" />
        <text x="48" y="83" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">AUS</text>
      </svg>
    );
  }
  if (key === 'japan') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FCE7F3" />
        <rect x="14" y="22" width="68" height="48" rx="9" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2.5" />
        <circle cx="48" cy="46" r="14" fill="#DC2626" />
        <rect x="26" y="74" width="44" height="12" rx="6" fill="#E11D48" />
        <text x="48" y="83" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">JPN</text>
      </svg>
    );
  }
  if (key === 'malaysia') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <clipPath id="my-clip"><rect x="14" y="22" width="68" height="48" rx="9" /></clipPath>
        <g clipPath="url(#my-clip)">
          <rect x="14" y="22" width="68" height="48" fill="#FFFFFF" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x="14" y={22 + i * 8} width="68" height="4" fill="#DC2626" />
          ))}
          <rect x="14" y="22" width="34" height="26" fill="#1E3A8A" />
          <circle cx="28" cy="35" r="7" fill="#FACC15" />
          <circle cx="31" cy="35" r="5.5" fill="#1E3A8A" />
          <circle cx="38" cy="35" r="3.5" fill="#FACC15" />
        </g>
        <rect x="14" y="22" width="68" height="48" rx="9" fill="none" stroke="#1E3A8A" strokeWidth="2.5" />
        <rect x="26" y="74" width="44" height="12" rx="6" fill="#D97706" />
        <text x="48" y="83" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">MYS</text>
      </svg>
    );
  }
  if (key === 'singapore') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FFE4E6" />
        <clipPath id="sg-clip"><rect x="14" y="22" width="68" height="48" rx="9" /></clipPath>
        <g clipPath="url(#sg-clip)">
          <rect x="14" y="22" width="68" height="24" fill="#EF4444" />
          <rect x="14" y="46" width="68" height="24" fill="#FFFFFF" />
          <circle cx="28" cy="34" r="7.5" fill="#FFFFFF" />
          <circle cx="31.5" cy="34" r="6" fill="#EF4444" />
          <circle cx="38" cy="30" r="1.6" fill="#FFFFFF" />
          <circle cx="42" cy="33" r="1.6" fill="#FFFFFF" />
          <circle cx="40.5" cy="38" r="1.6" fill="#FFFFFF" />
          <circle cx="35.5" cy="38" r="1.6" fill="#FFFFFF" />
          <circle cx="34.5" cy="33" r="1.6" fill="#FFFFFF" />
        </g>
        <rect x="14" y="22" width="68" height="48" rx="9" fill="none" stroke="#DC2626" strokeWidth="2.5" />
        <rect x="26" y="74" width="44" height="12" rx="6" fill="#EF4444" />
        <text x="48" y="83" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">SGP</text>
      </svg>
    );
  }
  if (key === 'thailand') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DBEAFE" />
        <clipPath id="th-clip"><rect x="14" y="22" width="68" height="48" rx="9" /></clipPath>
        <g clipPath="url(#th-clip)">
          <rect x="14" y="22" width="68" height="8" fill="#DC2626" />
          <rect x="14" y="30" width="68" height="8" fill="#FFFFFF" />
          <rect x="14" y="38" width="68" height="16" fill="#1E3A8A" />
          <rect x="14" y="54" width="68" height="8" fill="#FFFFFF" />
          <rect x="14" y="62" width="68" height="8" fill="#DC2626" />
        </g>
        <rect x="14" y="22" width="68" height="48" rx="9" fill="none" stroke="#1E3A8A" strokeWidth="2.5" />
        <rect x="26" y="74" width="44" height="12" rx="6" fill="#1E3A8A" />
        <text x="48" y="83" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">THA</text>
      </svg>
    );
  }
  if (key === 'england') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEE2E2" />
        <rect x="14" y="22" width="68" height="48" rx="9" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2.5" />
        <rect x="43" y="22" width="10" height="48" fill="#DC2626" />
        <rect x="14" y="41" width="68" height="10" fill="#DC2626" />
        <rect x="26" y="74" width="44" height="12" rx="6" fill="#DC2626" />
        <text x="48" y="83" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">ENG</text>
      </svg>
    );
  }
  if (key === 'france') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0E7FF" />
        <clipPath id="fr-clip"><rect x="14" y="22" width="68" height="48" rx="9" /></clipPath>
        <g clipPath="url(#fr-clip)">
          <rect x="14" y="22" width="23" height="48" fill="#1D4ED8" />
          <rect x="37" y="22" width="22" height="48" fill="#FFFFFF" />
          <rect x="59" y="22" width="23" height="48" fill="#DC2626" />
        </g>
        <rect x="14" y="22" width="68" height="48" rx="9" fill="none" stroke="#1E3A8A" strokeWidth="2.5" />
        <rect x="26" y="74" width="44" height="12" rx="6" fill="#1D4ED8" />
        <text x="48" y="83" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">FRA</text>
      </svg>
    );
  }
  if (key === 'russia') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <clipPath id="ru-clip"><rect x="14" y="22" width="68" height="48" rx="9" /></clipPath>
        <g clipPath="url(#ru-clip)">
          <rect x="14" y="22" width="68" height="16" fill="#FFFFFF" />
          <rect x="14" y="38" width="68" height="16" fill="#2563EB" />
          <rect x="14" y="54" width="68" height="16" fill="#DC2626" />
        </g>
        <rect x="14" y="22" width="68" height="48" rx="9" fill="none" stroke="#1E40AF" strokeWidth="2.5" />
        <rect x="26" y="74" width="44" height="12" rx="6" fill="#2563EB" />
        <text x="48" y="83" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">RUS</text>
      </svg>
    );
  }
  if (key === 'canada') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEE2E2" />
        <clipPath id="ca-clip"><rect x="14" y="22" width="68" height="48" rx="9" /></clipPath>
        <g clipPath="url(#ca-clip)">
          <rect x="14" y="22" width="18" height="48" fill="#DC2626" />
          <rect x="32" y="22" width="32" height="48" fill="#FFFFFF" />
          <rect x="64" y="22" width="18" height="48" fill="#DC2626" />
          <path d="M48 31 L51 40 L57 38 L53 45 L58 48 L51 50 L50 57 H46 L45 50 L38 48 L43 45 L39 38 L45 40 Z" fill="#DC2626" />
        </g>
        <rect x="14" y="22" width="68" height="48" rx="9" fill="none" stroke="#991B1B" strokeWidth="2.5" />
        <rect x="26" y="74" width="44" height="12" rx="6" fill="#DC2626" />
        <text x="48" y="83" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">CAN</text>
      </svg>
    );
  }
  if (key === 'laos') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DBEAFE" />
        <clipPath id="la-clip"><rect x="14" y="22" width="68" height="48" rx="9" /></clipPath>
        <g clipPath="url(#la-clip)">
          <rect x="14" y="22" width="68" height="12" fill="#DC2626" />
          <rect x="14" y="34" width="68" height="24" fill="#1E3A8A" />
          <rect x="14" y="58" width="68" height="12" fill="#DC2626" />
          <circle cx="48" cy="46" r="8.5" fill="#FFFFFF" />
        </g>
        <rect x="14" y="22" width="68" height="48" rx="9" fill="none" stroke="#1E3A8A" strokeWidth="2.5" />
        <rect x="26" y="74" width="44" height="12" rx="6" fill="#1E3A8A" />
        <text x="48" y="83" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">LAO</text>
      </svg>
    );
  }
  if (key === 'friend' || key === 'friendly') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill={key === 'friendly' ? '#FEF3C7' : '#E0F2FE'} />
        <circle cx="34" cy="40" r="12" fill="#FDBA74" />
        <path d="M22 38 C24 27 44 27 46 38" fill="#1E293B" />
        <circle cx="30" cy="40" r="1.8" fill="#0F172A" />
        <circle cx="38" cy="40" r="1.8" fill="#0F172A" />
        <path d="M30 45 Q34 49 38 45" stroke="#9A3412" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M20 74 C20 60 48 60 48 74 Z" fill="#0284C7" />
        <circle cx="62" cy="42" r="12" fill="#FED7AA" />
        <path d="M50 40 C52 28 72 28 74 40" fill="#7C2D12" />
        <circle cx="58" cy="42" r="1.8" fill="#0F172A" />
        <circle cx="66" cy="42" r="1.8" fill="#0F172A" />
        <path d="M58 47 Q62 51 66 47" stroke="#9A3412" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M48 74 C48 60 76 60 76 74 Z" fill="#EC4899" />
        <path d="M48 25 C45 20 39 22 41 27 C43 31 48 34 48 34 C48 34 53 31 55 27 C57 22 51 20 48 25 Z" fill="#F43F5E" />
      </svg>
    );
  }

  // ==================== UNIT 2: TIME & DAILY ROUTINES ====================
  if (key === 'at') return renderClock(180, 0, 'AT 6:00', '#FFEDD5', '#EA580C');
  if (key === "o'clock") return renderClock(210, 0, '7:00', '#FEF3C7', '#D97706');
  if (key === 'fifteen') return renderClock(217, 90, ':15', '#E0F2FE', '#0284C7');
  if (key === 'thirty') return renderClock(195, 180, ':30', '#EDE9FE', '#7C3AED');
  if (key === 'forty-five') return renderClock(232, 270, ':45', '#FCE7F3', '#DB2777');

  if (key === 'morning') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <circle cx="48" cy="54" r="18" fill="#F59E0B" />
        {[0, 45, 90, 135, 180].map((a) => (
          <line key={a} x1="48" y1="22" x2="48" y2="30" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" transform={`rotate(${a - 90} 48 54)`} />
        ))}
        <path d="M12 64 Q48 52 84 64 V78 C84 82 80 86 74 86 H22 C16 86 12 82 12 78 Z" fill="#22C55E" />
        <circle cx="28" cy="30" r="6" fill="#FFFFFF" />
        <circle cx="35" cy="31" r="5" fill="#FFFFFF" />
      </svg>
    );
  }
  if (key === 'afternoon') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#BAE6FD" />
        <circle cx="64" cy="30" r="13" fill="#FACC15" />
        <path d="M22 44 C18 44 16 38 21 36 C23 30 33 30 35 36 C40 37 39 44 34 44 Z" fill="#FFFFFF" />
        <path d="M12 68 Q48 58 84 68 V78 C84 83 80 86 74 86 H22 C16 86 12 83 12 78 Z" fill="#16A34A" />
      </svg>
    );
  }
  if (key === 'evening') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FDBA74" />
        <rect x="6" y="6" width="84" height="44" rx="22" fill="#7C3AED" opacity="0.45" />
        <circle cx="48" cy="58" r="16" fill="#FB923C" />
        <path d="M12 64 H84 V76 C84 82 79 86 73 86 H23 C17 86 12 82 12 76 Z" fill="#312E81" />
        <circle cx="25" cy="24" r="2.2" fill="#FEF08A" />
        <circle cx="71" cy="26" r="2.5" fill="#FEF08A" />
      </svg>
    );
  }
  if (key === 'night') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#1E1B4B" />
        <circle cx="46" cy="46" r="19" fill="#FDE047" />
        <circle cx="55" cy="40" r="17" fill="#1E1B4B" />
        <circle cx="24" cy="28" r="2.8" fill="#FEF08A" />
        <circle cx="70" cy="26" r="3.2" fill="#FEF08A" />
        <circle cx="74" cy="56" r="2.4" fill="#BAE6FD" />
        <circle cx="26" cy="68" r="2.5" fill="#FEF08A" />
      </svg>
    );
  }
  if (key === 'get up') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <circle cx="70" cy="24" r="9" fill="#F59E0B" />
        <rect x="16" y="54" width="64" height="18" rx="6" fill="#38BDF8" />
        <rect x="16" y="42" width="9" height="36" rx="4" fill="#92400E" />
        <rect x="71" y="50" width="9" height="28" rx="4" fill="#92400E" />
        <circle cx="42" cy="40" r="9" fill="#FDBA74" />
        <path d="M31 44 L23 32 M53 44 L61 32" stroke="#F97316" strokeWidth="4" strokeLinecap="round" />
        <path d="M33 54 H51 V48 C51 44 33 44 33 48 Z" fill="#FB923C" />
      </svg>
    );
  }
  if (key === 'wash my face') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <circle cx="48" cy="44" r="18" fill="#FED7AA" />
        <circle cx="42" cy="42" r="2" fill="#0F172A" />
        <circle cx="54" cy="42" r="2" fill="#0F172A" />
        <path d="M43 50 Q48 54 53 50" stroke="#9A3412" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M24 62 Q48 50 72 62 Q64 76 48 76 Q32 76 24 62 Z" fill="#38BDF8" />
        <circle cx="24" cy="36" r="4" fill="#38BDF8" />
        <circle cx="73" cy="34" r="4.5" fill="#0EA5E9" />
        <circle cx="28" cy="24" r="2.8" fill="#7DD3FC" />
      </svg>
    );
  }
  if (key === 'clean my teeth') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#CCFBF1" />
        <path d="M34 26 C24 26 22 44 28 58 C31 66 35 76 40 76 C44 76 45 64 48 64 C51 64 52 76 56 76 C61 76 65 66 68 58 C74 44 72 26 62 26 C55 26 52 30 48 30 C44 30 41 26 34 26 Z" fill="#FFFFFF" stroke="#0D9488" strokeWidth="3" />
        <line x1="20" y1="68" x2="74" y2="48" stroke="#0284C7" strokeWidth="6" strokeLinecap="round" />
        <rect x="60" y="42" width="14" height="8" rx="3" fill="#F43F5E" transform="rotate(-20 67 46)" />
        <circle cx="30" cy="22" r="3" fill="#FACC15" />
        <circle cx="70" cy="24" r="3.5" fill="#38BDF8" />
      </svg>
    );
  }
  if (key === 'have breakfast') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FFEDD5" />
        <circle cx="44" cy="54" r="24" fill="#FFFFFF" stroke="#FB923C" strokeWidth="3.5" />
        <path d="M32 52 C30 42 44 38 52 44 C60 50 56 64 44 64 C35 64 33 58 32 52 Z" fill="#FEF9C3" stroke="#E2E8F0" strokeWidth="1.5" />
        <circle cx="45" cy="53" r="8" fill="#F59E0B" />
        <rect x="66" y="28" width="16" height="24" rx="4" fill="#38BDF8" />
        <rect x="68" y="34" width="12" height="15" rx="2" fill="#FFFFFF" />
      </svg>
    );
  }
  if (key === 'go to school') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DBEAFE" />
        <polygon points="48,18 16,42 80,42" fill="#EF4444" />
        <rect x="22" y="42" width="52" height="36" rx="4" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
        <rect x="42" y="56" width="12" height="22" rx="2" fill="#92400E" />
        <rect x="27" y="48" width="10" height="10" rx="2" fill="#38BDF8" />
        <rect x="59" y="48" width="10" height="10" rx="2" fill="#38BDF8" />
        <circle cx="48" cy="33" r="5" fill="#FFFFFF" />
      </svg>
    );
  }
  if (key === 'have lunch' || key === 'have dinner') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill={key === 'have lunch' ? '#DCFCE7' : '#EDE9FE'} />
        <path d="M20 50 H76 C76 68 64 78 48 78 C32 78 20 68 20 50 Z" fill={key === 'have lunch' ? '#0EA5E9' : '#7C3AED'} />
        <path d="M24 50 C28 38 68 38 72 50 Z" fill="#FFFFFF" />
        <circle cx="40" cy="44" r="4" fill="#22C55E" />
        <circle cx="54" cy="43" r="4.5" fill="#F97316" />
        <line x1="56" y1="20" x2="78" y2="42" stroke="#92400E" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="63" y1="18" x2="80" y2="38" stroke="#92400E" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (key === 'do homework') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0E7FF" />
        <rect x="20" y="22" width="44" height="54" rx="6" fill="#FFFFFF" stroke="#4F46E5" strokeWidth="3" />
        <line x1="29" y1="34" x2="55" y2="34" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
        <line x1="29" y1="44" x2="55" y2="44" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
        <line x1="29" y1="54" x2="46" y2="54" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
        <path d="M56 62 L76 34 L82 39 L62 67 L54 69 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
      </svg>
    );
  }
  if (key === 'read a book' || key === 'story' || key === 'write a story') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <path d="M16 30 Q32 24 48 32 Q64 24 80 30 V68 Q64 62 48 70 Q32 62 16 68 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3.5" />
        <line x1="48" y1="32" x2="48" y2="70" stroke="#0284C7" strokeWidth="3" />
        <line x1="24" y1="42" x2="41" y2="44" stroke="#94A3B8" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="24" y1="52" x2="41" y2="54" stroke="#94A3B8" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="55" y1="44" x2="72" y2="42" stroke="#94A3B8" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="55" y1="54" x2="72" y2="52" stroke="#94A3B8" strokeWidth="2.8" strokeLinecap="round" />
        <polygon points="48,14 50.5,20 57,20 51.8,23.5 53.8,29.5 48,26 42.2,29.5 44.2,23.5 39,20 45.5,20" fill="#F59E0B" />
      </svg>
    );
  }
  if (key === 'watch tv') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#EDE9FE" />
        <line x1="36" y1="18" x2="46" y2="28" stroke="#6D28D9" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="60" y1="18" x2="50" y2="28" stroke="#6D28D9" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="16" y="28" width="64" height="44" rx="10" fill="#1E293B" />
        <rect x="22" y="34" width="44" height="32" rx="5" fill="#38BDF8" />
        <circle cx="38" cy="48" r="8" fill="#FDE047" />
        <circle cx="72" cy="42" r="3" fill="#FB923C" />
        <circle cx="72" cy="52" r="3" fill="#22C55E" />
        <rect x="34" y="72" width="28" height="6" rx="3" fill="#475569" />
      </svg>
    );
  }
  if (key === 'go to bed') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#312E81" />
        <circle cx="72" cy="24" r="9" fill="#FDE047" />
        <circle cx="76" cy="22" r="7.5" fill="#312E81" />
        <rect x="16" y="54" width="64" height="18" rx="6" fill="#A855F7" />
        <rect x="16" y="42" width="9" height="36" rx="4" fill="#F59E0B" />
        <rect x="71" y="50" width="9" height="28" rx="4" fill="#F59E0B" />
        <rect x="26" y="46" width="16" height="9" rx="4" fill="#FFFFFF" />
        <text x="42" y="34" fill="#FEF08A" fontSize="13" fontWeight="900">Zzz</text>
      </svg>
    );
  }

  // ==================== UNIT 3: DAYS & ACTIVITIES ====================
  if (key === 'monday') return renderDayCalendar('MON', '#0284C7', '#E0F2FE', <text x="48" y="67" textAnchor="middle" fill="#0369A1" fontSize="21" fontWeight="900">T2</text>);
  if (key === 'tuesday') return renderDayCalendar('TUE', '#16A34A', '#DCFCE7', <text x="48" y="67" textAnchor="middle" fill="#15803D" fontSize="21" fontWeight="900">T3</text>);
  if (key === 'wednesday') return renderDayCalendar('WED', '#7C3AED', '#EDE9FE', <text x="48" y="67" textAnchor="middle" fill="#6D28D9" fontSize="21" fontWeight="900">T4</text>);
  if (key === 'thursday') return renderDayCalendar('THU', '#EA580C', '#FFEDD5', <text x="48" y="67" textAnchor="middle" fill="#C2410C" fontSize="21" fontWeight="900">T5</text>);
  if (key === 'friday') return renderDayCalendar('FRI', '#DB2777', '#FCE7F3', <text x="48" y="67" textAnchor="middle" fill="#BE185D" fontSize="21" fontWeight="900">T6</text>);
  if (key === 'saturday') return renderDayCalendar('SAT', '#0D9488', '#CCFBF1', <text x="48" y="67" textAnchor="middle" fill="#0F766E" fontSize="21" fontWeight="900">T7</text>);
  if (key === 'sunday') return renderDayCalendar('SUN', '#E11D48', '#FFE4E6', <text x="48" y="67" textAnchor="middle" fill="#BE123C" fontSize="21" fontWeight="900">CN</text>);
  if (key === 'weekend') return renderDayCalendar('SAT-SUN', '#F59E0B', '#FEF3C7', <polygon points="48,44 51,52 60,52 53,57 55.5,65 48,60 40.5,65 43,57 36,52 45,52" fill="#F59E0B" />);

  if (key === 'do housework' || key === 'clean the house') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DCFCE7" />
        <line x1="62" y1="18" x2="36" y2="58" stroke="#92400E" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M24 54 L48 64 L38 78 L16 68 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="2.5" />
        <rect x="56" y="54" width="22" height="22" rx="4" fill="#38BDF8" stroke="#0284C7" strokeWidth="2.5" />
        <circle cx="28" cy="28" r="4" fill="#FACC15" />
        <circle cx="72" cy="34" r="3" fill="#38BDF8" />
      </svg>
    );
  }
  if (key === 'listen to music' || key === 'music') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FCE7F3" />
        <path d="M24 54 V46 C24 30 35 22 48 22 C61 22 72 30 72 46 V54" fill="none" stroke="#7C3AED" strokeWidth="6" strokeLinecap="round" />
        <rect x="18" y="48" width="12" height="22" rx="6" fill="#EC4899" />
        <rect x="66" y="48" width="12" height="22" rx="6" fill="#EC4899" />
        <circle cx="44" cy="64" r="5" fill="#0284C7" />
        <path d="M49 64 V42 L60 39 V58" stroke="#0284C7" strokeWidth="3.2" fill="none" />
        <circle cx="56" cy="59" r="4.5" fill="#0284C7" />
      </svg>
    );
  }
  if (key === 'study at school') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <rect x="16" y="20" width="64" height="40" rx="6" fill="#15803D" stroke="#92400E" strokeWidth="4" />
        <text x="48" y="44" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900">A B C</text>
        <rect x="24" y="66" width="48" height="12" rx="4" fill="#F59E0B" />
      </svg>
    );
  }
  if (key === 'stay at home') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FFEDD5" />
        <polygon points="48,18 16,46 80,46" fill="#EA580C" />
        <rect x="24" y="46" width="48" height="32" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
        <rect x="41" y="57" width="14" height="21" rx="3" fill="#0284C7" />
        <rect x="29" y="52" width="8" height="8" rx="2" fill="#38BDF8" />
        <rect x="59" y="52" width="8" height="8" rx="2" fill="#38BDF8" />
      </svg>
    );
  }
  if (key === 'play football') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DCFCE7" />
        <circle cx="48" cy="48" r="26" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
        <polygon points="48,36 58,43 54,55 42,55 38,43" fill="#0F172A" />
        <path d="M48 36 V22 M58 43 L71 39 M54 55 L63 68 M42 55 L33 68 M38 43 L25 39" stroke="#0F172A" strokeWidth="2.8" />
      </svg>
    );
  }
  if (key === 'visit my grandparents' || key === 'help my mom') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FCE7F3" />
        <circle cx="36" cy="42" r="13" fill="#FED7AA" />
        <path d="M23 39 C25 26 47 26 49 39" fill={key === 'visit my grandparents' ? '#CBD5E1' : '#7C2D12'} />
        <circle cx="32" cy="42" r="1.8" fill="#0F172A" />
        <circle cx="40" cy="42" r="1.8" fill="#0F172A" />
        <path d="M22 76 C22 60 50 60 50 76 Z" fill="#EC4899" />
        <circle cx="62" cy="48" r="10" fill="#FDBA74" />
        <path d="M52 46 C54 36 70 36 72 46" fill="#1E293B" />
        <path d="M50 76 C50 63 74 63 74 76 Z" fill="#38BDF8" />
        <path d="M49 23 C46 18 40 20 42 25 C44 29 49 32 49 32 C49 32 54 29 56 25 C58 20 52 18 49 23 Z" fill="#F43F5E" />
      </svg>
    );
  }

  // ==================== UNIT 4 & 9: MONTHS, PARTY, FOOD & DRINKS ====================
  if (key === 'january') return renderMonthCard('1', 'JAN', '#0284C7', '#E0F2FE', <circle cx="10" cy="14" r="9" fill="#7DD3FC" />);
  if (key === 'february') return renderMonthCard('2', 'FEB', '#EC4899', '#FCE7F3', <circle cx="10" cy="14" r="9" fill="#F472B6" />);
  if (key === 'march') return renderMonthCard('3', 'MAR', '#16A34A', '#DCFCE7', <circle cx="10" cy="14" r="9" fill="#4ADE80" />);
  if (key === 'april') return renderMonthCard('4', 'APR', '#0EA5E9', '#E0F2FE', <circle cx="10" cy="14" r="9" fill="#38BDF8" />);
  if (key === 'may') return renderMonthCard('5', 'MAY', '#F59E0B', '#FEF3C7', <circle cx="10" cy="14" r="9" fill="#FBBF24" />);
  if (key === 'june') return renderMonthCard('6', 'JUN', '#EA580C', '#FFEDD5', <circle cx="10" cy="14" r="9" fill="#FB923C" />);
  if (key === 'july') return renderMonthCard('7', 'JUL', '#EF4444', '#FEE2E2', <circle cx="10" cy="14" r="9" fill="#F87171" />);
  if (key === 'august') return renderMonthCard('8', 'AUG', '#D97706', '#FEF3C7', <circle cx="10" cy="14" r="9" fill="#F59E0B" />);
  if (key === 'september') return renderMonthCard('9', 'SEP', '#7C3AED', '#EDE9FE', <circle cx="10" cy="14" r="9" fill="#A78BFA" />);
  if (key === 'october') return renderMonthCard('10', 'OCT', '#F97316', '#FFEDD5', <circle cx="10" cy="14" r="9" fill="#FB923C" />);
  if (key === 'november') return renderMonthCard('11', 'NOV', '#0D9488', '#CCFBF1', <circle cx="10" cy="14" r="9" fill="#2DD4BF" />);
  if (key === 'december') return renderMonthCard('12', 'DEC', '#2563EB', '#DBEAFE', <circle cx="10" cy="14" r="9" fill="#60A5FA" />);

  if (key === 'birthday' || key === 'birthday cake') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FCE7F3" />
        <rect x="20" y="50" width="56" height="26" rx="7" fill="#F472B6" stroke="#DB2777" strokeWidth="2.5" />
        <path d="M20 56 Q27 63 34 56 Q41 63 48 56 Q55 63 62 56 Q69 63 76 56 V50 H20 Z" fill="#FFFFFF" />
        <rect x="34" y="34" width="6" height="16" rx="2" fill="#38BDF8" />
        <rect x="45" y="32" width="6" height="18" rx="2" fill="#FACC15" />
        <rect x="56" y="34" width="6" height="16" rx="2" fill="#A855F7" />
        <circle cx="37" cy="29" r="3.5" fill="#F97316" />
        <circle cx="48" cy="27" r="3.8" fill="#F97316" />
        <circle cx="59" cy="29" r="3.5" fill="#F97316" />
      </svg>
    );
  }
  if (key === 'party' || key === 'a lot of fun') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <ellipse cx="34" cy="38" rx="13" ry="16" fill="#EC4899" />
        <ellipse cx="62" cy="34" rx="13" ry="16" fill="#38BDF8" />
        <ellipse cx="48" cy="46" rx="12" ry="15" fill="#FACC15" />
        <path d="M34 54 Q30 68 38 78 M62 50 Q66 64 58 78 M48 61 V78" stroke="#64748B" strokeWidth="2" fill="none" />
        <circle cx="22" cy="22" r="3" fill="#22C55E" />
        <circle cx="76" cy="22" r="3" fill="#7C3AED" />
      </svg>
    );
  }
  if (key === 'candle') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <path d="M48 16 C55 24 55 34 48 37 C41 34 41 24 48 16 Z" fill="#F97316" />
        <path d="M48 23 C51 27 51 33 48 35 C45 33 45 27 48 23 Z" fill="#FDE047" />
        <rect x="38" y="38" width="20" height="40" rx="5" fill="#EC4899" stroke="#BE185D" strokeWidth="2.5" />
        <path d="M38 48 L58 43 M38 59 L58 54 M38 70 L58 65" stroke="#FFFFFF" strokeWidth="3.5" />
      </svg>
    );
  }
  if (key === 'chips') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        {[28, 36, 44, 52, 60].map((x, idx) => (
          <rect key={x} x={x} y={20 + (idx % 2) * 5} width="8" height="32" rx="3" fill="#FACC15" stroke="#D97706" strokeWidth="2" />
        ))}
        <path d="M24 44 H72 L66 78 H30 Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="2.5" />
        <circle cx="48" cy="61" r="8" fill="#FDE047" />
      </svg>
    );
  }
  if (key === 'grapes') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#F3E8FF" />
        <path d="M48 18 V30" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="58" cy="24" rx="9" ry="5" fill="#22C55E" transform="rotate(-20 58 24)" />
        {[[36, 38], [48, 38], [60, 38], [40, 50], [52, 50], [44, 62], [54, 62], [48, 73]].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="8" fill="#9333EA" stroke="#6B21A8" strokeWidth="2" />
        ))}
      </svg>
    );
  }
  if (key === 'jam') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FFE4E6" />
        <rect x="30" y="20" width="36" height="10" rx="4" fill="#F59E0B" />
        <rect x="26" y="30" width="44" height="48" rx="12" fill="#E11D48" stroke="#9F1239" strokeWidth="2.5" />
        <rect x="33" y="42" width="30" height="22" rx="5" fill="#FFFBEB" />
        <text x="48" y="57" textAnchor="middle" fill="#BE123C" fontSize="11" fontWeight="900">JAM</text>
      </svg>
    );
  }
  if (key === 'chicken') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FFEDD5" />
        <path d="M24 62 C20 44 34 26 52 28 C66 30 70 46 58 58 L46 68 C36 74 26 70 24 62 Z" fill="#D97706" stroke="#92400E" strokeWidth="2.5" />
        <line x1="58" y1="58" x2="72" y2="72" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
        <circle cx="74" cy="70" r="5" fill="#FFFFFF" />
        <circle cx="70" cy="75" r="5" fill="#FFFFFF" />
      </svg>
    );
  }
  if (key === 'bread') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <path d="M18 52 C18 32 34 26 48 26 C62 26 78 32 78 52 V68 C78 73 74 76 68 76 H28 C22 76 18 73 18 68 Z" fill="#D97706" stroke="#92400E" strokeWidth="2.5" />
        <path d="M24 52 C24 38 36 33 48 33 C60 33 72 38 72 52 V68 H24 Z" fill="#FDE68A" />
        <line x1="36" y1="36" x2="42" y2="46" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
        <line x1="52" y1="36" x2="58" y2="46" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (key === 'fish') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <polygon points="62,48 80,32 80,64" fill="#0284C7" />
        <ellipse cx="44" cy="48" rx="24" ry="16" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
        <circle cx="30" cy="44" r="3" fill="#0F172A" />
        <path d="M40 36 Q48 48 40 60" stroke="#0284C7" strokeWidth="2.5" fill="none" />
      </svg>
    );
  }
  if (key === 'apple') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEE2E2" />
        <path d="M48 28 V18" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="58" cy="22" rx="9" ry="5" fill="#22C55E" transform="rotate(-25 58 22)" />
        <path d="M48 32 C34 24 20 38 24 56 C27 72 38 78 48 74 C58 78 69 72 72 56 C76 38 62 24 48 32 Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="2.5" />
        <ellipse cx="36" cy="46" rx="4" ry="8" fill="#FCA5A5" opacity="0.7" />
      </svg>
    );
  }
  if (key === 'banana') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF9C3" />
        <path d="M24 62 C36 74 68 68 74 30 C76 24 68 22 65 28 C58 48 40 56 26 54 C20 53 19 58 24 62 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="3" />
        <circle cx="71" cy="26" r="3.5" fill="#78350F" />
      </svg>
    );
  }
  if (key === 'juice' || key === 'orange juice') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FFEDD5" />
        <path d="M56 18 L52 38" stroke="#EF4444" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M30 34 H66 L61 78 H35 Z" fill="#FB923C" stroke="#C2410C" strokeWidth="2.5" />
        <circle cx="64" cy="34" r="10" fill="#F97316" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
    );
  }
  if (key === 'lemonade') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF9C3" />
        <path d="M56 18 L52 38" stroke="#16A34A" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M30 34 H66 L61 78 H35 Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.5" />
        <circle cx="64" cy="34" r="10" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
    );
  }
  if (key === 'water') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <path d="M30 30 H66 L61 78 H35 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3" />
        <path d="M32 46 Q48 41 64 46 L61 76 H35 Z" fill="#38BDF8" />
        <path d="M48 14 C55 24 55 30 48 32 C41 30 41 24 48 14 Z" fill="#0EA5E9" />
      </svg>
    );
  }
  if (key === 'milk') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DBEAFE" />
        <polygon points="32,32 48,18 64,32" fill="#38BDF8" stroke="#0284C7" strokeWidth="2.5" />
        <rect x="30" y="32" width="36" height="46" rx="5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3" />
        <rect x="30" y="48" width="36" height="16" fill="#38BDF8" />
        <text x="48" y="60" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900">MILK</text>
      </svg>
    );
  }

  // ==================== UNIT 5: ABILITIES & SPORTS ====================
  if (key === 'can' || key === 'be good at') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DCFCE7" />
        <circle cx="48" cy="48" r="28" fill="#22C55E" />
        <path d="M34 49 L44 59 L64 38" stroke="#FFFFFF" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (key === 'but') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <path d="M22 36 H70 M58 26 L72 36 L58 46" stroke="#22C55E" strokeWidth="5.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M74 62 H26 M38 52 L24 62 L38 72" stroke="#EF4444" strokeWidth="5.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (key === 'cook') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FFEDD5" />
        <path d="M30 42 C24 38 26 24 38 26 C42 18 56 18 60 26 C72 24 74 38 66 42 V50 H30 Z" fill="#FFFFFF" stroke="#EA580C" strokeWidth="3" />
        <rect x="24" y="58" width="44" height="16" rx="6" fill="#475569" />
        <line x1="68" y1="64" x2="82" y2="60" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
      </svg>
    );
  }
  if (key === 'draw' || key === 'drawing' || key === 'art') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FCE7F3" />
        <path d="M48 20 C26 20 18 36 22 54 C25 68 38 76 52 74 C60 73 62 66 57 62 C52 58 58 52 66 52 C75 52 78 40 72 30 C66 22 57 20 48 20 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="3" />
        <circle cx="34" cy="38" r="5" fill="#EF4444" />
        <circle cx="48" cy="31" r="5" fill="#3B82F6" />
        <circle cx="62" cy="37" r="5" fill="#22C55E" />
        <circle cx="34" cy="54" r="5" fill="#A855F7" />
      </svg>
    );
  }
  if (key === 'play the guitar') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <line x1="56" y1="36" x2="76" y2="16" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
        <circle cx="40" cy="58" r="18" fill="#F59E0B" stroke="#B45309" strokeWidth="3" />
        <circle cx="52" cy="44" r="12" fill="#F59E0B" stroke="#B45309" strokeWidth="3" />
        <circle cx="42" cy="55" r="6" fill="#78350F" />
      </svg>
    );
  }
  if (key === 'play the piano') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#EDE9FE" />
        <rect x="16" y="28" width="64" height="44" rx="8" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.5" />
        {[28, 40, 52, 64].map((x) => (
          <line key={x} x1={x} y1="28" x2={x} y2="72" stroke="#CBD5E1" strokeWidth="2" />
        ))}
        {[24, 36, 54, 66].map((x) => (
          <rect key={x} x={x} y="28" width="7" height="24" rx="2" fill="#0F172A" />
        ))}
      </svg>
    );
  }
  if (key === 'ride a bike') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <circle cx="28" cy="62" r="13" fill="none" stroke="#0F172A" strokeWidth="4" />
        <circle cx="68" cy="62" r="13" fill="none" stroke="#0F172A" strokeWidth="4" />
        <path d="M28 62 L44 40 H62 L68 62 M44 40 L52 62 H28 M59 32 H69" stroke="#EF4444" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="36" y1="36" x2="48" y2="36" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }
  if (key === 'ride a horse') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DCFCE7" />
        <rect x="26" y="42" width="38" height="20" rx="9" fill="#B45309" />
        <path d="M56 46 L68 24 L78 30 L70 42 L64 52 Z" fill="#B45309" />
        <line x1="32" y1="60" x2="30" y2="76" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
        <line x1="58" y1="60" x2="60" y2="76" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
        <circle cx="70" cy="30" r="2" fill="#FFFFFF" />
      </svg>
    );
  }
  if (key === 'roller skate') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FCE7F3" />
        <path d="M26 24 H48 V46 H68 C73 46 76 50 76 56 V62 H26 Z" fill="#EC4899" stroke="#9D174D" strokeWidth="2.5" />
        <circle cx="32" cy="70" r="6" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
        <circle cx="50" cy="70" r="6" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
        <circle cx="68" cy="70" r="6" fill="#38BDF8" stroke="#0369A1" strokeWidth="2" />
      </svg>
    );
  }
  if (key === 'swim') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#BAE6FD" />
        <circle cx="58" cy="38" r="9" fill="#FDBA74" />
        <path d="M26 52 Q44 38 66 52" stroke="#0284C7" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M14 62 Q24 54 34 62 Q44 70 54 62 Q64 54 74 62 Q80 66 84 62" stroke="#0284C7" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <path d="M14 74 Q24 66 34 74 Q44 82 54 74 Q64 66 74 74 Q80 78 84 74" stroke="#0369A1" strokeWidth="4" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (key === 'fly a kite') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <polygon points="52,16 74,38 52,60 30,38" fill="#F43F5E" stroke="#9F1239" strokeWidth="2.5" />
        <polygon points="52,16 74,38 52,38" fill="#FACC15" />
        <polygon points="52,60 30,38 52,38" fill="#38BDF8" />
        <path d="M52 60 Q40 72 24 78" stroke="#475569" strokeWidth="3" fill="none" strokeDasharray="4 4" />
      </svg>
    );
  }
  if (key === 'skip' || key === 'run') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DCFCE7" />
        <path d="M22 64 C22 22 74 22 74 64" stroke="#F97316" strokeWidth="4" fill="none" strokeDasharray={key === 'run' ? '6 4' : undefined} />
        <circle cx="48" cy="36" r="8" fill="#FDBA74" />
        <path d="M48 44 V60 M48 50 L36 56 M48 50 L60 56 M48 60 L38 74 M48 60 L58 74" stroke="#0284C7" strokeWidth="4.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (key === 'play badminton') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#ECFDF5" />
        <ellipse cx="40" cy="36" rx="14" ry="18" fill="none" stroke="#10B981" strokeWidth="4" transform="rotate(-30 40 36)" />
        <line x1="48" y1="50" x2="66" y2="76" stroke="#047857" strokeWidth="5" strokeLinecap="round" />
        <polygon points="62,24 76,28 68,40" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
        <circle cx="64" cy="38" r="4" fill="#EF4444" />
      </svg>
    );
  }
  if (key === 'sing' || key === 'singing' || key === 'singer') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#F3E8FF" />
        <rect x="38" y="20" width="20" height="30" rx="10" fill="#7C3AED" stroke="#4C1D95" strokeWidth="2.5" />
        <path d="M30 42 C30 56 66 56 66 42" stroke="#1E293B" strokeWidth="4" fill="none" strokeLinecap="round" />
        <line x1="48" y1="54" x2="48" y2="74" stroke="#1E293B" strokeWidth="4.5" />
        <line x1="36" y1="74" x2="60" y2="74" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="72" cy="26" r="4" fill="#EC4899" />
      </svg>
    );
  }
  if (key === 'dance') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FCE7F3" />
        <circle cx="48" cy="26" r="8" fill="#FDBA74" />
        <polygon points="48,36 32,62 64,62" fill="#EC4899" />
        <path d="M40 42 L24 32 M56 42 L72 30 M42 62 L36 78 M54 62 L62 76" stroke="#9D174D" strokeWidth="4" strokeLinecap="round" />
        <circle cx="24" cy="22" r="3" fill="#FACC15" />
        <circle cx="74" cy="22" r="3.5" fill="#7C3AED" />
      </svg>
    );
  }
  if (key === 'basketball') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FFEDD5" />
        <circle cx="48" cy="48" r="26" fill="#F97316" stroke="#9A3412" strokeWidth="3.5" />
        <path d="M22 48 H74 M48 22 V74 M30 28 Q46 48 30 68 M66 28 Q50 48 66 68" stroke="#7C2D12" strokeWidth="2.8" fill="none" />
      </svg>
    );
  }
  if (key === 'volleyball') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <circle cx="48" cy="48" r="26" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3.5" />
        <path d="M26 36 Q48 48 70 36 M26 60 Q48 48 70 60 M48 22 Q36 48 48 74" stroke="#F59E0B" strokeWidth="3.5" fill="none" />
      </svg>
    );
  }

  // ==================== UNIT 6: SCHOOL FACILITIES & LOCATIONS ====================
  if (key === 'city' || key === 'tall buildings') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DBEAFE" />
        <rect x="18" y="38" width="18" height="40" rx="3" fill="#3B82F6" />
        <rect x="38" y="20" width="22" height="58" rx="3" fill="#1D4ED8" />
        <rect x="62" y="32" width="18" height="46" rx="3" fill="#0EA5E9" />
        {[28, 38, 48, 58].map((y) => (
          <React.Fragment key={y}>
            <rect x="43" y={y} width="5" height="5" fill="#FEF08A" />
            <rect x="51" y={y} width="5" height="5" fill="#FEF08A" />
          </React.Fragment>
        ))}
      </svg>
    );
  }
  if (key === 'mountains') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <polygon points="14,76 42,26 70,76" fill="#10B981" />
        <polygon points="42,26 34,40 50,40" fill="#FFFFFF" />
        <polygon points="40,76 64,34 84,76" fill="#059669" />
        <polygon points="64,34 58,45 70,45" fill="#FFFFFF" />
      </svg>
    );
  }
  if (key === 'town') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <rect x="16" y="42" width="28" height="36" rx="3" fill="#F97316" />
        <polygon points="14,42 30,28 46,42" fill="#DC2626" />
        <rect x="50" y="36" width="30" height="42" rx="3" fill="#38BDF8" />
        <polygon points="48,36 65,22 82,36" fill="#0284C7" />
        <rect x="25" y="60" width="10" height="18" fill="#FEF3C7" />
        <rect x="60" y="58" width="10" height="20" fill="#FFFFFF" />
      </svg>
    );
  }
  if (key === 'village' || key === 'countryside') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DCFCE7" />
        <circle cx="72" cy="24" r="9" fill="#FACC15" />
        <path d="M10 66 Q48 48 86 66 V78 C86 83 82 86 76 86 H20 C14 86 10 83 10 78 Z" fill="#22C55E" />
        <polygon points="40,34 22,50 58,50" fill="#EA580C" />
        <rect x="26" y="50" width="28" height="20" fill="#FEF3C7" />
        <rect x="36" y="57" width="8" height="13" fill="#92400E" />
      </svg>
    );
  }
  if (key === 'building') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <rect x="22" y="24" width="52" height="54" rx="6" fill="#F59E0B" stroke="#B45309" strokeWidth="2.5" />
        {[32, 46].map((y) =>
          [30, 44, 58].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="9" height="9" rx="2" fill="#E0F2FE" />)
        )}
        <rect x="42" y="61" width="12" height="17" rx="2" fill="#78350F" />
      </svg>
    );
  }
  if (key === 'computer room' || key === 'computers' || key === 'it') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#EDE9FE" />
        <rect x="18" y="22" width="60" height="40" rx="7" fill="#1E293B" />
        <rect x="24" y="28" width="48" height="28" rx="4" fill="#38BDF8" />
        <text x="48" y="47" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="900">&lt;/&gt;</text>
        <rect x="42" y="62" width="12" height="9" fill="#475569" />
        <rect x="30" y="71" width="36" height="6" rx="3" fill="#334155" />
      </svg>
    );
  }
  if (key === 'garden' || key === 'school garden' || key === 'flower') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DCFCE7" />
        <line x1="48" y1="44" x2="48" y2="78" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="38" cy="64" rx="9" ry="5" fill="#22C55E" transform="rotate(-25 38 64)" />
        <ellipse cx="58" cy="62" rx="9" ry="5" fill="#22C55E" transform="rotate(25 58 62)" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <circle key={a} cx="48" cy="26" r="8" fill="#EC4899" transform={`rotate(${a} 48 38)`} />
        ))}
        <circle cx="48" cy="38" r="9" fill="#FACC15" />
      </svg>
    );
  }
  if (key === 'tree') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#ECFDF5" />
        <rect x="42" y="54" width="12" height="26" rx="3" fill="#92400E" />
        <circle cx="48" cy="34" r="18" fill="#22C55E" />
        <circle cx="34" cy="46" r="14" fill="#16A34A" />
        <circle cx="62" cy="46" r="14" fill="#16A34A" />
      </svg>
    );
  }
  if (key === 'playground' || key === 'play sports') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <path d="M22 72 L30 28 H54 L62 72" stroke="#0284C7" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <line x1="38" y1="28" x2="38" y2="56" stroke="#64748B" strokeWidth="2.5" />
        <line x1="46" y1="28" x2="46" y2="56" stroke="#64748B" strokeWidth="2.5" />
        <rect x="34" y="56" width="16" height="6" rx="3" fill="#EF4444" />
        <path d="M54 36 Q66 56 78 72" stroke="#F59E0B" strokeWidth="6" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  // ==================== UNIT 7 & 8: SUBJECTS & JOBS ====================
  if (key === 'subject' || key === 'every school day') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <rect x="20" y="56" width="56" height="16" rx="4" fill="#0284C7" />
        <rect x="24" y="38" width="52" height="16" rx="4" fill="#EF4444" />
        <rect x="20" y="20" width="50" height="16" rx="4" fill="#22C55E" />
      </svg>
    );
  }
  if (key === 'english') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DBEAFE" />
        <rect x="16" y="24" width="64" height="48" rx="12" fill="#2563EB" />
        <text x="48" y="56" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900">ABC</text>
      </svg>
    );
  }
  if (key === 'vietnamese') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEE2E2" />
        <rect x="18" y="20" width="60" height="56" rx="12" fill="#DC2626" />
        <polygon points="48,28 51,37 60,37 53,42 55.5,51 48,46 40.5,51 43,42 36,37 45,37" fill="#FACC15" />
        <text x="48" y="68" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="900">TIẾNG VIỆT</text>
      </svg>
    );
  }
  if (key === 'maths') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <rect x="18" y="18" width="28" height="28" rx="8" fill="#0284C7" />
        <rect x="50" y="18" width="28" height="28" rx="8" fill="#EF4444" />
        <rect x="18" y="50" width="28" height="28" rx="8" fill="#22C55E" />
        <rect x="50" y="50" width="28" height="28" rx="8" fill="#7C3AED" />
        <text x="32" y="38" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="900">+</text>
        <text x="64" y="38" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="900">−</text>
        <text x="32" y="70" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="900">×</text>
        <text x="64" y="70" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="900">÷</text>
      </svg>
    );
  }
  if (key === 'science') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#CCFBF1" />
        <path d="M40 20 H56 V36 L72 68 C74 73 70 78 64 78 H32 C26 78 22 73 24 68 L40 36 Z" fill="#FFFFFF" stroke="#0D9488" strokeWidth="3.5" />
        <path d="M32 54 H64 L70 68 C72 72 69 75 64 75 H32 C27 75 24 72 26 68 Z" fill="#10B981" />
        <circle cx="44" cy="64" r="3" fill="#FFFFFF" />
        <circle cx="54" cy="60" r="2.5" fill="#FFFFFF" />
        <circle cx="48" cy="14" r="3" fill="#14B8A6" />
      </svg>
    );
  }
  if (key === 'history and geography') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <circle cx="48" cy="44" r="24" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
        <path d="M34 32 Q44 38 42 50 Q32 52 28 42 Z M52 28 Q66 34 62 48 Q54 46 52 38 Z" fill="#22C55E" />
        <path d="M36 74 H60 M48 68 V74" stroke="#0369A1" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }
  if (key === 'pe' || key === 'sports day' || key === 'school gym') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEE2E2" />
        <path d="M30 22 H66 V40 C66 52 58 60 48 60 C38 60 30 52 30 40 Z" fill="#FACC15" stroke="#B45309" strokeWidth="3" />
        <path d="M30 28 H20 C20 40 24 46 30 46 M66 28 H76 C76 40 72 46 66 46" stroke="#D97706" strokeWidth="3.5" fill="none" />
        <rect x="44" y="60" width="8" height="10" fill="#B45309" />
        <rect x="34" y="70" width="28" height="8" rx="3" fill="#92400E" />
      </svg>
    );
  }
  if (key === 'english teacher' || key === 'maths teacher' || key === 'it teacher') {
    const label = key === 'english teacher' ? 'ABC' : key === 'maths teacher' ? '2+2' : 'IT';
    const board = key === 'english teacher' ? '#0284C7' : key === 'maths teacher' ? '#15803D' : '#7C3AED';
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#EDE9FE" />
        <rect x="44" y="18" width="36" height="28" rx="5" fill={board} stroke="#1E293B" strokeWidth="2.5" />
        <text x="62" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="900">{label}</text>
        <circle cx="32" cy="40" r="12" fill="#FED7AA" />
        <path d="M20 38 C22 26 42 26 44 38" fill="#1E293B" />
        <path d="M16 78 C16 60 48 60 48 78 Z" fill={board} />
      </svg>
    );
  }
  if (key === 'painter') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FCE7F3" />
        <ellipse cx="48" cy="26" rx="20" ry="9" fill="#EC4899" />
        <circle cx="48" cy="42" r="13" fill="#FED7AA" />
        <path d="M28 78 C28 60 68 60 68 78 Z" fill="#7C3AED" />
        <circle cx="68" cy="60" r="11" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
        <circle cx="65" cy="57" r="2.5" fill="#EF4444" />
        <circle cx="71" cy="59" r="2.5" fill="#3B82F6" />
        <circle cx="67" cy="64" r="2.5" fill="#22C55E" />
      </svg>
    );
  }
  if (key === 'why') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#EDE9FE" />
        <circle cx="48" cy="48" r="28" fill="#7C3AED" />
        <text x="48" y="60" textAnchor="middle" fill="#FFFFFF" fontSize="38" fontWeight="900">?</text>
      </svg>
    );
  }
  if (key === 'because') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <path d="M48 18 C34 18 26 28 28 42 C29 50 36 54 38 62 H58 C60 54 67 50 68 42 C70 28 62 18 48 18 Z" fill="#FACC15" stroke="#D97706" strokeWidth="3" />
        <rect x="39" y="64" width="18" height="10" rx="3" fill="#64748B" />
      </svg>
    );
  }
  if (key === 'write a letter') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <rect x="16" y="28" width="64" height="44" rx="8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="3.5" />
        <path d="M18 30 L48 54 L78 30" fill="none" stroke="#0284C7" strokeWidth="3.5" strokeLinejoin="round" />
      </svg>
    );
  }

  // ==================== UNIT 10: HOLIDAYS, WORLD CITIES & ADJECTIVES ====================
  if (key === 'beach') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#BAE6FD" />
        <circle cx="72" cy="24" r="10" fill="#FACC15" />
        <rect x="6" y="54" width="84" height="16" fill="#0EA5E9" />
        <path d="M6 68 Q48 60 90 68 V80 C90 85 84 90 76 90 H20 C12 90 6 85 6 80 Z" fill="#FDE68A" />
        <path d="M26 70 Q32 46 38 34" stroke="#92400E" strokeWidth="4.5" fill="none" />
        <path d="M38 34 Q24 28 20 38 M38 34 Q48 22 56 32 M38 34 Q50 36 52 46" stroke="#16A34A" strokeWidth="4" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (key === 'campsite') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DCFCE7" />
        <polygon points="48,22 18,74 78,74" fill="#F97316" stroke="#C2410C" strokeWidth="3" />
        <polygon points="48,46 36,74 60,74" fill="#7C2D12" />
        <polygon points="74,26 66,46 82,46" fill="#15803D" />
      </svg>
    );
  }
  if (key === 'zoo') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <circle cx="48" cy="48" r="22" fill="#F59E0B" />
        <circle cx="32" cy="30" r="8" fill="#F59E0B" />
        <circle cx="64" cy="30" r="8" fill="#F59E0B" />
        <circle cx="48" cy="50" r="15" fill="#FDE68A" />
        <circle cx="42" cy="46" r="2.5" fill="#0F172A" />
        <circle cx="54" cy="46" r="2.5" fill="#0F172A" />
        <polygon points="48,52 44,57 52,57" fill="#92400E" />
      </svg>
    );
  }
  if (key === 'bay') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#CCFBF1" />
        <polygon points="18,62 34,30 50,62" fill="#0F766E" />
        <polygon points="48,62 66,26 82,62" fill="#115E59" />
        <rect x="6" y="60" width="84" height="26" rx="12" fill="#0EA5E9" />
        <path d="M20 72 Q34 67 48 72 Q62 77 76 72" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (key === 'london') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0E7FF" />
        <polygon points="48,12 38,28 58,28" fill="#334155" />
        <rect x="36" y="28" width="24" height="52" rx="3" fill="#D97706" stroke="#92400E" strokeWidth="2.5" />
        <circle cx="48" cy="42" r="8" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
        <line x1="48" y1="42" x2="48" y2="37" stroke="#0F172A" strokeWidth="2" />
        <line x1="48" y1="42" x2="52" y2="42" stroke="#0F172A" strokeWidth="2" />
      </svg>
    );
  }
  if (key === 'sydney') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <path d="M16 62 Q28 24 44 62 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
        <path d="M36 62 Q52 20 68 62 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
        <path d="M58 62 Q70 34 82 62 Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.5" />
        <rect x="10" y="62" width="76" height="18" rx="8" fill="#0284C7" />
      </svg>
    );
  }
  if (key === 'tokyo') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FCE7F3" />
        <path d="M16 28 Q48 34 80 28" stroke="#DC2626" strokeWidth="7" fill="none" strokeLinecap="round" />
        <line x1="22" y1="42" x2="74" y2="42" stroke="#DC2626" strokeWidth="5" />
        <line x1="30" y1="30" x2="30" y2="76" stroke="#DC2626" strokeWidth="6" strokeLinecap="round" />
        <line x1="66" y1="30" x2="66" y2="76" stroke="#DC2626" strokeWidth="6" strokeLinecap="round" />
      </svg>
    );
  }
  if (key === 'bangkok') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <polygon points="48,14 38,38 58,38" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
        <polygon points="48,28 24,52 72,52" fill="#EA580C" />
        <rect x="30" y="52" width="36" height="26" rx="3" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
        <rect x="43" y="60" width="10" height="18" rx="4" fill="#B45309" />
      </svg>
    );
  }
  if (key === 'yesterday' || key === 'last weekend' || key === 'last month' || key === 'last summer') {
    const tag = key === 'yesterday' ? 'PAST' : key === 'last weekend' ? 'WKND' : key === 'last month' ? 'MON' : 'SUM';
    return renderDayCalendar(tag, '#0D9488', '#CCFBF1', (
      <path d="M58 56 H38 M46 48 L36 56 L46 64" stroke="#0F766E" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    ));
  }
  if (key === 'on holiday') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <rect x="38" y="22" width="20" height="12" rx="4" fill="none" stroke="#0369A1" strokeWidth="4" />
        <rect x="22" y="34" width="52" height="42" rx="9" fill="#F97316" stroke="#C2410C" strokeWidth="3" />
        <line x1="36" y1="34" x2="36" y2="76" stroke="#FDE047" strokeWidth="4" />
        <line x1="60" y1="34" x2="60" y2="76" stroke="#FDE047" strokeWidth="4" />
      </svg>
    );
  }
  if (key === 'busy' || key === 'noisy') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FFEDD5" />
        <rect x="18" y="48" width="42" height="20" rx="6" fill="#EF4444" />
        <rect x="24" y="38" width="26" height="12" rx="4" fill="#FCA5A5" />
        <circle cx="28" cy="70" r="6" fill="#1E293B" />
        <circle cx="50" cy="70" r="6" fill="#1E293B" />
        <path d="M64 34 Q72 40 64 46 M70 28 Q82 40 70 52" stroke="#EA580C" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (key === 'quiet') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#ECFDF5" />
        <path d="M12 64 Q48 48 84 64 V78 C84 83 80 86 74 86 H22 C16 86 12 83 12 78 Z" fill="#34D399" />
        <circle cx="48" cy="36" r="14" fill="#FDE68A" />
        <path d="M40 36 Q44 33 48 36 M50 36 Q54 33 58 36" stroke="#065F46" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (key === 'beautiful') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <path d="M18 64 A30 30 0 0 1 78 64" stroke="#EF4444" strokeWidth="6" fill="none" />
        <path d="M24 64 A24 24 0 0 1 72 64" stroke="#FACC15" strokeWidth="6" fill="none" />
        <path d="M30 64 A18 18 0 0 1 66 64" stroke="#22C55E" strokeWidth="6" fill="none" />
        <path d="M36 64 A12 12 0 0 1 60 64" stroke="#3B82F6" strokeWidth="6" fill="none" />
        <circle cx="24" cy="66" r="8" fill="#FFFFFF" />
        <circle cx="72" cy="66" r="8" fill="#FFFFFF" />
      </svg>
    );
  }
  if (key === 'fields') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF9C3" />
        <circle cx="72" cy="24" r="9" fill="#F59E0B" />
        <path d="M10 56 Q48 44 86 56 V78 C86 83 80 86 74 86 H22 C16 86 10 83 10 78 Z" fill="#84CC16" />
        <path d="M18 76 Q48 64 78 76 M24 66 Q48 56 72 66" stroke="#4D7C0F" strokeWidth="3" fill="none" />
      </svg>
    );
  }

  // ==================== NEWLY ADDED SGK WORDLIST & STARTER VOCABULARY ====================
  if (key === 'today') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <rect x="16" y="20" width="64" height="60" rx="13" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="3.5" />
        <path d="M16 32 C16 25 21 20 28 20 H68 C75 20 80 25 80 32 V39 H16 Z" fill="#F59E0B" />
        <rect x="28" y="13" width="7" height="14" rx="3.5" fill="#1E293B" />
        <rect x="61" y="13" width="7" height="14" rx="3.5" fill="#1E293B" />
        <text x="48" y="34" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="900" fontFamily="sans-serif">
          TODAY
        </text>
        <circle cx="48" cy="59" r="14" fill="#FDE047" stroke="#EA580C" strokeWidth="2.5" />
        <path d="M42 59 L46.5 63.5 L55 54.5" fill="none" stroke="#15803D" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (key === 'weekday') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DCFCE7" />
        <rect x="14" y="20" width="68" height="58" rx="12" fill="#FFFFFF" stroke="#16A34A" strokeWidth="3.2" />
        <path d="M14 31 C14 25 19 20 25 20 H71 C77 20 82 25 82 31 V37 H14 Z" fill="#16A34A" />
        <text x="48" y="32.5" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="900" fontFamily="sans-serif">
          MON – FRI
        </text>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x={20 + i * 11.5} y="44" width="9" height="14" rx="3" fill="#22C55E" />
            <circle cx={24.5 + i * 11.5} cy="51" r="2" fill="#FFFFFF" />
          </g>
        ))}
        <rect x="24" y="63" width="48" height="9" rx="4.5" fill="#E0F2FE" />
        <text x="48" y="70" textAnchor="middle" fill="#0369A1" fontSize="7.5" fontWeight="900" fontFamily="sans-serif">
          5 SCHOOL DAYS
        </text>
      </svg>
    );
  }
  if (key === 'when') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FCE7F3" />
        <circle cx="38" cy="48" r="22" fill="#FFFFFF" stroke="#EC4899" strokeWidth="4" />
        <line x1="38" y1="48" x2="38" y2="35" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="38" y1="48" x2="48" y2="48" stroke="#EC4899" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="38" cy="48" r="2.8" fill="#1E293B" />
        <circle cx="67" cy="42" r="17" fill="#7C3AED" />
        <text x="67" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900" fontFamily="sans-serif">
          ?
        </text>
        <rect x="24" y="73" width="48" height="12" rx="6" fill="#DB2777" />
        <text x="48" y="82" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900" fontFamily="sans-serif">
          WHEN?
        </text>
      </svg>
    );
  }
  if (key === 'hat') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <ellipse cx="48" cy="70" rx="33" ry="10" fill="#F97316" stroke="#C2410C" strokeWidth="2.5" />
        <path d="M24 68 Q26 30 48 28 Q70 30 72 68 Z" fill="#FB923C" stroke="#C2410C" strokeWidth="2.5" />
        <path d="M24 62 Q48 70 72 62 L72 68 Q48 76 24 68 Z" fill="#2563EB" />
        <circle cx="48" cy="48" r="4.5" fill="#FDE047" />
        <circle cx="37" cy="54" r="3" fill="#EC4899" />
        <circle cx="59" cy="54" r="3" fill="#22C55E" />
        <circle cx="48" cy="24" r="6" fill="#FDE047" stroke="#EA580C" strokeWidth="2" />
      </svg>
    );
  }
  if (key === 'jump') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#EDE9FE" />
        <ellipse cx="48" cy="80" rx="20" ry="5" fill="#C4B5FD" />
        <path d="M22 66 Q18 52 24 40 M74 66 Q78 52 72 40" stroke="#7C3AED" strokeWidth="3" strokeDasharray="4 4" fill="none" strokeLinecap="round" />
        <circle cx="48" cy="25" r="9" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
        <path d="M34 39 L48 36 L62 39" stroke="#7C3AED" strokeWidth="5.5" strokeLinecap="round" fill="none" />
        <path d="M48 36 V54" stroke="#2563EB" strokeWidth="8" strokeLinecap="round" />
        <path d="M46 53 L35 66 M50 53 L62 63" stroke="#1E293B" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M48 11 L44 16 H52 Z" fill="#10B981" />
      </svg>
    );
  }
  if (key === 'activity') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <circle cx="33" cy="36" r="14" fill="#FB923C" stroke="#C2410C" strokeWidth="2.5" />
        <path d="M23 36 H43 M33 22 V50" stroke="#FFFFFF" strokeWidth="2" />
        <rect x="52" y="22" width="26" height="24" rx="8" fill="#8B5CF6" />
        <circle cx="62" cy="38" r="3.5" fill="#FFFFFF" />
        <path d="M65.5 38 V27 L73 25 V35" stroke="#FFFFFF" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx="71" cy="36" r="3.2" fill="#FFFFFF" />
        <rect x="20" y="56" width="56" height="22" rx="11" fill="#10B981" />
        <polygon points="34,62 36,66 40,66 37,68.5 38,72.5 34,70 30,72.5 31,68.5 28,66 32,66" fill="#FDE047" />
        <text x="56" y="70.5" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900" fontFamily="sans-serif">
          ACTIVE!
        </text>
      </svg>
    );
  }
  if (key === 'outdoor') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#BAE6FD" />
        <circle cx="70" cy="26" r="10" fill="#FACC15" />
        <path d="M18 32 Q24 24 34 27 Q42 22 48 31 H18 Z" fill="#FFFFFF" />
        <path d="M10 64 Q48 48 86 64 V78 C86 83 80 86 74 86 H22 C16 86 10 83 10 78 Z" fill="#22C55E" />
        <rect x="26" y="47" width="6" height="20" rx="2" fill="#92400E" />
        <circle cx="29" cy="43" r="12" fill="#15803D" />
        <rect x="60" y="52" width="5" height="16" rx="2" fill="#92400E" />
        <circle cx="62.5" cy="48" r="9.5" fill="#16A34A" />
        <path d="M38 78 Q48 66 56 78" stroke="#FEF08A" strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (key === 'last') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#CCFBF1" />
        <circle cx="48" cy="44" r="24" fill="#FFFFFF" stroke="#0D9488" strokeWidth="4" />
        <path d="M56 44 H36 M43 36 L34 44 L43 52" fill="none" stroke="#0F766E" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="22" y="72" width="52" height="14" rx="7" fill="#0D9488" />
        <text x="48" y="82" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900" fontFamily="sans-serif">
          LAST
        </text>
      </svg>
    );
  }
  if (key === 'kick') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DCFCE7" />
        <circle cx="65" cy="36" r="14" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
        <polygon points="65,28 70,33 68,40 62,40 60,33" fill="#1E293B" />
        <path d="M40 50 L50 42 M44 58 L54 50" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M18 68 H44 C48 68 50 64 47 60 L38 52 L24 58 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
        <rect x="18" y="68" width="28" height="5" rx="2.5" fill="#FFFFFF" />
      </svg>
    );
  }
  if (key === 'cycle') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DBEAFE" />
        <circle cx="28" cy="62" r="14" fill="none" stroke="#1E293B" strokeWidth="4" />
        <circle cx="68" cy="62" r="14" fill="none" stroke="#1E293B" strokeWidth="4" />
        <path d="M28 62 L44 40 H60 L68 62 M44 40 L52 62 H28" fill="none" stroke="#0284C7" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M39 36 H49 M56 34 H66" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" />
        <path d="M14 34 H28 M18 42 H26" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  if (key === 'hobby') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FCE7F3" />
        <path
          d="M48 76 C26 61 18 48 18 35 C18 25 26 18 35 18 C41 18 46 21 48 26 C50 21 55 18 61 18 C70 18 78 25 78 35 C78 48 70 61 48 76 Z"
          fill="#EC4899"
          stroke="#BE185D"
          strokeWidth="2.5"
        />
        <polygon points="48,32 51.5,41 61,41 53.5,46.5 56,56 48,50.5 40,56 42.5,46.5 35,41 44.5,41" fill="#FEF08A" />
      </svg>
    );
  }
  if (key === 'come in') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FEF3C7" />
        <rect x="30" y="16" width="42" height="64" rx="6" fill="#FDE68A" stroke="#B45309" strokeWidth="3" />
        <path d="M46 16 L72 22 V74 L46 80 Z" fill="#D97706" stroke="#92400E" strokeWidth="2.5" />
        <circle cx="53" cy="49" r="3" fill="#FEF08A" />
        <path d="M16 49 H38 M32 42 L40 49 L32 56" fill="none" stroke="#16A34A" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (key === 'sit down') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#E0F2FE" />
        <path d="M26 30 V74 M26 54 H54 V74" stroke="#B45309" strokeWidth="5" strokeLinecap="round" fill="none" />
        <circle cx="44" cy="28" r="8" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
        <path d="M40 38 V52 H55 V68" stroke="#2563EB" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M72 24 V52 M65 45 L72 54 L79 45" fill="none" stroke="#0284C7" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (key === 'stand up') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#DCFCE7" />
        <circle cx="40" cy="24" r="8.5" fill="#FDBA74" stroke="#9A3412" strokeWidth="2" />
        <path d="M40 35 V58 M29 44 L40 39 L51 44 M35 58 V76 M45 58 V76" stroke="#7C3AED" strokeWidth="5.5" strokeLinecap="round" fill="none" />
        <path d="M70 64 V32 M63 39 L70 30 L77 39" fill="none" stroke="#16A34A" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (key === 'open your books') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#EDE9FE" />
        <path d="M16 30 Q32 24 48 32 V72 Q32 64 16 70 Z" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="3" />
        <path d="M80 30 Q64 24 48 32 V72 Q64 64 80 70 Z" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="3" />
        <line x1="23" y1="42" x2="41" y2="44" stroke="#A78BFA" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="23" y1="52" x2="41" y2="54" stroke="#A78BFA" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="55" y1="44" x2="73" y2="42" stroke="#38BDF8" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="55" y1="54" x2="73" y2="52" stroke="#38BDF8" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="48" cy="20" r="4" fill="#FACC15" />
      </svg>
    );
  }
  if (key === 'read aloud') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FFEDD5" />
        <path d="M14 42 Q27 37 40 43 V74 Q27 68 14 73 Z" fill="#FFFFFF" stroke="#EA580C" strokeWidth="2.8" />
        <path d="M66 42 Q53 37 40 43 V74 Q53 68 66 73 Z" fill="#FFFFFF" stroke="#EA580C" strokeWidth="2.8" />
        <path d="M62 28 Q70 32 70 40" stroke="#0284C7" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="M68 20 Q80 28 80 42" stroke="#7C3AED" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <circle cx="52" cy="27" r="7" fill="#FB923C" />
        <text x="52" y="30" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900">A</text>
      </svg>
    );
  }
  if (key === 'say goodbye') {
    return (
      <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
        <rect x="6" y="6" width="84" height="84" rx="22" fill="#FCE7F3" />
        <path d="M36 52 V30 C36 27 40 27 40 30 V44 V24 C40 21 45 21 45 24 V44 V26 C45 23 50 23 50 26 V46 V32 C50 29 55 29 55 32 V54 C55 64 49 70 41 70 C33 70 28 64 28 56 L24 46 C23 43 27 41 29 44 L36 52 Z" fill="#FDBA74" stroke="#C2410C" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M62 24 Q68 28 65 36 M69 20 Q77 27 73 39" stroke="#EC4899" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        <rect x="24" y="74" width="48" height="12" rx="6" fill="#EC4899" />
        <text x="48" y="83" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900" fontFamily="sans-serif">
          BYE!
        </text>
      </svg>
    );
  }

  // Fallback vivid colorful monogram badge (only if an unknown future word is added)
  const paletteByCat: Record<string, [string, string]> = {
    Country: ['#DBEAFE', '#1D4ED8'],
    Time: ['#FFEDD5', '#EA580C'],
    Routine: ['#E0F2FE', '#0284C7'],
    Day: ['#DCFCE7', '#15803D'],
    Food: ['#FEF3C7', '#D97706'],
    Drink: ['#E0F2FE', '#0284C7'],
    Ability: ['#EDE9FE', '#7C3AED'],
    Subject: ['#FEF3C7', '#B45309'],
    Job: ['#FCE7F3', '#BE185D'],
    Place: ['#CCFBF1', '#0F766E'],
  };
  const [bg, fg] = paletteByCat[category] || ['#EDE9FE', '#6D28D9'];
  const initials = word
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  return (
    <svg viewBox="0 0 96 96" className={className} role="img" aria-label={word}>
      <rect x="6" y="6" width="84" height="84" rx="22" fill={bg} />
      <circle cx="48" cy="48" r="28" fill={fg} />
      <text x="48" y="56" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900" fontFamily="sans-serif">
        {initials}
      </text>
    </svg>
  );
};
