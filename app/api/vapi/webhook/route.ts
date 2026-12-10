import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import {
  CalSlotUnavailableError,
  CalTimeoutError,
  checkAvailability,
  createBooking,
} from '@/lib/cal';
import {
  sendBookingConfirmationEmail,
  sendOwnerLeadAlertEmail,
} from '@/lib/email';

const bookMeetingArgsSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email: z.string().trim().email('Invalid email address'),
  start_time: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Invalid ISO 8601 date',
  }),
  timezone: z.string().optional(),
  budget: z.string().optional(),
  need: z.string().optional(),
  timeline: z.string().optional(),
});

interface VapiToolCall {
  id: string;
  function?: {
    name?: string;
    arguments?: string | Record<string, unknown>;
  };
}

interface VapiWebhookBody {
  message?: {
    type?: string;
    call?: {
      id?: string;
      assistantId?: string;
    };
    assistant?: {
      id?: string;
    };
    toolCallList?: VapiToolCall[];
    toolWithToolCallList?: Array<{ toolCall?: VapiToolCall }>;
    durationSeconds?: number;
    transcript?: string;
    summary?: string;
    recordingUrl?: string;
    endedReason?: string;
    artifact?: {
      messages?: unknown[];
      recordingUrl?: string;
      transcript?: string;
    };
  };
}

function parseToolArgs(
  rawArgs: string | Record<string, unknown> | undefined
): Record<string, unknown> {
  if (!rawArgs) return {};
  if (typeof rawArgs === 'string') {
    try {
      return JSON.parse(rawArgs) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return rawArgs;
}

export async function POST(request: NextRequest) {
  const secret = request.headers.get('x-vapi-secret');
  if (!secret || secret !== process.env.VAPI_WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as VapiWebhookBody;
    const message = body.message;
    if (!message?.type) {
      return NextResponse.json({ error: 'Invalid webhook payload' }, { status: 400 });
    }

    const assistantId =
      message.call?.assistantId || message.assistant?.id || null;
    const supabase = getSupabaseAdmin();

    const { data: org } = assistantId
      ? await supabase
          .from('organizations')
          .select('*')
          .eq('vapi_assistant_id', assistantId)
          .maybeSingle()
      : { data: null };

    if (message.type === 'tool-calls') {
      const rawList: VapiToolCall[] =
        message.toolCallList ??
        (message.toolWithToolCallList
          ?.map((item) => item.toolCall)
          .filter((tc): tc is VapiToolCall => Boolean(tc)) ??
          []);

      const eventTypeId =
        org?.cal_event_type_id || process.env.CAL_EVENT_TYPE_ID || '';

      const results = await Promise.all(
        rawList.map(async (toolCall) => {
          const fnName = toolCall.function?.name;
          const args = parseToolArgs(toolCall.function?.arguments);

          if (fnName === 'check_availability') {
            if (!eventTypeId) {
              return {
                toolCallId: toolCall.id,
                result: JSON.stringify({
                  status: 'fallback',
                  message:
                    'Calendar sync is not configured yet. Note the caller details and tell them our team will email an invite shortly.',
                }),
              };
            }

            try {
              const targetDate =
                typeof args.date === 'string' && args.date
                  ? new Date(`${args.date}T00:00:00.000Z`)
                  : new Date();
              const startISO = Number.isNaN(targetDate.getTime())
                ? new Date().toISOString()
                : targetDate.toISOString();
              const endDate = new Date(
                new Date(startISO).getTime() + 24 * 60 * 60 * 1000
              );

              const slots = await checkAvailability(
                eventTypeId,
                startISO,
                endDate.toISOString(),
                org?.cal_api_key
              );

              return {
                toolCallId: toolCall.id,
                result: JSON.stringify({
                  status: 'available',
                  slots,
                }),
              };
            } catch (err) {
              if (err instanceof CalTimeoutError) {
                return {
                  toolCallId: toolCall.id,
                  result: JSON.stringify({
                    status: 'fallback',
                    message:
                      'Calendar sync is slow right now. Note the caller details and tell them our team will email an invite shortly.',
                  }),
                };
              }
              return {
                toolCallId: toolCall.id,
                result: JSON.stringify({
                  status: 'fallback',
                  message:
                    'Calendar sync is slow right now. Note the caller details and tell them our team will email an invite shortly.',
                }),
              };
            }
          }

          if (fnName === 'book_meeting') {
            const parsedArgs = bookMeetingArgsSchema.safeParse(args);
            if (!parsedArgs.success) {
              const isEmailError = parsedArgs.error.issues.some((issue) =>
                issue.path.includes('email')
              );
              return {
                toolCallId: toolCall.id,
                result: JSON.stringify({
                  status: isEmailError ? 'invalid_email' : 'invalid_input',
                  message: isEmailError
                    ? 'Please ask the caller to spell their email address clearly.'
                    : 'Please confirm the caller name, email, and meeting time.',
                }),
              };
            }

            if (!eventTypeId) {
              return {
                toolCallId: toolCall.id,
                result: JSON.stringify({
                  status: 'fallback',
                  message:
                    'Calendar sync is slow right now. Note the caller details and tell them our team will email an invite shortly.',
                }),
              };
            }

            try {
              await createBooking(
                eventTypeId,
                {
                  name: parsedArgs.data.name,
                  email: parsedArgs.data.email,
                  start_time: parsedArgs.data.start_time,
                  timezone: parsedArgs.data.timezone,
                },
                org?.cal_api_key
              );

              if (org) {
                const { data: existingLead } = await supabase
                  .from('leads')
                  .select('id')
                  .eq('org_id', org.id)
                  .eq('email', parsedArgs.data.email)
                  .maybeSingle();

                if (existingLead) {
                  await supabase
                    .from('leads')
                    .update({
                      name: parsedArgs.data.name,
                      budget: parsedArgs.data.budget ?? null,
                      need: parsedArgs.data.need ?? null,
                      timeline: parsedArgs.data.timeline ?? null,
                      qualification_status: 'hot',
                      meeting_booked_at: parsedArgs.data.start_time,
                    })
                    .eq('id', existingLead.id);
                } else {
                  await supabase.from('leads').insert({
                    org_id: org.id,
                    name: parsedArgs.data.name,
                    email: parsedArgs.data.email,
                    budget: parsedArgs.data.budget ?? null,
                    need: parsedArgs.data.need ?? null,
                    timeline: parsedArgs.data.timeline ?? null,
                    qualification_status: 'hot',
                    meeting_booked_at: parsedArgs.data.start_time,
                  });
                }
              }

              try {
                await sendBookingConfirmationEmail({
                  to: parsedArgs.data.email,
                  attendeeName: parsedArgs.data.name,
                  orgName: org?.name || 'Our Team',
                  startTime: parsedArgs.data.start_time,
                });
                if (org?.notification_email) {
                  await sendOwnerLeadAlertEmail({
                    to: org.notification_email,
                    orgName: org.name,
                    leadName: parsedArgs.data.name,
                    leadEmail: parsedArgs.data.email,
                    startTime: parsedArgs.data.start_time,
                    budget: parsedArgs.data.budget,
                    need: parsedArgs.data.need,
                    timeline: parsedArgs.data.timeline,
                  });
                }
              } catch {
                // Non-fatal if email delivery fails
              }

              return {
                toolCallId: toolCall.id,
                result: JSON.stringify({
                  status: 'booked',
                  start_time: parsedArgs.data.start_time,
                }),
              };
            } catch (err) {
              if (err instanceof CalSlotUnavailableError) {
                return {
                  toolCallId: toolCall.id,
                  result: JSON.stringify({
                    status: 'unavailable',
                    message:
                      'That slot was just taken. Please offer another time.',
                  }),
                };
              }
              return {
                toolCallId: toolCall.id,
                result: JSON.stringify({
                  status: 'fallback',
                  message:
                    'Calendar sync is slow right now. Note the caller details and tell them our team will email an invite shortly.',
                }),
              };
            }
          }

          return {
            toolCallId: toolCall.id,
            result: JSON.stringify({ error: 'Unknown tool' }),
          };
        })
      );

      return NextResponse.json({ results });
    }

    if (message.type === 'end-of-call-report') {
      const vapiCallId = message.call?.id;
      if (!vapiCallId || !org) {
        return NextResponse.json({ received: true });
      }

      const transcriptMessages = Array.isArray(message.artifact?.messages)
        ? message.artifact.messages
        : [];

      // DB-01: Link recent hot lead or save partial incomplete lead
      const { data: recentHotLead } = await supabase
        .from('leads')
        .select('id')
        .eq('org_id', org.id)
        .eq('qualification_status', 'hot')
        .gte('created_at', new Date(Date.now() - 10 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      let linkedLeadId: string | null = recentHotLead?.id ?? null;

      if (!linkedLeadId) {
        const { data: incompleteLead } = await supabase
          .from('leads')
          .insert({
            org_id: org.id,
            need: message.summary ?? 'Dropped before qualification',
            qualification_status: 'incomplete',
          })
          .select('id')
          .single();
        linkedLeadId = incompleteLead?.id ?? null;
      }

      const { error: upsertError } = await supabase.from('calls').upsert(
        {
          org_id: org.id,
          lead_id: linkedLeadId,
          vapi_call_id: vapiCallId,
          duration_sec: Math.round(message.durationSeconds ?? 0),
          transcript: transcriptMessages,
          summary: message.summary ?? null,
          recording_url:
            message.recordingUrl ?? message.artifact?.recordingUrl ?? null,
          ended_reason: message.endedReason ?? null,
        },
        { onConflict: 'vapi_call_id' }
      );

      if (upsertError) {
        return NextResponse.json(
          { error: 'Failed to store call report' },
          { status: 500 }
        );
      }

      return NextResponse.json({ received: true });
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json(
      { error: 'Invalid webhook payload' },
      { status: 400 }
    );
  }
}
