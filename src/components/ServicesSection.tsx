import React from 'react';
import { ArrowUpRight, Clock } from 'lucide-react';
import { getLocalizedServices, Lang, ServiceItem } from '../data/dentalData';
import { getUiText } from '../data/translations';
import { TiltCard } from './TiltCard';

interface ServicesSectionProps {
  lang: Lang;
  selectedServiceId: string;
  onSelectServiceForBooking: (serviceId: string) => void;
}

const ServiceVectorGlyph: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case 'implant':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <path
            d="M17 10C17 7.8 19.5 6 24 6C28.5 6 31 7.8 31 10L29.5 18.5C29.3 19.6 28.3 20.5 27.1 20.5H20.9C19.7 20.5 18.7 19.6 18.5 18.5L17 10Z"
            stroke="#00E5FF"
            strokeWidth="1.75"
            fill="rgba(0,229,255,0.1)"
          />
          <path
            d="M20 24H28M19.5 28.5H28.5M20.5 33H27.5M21.5 37.5H26.5M24 20.5V41"
            stroke="#38BDF8"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'veneers':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <path
            d="M14 14C14 10.5 18.5 8 24 8C29.5 8 34 10.5 34 14V27C34 34 29.5 39 24 39C18.5 39 14 34 14 27V14Z"
            stroke="#00E5FF"
            strokeWidth="1.75"
            fill="rgba(0,229,255,0.08)"
          />
          <path
            d="M18 14C20 12.5 28 12.5 30 14V25C30 30 27 34 24 34C21 34 18 30 18 25V14Z"
            stroke="#FFFFFF"
            strokeOpacity="0.6"
            strokeWidth="1.35"
          />
          <path d="M21 17L23 20L27 15" stroke="#00E5FF" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'endo':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <circle cx="24" cy="20" r="11" stroke="#00E5FF" strokeWidth="1.75" fill="rgba(0,229,255,0.08)" />
          <circle cx="24" cy="20" r="5" stroke="#38BDF8" strokeWidth="1.5" />
          <path d="M24 9V5M24 35V42M13 20H9M39 20H35" stroke="#00E5FF" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M24 25V39M24 30L19 36M24 30L29 36" stroke="#FFD166" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'whitening':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <path
            d="M16 15C16 11.5 19.5 9 24 9C28.5 9 32 11.5 32 15C32 22 29 37 26.5 37C25 37 25 30 24 30C23 30 23 37 21.5 37C19 37 16 22 16 15Z"
            stroke="#00E5FF"
            strokeWidth="1.75"
            fill="rgba(0,229,255,0.1)"
          />
          <path d="M10 13L13 15M38 13L35 15M24 4V7" stroke="#38BDF8" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    case 'aligners':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <path
            d="M9 28C9 17 15.5 11 24 11C32.5 11 39 17 39 28"
            stroke="#00E5FF"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M13 29C13 20 17.5 15.5 24 15.5C30.5 15.5 35 20 35 29"
            stroke="#38BDF8"
            strokeWidth="1.5"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />
          <circle cx="15" cy="21" r="2" fill="#00E5FF" />
          <circle cx="24" cy="14" r="2" fill="#00E5FF" />
          <circle cx="33" cy="21" r="2" fill="#00E5FF" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
          <path
            d="M12 29C18 29 22 25 24 16C26 25 30 29 36 29"
            stroke="#00E5FF"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M14 21C18 21 20 17 20 11M34 21C30 21 28 17 28 11"
            stroke="#38BDF8"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="24" cy="34" r="4" stroke="#00E5FF" strokeWidth="1.75" fill="rgba(0,229,255,0.12)" />
        </svg>
      );
  }
};

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  lang,
  selectedServiceId,
  onSelectServiceForBooking,
}) => {
  const t = getUiText(lang).services;
  const services = getLocalizedServices(lang);

  return (
    <section id="services" className="py-20 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service: ServiceItem) => {
          const isSelected = selectedServiceId === service.id;
          return (
            <TiltCard
              key={service.id}
              className={`glass-panel rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-colors ${
                isSelected ? 'border-[#00E5FF]/55' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div className="p-2.5 rounded-2xl bg-[#00E5FF]/10 border border-[#00E5FF]/20">
                    <ServiceVectorGlyph id={service.id} />
                  </div>
                  <span className="font-display text-sm font-semibold text-slate-500 tabular-nums">
                    {service.number}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                  {service.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#00E5FF]">
                  {service.subtitle}
                </p>

                <p className="mt-4 text-sm text-slate-400 leading-relaxed">
                  {service.description}
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-white/10 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-slate-400">{t.priceLabel}</div>
                    <div className="font-display text-lg font-bold text-white tabular-nums">
                      {service.priceFormatted}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-slate-400">{t.durationLabel}</div>
                    <div className="flex items-center justify-end gap-1.5 text-sm font-medium text-slate-200 tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#00E5FF]" />
                      <span>{service.duration}</span>
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-400">{service.highlight}</div>

                <button
                  type="button"
                  onClick={() => onSelectServiceForBooking(service.id)}
                  className="w-full py-2.5 px-4 rounded-xl border border-[#00E5FF]/35 bg-[#00E5FF]/10 hover:bg-[#00E5FF] text-[#00E5FF] hover:text-[#05070A] font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>{t.selectCta}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </TiltCard>
          );
        })}
      </div>
    </section>
  );
};
