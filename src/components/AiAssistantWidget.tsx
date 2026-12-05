import React, { useEffect, useRef, useState } from 'react';
import { CalendarCheck, Send, Trash2, X } from 'lucide-react';
import { getLocalizedClinicInfo } from '../data/dentalData';
import type { Lang } from '../data/dentalData';
import { getUiText } from '../data/translations';
import {
  ChatTurn,
  getLocalFallbackReply,
  sanitizeApiHistory,
} from '../utils/aiClinicHelper';

interface AiAssistantWidgetProps {
  lang: Lang;
  onGoToBooking: () => void;
}

export const AiAssistantWidget: React.FC<AiAssistantWidgetProps> = ({
  lang,
  onGoToBooking,
}) => {
  const t = getUiText(lang).chat;
  const clinic = getLocalizedClinicInfo(lang);

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [inputValue, setInputValue] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [turns, isLoading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 180);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const nextTurns: ChatTurn[] = [...turns, { role: 'user', text: trimmed }];
    setTurns(nextTurns);
    setInputValue('');
    setIsLoading(true);

    const apiPayloadTurns = sanitizeApiHistory(nextTurns).map((item) => ({
      role: item.role,
      text: item.parts[0].text,
    }));

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 13000);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiPayloadTurns, lang }),
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data = (await res.json()) as { reply?: string };
      const replyText =
        typeof data?.reply === 'string' && data.reply.trim().length > 0
          ? data.reply.trim()
          : getLocalFallbackReply(trimmed, lang);

      setTurns((prev) => [...prev, { role: 'model', text: replyText }]);
    } catch (err) {
      console.error(`[${clinic.name} AI] Chat request fallback triggered:`, err);
      const fallbackReply = getLocalFallbackReply(trimmed, lang);
      setTurns((prev) => [...prev, { role: 'model', text: fallbackReply }]);
    } finally {
      window.clearTimeout(timeoutId);
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const handleClear = () => {
    if (isLoading) return;
    setTurns([]);
  };

  const handleQuickBooking = () => {
    setIsOpen(false);
    onGoToBooking();
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <section
          aria-label={t.ariaWindow}
          className="mb-3 w-[calc(100vw-2rem)] sm:w-[395px] h-[min(560px,calc(100dvh-6.5rem))] rounded-3xl overflow-hidden flex flex-col border border-[#00E5FF]/35 bg-[#05070A]/95 backdrop-blur-2xl shadow-[0_24px_80px_rgba(0,0,0,0.9),0_0_40px_rgba(0,229,255,0.16)]"
        >
          {/* Chat Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-[#0B1220] to-[#070B14] border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#00E5FF]/15 border border-[#00E5FF]/40 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
                  <path
                    d="M7.5 6.5C7.5 4.8 9.2 3.5 12 3.5C14.8 3.5 16.5 4.8 16.5 6.5C16.5 10.5 14.9 19.5 13.5 19.5C12.7 19.5 12.6 15.2 12 15.2C11.4 15.2 11.3 19.5 10.5 19.5C9.1 19.5 7.5 10.5 7.5 6.5Z"
                    stroke="#00E5FF"
                    strokeWidth="1.6"
                    fill="rgba(0,229,255,0.14)"
                  />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate flex items-center gap-1.5">
                  <span className="font-display">{clinic.name} AI</span>
                </div>
                <div className="text-[11px] text-[#00E5FF] truncate">
                  {t.subtitle}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleQuickBooking}
                className="px-2.5 py-1.5 rounded-lg bg-[#00E5FF]/15 hover:bg-[#00E5FF] text-[#00E5FF] hover:text-[#05070A] border border-[#00E5FF]/35 text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
              >
                <CalendarCheck className="w-3.5 h-3.5" />
                <span>{t.goToBooking}</span>
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={isLoading || turns.length === 0}
                title={t.clearTitle}
                aria-label={t.clearTitle}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-35 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title={t.closeTitle}
                aria-label={t.closeTitle}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#060911]/80">
            {/* UI-Only Welcome Bubble */}
            <div className="flex justify-start">
              <div className="max-w-[86%] rounded-2xl rounded-tl-sm px-3.5 py-2.5 bg-[#0D1322] border border-[#00E5FF]/20 text-xs sm:text-[13px] text-slate-200 leading-relaxed shadow-sm">
                {t.welcome}
              </div>
            </div>

            {/* Quick Prompt Chips */}
            {turns.length === 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {t.chips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    disabled={isLoading}
                    onClick={() => void sendMessage(chip)}
                    className="px-3 py-1.5 rounded-xl bg-[#0B1220] hover:bg-[#00E5FF]/15 border border-[#00E5FF]/30 text-[11px] font-medium text-[#7FEFFF] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            {/* Real Conversation Turns */}
            {turns.map((turn, idx) => {
              const isUser = turn.role === 'user';
              return (
                <div
                  key={`${idx}-${turn.role}`}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'rounded-tr-sm bg-gradient-to-br from-[#00E5FF] to-[#0066FF] text-[#04070D] font-semibold shadow-[0_6px_20px_rgba(0,102,255,0.28)]'
                        : 'rounded-tl-sm bg-[#0D1322] border border-[#00E5FF]/20 text-slate-200'
                    }`}
                  >
                    {turn.text}
                  </div>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-tl-sm px-3.5 py-2.5 bg-[#0D1322] border border-[#00E5FF]/25 text-xs text-[#00E5FF] flex items-center gap-2">
                  <span>{t.typing}</span>
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] animate-bounce" />
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleFormSubmit}
            className="p-3 bg-[#070B14] border-t border-white/10 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              disabled={isLoading}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={isLoading ? t.placeholderLoading : t.placeholderIdle}
              className="flex-1 min-w-0 rounded-xl bg-[#0D1322] border border-white/15 focus:border-[#00E5FF] focus:outline-none px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !inputValue.trim()}
              aria-label={t.sendAria}
              className="neon-button p-2.5 rounded-xl disabled:opacity-40 disabled:pointer-events-none shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      {/* Volumetric Floating Launcher Button with Soft Neon Pulse */}
      <div className="relative">
        {!isOpen && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl bg-[#00E5FF]/35 animate-ping [animation-duration:2.6s]"
          />
        )}
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          aria-expanded={isOpen}
          aria-label={isOpen ? t.launcherCloseAria : t.launcherOpenAria}
          className="relative w-14 h-14 sm:w-15 sm:h-15 rounded-2xl bg-gradient-to-br from-[#0B1528] via-[#07101F] to-[#05070A] border border-[#00E5FF]/55 shadow-[0_12px_34px_rgba(0,0,0,0.8),0_0_26px_rgba(0,229,255,0.42),inset_0_1px_0_rgba(255,255,255,0.22)] hover:scale-105 active:scale-95 transition-transform flex items-center justify-center cursor-pointer group"
        >
          {isOpen ? (
            <X className="w-6 h-6 text-[#00E5FF]" />
          ) : (
            <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" aria-hidden="true">
              <path
                d="M6 14C6 8.8 10.5 5 16 5C21.5 5 26 8.8 26 14C26 19.2 21.5 23 16 23C14.3 23 12.6 22.6 11.2 21.9L6.8 24.5L8 20.1C6.7 18.4 6 16.3 6 14Z"
                stroke="#00E5FF"
                strokeWidth="1.75"
                fill="rgba(0, 229, 255, 0.12)"
                strokeLinejoin="round"
              />
              <path
                d="M12.5 11.2C12.5 10 13.7 9.2 16 9.2C18.3 9.2 19.5 10 19.5 11.2C19.5 13.8 18.4 18.5 17.3 18.5C16.7 18.5 16.5 15.8 16 15.8C15.5 15.8 15.3 18.5 14.7 18.5C13.6 18.5 12.5 13.8 12.5 11.2Z"
                fill="#FFFFFF"
              />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
};
