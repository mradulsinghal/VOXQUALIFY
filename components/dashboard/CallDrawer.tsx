'use client';

import { X } from 'lucide-react';
import { Call } from '@/lib/supabase/types';

interface CallDrawerProps {
  call: Call | null;
  onClose: () => void;
}

export function CallDrawer({ call, onClose }: CallDrawerProps) {
  if (!call) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#1c1a17]/30 backdrop-blur-[1px]">
      <div className="w-full max-w-[480px] bg-[#fafafa] h-full border-l border-[#f1f1f1] p-6 overflow-y-auto flex flex-col">
        <div className="flex items-center justify-between pb-4 border-b border-[#f1f1f1]">
          <div>
            <span className="inline-block rounded-[6px] bg-[#fafafa] px-2 py-0.5 text-[11px] font-medium tracking-[0.03em] uppercase text-[#777eff]">
              Call Report
            </span>
            <h3 className="font-display text-[24px] font-medium leading-[1.2] text-[#1c1a17] mt-1">
              {call.duration_sec}s Conversation
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[999px] border border-[#f1f1f1] bg-white p-2 text-[#5a5957] hover:text-[#1c1a17] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {call.summary && (
          <div className="mt-4 rounded-[10px] border border-[#f1f1f1] bg-white p-4">
            <div className="text-[11px] font-medium uppercase tracking-[0.03em] text-[#7e7d7b] mb-1">
              AI Summary
            </div>
            <p className="text-[13px] leading-[1.5] text-[#1c1a17]">
              {call.summary}
            </p>
          </div>
        )}

        {call.recording_url && (
          <div className="mt-4">
            <div className="text-[11px] font-medium uppercase tracking-[0.03em] text-[#7e7d7b] mb-1.5">
              Recording
            </div>
            <audio controls src={call.recording_url} className="w-full" />
          </div>
        )}

        <div className="mt-5 flex-1">
          <div className="text-[11px] font-medium uppercase tracking-[0.03em] text-[#7e7d7b] mb-2">
            Transcript
          </div>
          <div className="space-y-2.5">
            {Array.isArray(call.transcript) && call.transcript.length > 0 ? (
              call.transcript.map((entry, idx) => (
                <div
                  key={idx}
                  className="rounded-[10px] border border-[#f1f1f1] bg-white p-3 text-[13px]"
                >
                  <span className="font-semibold text-[#777eff] uppercase text-[11px] tracking-[0.03em]">
                    {entry.role}
                  </span>
                  <p className="mt-1 text-[#1c1a17] leading-[1.45]">
                    {entry.message || '—'}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-[13px] text-[#969594]">
                No transcript messages recorded.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
