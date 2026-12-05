import React from 'react';
import { CalendarCheck, Star } from 'lucide-react';
import { DoctorItem, getLocalizedDoctors, Lang } from '../data/dentalData';
import { getUiText } from '../data/translations';
import { TiltCard } from './TiltCard';

interface DoctorsSectionProps {
  lang: Lang;
  selectedDoctorId: string;
  onSelectDoctorForBooking: (doctorId: string) => void;
}

const DoctorVectorPortrait: React.FC<{ doctor: DoctorItem; altPrefix: string }> = ({
  doctor,
  altPrefix,
}) => {
  const isFemale = doctor.id === 'sokolova' || doctor.id === 'krylova';
  const hasLoupes = doctor.id === 'lebedev' || doctor.id === 'voronov';

  return (
    <div className="relative w-full h-56 rounded-2xl overflow-hidden bg-gradient-to-b from-[#0C172B] to-[#060912] border border-white/10">
      <svg
        viewBox="0 0 280 220"
        className="w-full h-full"
        fill="none"
        role="img"
        aria-label={`${altPrefix}: ${doctor.name}`}
      >
        <defs>
          <radialGradient id={`glow-${doctor.id}`} cx="50%" cy="38%" r="55%">
            <stop offset="0%" stopColor={doctor.accentHue} stopOpacity="0.28" />
            <stop offset="70%" stopColor="#0066FF" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#05070A" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`coat-${doctor.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#162238" />
            <stop offset="100%" stopColor="#0B111E" />
          </linearGradient>
        </defs>

        <path
          d="M0 55H280M0 110H280M0 165H280M70 0V220M140 0V220M210 0V220"
          stroke="rgba(0,229,255,0.06)"
          strokeWidth="1"
        />

        <circle cx="140" cy="96" r="88" fill={`url(#glow-${doctor.id})`} />
        <circle
          cx="140"
          cy="94"
          r="66"
          stroke={doctor.accentHue}
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        <path
          d="M52 220C58 174 88 156 140 156C192 156 222 174 228 220H52Z"
          fill={`url(#coat-${doctor.id})`}
          stroke={doctor.accentHue}
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <path
          d="M114 158L140 206L166 158"
          stroke={doctor.accentHue}
          strokeOpacity="0.55"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M122 158L140 192L158 158Z" fill="#0F1D32" />

        <rect x="126" y="130" width="28" height="30" rx="10" fill="#1B2A42" />

        {isFemale && (
          <path
            d="M95 92C95 56 114 42 140 42C166 42 185 56 185 92L190 144C178 150 164 146 164 146H116C116 146 102 150 90 144L95 92Z"
            fill="#111C2E"
            stroke={doctor.accentHue}
            strokeOpacity="0.28"
            strokeWidth="1.2"
          />
        )}

        <path
          d="M106 84C106 60 120 48 140 48C160 48 174 60 174 84V104C174 125 159 140 140 140C121 140 106 125 106 104V84Z"
          fill="#1D2D48"
          stroke={doctor.accentHue}
          strokeOpacity="0.55"
          strokeWidth="1.6"
        />

        {isFemale ? (
          <path
            d="M104 82C106 54 122 44 142 44C164 44 176 58 176 82C164 68 148 64 134 68C120 72 112 76 104 82Z"
            fill="#0F1829"
          />
        ) : (
          <path
            d="M104 82C104 54 118 42 140 42C162 42 176 54 176 82C170 67 156 60 140 60C124 60 110 67 104 82Z"
            fill="#0E1726"
            stroke={doctor.accentHue}
            strokeOpacity="0.3"
            strokeWidth="1"
          />
        )}

        <path d="M120 91H131M149 91H160" stroke="#93C5FD" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M130 116C135 120 145 120 150 116" stroke="#00E5FF" strokeWidth="1.8" strokeLinecap="round" />

        {hasLoupes ? (
          <g>
            <rect
              x="114"
              y="84"
              width="21"
              height="13"
              rx="4"
              stroke="#00E5FF"
              strokeWidth="1.6"
              fill="rgba(0,229,255,0.12)"
            />
            <rect
              x="145"
              y="84"
              width="21"
              height="13"
              rx="4"
              stroke="#00E5FF"
              strokeWidth="1.6"
              fill="rgba(0,229,255,0.12)"
            />
            <path d="M135 90H145" stroke="#00E5FF" strokeWidth="1.5" />
            <circle cx="140" cy="74" r="3.5" fill="#00E5FF" fillOpacity="0.8" />
          </g>
        ) : (
          <path
            d="M116 83L133 83M147 83L164 83"
            stroke="#64748B"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        )}

        <text
          x="18"
          y="30"
          fill={doctor.accentHue}
          fillOpacity="0.65"
          fontFamily="Outfit, sans-serif"
          fontSize="14"
          fontWeight="700"
        >
          {doctor.initials}
        </text>
      </svg>
    </div>
  );
};

export const DoctorsSection: React.FC<DoctorsSectionProps> = ({
  lang,
  selectedDoctorId,
  onSelectDoctorForBooking,
}) => {
  const t = getUiText(lang).doctors;
  const doctors = getLocalizedDoctors(lang);

  return (
    <section id="doctors" className="py-20 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#00E5FF] mb-2">
            {t.eyebrow}
          </p>
          <h2 className="text-3d-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-balance">
            {t.heading}
          </h2>
        </div>
        <p className="text-sm sm:text-base text-slate-400 max-w-md leading-relaxed">
          {t.desc}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {doctors.map((doctor) => {
          const isSelected = selectedDoctorId === doctor.id;
          return (
            <TiltCard
              key={doctor.id}
              className={`glass-panel rounded-3xl p-5 flex flex-col justify-between transition-colors ${
                isSelected ? 'border-[#00E5FF]/60' : ''
              }`}
            >
              <div>
                <DoctorVectorPortrait doctor={doctor} altPrefix={t.portraitAltPrefix} />

                <div className="mt-5 flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span>{doctor.experience}</span>
                  <span className="inline-flex items-center gap-1 font-display font-semibold text-white tabular-nums">
                    <Star className="w-3.5 h-3.5 text-[#00E5FF] fill-[#00E5FF]" />
                    {doctor.rating}
                  </span>
                </div>

                <h3 className="mt-2 text-lg font-bold text-white">
                  {doctor.name}
                </h3>
                <p className="text-xs font-medium text-[#00E5FF] mt-0.5">
                  {doctor.role}
                </p>

                <p className="mt-3 text-xs text-slate-400 leading-relaxed">
                  {doctor.bio}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{doctor.specializationTag}</span>
                  <span className="font-display font-semibold text-slate-200 tabular-nums">
                    {doctor.casesCount}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectDoctorForBooking(doctor.id)}
                  className="w-full py-2.5 px-4 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-[#00E5FF] text-white hover:text-[#05070A] hover:border-[#00E5FF] font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>{t.bookCta}</span>
                </button>
              </div>
            </TiltCard>
          );
        })}
      </div>
    </section>
  );
};
