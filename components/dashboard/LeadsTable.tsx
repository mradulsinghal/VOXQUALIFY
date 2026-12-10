'use client';

import { Inbox } from 'lucide-react';
import { Call, Lead } from '@/lib/supabase/types';

interface LeadsTableProps {
  leads: Lead[];
  calls: Call[];
  onSelectCall: (call: Call) => void;
}

export function LeadsTable({ leads, calls, onSelectCall }: LeadsTableProps) {
  function getStatusBadge(status: Lead['qualification_status']) {
    if (status === 'hot') {
      return (
        <span className="inline-flex items-center rounded-[6px] bg-[#05933b]/10 px-2 py-0.5 text-[11px] font-semibold tracking-[0.03em] uppercase text-[#05933b]">
          Hot · Booked
        </span>
      );
    }
    if (status === 'warm') {
      return (
        <span className="inline-flex items-center rounded-[6px] bg-[#fafafa] px-2 py-0.5 text-[11px] font-medium tracking-[0.03em] uppercase text-[#5a5957]">
          Warm
        </span>
      );
    }
    if (status === 'cold') {
      return (
        <span className="inline-flex items-center rounded-[6px] bg-[#fafafa] px-2 py-0.5 text-[11px] font-medium tracking-[0.03em] uppercase text-[#7e7d7b]">
          Cold
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-[6px] bg-[#fafafa] px-2 py-0.5 text-[11px] font-medium tracking-[0.03em] uppercase text-[#969594]">
        Incomplete
      </span>
    );
  }

  return (
    <div className="bg-white border border-[#f1f1f1] rounded-[10px] shadow-[0px_1px_4px_rgba(43,43,48,0.06)] overflow-hidden">
      <div className="px-6 py-5 border-b border-[#f1f1f1]">
        <span className="inline-block text-[11px] font-semibold tracking-[0.05em] uppercase text-[#777eff]">
          Extracted Lead Intelligence
        </span>
        <h2 className="font-display text-[24px] font-medium leading-[1.2] tracking-[-0.01em] text-[#1c1a17] mt-1">
          Inbound Leads &amp; Calls
        </h2>
      </div>

      {leads.length === 0 && calls.length === 0 ? (
        <div className="py-14 px-6 flex flex-col items-center justify-center text-center">
          <Inbox className="w-6 h-6 text-[#969594] mb-2.5" />
          <p className="text-[13px] text-[#7e7d7b]">
            No inbound calls yet. Share your Voice Studio link to start
            qualifying leads.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-[#fafafa] border-b border-[#f1f1f1]">
              <tr className="text-[11px] font-medium uppercase tracking-[0.03em] text-[#7e7d7b]">
                <th className="py-3 pl-6 pr-4">Lead</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Budget</th>
                <th className="py-3 pr-4">Need / Timeline</th>
                <th className="py-3 pr-4">Meeting</th>
                <th className="py-3 pl-4 pr-6 text-right">Call</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f1f1] text-[13px]">
              {leads.map((lead, idx) => {
                const matchedCall = calls[idx] ?? null;
                return (
                  <tr
                    key={lead.id}
                    className="hover:bg-[#fafafa] transition-colors"
                  >
                    <td className="py-3.5 pl-6 pr-4">
                      <div className="font-medium text-[#1c1a17]">
                        {lead.name || 'Unnamed Caller'}
                      </div>
                      <div className="text-[12px] text-[#7e7d7b]">
                        {lead.email || 'No email captured'}
                      </div>
                    </td>
                    <td className="py-3.5 pr-4">
                      {getStatusBadge(lead.qualification_status)}
                    </td>
                    <td className="py-3.5 pr-4">
                      {lead.budget ? (
                        <span className="inline-flex items-center rounded-[6px] bg-[#777eff]/10 px-2 py-0.5 text-[12px] font-medium text-[#777eff]">
                          {lead.budget}
                        </span>
                      ) : (
                        <span className="text-[#969594]">—</span>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 max-w-[280px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {lead.need ? (
                          <span className="inline-flex items-center rounded-[6px] bg-[#777eff]/10 px-2 py-0.5 text-[12px] font-medium text-[#777eff] truncate max-w-[180px]">
                            {lead.need}
                          </span>
                        ) : (
                          <span className="text-[#969594]">—</span>
                        )}
                        {lead.timeline && (
                          <span className="inline-flex items-center rounded-[6px] bg-[#777eff]/10 px-2 py-0.5 text-[12px] font-medium text-[#777eff]">
                            {lead.timeline}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 text-[#5a5957]">
                      {lead.meeting_booked_at
                        ? new Date(lead.meeting_booked_at).toLocaleString()
                        : '—'}
                    </td>
                    <td className="py-3.5 pl-4 pr-6 text-right">
                      {matchedCall ? (
                        <button
                          type="button"
                          onClick={() => onSelectCall(matchedCall)}
                          className="rounded-[999px] border border-[#f1f1f1] bg-white px-3 py-1 text-[12px] font-medium text-[#1c1a17] hover:border-[#bab9b8] cursor-pointer"
                        >
                          Transcript
                        </button>
                      ) : (
                        <span className="text-[12px] text-[#969594]">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
