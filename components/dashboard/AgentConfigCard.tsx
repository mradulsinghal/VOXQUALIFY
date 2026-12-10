'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { Organization } from '@/lib/supabase/types';

interface CalEventOption {
  id: number;
  title: string;
  lengthInMinutes: number;
}

interface AgentConfigCardProps {
  organization: Organization | null;
  onDeployed: (org: Organization) => void;
}

export function AgentConfigCard({
  organization,
  onDeployed,
}: AgentConfigCardProps) {
  const [name, setName] = useState(organization?.name ?? '');
  const [slug, setSlug] = useState(organization?.slug ?? '');
  const [websiteUrl, setWebsiteUrl] = useState(
    organization?.website_url ?? ''
  );
  const [notificationEmail, setNotificationEmail] = useState(
    organization?.notification_email ?? ''
  );
  const [calApiKey, setCalApiKey] = useState(organization?.cal_api_key ?? '');
  const [calEventTypeId, setCalEventTypeId] = useState(
    organization?.cal_event_type_id ?? ''
  );
  const [knowledgeBase, setKnowledgeBase] = useState(
    organization?.knowledge_base ?? ''
  );
  const [loading, setLoading] = useState(false);
  const [scraping, setScraping] = useState(false);
  const [calEvents, setCalEvents] = useState<CalEventOption[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [calError, setCalError] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    async function fetchCalEvents() {
      setLoadingEvents(true);
      setCalError(null);
      try {
        const qs = calApiKey.trim()
          ? `?apiKey=${encodeURIComponent(calApiKey.trim())}`
          : '';
        const res = await fetch(`/api/cal/events${qs}`);
        const data = (await res.json()) as {
          events?: CalEventOption[];
          error?: string;
        };
        if (!active) return;
        const list = data.events ?? [];
        setCalEvents(list);
        if (data.error) {
          setCalError(data.error);
        }
        if (!organization?.cal_event_type_id && list.length > 0) {
          setCalEventTypeId(String(list[0].id));
        }
      } finally {
        if (active) setLoadingEvents(false);
      }
    }
    fetchCalEvents();
    return () => {
      active = false;
    };
  }, [organization?.cal_event_type_id, calApiKey]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedEvent = calEvents.find(
    (ev) => String(ev.id) === calEventTypeId
  );

  const publicPath = organization?.slug
    ? `/call/${organization.slug}`
    : slug
      ? `/call/${slug}`
      : '/call/your-slug';

  const publicUrl =
    typeof window !== 'undefined' && organization?.slug
      ? `${window.location.origin}/call/${organization.slug}`
      : publicPath;

  async function handleDeploy(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await fetch('/api/assistant/deploy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          slug: slug.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
          website_url: websiteUrl || null,
          notification_email: notificationEmail || null,
          cal_api_key: calApiKey || null,
          knowledge_base: knowledgeBase,
          cal_event_type_id: calEventTypeId || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to deploy assistant');
        setLoading(false);
        return;
      }

      onDeployed(data.organization);
      setSuccessMsg('Voice AI Assistant deployed and synced.');
    } catch {
      setError('Network error while deploying assistant.');
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (!organization?.slug) return;
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleAutoFill() {
    if (!websiteUrl.trim()) {
      setError('Please enter a Website URL first.');
      return;
    }
    setError(null);
    setSuccessMsg(null);
    setScraping(true);
    try {
      const res = await fetch('/api/org/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: websiteUrl.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to auto-fill from website');
        return;
      }
      if (data.knowledge_base) {
        setKnowledgeBase(data.knowledge_base);
        setSuccessMsg('Knowledge Base auto-filled from your website!');
      }
    } catch {
      setError('Network error while scraping website.');
    } finally {
      setScraping(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* LEFT (8 cols): Agent Configuration Studio */}
      <div className="lg:col-span-8 bg-white border border-[#f1f1f1] rounded-[10px] p-6 shadow-[0px_1px_4px_rgba(43,43,48,0.06)]">
        <div className="mb-5">
          <span className="inline-block text-[11px] font-semibold tracking-[0.05em] uppercase text-[#777eff]">
            Agent Configuration Studio
          </span>
          <h2 className="font-display text-[24px] font-medium leading-[1.2] tracking-[-0.01em] text-[#1c1a17] mt-1">
            Inbound Voice Qualifier
          </h2>
        </div>

        {error && (
          <div className="mb-4 rounded-[8px] border border-[#ff6020]/30 bg-[#ff6020]/5 px-3.5 py-2.5 text-[13px] text-[#1c1a17]">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 rounded-[8px] border border-[#05933b]/25 bg-[#05933b]/10 px-3.5 py-2.5 text-[13px] text-[#05933b]">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleDeploy} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[12px] font-medium tracking-[-0.02em] text-[#5a5957] mb-1.5">
                Organization Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Acme Cloud"
                className="w-full rounded-[12px] border border-[#e5e5e4] bg-[#fafafa] px-3.5 py-2.5 text-[14px] text-[#1c1a17] placeholder:text-[#969594] focus:outline-none focus:ring-[1.5px] focus:ring-[#1c1a17] focus:border-[#1c1a17]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium tracking-[-0.02em] text-[#5a5957] mb-1.5">
                Shareable Call Link Name
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) =>
                  setSlug(
                    e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-')
                  )
                }
                placeholder="acme-cloud"
                className="w-full rounded-[12px] border border-[#e5e5e4] bg-[#fafafa] px-3.5 py-2.5 text-[14px] text-[#1c1a17] placeholder:text-[#969594] focus:outline-none focus:ring-[1.5px] focus:ring-[#1c1a17] focus:border-[#1c1a17]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium tracking-[-0.02em] text-[#5a5957] mb-1.5">
                Website URL
              </label>
              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://acmecloud.com"
                className="w-full rounded-[12px] border border-[#e5e5e4] bg-[#fafafa] px-3.5 py-2.5 text-[14px] text-[#1c1a17] placeholder:text-[#969594] focus:outline-none focus:ring-[1.5px] focus:ring-[#1c1a17] focus:border-[#1c1a17]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[12px] font-medium tracking-[-0.02em] text-[#5a5957] mb-1.5">
                Notification Email (Lead Alerts)
              </label>
              <input
                type="email"
                value={notificationEmail}
                onChange={(e) => setNotificationEmail(e.target.value)}
                placeholder="founder@acmecloud.com"
                className="w-full rounded-[12px] border border-[#e5e5e4] bg-[#fafafa] px-3.5 py-2.5 text-[14px] text-[#1c1a17] placeholder:text-[#969594] focus:outline-none focus:ring-[1.5px] focus:ring-[#1c1a17] focus:border-[#1c1a17]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium tracking-[-0.02em] text-[#5a5957] mb-1.5">
                Your Cal.com API Key (Optional)
              </label>
              <input
                type="password"
                value={calApiKey}
                onChange={(e) => setCalApiKey(e.target.value)}
                placeholder="cal_live_..."
                className="w-full rounded-[12px] border border-[#e5e5e4] bg-[#fafafa] px-3.5 py-2.5 text-[14px] text-[#1c1a17] placeholder:text-[#969594] focus:outline-none focus:ring-[1.5px] focus:ring-[#1c1a17] focus:border-[#1c1a17]"
              />
            </div>

            {/* Custom Popover Dropdown for Cal.com Event Type */}
            <div ref={dropdownRef} className="relative">
              <label className="block text-[12px] font-medium tracking-[-0.02em] text-[#5a5957] mb-1.5">
                Cal.com Event Type
              </label>
              <button
                type="button"
                disabled={loadingEvents}
                onClick={() => setDropdownOpen((o) => !o)}
                className="w-full rounded-[12px] border border-[#e5e5e4] bg-[#fafafa] px-3.5 py-2.5 text-[14px] text-[#1c1a17] flex items-center justify-between gap-2 focus:outline-none focus:ring-[1.5px] focus:ring-[#1c1a17] focus:border-[#1c1a17] disabled:opacity-60 cursor-pointer"
              >
                <span className="truncate">
                  {loadingEvents
                    ? 'Loading events...'
                    : selectedEvent
                      ? `${selectedEvent.title} (${selectedEvent.lengthInMinutes} min)`
                      : calError
                        ? calError
                        : calEvents.length === 0
                          ? 'No events found (optional)'
                          : 'Select event'}
                </span>
                <ChevronDown className="w-4 h-4 text-[#7e7d7b] shrink-0" />
              </button>

              {dropdownOpen && calEvents.length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 z-30 rounded-[12px] border border-[#f1f1f1] bg-white p-1.5 shadow-[0px_1px_4px_rgba(43,43,48,0.1)] max-h-56 overflow-y-auto">
                  {calEvents.map((ev) => {
                    const isSelected = String(ev.id) === calEventTypeId;
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => {
                          setCalEventTypeId(String(ev.id));
                          setDropdownOpen(false);
                        }}
                        className={`w-full rounded-[8px] px-3 py-2 text-left text-[13px] flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#fafafa] font-medium text-[#1c1a17]'
                            : 'text-[#5a5957] hover:bg-[#fafafa] hover:text-[#1c1a17]'
                        }`}
                      >
                        <span className="truncate">
                          {ev.title} ({ev.lengthInMinutes} min)
                        </span>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-[#05933b] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[12px] font-medium tracking-[-0.02em] text-[#5a5957]">
                Company Knowledge Base &amp; Qualification Criteria
              </label>
              <button
                type="button"
                disabled={scraping || !websiteUrl.trim()}
                onClick={handleAutoFill}
                className="rounded-[999px] border border-[#f1f1f1] bg-[#fafafa] px-3 py-1 text-[11px] font-semibold text-[#777eff] hover:border-[#bab9b8] flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {scraping ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Scanning Website...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3" />
                    Auto-Fill from Website
                  </>
                )}
              </button>
            </div>
            <textarea
              rows={4}
              value={knowledgeBase}
              onChange={(e) => setKnowledgeBase(e.target.value)}
              placeholder="Describe your product, pricing tiers, ideal customer profile, and qualification questions..."
              className="w-full rounded-[12px] border border-[#e5e5e4] bg-[#fafafa] px-3.5 py-2.5 text-[14px] text-[#1c1a17] placeholder:text-[#969594] focus:outline-none focus:ring-[1.5px] focus:ring-[#1c1a17] focus:border-[#1c1a17]"
            />
          </div>

          <div className="flex items-center justify-end pt-1">
            <button
              type="submit"
              disabled={loading}
              className="rounded-[48px] bg-[#ff6020] px-6 py-2.5 text-[14px] font-semibold tracking-[-0.02em] text-white flex items-center gap-2 hover:bg-[#e55318] active:scale-[0.99] transition-all disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {organization?.vapi_assistant_id
                ? 'Update Voice Agent'
                : 'Deploy Voice Agent'}
            </button>
          </div>
        </form>
      </div>

      {/* RIGHT (4 cols): Dark Coal Ink Live Deployment & Share Card */}
      <div className="lg:col-span-4 bg-[#1c1a17] text-[#fafafa] rounded-[10px] p-6 flex flex-col justify-between shadow-[0px_1px_4px_rgba(43,43,48,0.1)]">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-[0.05em] uppercase text-[#969594]">
              Deployment Endpoint
            </span>
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                organization?.vapi_assistant_id
                  ? 'text-[#10b981]'
                  : 'text-[#969594]'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  organization?.vapi_assistant_id
                    ? 'bg-[#10b981]'
                    : 'bg-[#969594]'
                }`}
              />
              {organization?.vapi_assistant_id ? 'Live' : 'Not Deployed'}
            </span>
          </div>

          <h3 className="font-display text-[24px] font-medium leading-[1.2] tracking-[-0.01em] text-white mt-2">
            Public Voice Studio
          </h3>
          <p className="mt-1.5 text-[13px] text-[#969594] leading-[1.5]">
            Share this link with prospects to start real-time qualification and
            calendar booking.
          </p>

          <div className="mt-4 rounded-[10px] bg-white/5 border border-white/10 px-3 py-2.5 font-mono text-[12px] text-[#fafafa] truncate">
            {publicPath}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              disabled={!organization?.slug}
              onClick={handleCopy}
              className="flex-1 rounded-[999px] bg-white/10 hover:bg-white/15 px-3.5 py-2 text-[12px] font-medium text-white flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40 cursor-pointer"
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
                className="flex-1 rounded-[999px] bg-white text-[#1c1a17] hover:bg-[#f1f1f1] px-3.5 py-2 text-[12px] font-semibold flex items-center justify-center gap-1 transition-colors"
              >
                Test Live Call
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <span className="flex-1 rounded-[999px] bg-white/5 px-3.5 py-2 text-[12px] font-medium text-[#969594] text-center">
                Deploy First
              </span>
            )}
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-white/10 space-y-2.5 text-[12px]">
          <div className="flex items-center justify-between">
            <span className="text-[#969594]">Voice Status</span>
            <span className="flex items-center gap-1.5 text-[#fafafa]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
              24/7 Inbound Ready
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#969594]">Lead Qualification</span>
            <span className="flex items-center gap-1.5 text-[#fafafa]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#777eff]" />
              Automatic
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#969594]">Calendar Sync</span>
            <span className="flex items-center gap-1.5 text-[#fafafa]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]" />
              {selectedEvent ? selectedEvent.title : 'Optional'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
