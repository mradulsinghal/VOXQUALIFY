'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, MessageSquareText } from 'lucide-react';
import { Call, Lead } from '@/lib/supabase/types';
import { Sidebar } from '@/components/dashboard/Sidebar';

export default function TranscriptsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [calls, setCalls] = useState<Call[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedCall, setSelectedCall] = useState<Call | null>(null);

  useEffect(() => {
    async function loadCalls() {
      try {
        const res = await fetch('/api/org');
        if (res.status === 401) {
          router.push('/login');
          return;
        }
        const data = await res.json();
        const callList: Call[] = data.calls ?? [];
        const leadList: Lead[] = data.leads ?? [];
        setCalls(callList);
        setLeads(leadList);
        if (callList.length > 0) {
          setSelectedCall(callList[0]);
        }
      } finally {
        setLoading(false);
      }
    }
    loadCalls();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#5a5957]" />
      </div>
    );
  }

  function getLeadForCall(call: Call): Lead | undefined {
    if (call.lead_id) {
      return leads.find((l) => l.id === call.lead_id);
    }
    return undefined;
  }

  const selectedLead = selectedCall ? getLeadForCall(selectedCall) : undefined;

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col lg:flex-row">
      <Sidebar />

      <main className="flex-1 min-w-0">
        <div className="max-w-[1200px] mx-auto px-6 py-8">
          <div className="mb-6">
            <span className="inline-block text-[11px] font-semibold tracking-[0.05em] uppercase text-[#777eff]">
              Conversations
            </span>
            <h1 className="font-display text-[32px] font-medium leading-[1.13] tracking-[-0.01em] text-[#1c1a17] mt-1">
              Call Transcripts
            </h1>
          </div>

          {calls.length === 0 ? (
            <div className="bg-white border border-[#f1f1f1] rounded-[10px] p-12 text-center shadow-[0px_1px_4px_rgba(43,43,48,0.06)]">
              <MessageSquareText className="w-6 h-6 text-[#969594] mx-auto mb-2.5" />
              <p className="text-[14px] text-[#7e7d7b]">
                No call transcripts recorded yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Call List */}
              <div className="lg:col-span-4 space-y-2">
                {calls.map((call) => {
                  const isSelected = selectedCall?.id === call.id;
                  const lead = getLeadForCall(call);
                  return (
                    <button
                      key={call.id}
                      type="button"
                      onClick={() => setSelectedCall(call)}
                      className={`w-full text-left rounded-[10px] border p-4 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-white border-[#1c1a17] shadow-[0px_1px_4px_rgba(43,43,48,0.06)]'
                          : 'bg-white border-[#f1f1f1] hover:border-[#bab9b8]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-semibold text-[#1c1a17] truncate">
                          {lead?.name || 'Inbound Caller'}
                        </span>
                        {lead?.qualification_status === 'hot' ? (
                          <span className="rounded-[6px] bg-[#05933b]/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#05933b]">
                            Booked
                          </span>
                        ) : (
                          <span className="text-[11px] text-[#969594]">
                            {call.duration_sec}s
                          </span>
                        )}
                      </div>
                      {lead?.email && (
                        <div className="text-[12px] text-[#7e7d7b] truncate mt-0.5">
                          {lead.email}
                        </div>
                      )}
                      <p className="mt-1.5 text-[12px] text-[#5a5957] line-clamp-2">
                        {call.summary || 'No summary available'}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Transcript Detail */}
              <div className="lg:col-span-8 bg-white border border-[#f1f1f1] rounded-[10px] p-6 shadow-[0px_1px_4px_rgba(43,43,48,0.06)]">
                {selectedCall && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#f1f1f1]">
                      <div>
                        <span className="text-[11px] font-semibold tracking-[0.05em] uppercase text-[#777eff]">
                          Transcript
                        </span>
                        <h2 className="font-display text-[24px] font-medium text-[#1c1a17] mt-0.5">
                          {selectedLead?.name || `${selectedCall.duration_sec}s Conversation`}
                        </h2>
                        {selectedLead?.email && (
                          <p className="text-[13px] text-[#7e7d7b]">
                            {selectedLead.email}
                          </p>
                        )}
                      </div>
                      <span className="text-[12px] text-[#7e7d7b]">
                        {new Date(selectedCall.created_at).toLocaleString()}
                      </span>
                    </div>

                    {selectedLead && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {selectedLead.budget && (
                          <span className="rounded-[6px] bg-[#777eff]/10 px-2.5 py-1 text-[12px] font-medium text-[#777eff]">
                            Budget: {selectedLead.budget}
                          </span>
                        )}
                        {selectedLead.need && (
                          <span className="rounded-[6px] bg-[#777eff]/10 px-2.5 py-1 text-[12px] font-medium text-[#777eff]">
                            Need: {selectedLead.need}
                          </span>
                        )}
                        {selectedLead.timeline && (
                          <span className="rounded-[6px] bg-[#777eff]/10 px-2.5 py-1 text-[12px] font-medium text-[#777eff]">
                            Timeline: {selectedLead.timeline}
                          </span>
                        )}
                        {selectedLead.meeting_booked_at && (
                          <span className="rounded-[6px] bg-[#05933b]/10 px-2.5 py-1 text-[12px] font-semibold text-[#05933b]">
                            Booked: {new Date(selectedLead.meeting_booked_at).toLocaleString()}
                          </span>
                        )}
                      </div>
                    )}

                    {selectedCall.summary && (
                      <div className="mt-4 rounded-[10px] border border-[#f1f1f1] bg-[#fafafa] p-4">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.03em] text-[#7e7d7b] mb-1">
                          Summary
                        </div>
                        <p className="text-[13px] text-[#1c1a17] leading-[1.5]">
                          {selectedCall.summary}
                        </p>
                      </div>
                    )}

                    {selectedCall.recording_url && (
                      <div className="mt-4">
                        <audio
                          controls
                          src={selectedCall.recording_url}
                          className="w-full"
                        />
                      </div>
                    )}

                    <div className="mt-5 space-y-2.5">
                      {Array.isArray(selectedCall.transcript) &&
                      selectedCall.transcript.length > 0 ? (
                        selectedCall.transcript.map((entry, idx) => (
                          <div
                            key={idx}
                            className="rounded-[10px] border border-[#f1f1f1] bg-[#fafafa] p-3.5 text-[13px]"
                          >
                            <span
                              className={`text-[11px] font-semibold uppercase tracking-[0.04em] ${
                                entry.role === 'assistant'
                                  ? 'text-[#777eff]'
                                  : 'text-[#1c1a17]'
                              }`}
                            >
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
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
