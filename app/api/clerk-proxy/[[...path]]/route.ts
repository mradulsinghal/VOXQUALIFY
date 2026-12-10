import { NextRequest, NextResponse } from 'next/server';

async function proxyToClerk(
  request: NextRequest,
  context: { params: Promise<{ path?: string[] }> }
) {
  const { path = [] } = await context.params;
  const targetPath = path.join('/');
  const search = request.nextUrl.search;

  if (targetPath.startsWith('npm/')) {
    const cdnRes = await fetch(`https://cdn.jsdelivr.net/${targetPath}${search}`);
    const cdnHeaders = new Headers(cdnRes.headers);
    cdnHeaders.delete('content-encoding');
    cdnHeaders.delete('content-length');
    return new NextResponse(cdnRes.body, {
      status: cdnRes.status,
      headers: cdnHeaders,
    });
  }

  const targetUrl = `https://frontend-api.clerk.dev/${targetPath}${search}`;

  const headers = new Headers(request.headers);
  headers.set('Clerk-Proxy-Url', `${request.nextUrl.origin}/api/clerk-proxy`);
  headers.set('Clerk-Secret-Key', process.env.CLERK_SECRET_KEY || '');
  headers.set(
    'X-Forwarded-For',
    request.headers.get('x-forwarded-for') || '127.0.0.1'
  );
  headers.delete('host');

  const res = await fetch(targetUrl, {
    method: request.method,
    headers,
    body:
      request.method !== 'GET' && request.method !== 'HEAD'
        ? await request.arrayBuffer()
        : undefined,
    redirect: 'manual',
  });

  const responseHeaders = new Headers(res.headers);
  responseHeaders.delete('content-encoding');
  responseHeaders.delete('content-length');

  return new NextResponse(res.body, {
    status: res.status,
    headers: responseHeaders,
  });
}

export const GET = proxyToClerk;
export const POST = proxyToClerk;
export const PUT = proxyToClerk;
export const PATCH = proxyToClerk;
export const DELETE = proxyToClerk;
