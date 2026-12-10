import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

const mockMaybeSingle = vi.fn();
const mockSingle = vi.fn();
const mockInsert = vi.fn(() => ({
  select: vi.fn(() => ({ single: mockSingle })),
}));
const mockSelect = vi.fn(() => ({
  eq: vi.fn(() => ({ maybeSingle: mockMaybeSingle })),
}));

vi.mock('@/lib/supabase/admin', () => ({
  getSupabaseAdmin: () => ({
    from: vi.fn(() => ({
      select: mockSelect,
      insert: mockInsert,
    })),
  }),
}));

vi.mock('next/headers', () => ({
  cookies: async () => ({
    set: vi.fn(),
    get: vi.fn(),
  }),
}));

describe('Auth & Middleware Security (AUTH-01, AUTH-02)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = 'test_jwt_secret_for_vitest_suite_12345';
  });

  it('AUTH-01: rejects weak password (<8 chars) with 400', async () => {
    const { POST } = await import('@/app/api/auth/signup/route');
    const req = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test User',
        email: 'test@example.com',
        password: 'short',
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it('AUTH-01: returns 409 on duplicate signup email', async () => {
    mockMaybeSingle.mockResolvedValueOnce({ data: { id: 'existing-user-id' } });
    const { POST } = await import('@/app/api/auth/signup/route');
    const req = new NextRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test User',
        email: 'dup@example.com',
        password: 'validpassword123',
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(409);
  });

  it('AUTH-02: verifyToken rejects tampered JWT token', async () => {
    const { verifyToken } = await import('@/lib/auth/jwt');
    const session = await verifyToken('tampered.jwt.token');
    expect(session).toBeNull();
  });

  it('AUTH-02: verifyToken accepts valid signed JWT token', async () => {
    const { signToken, verifyToken } = await import('@/lib/auth/jwt');
    const token = await signToken({
      userId: 'user-1',
      email: 'a@b.com',
      name: 'Alice',
    });

    const session = await verifyToken(token);
    expect(session?.userId).toBe('user-1');
  });
});
