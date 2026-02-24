import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

const appDomain = process.env.APP_DOMAIN ?? 'readytowear.com';

export function middleware(request: NextRequest) {
  const host = request.headers.get('host') ?? '';

  if (host.endsWith(appDomain)) {
    const [subdomain] = host.split('.');

    if (subdomain && !['www', 'api'].includes(subdomain)) {
      const url = request.nextUrl.clone();
      if (url.pathname === '/') {
        url.pathname = `/${subdomain}`;
        return NextResponse.rewrite(url);
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/'],
};
