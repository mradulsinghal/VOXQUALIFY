'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowUpRight, Check, Copy, Loader2, Settings } from 'lucide-react';
import { Call, Lead, Organization } from '@/lib/supabase/types';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { BentoMetrics } from '@/components/dashboard/BentoMetrics';
import { LeadsTable } from '@/components/dashboard/LeadsTable';
import { CallDrawer } from '@/components/dashboard/CallDrawer';

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [calls, setCalls] = useState<Call[]>([]);
  const [selectedCall, setSelectedCall] = useState<Call | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const res = await fetch('/api/org');
        if (res.status === 401) {
          router.push('/login');
          return;
        }
        const data = await res.json();
        setOrganization(data.organization ?? null);
        setLeads(data.leads ?? []);
        setCalls(data.calls ?? []);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#5a5957]" />
      </div>
    );
  }

  const publicPath = organization?.slug
    ? `/call/${organization.slug}`
    : '/call/your-company';

  const publicUrl =
    typeof window !== 'undefined' && organization?.slug
      ? `${window.location.origin}/call/${organization.slug}`
      : publicPath;

  function handleCopy() {
    if (!organization?.slug) return;
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col lg:flex-row">
      <Sidebar />

      <main className="flex-1 min-w-0">
        <div className="max-w-[1200px] mx-auto px-6 py-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-block text-[11px] font-semibold tracking-[0.05em] uppercase text-[#777eff]">
                Overview
              </span>
              <h1 className="font-display text-[32px] font-medium leading-[1.13] tracking-[-0.01em] text-[#1c1a17] mt-1">
                {organization ? organization.name : 'Workspace Dashboard'}
              </h1>
            </div>

            <Link
              href="/dashboard/settings"
              className="rounded-[999px] border border-[#f1f1f1] bg-white px-4 py-2 text-[13px] font-medium text-[#1c1a17] flex items-center gap-1.5 hover:border-[#bab9b8] transition-colors"
            >
              <Settings className="w-3.5 h-3.5 text-[#7e7d7b]" />
              Configure Agent
            </Link>
          </div>

          <BentoMetrics leads={leads} calls={calls} />

          {/* Shareable Voice Agent Card */}
          <div className="bg-[#1c1a17] text-[#fafafa] rounded-[10px] p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0px_1px_4px_rgba(43,43,48,0.1)]">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.05em] uppercase text-[#969594]">
                Your Shareable Voice Link
              </span>
              <h2 className="font-display text-[24px] font-medium leading-[1.2] text-white mt-1">
                {organization?.vapi_assistant_id
                  ? 'Ready for inbound prospect calls'
                  : 'Complete setup in Settings to go live'}
              </h2>
              <p className="mt-1 text-[13px] text-[#969594]">
                {organization?.notification_email
                  ? `Booking alerts sent to ${organization.notification_email}`
                  : 'Share this link anywhere — prospects speak with your AI agent and book directly on your calendar.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="rounded-[999px] bg-white/10 border border-white/15 px-4 py-2 font-mono text-[12px] text-white">
                {publicPath}
              </div>
              <button
                type="button"
                disabled={!organization?.slug}
                onClick={handleCopy}
                className="rounded-[999px] bg-white/10 hover:bg-white/15 px-4 py-2 text-[12px] font-medium text-white flex items-center gap-1.5 transition-colors disabled:opacity-40 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#10b981]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Link
                  </>
                )}
              </button>
              {organization?.vapi_assistant_id && organization.slug ? (
                <Link
                  href={`/call/${organization.slug}`}
                  target="_blank"
                  className="btn-smolder rounded-[999px] px-4 py-2 text-[12px] font-semibold text-white flex items-center gap-1"
                >
                  Test Live Call
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <Link
                  href="/dashboard/settings"
                  className="btn-smolder rounded-[999px] px-4 py-2 text-[12px] font-semibold text-white flex items-center gap-1"
                >
                  Setup Agent
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>

          <LeadsTable
            leads={leads}
            calls={calls}
            onSelectCall={(call) => setSelectedCall(call)}
          />
        </div>
      </main>

      <CallDrawer call={selectedCall} onClose={() => setSelectedCall(null)} />
    </div>
  );
}
