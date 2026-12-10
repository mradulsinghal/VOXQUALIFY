import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser } from '@/lib/auth/session';
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { deployVapiAssistant } from '@/lib/vapi';

const deploySchema = z.object({
  name: z.string().trim().min(2, 'Organization name must be at least 2 characters').max(80),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug must be at least 2 characters')
    .max(50)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  website_url: z.string().trim().max(300).optional().nullable(),
  notification_email: z.string().trim().email('Valid notification email is required').optional().or(z.literal('')).nullable(),
  cal_api_key: z.string().trim().max(200).optional().nullable(),
  knowledge_base: z.string().max(15000).default(''),
  cal_event_type_id: z.string().trim().optional().nullable(),
});

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = deploySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || 'Invalid input',
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const {
      name,
      slug,
      website_url,
      notification_email,
      cal_api_key,
      knowledge_base,
      cal_event_type_id,
    } = parsed.data;
    const supabase = getSupabaseAdmin();

    // Check if slug is already taken by another user
    const { data: slugOwner } = await supabase
      .from('organizations')
      .select('id, owner_id')
      .eq('slug', slug)
      .maybeSingle();

    if (slugOwner && slugOwner.owner_id !== user.userId) {
      return NextResponse.json(
        { error: 'This URL slug is already taken by another organization' },
        { status: 409 }
      );
    }

    // Load current user's existing org if any
    const { data: existingOrg } = await supabase
      .from('organizations')
      .select('*')
      .eq('owner_id', user.userId)
      .maybeSingle();

    if (existingOrg && existingOrg.owner_id !== user.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const vapiAssistantId = await deployVapiAssistant({
      name,
      knowledge_base,
      existingAssistantId: existingOrg?.vapi_assistant_id,
    });

    if (existingOrg) {
      const { data: updatedOrg, error: updateError } = await supabase
        .from('organizations')
        .update({
          name,
          slug,
          website_url: website_url || null,
          notification_email: notification_email || user.email || null,
          cal_api_key: cal_api_key || null,
          knowledge_base,
          cal_event_type_id: cal_event_type_id || null,
          vapi_assistant_id: vapiAssistantId,
        })
        .eq('id', existingOrg.id)
        .eq('owner_id', user.userId)
        .select('*')
        .single();

      if (updateError || !updatedOrg) {
        return NextResponse.json(
          { error: 'Failed to update organization' },
          { status: 500 }
        );
      }

      return NextResponse.json({ organization: updatedOrg });
    }

    const { data: newOrg, error: insertError } = await supabase
      .from('organizations')
      .insert({
        owner_id: user.userId,
        name,
        slug,
        website_url: website_url || null,
        notification_email: notification_email || user.email || null,
        cal_api_key: cal_api_key || null,
        knowledge_base,
        cal_event_type_id: cal_event_type_id || null,
        vapi_assistant_id: vapiAssistantId,
      })
      .select('*')
      .single();

    if (insertError || !newOrg) {
      return NextResponse.json(
        { error: 'Failed to create organization' },
        { status: 500 }
      );
    }

    return NextResponse.json({ organization: newOrg }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to deploy assistant';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
