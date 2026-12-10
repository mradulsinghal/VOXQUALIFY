import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth/session';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();

  const { data: org, error: orgError } = await supabase
    .from('organizations')
    .select('*')
    .eq('owner_id', user.userId)
    .maybeSingle();

  if (orgError) {
    return NextResponse.json(
      { error: 'Failed to load organization' },
      { status: 500 }
    );
  }

  if (!org) {
    return NextResponse.json({
      organization: null,
      leads: [],
      calls: [],
    });
  }

  // Strict tenant ownership check
  if (org.owner_id !== user.userId) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const [leadsRes, callsRes] = await Promise.all([
    supabase
      .from('leads')
      .select('*')
      .eq('org_id', org.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('calls')
      .select('*')
      .eq('org_id', org.id)
      .order('created_at', { ascending: false }),
  ]);

  return NextResponse.json({
    organization: org,
    leads: leadsRes.data ?? [],
    calls: callsRes.data ?? [],
  });
}
