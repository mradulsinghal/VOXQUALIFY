import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { CalSlotUnavailableError, CalTimeoutError } from '@/lib/cal';

const mockUpsert = vi.fn().mockResolvedValue({ error: null });
const mockInsert = vi.fn().mockResolvedValue({ error: null });
const mockMaybeSingle = vi.fn();

vi.mock('@/lib/supabase/admin', () => ({
  getSupabaseAdmin: () => ({
    from: vi.fn((table: string) => {
      if (table === 'organizations') {
        return {
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              maybeSingle: vi.fn().mockResolvedValue({
                data: {
                  id: 'org-1',
                  name: 'Acme',
                  cal_event_type_id: '12345',
                  vapi_assistant_id: 'asst-1',
                },
              }),
            })),
          })),
        };
      }
      if (table === 'calls') {
        return { upsert: mockUpsert };
      }
      if (table === 'leads') {
        return {
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              eq: vi.fn(() => ({
                gte: vi.fn(() => ({
                  limit: vi.fn(() => ({
                    maybeSingle: mockMaybeSingle,
                  })),
                })),
                maybeSingle: mockMaybeSingle,
              })),
            })),
          })),
          insert: mockInsert,
          update: vi.fn(() => ({ eq: vi.fn() })),
        };
      }
      return {};
    }),
  }),
}));

const mockCheckAvailability = vi.fn();
const mockCreateBooking = vi.fn();

vi.mock('@/lib/cal', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/cal')>();
  return {
    ...actual,
    checkAvailability: (...args: unknown[]) => mockCheckAvailability(...args),
    createBooking: (...args: unknown[]) => mockCreateBooking(...args),
  };
});

vi.mock('@/lib/email', () => ({
  sendBookingConfirmationEmail: vi.fn().mockResolvedValue(undefined),
}));

describe('Vapi Webhook (SEC-03, CAL-02, CAL-03, CAL-04, DB-02)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.VAPI_WEBHOOK_SECRET = 'test_vapi_secret';
    mockMaybeSingle.mockResolvedValue({ data: null });
  });

  it('SEC-03: returns 401 when x-vapi-secret is missing or wrong', async () => {
    const { POST } = await import('@/app/api/vapi/webhook/route');
    const req = new NextRequest('http://localhost:3000/api/vapi/webhook', {
      method: 'POST',
      headers: { 'x-vapi-secret': 'wrong_secret' },
      body: JSON.stringify({ message: { type: 'tool-calls' } }),
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it('CAL-03: returns invalid_email when book_meeting receives bad email', async () => {
    const { POST } = await import('@/app/api/vapi/webhook/route');
    const req = new NextRequest('http://localhost:3000/api/vapi/webhook', {
      method: 'POST',
      headers: { 'x-vapi-secret': 'test_vapi_secret' },
      body: JSON.stringify({
        message: {
          type: 'tool-calls',
          call: { assistantId: 'asst-1' },
          toolCallList: [
            {
              id: 'tc-1',
              function: {
                name: 'book_meeting',
                arguments: {
                  name: 'Bob',
                  email: 'not-an-email',
                  start_time: '2026-12-10T10:00:00Z',
                },
              },
            },
          ],
        },
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    const result = JSON.parse(json.results[0].result);
    expect(result.status).toBe('invalid_email');
  });

  it('CAL-02: returns unavailable when Cal.com slot is already taken', async () => {
    mockCreateBooking.mockRejectedValueOnce(new CalSlotUnavailableError());
    const { POST } = await import('@/app/api/vapi/webhook/route');
    const req = new NextRequest('http://localhost:3000/api/vapi/webhook', {
      method: 'POST',
      headers: { 'x-vapi-secret': 'test_vapi_secret' },
      body: JSON.stringify({
        message: {
          type: 'tool-calls',
          call: { assistantId: 'asst-1' },
          toolCallList: [
            {
              id: 'tc-2',
              function: {
                name: 'book_meeting',
                arguments: {
                  name: 'Bob',
                  email: 'bob@acme.com',
                  start_time: '2026-12-10T10:00:00Z',
                },
              },
            },
          ],
        },
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    const result = JSON.parse(json.results[0].result);
    expect(result.status).toBe('unavailable');
  });

  it('CAL-04: returns fallback message when check_availability times out', async () => {
    mockCheckAvailability.mockRejectedValueOnce(new CalTimeoutError());
    const { POST } = await import('@/app/api/vapi/webhook/route');
    const req = new NextRequest('http://localhost:3000/api/vapi/webhook', {
      method: 'POST',
      headers: { 'x-vapi-secret': 'test_vapi_secret' },
      body: JSON.stringify({
        message: {
          type: 'tool-calls',
          call: { assistantId: 'asst-1' },
          toolCallList: [
            {
              id: 'tc-3',
              function: {
                name: 'check_availability',
                arguments: { date: '2026-12-10' },
              },
            },
          ],
        },
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    const result = JSON.parse(json.results[0].result);
    expect(result.status).toBe('fallback');
  });

  it('DB-02: end-of-call-report upserts idempotently on vapi_call_id', async () => {
    const { POST } = await import('@/app/api/vapi/webhook/route');
    const req = new NextRequest('http://localhost:3000/api/vapi/webhook', {
      method: 'POST',
      headers: { 'x-vapi-secret': 'test_vapi_secret' },
      body: JSON.stringify({
        message: {
          type: 'end-of-call-report',
          call: { id: 'vapi-call-123', assistantId: 'asst-1' },
          durationSeconds: 45,
          summary: 'Caller asked about pricing.',
          endedReason: 'customer-ended-call',
        },
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(mockUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        vapi_call_id: 'vapi-call-123',
        duration_sec: 45,
      }),
      { onConflict: 'vapi_call_id' }
    );
  });
});
