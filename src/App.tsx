import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, Menu, X } from 'lucide-react';
import { Dental3DScene } from './components/Dental3DScene';
import { ServicesSection } from './components/ServicesSection';
import { DoctorsSection } from './components/DoctorsSection';
import { InteractiveLabSection } from './components/InteractiveLabSection';
import { BookingSection } from './components/BookingSection';
import { LocationSection } from './components/LocationSection';
import { AiAssistantWidget } from './components/AiAssistantWidget';
import { getLocalizedClinicInfo, Lang } from './data/dentalData';
import { getUiText } from './data/translations';
import { JawViewMode } from './three/proceduralJaw';

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = window.localStorage.getItem('ident_lang');
      return saved === 'en' ? 'en' : 'ru';
    } catch {
      return 'ru';
    }
  });

  const [selectedFdi, setSelectedFdi] = useState<string | null>(null);
  const [bookingServiceId, setBookingServiceId] = useState<string>('veneers');
  const [bookingDoctorId, setBookingDoctorId] = useState<string>('sokolova');
  const [bookingToothFdi, setBookingToothFdi] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const [external3DTrigger, setExternal3DTrigger] = useState<{
    fdi: string;
    mode: JawViewMode;
    dissect: number;
  } | null>(null);

  const t = getUiText(lang);
  const clinic = getLocalizedClinicInfo(lang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.pageTitle;
    try {
      window.localStorage.setItem('ident_lang', lang);
    } catch {
      // ignore storage errors
    }
  }, [lang, t.pageTitle]);

  // Smooth cursor-following neon-blue glow
  const cursorGlowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;
    let targetX = -500;
    let targetY = -500;
    let currentX = -500;
    let currentY = -500;

    const handleMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const animateGlow = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      if (cursorGlowRef.current) {
        cursorGlowRef.current.style.transform = `translate3d(${currentX - 240}px, ${currentY - 240}px, 0)`;
      }
      rafId = requestAnimationFrame(animateGlow);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    rafId = requestAnimationFrame(animateGlow);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Scroll-reveal animation for sections
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('.js-reveal');
    if (!('IntersectionObserver' in window)) {
      sections.forEach((s) => s.classList.remove('opacity-0', 'translate-y-6'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('opacity-0', 'translate-y-6');
            entry.target.classList.add('opacity-100', 'translate-y-0');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBookTooth = (fdi: string, recommendedServiceId?: string) => {
    setBookingToothFdi(fdi);
    if (recommendedServiceId) {
      setBookingServiceId(recommendedServiceId);
    }
    scrollToSection('booking');
  };

  const handleSelectServiceForBooking = (serviceId: string) => {
    setBookingServiceId(serviceId);
    scrollToSection('booking');
  };

  const handleSelectDoctorForBooking = (doctorId: string) => {
    setBookingDoctorId(doctorId);
    scrollToSection('booking');
  };

  const handleHighlightToothIn3D = (fdi: string) => {
    setSelectedFdi(fdi);
    setExternal3DTrigger({ fdi, mode: 'anatomy', dissect: 82 });
    scrollToSection('atlas');
  };

  const handleSelectSymptomBooking = (
    doctorId: string,
    serviceId: string,
    fdi: string
  ) => {
    setBookingDoctorId(doctorId);
    setBookingServiceId(serviceId);
    setBookingToothFdi(fdi);
    scrollToSection('booking');
  };

  return (
    <div className="min-h-screen bg-[#05070A] text-[#E2E8F0] relative">
      {/* Cursor-following soft neon-blue ambient aura */}
      <div
        ref={cursorGlowRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 w-[480px] h-[480px] rounded-full z-0 hidden md:block"
        style={{
          background:
            'radial-gradient(circle, rgba(0, 229, 255, 0.085) 0%, rgba(0, 102, 255, 0.035) 45%, transparent 70%)',
          willChange: 'transform',
        }}
      />

      {/* Semantic Header */}
      <header className="fixed top-0 inset-x-0 z-40 bg-[#05070A]/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: 3D Wordmark */}
          <a
            href="#atlas"
            className="text-3d-brand text-2xl sm:text-3xl font-black tracking-tight whitespace-nowrap shrink-0"
          >
            {clinic.name}
          </a>

          {/* Zone 2: Single-line Anchor Navigation */}
          <nav
            aria-label={lang === 'en' ? 'Primary navigation' : 'Основная навигация'}
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-300"
          >
            {t.nav.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#00E5FF] transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Language Switcher + Primary Action + Mobile Menu Button */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div
              role="group"
              aria-label={lang === 'en' ? 'Language selector' : 'Выбор языка'}
              className="flex items-center bg-white/[0.04] border border-white/15 rounded-xl p-0.5 shrink-0"
            >
              {(['ru', 'en'] as const).map((code) => {
                const active = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    aria-pressed={active}
                    className={`px-2.5 py-1 rounded-[9px] font-display text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#00E5FF] text-[#05070A] shadow-[0_0_14px_rgba(0,229,255,0.45)]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {code.toUpperCase()}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollToSection('booking')}
              className="neon-button px-3.5 sm:px-5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.quickBook}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={t.openMenuAria}
              className="lg:hidden p-2 rounded-xl border border-white/15 text-slate-200 hover:text-[#00E5FF]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label={lang === 'en' ? 'Mobile navigation' : 'Мобильное меню'}
            className="lg:hidden border-t border-white/10 bg-[#070B14]/95 px-4 py-4 flex flex-col gap-2"
          >
            {t.nav.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 rounded-xl text-sm font-medium text-slate-200 hover:bg-white/5 hover:text-[#00E5FF]"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main className="relative z-10 pt-20 sm:pt-24">
        {/* 1. Hero Section with Interactive 3D Jaw Model */}
        <section
          id="atlas"
          className="px-4 sm:px-6 lg:px-8 pt-6 pb-14 max-w-7xl mx-auto"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
            <div className="max-w-3xl">
              <p className="text-xs sm:text-sm font-medium text-[#00E5FF] mb-2">
                {t.heroEyebrow}
              </p>
              <h1 className="text-3d-heading text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] text-balance">
                {t.heroTitleBefore} <span className="text-3d-cyan">{clinic.name}</span>{t.heroTitleAfter}
              </h1>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3 max-w-md">
              <p className="text-sm text-slate-400 leading-relaxed lg:text-right">
                {t.heroDesc}
              </p>
              <a
                href="#services"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00E5FF] hover:text-white transition-colors whitespace-nowrap"
              >
                <span>{t.heroCta}</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <Dental3DScene
            lang={lang}
            selectedFdi={selectedFdi}
            onSelectTooth={(fdi) => {
              setSelectedFdi(fdi);
              if (fdi) setBookingToothFdi(fdi);
            }}
            onBookTooth={handleBookTooth}
            externalModeTrigger={external3DTrigger}
          />
        </section>

        {/* 2. Services Section */}
        <div className="js-reveal reveal-section opacity-0 translate-y-6">
          <ServicesSection
            lang={lang}
            selectedServiceId={bookingServiceId}
            onSelectServiceForBooking={handleSelectServiceForBooking}
          />
        </div>

        {/* 3. Doctors Section */}
        <div className="js-reveal reveal-section opacity-0 translate-y-6">
          <DoctorsSection
            lang={lang}
            selectedDoctorId={bookingDoctorId}
            onSelectDoctorForBooking={handleSelectDoctorForBooking}
          />
        </div>

        {/* 4. Interactive Features */}
        <div className="js-reveal reveal-section opacity-0 translate-y-6">
          <InteractiveLabSection
            lang={lang}
            onApplyCalculatorToBooking={(svcId) => {
              setBookingServiceId(svcId);
              scrollToSection('booking');
            }}
            onHighlightToothIn3D={handleHighlightToothIn3D}
            onSelectSymptomBooking={handleSelectSymptomBooking}
          />
        </div>

        {/* 5. Online Booking Form */}
        <div className="js-reveal reveal-section opacity-0 translate-y-6">
          <BookingSection
            lang={lang}
            serviceId={bookingServiceId}
            onChangeServiceId={setBookingServiceId}
            doctorId={bookingDoctorId}
            onChangeDoctorId={setBookingDoctorId}
            selectedToothFdi={bookingToothFdi}
            onChangeToothFdi={setBookingToothFdi}
          />
        </div>

        {/* 6. Location Map & Contacts */}
        <div className="js-reveal reveal-section opacity-0 translate-y-6">
          <LocationSection lang={lang} />
        </div>
      </main>

      {/* Semantic Minimalist Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#040609]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-2">
            <a
              href="#atlas"
              className="text-3d-brand text-3xl font-black tracking-tight inline-block"
            >
              {clinic.name}
            </a>
            <p className="text-xs text-slate-400">
              {t.footer.prefix} · {clinic.address}
            </p>
          </div>

          <nav
            aria-label={lang === 'en' ? 'Footer navigation' : 'Навигация в подвале'}
            className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-slate-400"
          >
            {t.nav.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#00E5FF] transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {/* Instagram @ali_dent.kg */}
            <a
              href="https://www.instagram.com/ali_dent.kg/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram ${clinic.name}`}
              className="w-9 h-9 rounded-xl border border-white/15 bg-white/[0.03] hover:border-[#00E5FF]/50 hover:text-[#00E5FF] flex items-center justify-center text-slate-300 transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 stroke-current fill-none" strokeWidth="2" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
            {/* 2GIS Bishkek */}
            <a
              href="https://2gis.kg/bishkek/firm/70000001033857800"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`2GIS ${clinic.name}`}
              className="px-3 h-9 rounded-xl border border-white/15 bg-white/[0.03] hover:border-[#00E5FF]/50 hover:text-[#00E5FF] flex items-center justify-center text-xs font-display font-bold text-slate-300 transition-colors whitespace-nowrap"
            >
              2GIS
            </a>
          </div>
        </div>

        <div className="border-t border-white/5 py-4 px-4 text-center text-[11px] text-slate-500">
          © {new Date().getFullYear()} {t.footer.copyright}
        </div>
      </footer>

      <AiAssistantWidget lang={lang} onGoToBooking={() => scrollToSection('booking')} />
    </div>
  );
}
