import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit } from '@/lib/rate-limit';
import { getSupabaseAdmin } from '@/lib/supabase/admin';

const sessionSchema = z.object({
  slug: z.string().trim().min(1),
});

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || '127.0.0.1';
  }
  const realIp = request.headers.get('x-real-ip');
  return realIp?.trim() || '127.0.0.1';
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`call_session:${ip}`, 5, 10 * 60 * 1000);

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Rate limit exceeded. Maximum 5 calls per 10 minutes. Please try again in ${rate.retryAfterSec}s.`,
          retryAfterSec: rate.retryAfterSec,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = sessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid slug' }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const { data: org } = await supabase
      .from('organizations')
      .select('id, name, slug, vapi_assistant_id')
      .eq('slug', parsed.data.slug)
      .maybeSingle();

    if (!org || !org.vapi_assistant_id) {
      return NextResponse.json(
        { error: 'Voice agent not found or inactive' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      allowed: true,
      assistantId: org.vapi_assistant_id,
      orgName: org.name,
      remaining: rate.remaining,
    });
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}
