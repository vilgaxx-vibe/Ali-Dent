import React, { useRef, useState } from 'react';
import {
  Activity,
  Calculator,
  ChevronRight,
  Clock,
  Minus,
  MoveHorizontal,
  Plus,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import {
  getLocalizedCalculatorProcedures,
  getLocalizedDoctors,
  getLocalizedServices,
  getLocalizedSymptomCases,
  Lang,
} from '../data/dentalData';
import { getUiText } from '../data/translations';

interface InteractiveLabSectionProps {
  lang: Lang;
  onApplyCalculatorToBooking: (primaryServiceId: string) => void;
  onHighlightToothIn3D: (fdi: string) => void;
  onSelectSymptomBooking: (doctorId: string, serviceId: string, fdi: string) => void;
}

function formatSom(num: number, lang: Lang): string {
  return (
    new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'ru-RU').format(num) +
    (lang === 'en' ? ' KGS' : ' сом')
  );
}

function formatDuration(minutes: number, minUnit: string, hourUnit: string): string {
  if (minutes <= 0) return `0 ${minUnit}`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} ${minUnit}`;
  if (m === 0) return `${h} ${hourUnit}`;
  return `${h} ${hourUnit} ${m} ${minUnit}`;
}

export const InteractiveLabSection: React.FC<InteractiveLabSectionProps> = ({
  lang,
  onApplyCalculatorToBooking,
  onHighlightToothIn3D,
  onSelectSymptomBooking,
}) => {
  const t = getUiText(lang).lab;
  const procedures = getLocalizedCalculatorProcedures(lang);
  const doctors = getLocalizedDoctors(lang);
  const services = getLocalizedServices(lang);
  const symptomCases = getLocalizedSymptomCases(lang);

  // 1. Before / After Slider State
  const [sliderPos, setSliderPos] = useState<number>(52);
  const compareRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef<boolean>(false);

  const updateSliderFromClientX = (clientX: number) => {
    const el = compareRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(4, Math.min(96, pct)));
  };

  // 2. Smart Cost Calculator State
  const [quantities, setQuantities] = useState<Record<string, number>>({
    calc_hygiene: 1,
    calc_whitening: 0,
    calc_endo: 0,
    calc_veneers: 4,
    calc_implant: 0,
    calc_aligners: 0,
  });

  const adjustQuantity = (id: string, delta: number, maxUnits: number) => {
    setQuantities((prev) => {
      const current = prev[id] ?? 0;
      const next = Math.max(0, Math.min(maxUnits, current + delta));
      return { ...prev, [id]: next };
    });
  };

  const toggleProcedure = (id: string) => {
    setQuantities((prev) => {
      const current = prev[id] ?? 0;
      return { ...prev, [id]: current > 0 ? 0 : 1 };
    });
  };

  const totalCost = procedures.reduce(
    (sum, proc) => sum + (quantities[proc.id] ?? 0) * proc.pricePerUnit,
    0
  );

  const totalMinutes = procedures.reduce(
    (sum, proc) => sum + (quantities[proc.id] ?? 0) * proc.minutesPerUnit,
    0
  );

  const primaryCalculatedService = (() => {
    let bestId = 'veneers';
    let bestSubtotal = -1;
    for (const proc of procedures) {
      const sub = (quantities[proc.id] ?? 0) * proc.pricePerUnit;
      if (sub > bestSubtotal) {
        bestSubtotal = sub;
        bestId = proc.serviceId;
      }
    }
    return bestId;
  })();

  // 3. Symptom Checker State (tracks id so switching language preserves active symptom)
  const [activeSymptomId, setActiveSymptomId] = useState<string>(symptomCases[0].id);
  const activeSymptom =
    symptomCases.find((s) => s.id === activeSymptomId) ?? symptomCases[0];
  const symptomDoctor = doctors.find((d) => d.id === activeSymptom.recommendedDoctorId);
  const symptomService = services.find((s) => s.id === activeSymptom.recommendedServiceId);

  return (
    <section id="calculator" className="py-20 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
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

      {/* Top Grid: Before/After Curtain + Smart Cost Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* 1. Interactive Before / After Curtain */}
        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {t.curtainTitle}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {t.curtainSub}
                </p>
              </div>
              <span className="font-display text-xs font-semibold text-[#00E5FF] tabular-nums">
                {Math.round(sliderPos)}%
              </span>
            </div>

            <div
              ref={compareRef}
              onPointerDown={(e) => {
                draggingRef.current = true;
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                updateSliderFromClientX(e.clientX);
              }}
              onPointerMove={(e) => {
                if (!draggingRef.current) return;
                updateSliderFromClientX(e.clientX);
              }}
              onPointerUp={() => {
                draggingRef.current = false;
              }}
              className="relative w-full h-72 sm:h-80 rounded-2xl overflow-hidden border border-[#00E5FF]/25 bg-[#05070A] select-none cursor-ew-resize touch-none"
              aria-label={t.curtainAria}
            >
              {/* AFTER Layer */}
              <div className="absolute inset-0">
                <svg viewBox="0 0 460 320" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
                  <defs>
                    <radialGradient id="afterBg" cx="50%" cy="50%" r="70%">
                      <stop offset="0%" stopColor="#0D213B" />
                      <stop offset="100%" stopColor="#05070A" />
                    </radialGradient>
                    <linearGradient id="whiteTooth" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFFFFF" />
                      <stop offset="70%" stopColor="#F0F9FF" />
                      <stop offset="100%" stopColor="#BAE6FD" />
                    </linearGradient>
                    <linearGradient id="gumHealthy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6D2849" />
                      <stop offset="100%" stopColor="#9D446E" />
                    </linearGradient>
                  </defs>
                  <rect width="460" height="320" fill="url(#afterBg)" />
                  <path
                    d="M62 160C115 95 190 92 230 104C270 92 345 95 398 160C345 232 275 245 230 245C185 245 115 232 62 160Z"
                    fill="#140A12"
                    stroke="#00E5FF"
                    strokeOpacity="0.4"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M84 146C125 112 335 112 376 146C345 130 115 130 84 146Z"
                    fill="url(#gumHealthy)"
                  />
                  <g fill="url(#whiteTooth)" stroke="#E0F2FE" strokeWidth="1">
                    <rect x="197" y="124" width="31" height="44" rx="8" />
                    <rect x="232" y="124" width="31" height="44" rx="8" />
                    <rect x="167" y="127" width="27" height="40" rx="8" />
                    <rect x="266" y="127" width="27" height="40" rx="8" />
                    <path d="M140 130C140 125 163 125 164 132V162C164 167 152 171 146 168C141 165 140 156 140 130Z" />
                    <path d="M296 132C297 125 320 125 320 130C320 156 319 165 314 168C308 171 296 167 296 162V132Z" />
                    <rect x="115" y="135" width="22" height="31" rx="7" opacity="0.92" />
                    <rect x="323" y="135" width="22" height="31" rx="7" opacity="0.92" />
                  </g>
                  <g fill="url(#whiteTooth)" stroke="#BAE6FD" strokeWidth="0.9" opacity="0.94">
                    <rect x="202" y="176" width="26" height="34" rx="7" />
                    <rect x="232" y="176" width="26" height="34" rx="7" />
                    <rect x="175" y="175" width="24" height="33" rx="7" />
                    <rect x="261" y="175" width="24" height="33" rx="7" />
                    <rect x="148" y="173" width="24" height="32" rx="7" />
                    <rect x="288" y="173" width="24" height="32" rx="7" />
                  </g>
                  <path d="M206 132V156M241 132V156M176 135V154M275 135V154" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
                  <circle cx="256" cy="133" r="2.2" fill="#00E5FF" />
                </svg>
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-[#05070A]/80 border border-[#00E5FF]/35 text-[11px] font-semibold text-[#00E5FF]">
                  {t.afterBadge}
                </div>
              </div>

              {/* BEFORE Layer */}
              <div
                className="absolute inset-0"
                style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
              >
                <svg viewBox="0 0 460 320" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
                  <defs>
                    <radialGradient id="beforeBg" cx="50%" cy="50%" r="70%">
                      <stop offset="0%" stopColor="#1B1917" />
                      <stop offset="100%" stopColor="#05070A" />
                    </radialGradient>
                    <linearGradient id="warmTooth" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#D6C79C" />
                      <stop offset="70%" stopColor="#C4B07B" />
                      <stop offset="100%" stopColor="#9E8B5A" />
                    </linearGradient>
                  </defs>
                  <rect width="460" height="320" fill="url(#beforeBg)" />
                  <path
                    d="M62 160C115 95 190 92 230 104C270 92 345 95 398 160C345 232 275 245 230 245C185 245 115 232 62 160Z"
                    fill="#170E12"
                    stroke="#64748B"
                    strokeOpacity="0.4"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M84 146C125 112 335 112 376 146C345 130 115 130 84 146Z"
                    fill="#5B2C3B"
                  />
                  <g fill="url(#warmTooth)" stroke="#786843" strokeWidth="1">
                    <rect x="193" y="125" width="31" height="44" rx="7" transform="rotate(-3 208 145)" />
                    <rect x="236" y="126" width="31" height="43" rx="7" transform="rotate(4 251 145)" />
                    <rect x="165" y="129" width="25" height="38" rx="6" transform="rotate(5 177 148)" />
                    <rect x="270" y="128" width="26" height="39" rx="6" transform="rotate(-4 283 148)" />
                    <path d="M138 131C138 126 161 126 162 133V161C162 166 150 170 144 167C139 164 138 155 138 131Z" />
                    <path d="M298 133C299 126 322 126 322 131C322 155 321 164 316 167C310 170 298 166 298 161V133Z" />
                    <rect x="115" y="136" width="21" height="30" rx="6" opacity="0.88" />
                    <rect x="324" y="136" width="21" height="30" rx="6" opacity="0.88" />
                  </g>
                  <g fill="url(#warmTooth)" stroke="#786843" strokeWidth="0.9" opacity="0.92">
                    <rect x="200" y="177" width="26" height="34" rx="6" transform="rotate(4 213 194)" />
                    <rect x="234" y="175" width="26" height="35" rx="6" transform="rotate(-5 247 192)" />
                    <rect x="174" y="176" width="24" height="32" rx="6" transform="rotate(-3 186 192)" />
                    <rect x="262" y="176" width="24" height="32" rx="6" transform="rotate(3 274 192)" />
                    <rect x="148" y="174" width="23" height="31" rx="6" />
                    <rect x="289" y="174" width="23" height="31" rx="6" />
                  </g>
                </svg>
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#05070A]/80 border border-white/15 text-[11px] font-semibold text-slate-300">
                  {t.beforeBadge}
                </div>
              </div>

              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 w-0.5 bg-[#00E5FF] shadow-[0_0_16px_rgba(0,229,255,0.95)] pointer-events-none"
                style={{ left: `${sliderPos}%` }}
              >
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#05070A] border-2 border-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.7)] flex items-center justify-center text-[#00E5FF]">
                  <MoveHorizontal className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-400 leading-relaxed">
            {t.curtainNote}
          </p>
        </div>

        {/* 2. Smart Cost Calculator */}
        <div className="lg:col-span-7 glass-panel rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#00E5FF]/10 border border-[#00E5FF]/25 text-[#00E5FF]">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {t.calcTitle}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {t.calcSub}
                  </p>
                </div>
              </div>
            </div>

            <div className="divide-y divide-white/10">
              {procedures.map((proc) => {
                const qty = quantities[proc.id] ?? 0;
                const active = qty > 0;
                return (
                  <div
                    key={proc.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => toggleProcedure(proc.id)}
                      className="flex items-center gap-3 text-left cursor-pointer group"
                    >
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors shrink-0 ${
                          active
                            ? 'bg-[#00E5FF] border-[#00E5FF] text-[#05070A]'
                            : 'border-white/25 bg-white/5 text-transparent group-hover:border-[#00E5FF]/60'
                        }`}
                      >
                        ✓
                      </span>
                      <div>
                        <div className={`text-sm font-medium transition-colors ${active ? 'text-white' : 'text-slate-300'}`}>
                          {proc.name}
                        </div>
                        <div className="text-xs text-slate-400 tabular-nums">
                          {formatSom(proc.pricePerUnit, lang)} / {proc.unitLabel}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center justify-between sm:justify-end gap-4 pl-8 sm:pl-0">
                      {proc.perTooth ? (
                        <div className="flex items-center gap-2 bg-white/[0.04] border border-white/10 rounded-xl px-2 py-1">
                          <button
                            type="button"
                            onClick={() => adjustQuantity(proc.id, -1, proc.maxUnits)}
                            aria-label={`- ${proc.name}`}
                            className="p-1 text-slate-300 hover:text-[#00E5FF] transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-display text-xs font-bold text-white tabular-nums w-14 text-center">
                            {qty} {proc.unitLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() => adjustQuantity(proc.id, 1, proc.maxUnits)}
                            aria-label={`+ ${proc.name}`}
                            className="p-1 text-slate-300 hover:text-[#00E5FF] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500">
                          {active ? t.included : t.notSelected}
                        </span>
                      )}

                      <div className="font-display text-sm font-bold text-white tabular-nums min-w-[92px] text-right">
                        {formatSom(qty * proc.pricePerUnit, lang)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Summary Bar */}
          <div className="mt-6 pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <div>
                <div className="text-xs text-slate-400">{t.totalEstimate}</div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#00E5FF] tabular-nums">
                  {formatSom(totalCost, lang)}
                </div>
              </div>
              <div className="pl-6 border-l border-white/10">
                <div className="text-xs text-slate-400">{t.chairTime}</div>
                <div className="flex items-center gap-1.5 text-base font-semibold text-white tabular-nums mt-0.5">
                  <Clock className="w-4 h-4 text-[#00E5FF]" />
                  <span>{formatDuration(totalMinutes, t.minUnit, t.hourUnit)}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={totalCost === 0}
              onClick={() => onApplyCalculatorToBooking(primaryCalculatedService)}
              className="neon-button disabled:opacity-40 disabled:pointer-events-none px-5 py-3 rounded-xl text-xs font-bold tracking-wide cursor-pointer whitespace-nowrap"
            >
              {t.applyCalcCta}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Express Symptom Advisor */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-6">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-2xl bg-[#00E5FF]/10 border border-[#00E5FF]/25 text-[#00E5FF] shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">
                {t.symptomTitle}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                {t.symptomSub}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {symptomCases.map((item) => {
              const isActive = item.id === activeSymptom.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSymptomId(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#00E5FF] text-[#05070A] shadow-[0_0_20px_rgba(0,229,255,0.4)]'
                      : 'bg-white/[0.04] border border-white/10 text-slate-300 hover:border-[#00E5FF]/40 hover:text-white'
                  }`}
                >
                  {item.tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Result Box */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 border-t border-white/10 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="text-xs font-medium text-[#00E5FF]">
              {t.probableCauseLabel} #{activeSymptom.exampleFdi}
            </div>
            <h4 className="text-lg sm:text-xl font-bold text-white">
              {activeSymptom.probableCause}
            </h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              {activeSymptom.clinicalNote}
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3">
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Stethoscope className="w-5 h-5 text-[#00E5FF] shrink-0" />
                <div>
                  <div className="text-[11px] text-slate-400">{t.recommendedDoctorLabel}</div>
                  <div className="text-sm font-bold text-white">
                    {symptomDoctor?.name}
                  </div>
                  <div className="text-xs text-[#00E5FF]">
                    {symptomService?.title}
                  </div>
                </div>
              </div>
              <span className="font-display text-sm font-bold text-white tabular-nums">
                #{activeSymptom.exampleFdi}
              </span>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap gap-2.5">
              <button
                type="button"
                onClick={() => onHighlightToothIn3D(activeSymptom.exampleFdi)}
                className="flex-1 py-2.5 px-4 rounded-xl border border-[#00E5FF]/40 bg-[#00E5FF]/10 hover:bg-[#00E5FF]/20 text-[#00E5FF] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.showIn3DCta}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onSelectSymptomBooking(
                    activeSymptom.recommendedDoctorId,
                    activeSymptom.recommendedServiceId,
                    activeSymptom.exampleFdi
                  )
                }
                className="flex-1 neon-button py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>{t.bookNowCta}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
