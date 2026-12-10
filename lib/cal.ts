const CAL_API_BASE = 'https://api.cal.com/v2';
const CAL_API_VERSION = '2024-08-13';
const CAL_TIMEOUT_MS = 8000;

export class CalTimeoutError extends Error {
  constructor(message = 'Cal.com request timed out') {
    super(message);
    this.name = 'CalTimeoutError';
  }
}

export class CalSlotUnavailableError extends Error {
  constructor(message = 'Selected slot is no longer available') {
    super(message);
    this.name = 'CalSlotUnavailableError';
  }
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs = CAL_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new CalTimeoutError();
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function getCalHeaders(includeJson = false, apiKeyOverride?: string | null): Record<string, string> {
  const apiKey = apiKeyOverride || process.env.CAL_API_KEY;
  if (!apiKey) {
    throw new Error('Missing CAL_API_KEY');
  }
  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    'cal-api-version': CAL_API_VERSION,
  };
  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

function extractSlotsFromResponse(data: unknown): string[] {
  if (!data || typeof data !== 'object') return [];
  const record = data as { data?: { slots?: Record<string, Array<{ time: string }>> } };
  const slotsMap = record.data?.slots;
  if (!slotsMap || typeof slotsMap !== 'object') return [];

  const result: string[] = [];
  for (const daySlots of Object.values(slotsMap)) {
    if (Array.isArray(daySlots)) {
      for (const slot of daySlots) {
        if (slot && typeof slot.time === 'string') {
          result.push(slot.time);
        }
      }
    }
  }
  return result;
}

export async function checkAvailability(
  eventTypeId: string,
  startDate: string,
  endDate: string,
  apiKeyOverride?: string | null
): Promise<string[]> {
  const querySlots = async (startISO: string, endISO: string): Promise<string[]> => {
    const params = new URLSearchParams({
      eventTypeId,
      startTime: startISO,
      endTime: endISO,
    });
    const res = await fetchWithTimeout(
      `${CAL_API_BASE}/slots/available?${params.toString()}`,
      {
        method: 'GET',
        headers: getCalHeaders(false, apiKeyOverride),
      }
    );

    if (!res.ok) {
      throw new Error(`Cal.com availability error (${res.status})`);
    }

    const json = await res.json();
    return extractSlotsFromResponse(json);
  };

  let slots = await querySlots(startDate, endDate);

  // CAL-01: If requested day has 0 slots, automatically query the next 3 days
  if (slots.length === 0) {
    const base = new Date(endDate);
    const nextStart = new Date(base.getTime());
    const nextEnd = new Date(base.getTime() + 3 * 24 * 60 * 60 * 1000);
    slots = await querySlots(nextStart.toISOString(), nextEnd.toISOString());
  }

  return slots.slice(0, 3);
}

export interface CreateBookingInput {
  name: string;
  email: string;
  start_time: string;
  timezone?: string;
}

export async function createBooking(
  eventTypeId: string,
  input: CreateBookingInput,
  apiKeyOverride?: string | null
): Promise<{ id?: string | number; uid?: string; start?: string }> {
  const res = await fetchWithTimeout(`${CAL_API_BASE}/bookings`, {
    method: 'POST',
    headers: getCalHeaders(true, apiKeyOverride),
    body: JSON.stringify({
      eventTypeId: Number(eventTypeId),
      start: input.start_time,
      attendee: {
        name: input.name,
        email: input.email,
        timeZone: input.timezone || 'UTC',
      },
    }),
  });

  if (res.status === 409 || res.status === 400) {
    const bodyText = await res.text();
    if (
      bodyText.toLowerCase().includes('already') ||
      bodyText.toLowerCase().includes('unavailable') ||
      bodyText.toLowerCase().includes('conflict') ||
      res.status === 409
    ) {
      throw new CalSlotUnavailableError();
    }
    throw new Error(`Cal.com booking error (${res.status}): ${bodyText}`);
  }

  if (!res.ok) {
    const bodyText = await res.text();
    throw new Error(`Cal.com booking error (${res.status}): ${bodyText}`);
  }

  const json = (await res.json()) as {
    data?: { id?: string | number; uid?: string; start?: string };
  };
  return json.data ?? {};
}
