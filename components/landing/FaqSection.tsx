'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    q: 'How fast can we launch our AI voice agent?',
    a: 'Under 2 minutes. Sign up, paste your product FAQs or pricing, select your Cal.com event type, and your public voice link is live immediately.',
  },
  {
    q: 'Does it actually book meetings onto our calendar?',
    a: 'Yes. During the live call, the agent checks your real-time availability, books the slot directly on your calendar, and sends a confirmation email to the prospect.',
  },
  {
    q: 'What happens if a prospect asks a question outside our script?',
    a: 'Your agent is grounded in your company knowledge base, so it answers product and pricing questions naturally before guiding the caller toward booking.',
  },
  {
    q: 'Can we review every call and lead qualification?',
    a: 'Every conversation is automatically transcribed, summarized, and logged in your dashboard with extracted budget, need, timeline, and audio playback.',
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.q}
            className="bg-white border border-[#f1f1f1] rounded-[10px] shadow-[0px_1px_4px_rgba(43,43,48,0.06)] overflow-hidden"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
            >
              <span className="text-[15px] font-semibold text-[#1c1a17]">
                {item.q}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[#7e7d7b] shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-[14px] leading-[1.6] text-[#5a5957] border-t border-[#f1f1f1] pt-3">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
