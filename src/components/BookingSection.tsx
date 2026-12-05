import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import {
  getLocalizedDoctors,
  getLocalizedServices,
  getLocalizedToothMap,
  Lang,
  TIME_SLOTS,
} from '../data/dentalData';
import { getUiText } from '../data/translations';

interface BookingSectionProps {
  lang: Lang;
  serviceId: string;
  onChangeServiceId: (id: string) => void;
  doctorId: string;
  onChangeDoctorId: (id: string) => void;
  selectedToothFdi: string;
  onChangeToothFdi: (fdi: string) => void;
}

interface BookingTicket {
  ticketNumber: string;
  serviceTitle: string;
  doctorName: string;
  doctorRole: string;
  date: string;
  time: string;
  toothDisplay: string;
  patientName: string;
  patientPhone: string;
}

export const BookingSection: React.FC<BookingSectionProps> = ({
  lang,
  serviceId,
  onChangeServiceId,
  doctorId,
  onChangeDoctorId,
  selectedToothFdi,
  onChangeToothFdi,
}) => {
  const t = getUiText(lang).booking;
  const services = getLocalizedServices(lang);
  const doctors = getLocalizedDoctors(lang);
  const toothMap = getLocalizedToothMap(lang);

  const todayStr = new Date().toISOString().split('T')[0];

  const [date, setDate] = useState<string>(todayStr);
  const [timeSlot, setTimeSlot] = useState<string>(TIME_SLOTS[1]);
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [ticket, setTicket] = useState<BookingTicket | null>(null);

  const selectedService = services.find((s) => s.id === serviceId) ?? services[0];
  const selectedDoctor = doctors.find((d) => d.id === doctorId) ?? doctors[0];
  const toothInfo = selectedToothFdi ? toothMap[selectedToothFdi] : null;

  const formatPhoneInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (!digits) return '';
    let normalized = digits;
    if (normalized.startsWith('0')) {
      normalized = '996' + normalized.slice(1);
    } else if (!normalized.startsWith('996')) {
      normalized = '996' + normalized;
    }
    normalized = normalized.slice(0, 12);
    let formatted = '+996';
    if (normalized.length > 3) formatted += ` (${normalized.slice(3, 6)}`;
    if (normalized.length >= 6) formatted += ')';
    if (normalized.length > 6) formatted += ` ${normalized.slice(6, 8)}`;
    if (normalized.length > 8) formatted += `-${normalized.slice(8, 10)}`;
    if (normalized.length > 10) formatted += `-${normalized.slice(10, 12)}`;
    return formatted;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedName = name.trim();
    const digitsCount = phone.replace(/\D/g, '').length;

    if (trimmedName.length < 2) {
      setErrorMsg(t.errName);
      return;
    }
    if (digitsCount < 12) {
      setErrorMsg(t.errPhone);
      return;
    }
    if (!date) {
      setErrorMsg(t.errDate);
      return;
    }

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    setTicket({
      ticketNumber: `AD-${randomCode}`,
      serviceTitle: selectedService.title,
      doctorName: selectedDoctor.name,
      doctorRole: selectedDoctor.role,
      date,
      time: timeSlot,
      toothDisplay: toothInfo
        ? `FDI #${toothInfo.fdi} — ${toothInfo.shortLabel}`
        : selectedToothFdi
          ? `FDI #${selectedToothFdi}`
          : t.ticketFullExam,
      patientName: trimmedName,
      patientPhone: phone,
    });
  };

  const formatDateStr = (isoDate: string) => {
    if (!isoDate) return '';
    const [y, m, d] = isoDate.split('-');
    return lang === 'en' ? `${m}/${d}/${y}` : `${d}.${m}.${y}`;
  };

  return (
    <section id="booking" className="py-20 lg:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="glass-panel rounded-3xl p-6 sm:p-10 lg:p-12 border-[#00E5FF]/25 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-28 w-80 h-80 rounded-full bg-[#00E5FF]/10 blur-3xl"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start relative z-10">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-sm font-medium text-[#00E5FF] mb-2">
                {t.eyebrow}
              </p>
              <h2 className="text-3d-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
                {t.heading}
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-400 leading-relaxed">
                {t.desc}
              </p>
            </div>

            <div className="space-y-4 pt-2 border-t border-white/10">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-[#00E5FF] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-white">
                    {t.feat1Title}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {t.feat1Desc}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#00E5FF] shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-white">
                    {t.feat2Title}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {t.feat2Desc}
                  </p>
                </div>
              </div>
            </div>

            {/* Live Selected Tooth Card */}
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">{t.selectedToothLabel}</span>
                {selectedToothFdi && (
                  <button
                    type="button"
                    onClick={() => onChangeToothFdi('')}
                    className="text-[#00E5FF] hover:underline cursor-pointer"
                  >
                    {t.resetTooth}
                  </button>
                )}
              </div>
              <div className="text-sm font-bold text-white">
                {toothInfo
                  ? `FDI #${toothInfo.fdi} · ${toothInfo.name}`
                  : selectedToothFdi
                    ? `FDI #${selectedToothFdi}`
                    : t.noToothSelected}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="booking-service" className="block text-xs font-medium text-slate-300 mb-1.5">
                  {t.serviceLabel}
                </label>
                <select
                  id="booking-service"
                  value={serviceId}
                  onChange={(e) => onChangeServiceId(e.target.value)}
                  className="w-full rounded-xl bg-[#070B14] border border-white/15 focus:border-[#00E5FF] focus:outline-none px-3.5 py-2.5 text-sm text-white"
                >
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title} ({s.priceFormatted})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="booking-doctor" className="block text-xs font-medium text-slate-300 mb-1.5">
                  {t.doctorLabel}
                </label>
                <select
                  id="booking-doctor"
                  value={doctorId}
                  onChange={(e) => onChangeDoctorId(e.target.value)}
                  className="w-full rounded-xl bg-[#070B14] border border-white/15 focus:border-[#00E5FF] focus:outline-none px-3.5 py-2.5 text-sm text-white"
                >
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} — {d.role}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="booking-date" className="block text-xs font-medium text-slate-300 mb-1.5">
                  {t.dateLabel}
                </label>
                <input
                  id="booking-date"
                  type="date"
                  min={todayStr}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl bg-[#070B14] border border-white/15 focus:border-[#00E5FF] focus:outline-none px-3.5 py-2.5 text-sm text-white tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="booking-tooth" className="block text-xs font-medium text-slate-300 mb-1.5">
                  {t.toothInputLabel}
                </label>
                <input
                  id="booking-tooth"
                  type="text"
                  placeholder={t.toothPlaceholder}
                  value={selectedToothFdi}
                  onChange={(e) => onChangeToothFdi(e.target.value.replace(/[^\d]/g, '').slice(0, 2))}
                  className="w-full rounded-xl bg-[#070B14] border border-white/15 focus:border-[#00E5FF] focus:outline-none px-3.5 py-2.5 text-sm text-white font-display tabular-nums placeholder:text-slate-500 placeholder:font-sans"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-300 mb-2">
                {t.timeSlotsLabel}
              </span>
              <div className="flex flex-wrap gap-2">
                {TIME_SLOTS.map((slot) => {
                  const active = timeSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setTimeSlot(slot)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-display font-semibold tabular-nums transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#00E5FF] text-[#05070A] shadow-[0_0_16px_rgba(0,229,255,0.45)]'
                          : 'bg-[#070B14] border border-white/15 text-slate-300 hover:border-[#00E5FF]/50 hover:text-white'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="booking-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                  {t.nameLabel}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="booking-name"
                    type="text"
                    required
                    placeholder={t.namePlaceholder}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl bg-[#070B14] border border-white/15 focus:border-[#00E5FF] focus:outline-none pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="booking-phone" className="block text-xs font-medium text-slate-300 mb-1.5">
                  {t.phoneLabel}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="booking-phone"
                    type="tel"
                    required
                    placeholder={t.phonePlaceholder}
                    value={phone}
                    onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
                    className="w-full rounded-xl bg-[#070B14] border border-white/15 focus:border-[#00E5FF] focus:outline-none pl-10 pr-3.5 py-2.5 text-sm text-white font-display tabular-nums placeholder:text-slate-500 placeholder:font-sans"
                  />
                </div>
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs font-medium text-rose-400" role="alert">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="neon-button w-full py-3.5 px-6 rounded-xl text-sm font-bold tracking-wide cursor-pointer"
            >
              {t.submitCta}
            </button>
          </form>
        </div>
      </div>

      {/* Neon Ticket Confirmation Modal */}
      {ticket && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ticket-modal-title"
        >
          <div className="glass-panel rounded-3xl max-w-md w-full p-6 sm:p-8 border-[#00E5FF]/50 shadow-[0_0_60px_rgba(0,229,255,0.28)] relative">
            <button
              type="button"
              onClick={() => setTicket(null)}
              aria-label={t.closeTicketAria}
              className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-2xl bg-[#00E5FF]/15 border border-[#00E5FF]/40 flex items-center justify-center text-[#00E5FF]">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-display font-semibold text-[#00E5FF]">
                  {t.ticketPrefix} · {ticket.ticketNumber}
                </div>
                <h3 id="ticket-modal-title" className="text-xl font-bold text-white">
                  {t.ticketTitle}
                </h3>
              </div>
            </div>

            <div className="rounded-2xl bg-[#05070A]/80 border border-dashed border-[#00E5FF]/35 p-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-slate-400">{t.ticketPatient}</span>
                <span className="font-semibold text-white text-right">{ticket.patientName}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-400">{t.ticketPhone}</span>
                <span className="font-display font-medium text-slate-200 tabular-nums">{ticket.patientPhone}</span>
              </div>
              <div className="border-t border-white/10 my-2" />
              <div className="flex justify-between gap-4">
                <span className="text-slate-400">{t.ticketService}</span>
                <span className="font-semibold text-white text-right">{ticket.serviceTitle}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-400">{t.ticketDoctor}</span>
                <span className="font-semibold text-[#00E5FF] text-right">{ticket.doctorName}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-400">{t.ticketTooth}</span>
                <span className="font-medium text-slate-200 text-right">{ticket.toothDisplay}</span>
              </div>
              <div className="border-t border-white/10 my-2" />
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <Calendar className="w-4 h-4 text-[#00E5FF]" />
                  <span className="font-display tabular-nums">{formatDateStr(ticket.date)}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-white font-bold">
                  <Clock className="w-4 h-4 text-[#00E5FF]" />
                  <span className="font-display tabular-nums">{ticket.time}</span>
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-400 text-center">
              {t.ticketNote}
            </p>

            <button
              type="button"
              onClick={() => setTicket(null)}
              className="neon-button w-full mt-5 py-3 rounded-xl text-xs font-bold tracking-wide cursor-pointer"
            >
              {t.ticketDoneCta}
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
