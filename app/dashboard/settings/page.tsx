'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { Organization } from '@/lib/supabase/types';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { AgentConfigCard } from '@/components/dashboard/AgentConfigCard';

export default function SettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [organization, setOrganization] = useState<Organization | null>(null);

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch('/api/org');
        if (res.status === 401) {
          router.push('/login');
          return;
        }
        const data = await res.json();
        setOrganization(data.organization ?? null);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#5a5957]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col lg:flex-row">
      <Sidebar />

      <main className="flex-1 min-w-0">
        <div className="max-w-[1200px] mx-auto px-6 py-8 space-y-6">
          <div>
            <span className="inline-block text-[11px] font-semibold tracking-[0.05em] uppercase text-[#777eff]">
              Workspace Settings
            </span>
            <h1 className="font-display text-[32px] font-medium leading-[1.13] tracking-[-0.01em] text-[#1c1a17] mt-1">
              Agent &amp; Calendar Configuration
            </h1>
            <p className="mt-1 text-[14px] text-[#7e7d7b]">
              Manage your organization profile, Cal.com event type, and AI
              knowledge base.
            </p>
          </div>

          <AgentConfigCard
            organization={organization}
            onDeployed={(org) => setOrganization(org)}
          />
        </div>
      </main>
    </div>
  );
}
