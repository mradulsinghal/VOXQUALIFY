'use client';

import { useEffect, useState } from 'react';
import { CalendarCheck2, Check, Mic, Sparkles } from 'lucide-react';

const STAGES = [
  {
    id: 'voice',
    label: '01 · Live Voice',
    title: 'Prospect speaks naturally',
    speaker: 'Inbound Caller',
    quote:
      '“Hi, we have a 40-person sales team and need an AI qualifier before Q2. Budget is around $2k/mo.”',
    badge: 'Listening',
  },
  {
    id: 'qualify',
    label: '02 · Auto-Qualify',
    title: 'Extracts BANT in real time',
    speaker: 'VoxQualify AI',
    quote:
      '“Got it — 40 seats with a $2k/mo budget for Q2. Let me check our team’s calendar for tomorrow.”',
    badge: 'Qualified · Hot',
  },
  {
    id: 'book',
    label: '03 · Instant Book',
    title: 'Books Cal.com & emails invite',
    speaker: 'Calendar Sync',
    quote:
      '“Booked for Thursday at 10:30 AM EST. I’ve sent the calendar invite to alex@company.com.”',
    badge: 'Meeting Confirmed',
  },
] as const;

export function ProductWalkthrough() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STAGES.length);
    }, 3800);
    return () => clearInterval(timer);
  }, []);

  const stage = STAGES[activeIndex];

  return (
    <div className="mt-12 rounded-[16px] bg-[#1c1a17] p-6 md:p-8 shadow-[0px_1px_4px_rgba(43,43,48,0.1)]">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: Interactive Stage Selector */}
        <div className="lg:col-span-5 text-white space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-white/20 backdrop-blur-sm px-2.5 py-1 text-[11px] font-semibold tracking-[0.04em] uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            Interactive Product Flow
          </span>
          <h2 className="font-display text-[24px] md:text-[32px] font-medium leading-[1.13] tracking-[-0.01em]">
            See how every call turns into pipeline
          </h2>

          <div className="pt-2 space-y-2">
            {STAGES.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full text-left rounded-[10px] px-4 py-3 transition-all cursor-pointer border ${
                    isActive
                      ? 'bg-white text-[#1c1a17] border-white shadow-[0px_1px_4px_rgba(43,43,48,0.1)]'
                      : 'bg-white/10 text-white/90 border-white/15 hover:bg-white/15'
                  }`}
                >
                  <div className="text-[11px] font-semibold uppercase tracking-[0.04em] opacity-75">
                    {item.label}
                  </div>
                  <div className="text-[14px] font-semibold mt-0.5">
                    {item.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Frosted Live Simulation Card */}
        <div className="lg:col-span-7 bg-white/95 backdrop-blur-md rounded-[12px] p-6 border border-white shadow-[0px_1px_4px_rgba(43,43,48,0.1)]">
          <div className="flex items-center justify-between pb-4 border-b border-[#f1f1f1]">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-[7px] bg-[#1c1a17] flex items-center justify-center text-white">
                <Mic className="w-3.5 h-3.5" />
              </div>
              <span className="text-[13px] font-semibold text-[#1c1a17]">
                {stage.speaker}
              </span>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.03em] ${
                activeIndex === 2
                  ? 'bg-[#05933b]/10 text-[#05933b]'
                  : 'bg-[#777eff]/10 text-[#777eff]'
              }`}
            >
              {activeIndex === 2 ? (
                <Check className="w-3 h-3" />
              ) : (
                <Sparkles className="w-3 h-3" />
              )}
              {stage.badge}
            </span>
          </div>

          <p className="mt-4 text-[15px] leading-[1.55] text-[#1c1a17] font-medium min-h-[52px]">
            {stage.quote}
          </p>

          {/* Animated Waveform */}
          <div className="mt-5 rounded-[10px] bg-[#fafafa] border border-[#f1f1f1] p-4 flex items-center justify-between">
            <div className="flex items-center gap-1.5 h-8">
              {[35, 70, 95, 50, 85, 65, 40, 80, 55, 90, 45, 70].map((h, i) => (
                <div
                  key={i}
                  style={{
                    height: `${h}%`,
                    animationDelay: `${i * 90}ms`,
                  }}
                  className="w-1.5 rounded-full bg-[#1c1a17]/80 animate-pulse"
                />
              ))}
            </div>
            <span className="text-[12px] font-medium text-[#7e7d7b]">
              00:14 · Live Audio
            </span>
          </div>

          {/* Extracted Fields */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="rounded-[6px] bg-[#777eff]/10 px-2.5 py-1 text-[12px] font-medium text-[#777eff]">
              Budget: $2,000/mo
            </span>
            <span className="rounded-[6px] bg-[#777eff]/10 px-2.5 py-1 text-[12px] font-medium text-[#777eff]">
              Team: 40 Seats
            </span>
            <span className="rounded-[6px] bg-[#777eff]/10 px-2.5 py-1 text-[12px] font-medium text-[#777eff]">
              Timeline: Q2
            </span>
            {activeIndex === 2 && (
              <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#05933b]/10 px-2.5 py-1 text-[12px] font-semibold text-[#05933b]">
                <CalendarCheck2 className="w-3.5 h-3.5" />
                Thu 10:30 AM Booked
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
