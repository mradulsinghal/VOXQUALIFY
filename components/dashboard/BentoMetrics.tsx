import { CalendarCheck2, Clock, Flame, PhoneIncoming } from 'lucide-react';
import { Call, Lead } from '@/lib/supabase/types';

interface BentoMetricsProps {
  leads: Lead[];
  calls: Call[];
}

export function BentoMetrics({ leads, calls }: BentoMetricsProps) {
  const totalCalls = calls.length;
  const hotLeads = leads.filter((l) => l.qualification_status === 'hot').length;
  const bookedMeetings = leads.filter((l) => Boolean(l.meeting_booked_at)).length;
  const avgDurationSec =
    totalCalls > 0
      ? Math.round(
          calls.reduce((sum, c) => sum + (c.duration_sec || 0), 0) / totalCalls
        )
      : 0;

  const metrics = [
    {
      label: 'Total Inbound Calls',
      value: String(totalCalls),
      icon: PhoneIncoming,
    },
    {
      label: 'Qualified Hot Leads',
      value: String(hotLeads),
      icon: Flame,
    },
    {
      label: 'Meetings Booked',
      value: String(bookedMeetings),
      icon: CalendarCheck2,
    },
    {
      label: 'Avg Call Duration',
      value: `${avgDurationSec}s`,
      icon: Clock,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="bg-white border border-[#f1f1f1] rounded-[10px] p-[20px] shadow-[0px_1px_4px_rgba(43,43,48,0.06)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium tracking-[-0.02em] text-[#7e7d7b]">
              {metric.label}
            </span>
            <metric.icon className="w-4 h-4 text-[#969594]" />
          </div>
          <div className="mt-2 font-display text-[32px] font-bold leading-[1.1] tracking-[-0.03em] text-[#1c1a17]">
            {metric.value}
          </div>
        </div>
      ))}
    </div>
  );
}
