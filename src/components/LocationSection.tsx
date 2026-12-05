import React from 'react';
import { Clock, MapPin, Navigation, Phone } from 'lucide-react';
import { getLocalizedClinicInfo, Lang } from '../data/dentalData';
import { getUiText } from '../data/translations';

interface LocationSectionProps {
  lang: Lang;
}

export const LocationSection: React.FC<LocationSectionProps> = ({ lang }) => {
  const t = getUiText(lang).location;
  const clinic = getLocalizedClinicInfo(lang);

  return (
    <section id="contacts" className="py-20 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 glass-panel rounded-3xl overflow-hidden min-h-[380px] lg:min-h-[440px] relative border-[#00E5FF]/20">
          <iframe
            title={t.mapTitle}
            src={`https://maps.google.com/maps?q=${encodeURIComponent(clinic.mapCoords)}&hl=${lang}&z=16&output=embed`}
            className="w-full h-full min-h-[380px] lg:min-h-[440px] border-0 dark-map-frame"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-[#00E5FF]/20 shadow-[inset_0_0_40px_rgba(5,7,10,0.45)]"
          />
        </div>

        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-6">
            <div>
              <div className="text-3d-brand text-3xl font-extrabold tracking-tight inline-block">
                {clinic.name}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {clinic.tagline}
              </p>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#00E5FF] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-slate-400">{t.addressLabel}</div>
                  <div className="text-sm font-semibold text-white mt-0.5">
                    {clinic.address}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#00E5FF] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-slate-400">{t.phoneLabel}</div>
                  <a
                    href={clinic.phoneHref}
                    className="text-sm font-display font-bold text-white hover:text-[#00E5FF] transition-colors mt-0.5 inline-block tabular-nums"
                  >
                    {clinic.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#00E5FF] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs text-slate-400">{t.hoursLabel}</div>
                  <div className="text-sm font-medium text-slate-200 mt-0.5 tabular-nums">
                    {clinic.hours}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {clinic.parking}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <a
            href={`https://maps.google.com/maps?q=${encodeURIComponent(clinic.mapCoords)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="neon-button w-full py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 tracking-wide"
          >
            <Navigation className="w-4 h-4" />
            <span>{t.directionsCta}</span>
          </a>
        </div>
      </div>
    </section>
  );
};
