import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth/session';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export interface CalEventTypeItem {
  id: number;
  title: string;
  lengthInMinutes: number;
}

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const queryKey = request.nextUrl.searchParams.get('apiKey')?.trim();
  let apiKey = queryKey || '';

  if (!apiKey) {
    const supabase = getSupabaseAdmin();
    const { data: org } = await supabase
      .from('organizations')
      .select('cal_api_key')
      .eq('owner_id', user.userId)
      .maybeSingle();
    apiKey = org?.cal_api_key || process.env.CAL_API_KEY || '';
  }
  if (!apiKey) {
    return NextResponse.json({
      events: [],
      error: 'Missing CAL_API_KEY',
      debug: null,
    });
  }

  let v1Debug: { status: number; body: unknown } | null = null;
  let v2Debug: { status: number; body: unknown } | null = null;

  // 1. Try Cal.com v1 API first
  try {
    const v1Res = await fetch(
      `https://api.cal.com/v1/event-types?apiKey=${encodeURIComponent(apiKey)}`,
      { method: 'GET', cache: 'no-store' }
    );
    const v1Json = await v1Res.json().catch(() => null);
    v1Debug = { status: v1Res.status, body: v1Json };

    if (v1Res.ok && Array.isArray(v1Json?.event_types) && v1Json.event_types.length > 0) {
      const events: CalEventTypeItem[] = v1Json.event_types.map(
        (ev: { id: number; title: string; length?: number }) => ({
          id: ev.id,
          title: ev.title,
          lengthInMinutes: ev.length ?? 30,
        })
      );
      return NextResponse.json({ events, debug: { v1: v1Debug } });
    }
  } catch (err) {
    v1Debug = {
      status: 0,
      body: err instanceof Error ? err.message : 'v1 fetch failed',
    };
  }

  // 2. Fallback to Cal.com v2 API
  try {
    const v2Res = await fetch('https://api.cal.com/v2/event-types', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'cal-api-version': '2024-06-14',
      },
      cache: 'no-store',
    });

    const v2Json = await v2Res.json().catch(() => null);
    v2Debug = { status: v2Res.status, body: v2Json };

    if (v2Res.ok) {
      const events: CalEventTypeItem[] = [];
      if (Array.isArray(v2Json?.data)) {
        for (const ev of v2Json.data) {
          events.push({
            id: ev.id,
            title: ev.title,
            lengthInMinutes: ev.lengthInMinutes ?? ev.length ?? 30,
          });
        }
      } else if (Array.isArray(v2Json?.data?.eventTypeGroups)) {
        for (const group of v2Json.data.eventTypeGroups) {
          for (const ev of group.eventTypes ?? []) {
            events.push({
              id: ev.id,
              title: ev.title,
              lengthInMinutes: ev.lengthInMinutes ?? ev.length ?? 30,
            });
          }
        }
      }
      if (events.length > 0) {
        return NextResponse.json({ events, debug: { v1: v1Debug, v2: v2Debug } });
      }
    }

    const errMsg =
      v2Json?.error?.message ||
      v2Json?.message ||
      `v1 (${v1Debug?.status}) / v2 (${v2Res.status}) returned no events`;

    return NextResponse.json({
      events: [],
      error: `${v2Res.status}: ${errMsg}`,
      debug: { v1: v1Debug, v2: v2Debug },
    });
  } catch (err) {
    return NextResponse.json({
      events: [],
      error: err instanceof Error ? err.message : 'Failed to fetch Cal.com events',
      debug: { v1: v1Debug, v2: v2Debug },
    });
  }
}
